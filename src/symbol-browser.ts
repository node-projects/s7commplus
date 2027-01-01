// Port of S7CommPlusSymbolBrowser.cs. LGPL-3.0-or-later.
import type { S7CommPlusClient } from './client.js';
import type { S7CommPlusLogger } from './client-options.js';
import type { VarInfo } from './client-api/browser.js';
import type { PlcTag } from './client-api/plc-tag.js';
import type { S7CommPlusArrayDimension } from './browse-options.js';
import { S7CommPlusBrowseNode } from './browse-node.js';
import { Softdatatype } from './constants.js';
import { S7CommPlusException } from './exceptions.js';
import { S7CommPlusBlockInterfaceReader } from './internal/block-interface-reader.js';
import { requireClrArgument } from './internal/clr-reference.js';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
import { S7CommPlusSymbolPath } from './internal/symbol-path.js';
import { parseXml, type XmlElement } from './internal/xml-tree.js';
import { S7CommPlusBlockType, type S7CommPlusBlockInfo } from './metadata-types.js';
import { S7Consts } from './net/errors.js';

type NamedDb = S7CommPlusBlockInfo & { name: string };
class DbInterfaceCache {
  readonly arrayDimensions = new Map<string, S7CommPlusArrayDimension[]>();
  constructor(readonly relationId: number, readonly root: XmlElement | null) {}
}

function isCancellation(error: unknown, signal?: AbortSignal): boolean {
  return (signal?.aborted === true && signal.reason === error) || (error instanceof Error && error.name === 'AbortError');
}

/** Browses DB interfaces one level at a time. Clear the cache after a reconnect or PLC program change. */
export class S7CommPlusSymbolBrowser {
  private readonly endpoint: string;
  private readonly logger: S7CommPlusLogger | null;
  private dbBlockListCache: NamedDb[] | null = null;
  private dbBlockListTask: Promise<NamedDb[]> | null = null;
  private dbInterfaceCache: DbInterfaceCache | null = null;
  private variableSnapshot: readonly VarInfo[] | null = null;

  /** Supply a previously loaded snapshot to expand system types without another PLC browse. */
  variableSnapshotProvider: ((signal?: AbortSignal) => Promise<readonly VarInfo[] | null>) | null = null;

  constructor(private readonly client: S7CommPlusClient) {
    requireClrArgument(client, 'client');
    const options = client.options;
    this.logger = options.logger;
    this.endpoint = options.address + ':' + options.port;
  }

  /** Pass null or an empty path for the list of named data blocks. */
  async browseNodeAsync(symbolPath: string | null, signal?: AbortSignal): Promise<readonly S7CommPlusBrowseNode[]> {
    const blocks = await this.getOrLoadDbBlockListAsync(signal);
    if (!symbolPath) return S7CommPlusSymbolBrowser.browseTopLevel(blocks);
    const segments = S7CommPlusSymbolPath.split(symbolPath);
    const { block, segmentCount } = S7CommPlusSymbolBrowser.findDbBlock(blocks, segments);
    if (!block) throw this.createMetadataException(Object.assign(new Error(
      `Data block '${S7CommPlusSymbolPath.unquote(segments[0])}' not found.`), { name: 'InvalidOperationException' }));

    const cache = await this.getOrLoadDbInterfaceAsync(block, signal);
    if (!cache.root) return [];
    try {
      return await S7CommPlusBlockInterfaceReader.browseInDbAsync(
        cache.root, block.name, block.relationId, [block.name, ...segments.slice(segmentCount)],
        cache.arrayDimensions, (path, token) => this.resolveTagForBrowseAsync(path, token), signal,
        token => this.tryBrowseSystemNodeAsync(symbolPath, token));
    } catch (error) {
      if (error instanceof Error && error.name === 'InvalidOperationException') throw this.createMetadataException(error);
      throw error;
    }
  }

  clearCache(): boolean {
    const hadCachedState = this.dbBlockListCache !== null || this.dbInterfaceCache !== null;
    this.dbBlockListCache = null;
    this.dbBlockListTask = null;
    this.dbInterfaceCache = null;
    this.variableSnapshot = null;
    return hadCachedState;
  }

  private createMetadataException(error: Error): S7CommPlusException {
    return new S7CommPlusException('BrowseNode', this.endpoint, S7Consts.errS7CommPlusMetadataUnavailable,
      false, error.message, error);
  }

  private static browseTopLevel(blocks: NamedDb[]): S7CommPlusBrowseNode[] {
    const struct = Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT;
    return blocks.map(block => new S7CommPlusBrowseNode({
      name: block.name, symbolPath: S7CommPlusSymbolPath.quoteIfContainsDot(block.name),
      softdatatype: struct, isStructure: true, nativeTypeName: Softdatatype.types.get(struct),
      hasChildren: true, accessSequence: block.relationId.toString(16).toUpperCase()
    }));
  }

  /** Prefer the longest matching DB prefix, including unquoted DB names containing dots. */
  static findDbBlock(blocks: readonly NamedDb[], segments: readonly string[]): { block: NamedDb | null; segmentCount: number } {
    for (let count = segments.length; count > 0; count--) {
      const candidate = segments.slice(0, count).map(S7CommPlusSymbolPath.unquote).join('.');
      const block = blocks.find(entry => entry.name === candidate);
      if (block) return { block, segmentCount: count };
    }
    return { block: null, segmentCount: 0 };
  }

  private async getOrLoadDbBlockListAsync(signal?: AbortSignal): Promise<NamedDb[]> {
    if (this.dbBlockListCache) return this.dbBlockListCache;
    const task = this.dbBlockListTask ??= this.loadDbBlockListAsync(signal);
    try {
      const list = await task;
      // A clearCache during the request invalidates just this in-flight result.
      if (this.dbBlockListTask === task) this.dbBlockListCache = list;
      return this.dbBlockListCache ?? list;
    } finally {
      if (this.dbBlockListTask === task) this.dbBlockListTask = null;
    }
  }

  private async loadDbBlockListAsync(signal?: AbortSignal): Promise<NamedDb[]> {
    const blocks = await this.client.browseBlocksAsync(signal);
    return blocks.filter((block): block is NamedDb => block.type === S7CommPlusBlockType.DB && !!block.name);
  }

  private async getOrLoadDbInterfaceAsync(block: NamedDb, signal?: AbortSignal): Promise<DbInterfaceCache> {
    const { relationId, name } = block;
    if (this.dbInterfaceCache?.relationId === relationId) return this.dbInterfaceCache;
    let xml: string | null | undefined;
    try {
      const contents = await this.client.getBlockContentsAsync([relationId], signal, true);
      xml = contents[0]?.interfaceDescription;
    } catch (error) {
      if (isCancellation(error, signal) || !(error instanceof S7CommPlusException || error instanceof TypeError ||
        error instanceof RangeError)) throw error;
      this.warn(`Could not load the interface of data block '${name}'.`, error);
    }

    let root: XmlElement | null = null;
    if (xml != null && !isNullOrWhiteSpace(xml)) {
      try { root = parseXml(xml, { preserveWhitespace: false }); }
      catch (error) { this.warn(`The interface XML of data block '${name}' is invalid.`, error); }
    }
    return this.dbInterfaceCache = new DbInterfaceCache(relationId, root);
  }

  private async resolveTagForBrowseAsync(symbolPath: string, signal?: AbortSignal): Promise<PlcTag | null> {
    try { return await this.client.getTagBySymbolAsync(symbolPath, signal); }
    catch (error) {
      if (isCancellation(error, signal)) throw error;
      this.warn(`Could not resolve array dimensions for '${symbolPath}'.`, error);
      return null;
    }
  }

  private async tryBrowseSystemNodeAsync(symbolPath: string, signal?: AbortSignal): Promise<S7CommPlusBrowseNode[] | null> {
    let snapshot: readonly VarInfo[] | null;
    try { snapshot = await this.getVariableSnapshotAsync(signal); }
    catch (error) {
      if (isCancellation(error, signal)) throw error;
      this.warn(`Could not load the driver symbol snapshot for the system-type browse fallback of '${symbolPath}'.`, error);
      return null;
    }
    if (!snapshot?.length) return null;
    const nodes = S7CommPlusBlockInterfaceReader.buildVarInfoChildNodes(symbolPath, snapshot);
    return nodes.length ? nodes : null;
  }

  private async getVariableSnapshotAsync(signal?: AbortSignal): Promise<readonly VarInfo[] | null> {
    if (this.variableSnapshotProvider) return this.variableSnapshotProvider(signal);
    if (this.variableSnapshot?.length) return this.variableSnapshot;
    return this.variableSnapshot = await this.client.browseAsync(signal);
  }

  private warn(message: string, error: unknown): void {
    this.logger?.log('warning', message, error instanceof Error ? error : new Error(String(error)));
  }
}
