// Port of Services/S7CommPlusTextListService.cs. LGPL-3.0-or-later.
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { S7CommPlusTextList, S7CommPlusTextListCatalog, S7CommPlusTextListEntry, S7CommPlusTextListScope, S7CommPlusTextListType } from '../text-lists.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { Ids } from '../constants.js';
import { ValueBlob, ValueBlobArray } from '../core/blob-values.js';
import { S7Consts } from '../net/errors.js';

export interface TextListMetadata {
  getCpuCultureInfo(): Promise<{ result: number; cultureInfo: { languageIds: readonly number[] } | null }>;
}
export class S7CommPlusTextListService {
  private readonly requests: S7CommPlusProtocolRequests;
  constructor(session: IS7CommPlusProtocolSession, private readonly metadata: TextListMetadata) {
    requireClrArgument(metadata, 'metadata');
    this.requests = new S7CommPlusProtocolRequests(session);
  }
  async getTextLists(languageIds: Iterable<number> | null): Promise<{ result: number; catalog: S7CommPlusTextListCatalog }> {
    const empty = S7CommPlusTextListCatalog.empty;
    let requestedLanguages = [...new Set(languageIds ?? [])];
    if (requestedLanguages.length === 0) {
      const { result, cultureInfo } = await this.metadata.getCpuCultureInfo();
      if (result !== 0) return { result, catalog: empty };
      requestedLanguages = [...requireClrArgument(requireClrReference(cultureInfo).languageIds, 'source')];
    }
    if (requestedLanguages.some(id => !Number.isInteger(id) || id < 0 || id > 65535))
      return { result: S7Consts.errCliInvalidParams, catalog: empty };
    const lists: S7CommPlusTextList[] = [];
    // Keep the text pool local to this catalog, including language-independent entries.
    const texts = new Map<string, string>();
    let result = await this.tryReadLibrary(0, 0x8a370000, S7CommPlusTextListScope.LanguageIndependent, lists, texts);
    if (result !== 0) return { result, catalog: empty };
    for (const languageId of requestedLanguages) {
      if (languageId === 0) continue;
      result = await this.tryReadLibrary(languageId, 0x8a370000 + languageId, S7CommPlusTextListScope.LanguageSpecific, lists, texts);
      if (result !== 0) return { result, catalog: empty };
    }
    return { result: 0, catalog: new S7CommPlusTextListCatalog(requestedLanguages, lists) };
  }
  private async tryReadLibrary(languageId: number, relationId: number, scope: S7CommPlusTextListScope, lists: S7CommPlusTextList[],
    texts: Map<string, string>): Promise<number> {
    const { result, response } = await this.requests.explore(relationId, null, 0);
    if (result !== 0) return result;
    const library = response?.objects?.find(obj => obj.classId === Ids.TextLibraryClassRID);
    if (!library) return 0;
    const offsetArea = library.attributes.get(Ids.TextLibraryOffsetArea), stringArea = library.attributes.get(Ids.TextLibraryStringArea);
    if (!(offsetArea instanceof ValueBlobArray) || !(stringArea instanceof ValueBlob)) return S7Consts.errIsoInvalidPDU;
    const offsets = offsetArea.getValue(), strings = stringArea.getValue();
    if (offsets === null || offsets.length < 2 || strings === null) return S7Consts.errIsoInvalidPDU;
    return S7CommPlusTextListService.decodeTextListLibrary(requireClrReference(offsets[0]).getValue(), requireClrReference(offsets[1]).getValue(), strings, languageId, scope, lists, texts);
  }
  static decodeTextListLibrary(listTable: Buffer | null, entryTable: Buffer | null, stringTable: Buffer | null,
    languageId: number, scope: S7CommPlusTextListScope, lists: S7CommPlusTextList[], texts: Map<string, string> | null = null): number {
    const invalid = S7Consts.errIsoInvalidPDU;
    if (!listTable || !entryTable || !stringTable || listTable.length < 20) return invalid;
    let pos = 20;
    const listCount = listTable.readUInt32LE(16), decodedTexts = new Map<number, string>();
    texts ??= new Map<string, string>();
    for (let i = 0; i < listCount; i++) {
      if (pos + 6 > listTable.length) return invalid;
      const listId = listTable.readUInt16LE(pos), entryOffset = listTable.readUInt32LE(pos + 2); pos += 6;
      const entries = this.tryReadEntries(entryTable, stringTable, entryOffset, decodedTexts, true)
        ?? this.tryReadEntries(entryTable, stringTable, entryOffset, decodedTexts, false);
      if (entries === null) return invalid;
      for (let index = 0; index < entries.length; index++) {
        const entry = entries[index], existing = texts.get(entry.text);
        if (existing === undefined) texts.set(entry.text, entry.text);
        else entries[index] = new S7CommPlusTextListEntry(entry.from, entry.to, existing);
      }
      lists.push(new S7CommPlusTextList(listId, languageId, scope,
        listId >= 512 && listId < 32768 ? S7CommPlusTextListType.User : S7CommPlusTextListType.System, entries));
    }
    return 0;
  }
  private static tryReadEntries(entryTable: Buffer, stringTable: Buffer, entryOffset: number,
    decodedTexts: Map<number, string>, use32BitValues: boolean): S7CommPlusTextListEntry[] | null {
    if (entryOffset + 4 > entryTable.length) return null;
    const count = entryTable.readUInt32LE(entryOffset), width = use32BitValues ? 8 : 6;
    let pos = entryOffset + 4;
    // Bound allocation by the actual payload, avoiding allocation from an untrusted count.
    if (count > 2147483647 || count > Math.floor((entryTable.length - pos) / width)) return null;
    const entries: S7CommPlusTextListEntry[] = [];
    for (let i = 0; i < count; i++, pos += width) {
      const value = use32BitValues ? entryTable.readInt32LE(pos) : entryTable.readUInt16LE(pos);
      const offset = entryTable.readUInt32LE(pos + width - 4);
      let text = decodedTexts.get(offset);
      if (text === undefined) {
        if (offset + 2 > stringTable.length) return null;
        const length = stringTable.readUInt16LE(offset), start = offset + 2;
        if (start + length > stringTable.length) return null;
        text = stringTable.toString('utf8', start, start + length); decodedTexts.set(offset, text);
      }
      entries.push(new S7CommPlusTextListEntry(value, value, text));
    }
    return entries;
  }
}
