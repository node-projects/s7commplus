// Port of S7CommPlusPlcStructureNode.cs and S7CommPlusPlcStructureSnapshot.cs. LGPL-3.0-or-later.
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
export enum S7CommPlusPlcStructureNodeKind { Unit, Folder, Block, Item }
/** DateTime values retain .NET 100 ns ticks and their timezone kind. */
export interface StructureDateTime { readonly ticks: bigint; readonly kind: 'unspecified' | 'utc' | 'local' }
export class S7CommPlusPlcStructureNode {
  readonly name: string; readonly children: readonly S7CommPlusPlcStructureNode[];
  constructor(readonly kind: S7CommPlusPlcStructureNodeKind, name: string | null, readonly relationId: number | null = null,
    readonly number: number | null = null, readonly blockType: string | null = null, readonly blockLanguage: string | null = null,
    readonly subType: string | null = null, readonly lastModified: StructureDateTime | null = null,
    children: readonly S7CommPlusPlcStructureNode[] | null = null) { this.name = name ?? ''; this.children = children ?? []; }
  get isBlock(): boolean { return this.kind === S7CommPlusPlcStructureNodeKind.Block && this.relationId !== null; }
}
export class S7CommPlusProgramChangeMarker {
  readonly hashAlgorithm: string; readonly structureHash: string;
  constructor(structureHash: string | null, readonly lastModified: StructureDateTime | null, readonly blockCount: number,
    readonly tagTableCount: number, hashAlgorithm: string | null = 'SHA-256') {
    this.structureHash = structureHash ?? ''; this.hashAlgorithm = isNullOrWhiteSpace(hashAlgorithm) ? 'SHA-256' : hashAlgorithm!;
  }
}
export class S7CommPlusPlcStructureSnapshot {
  readonly xml: string; readonly structure: readonly S7CommPlusPlcStructureNode[];
  constructor(xml: string | null, readonly programChangeMarker: S7CommPlusProgramChangeMarker, structure: readonly S7CommPlusPlcStructureNode[] | null) {
    if (programChangeMarker == null) throw new TypeError('programChangeMarker is required');
    this.xml = xml ?? ''; this.structure = structure ?? [];
  }
}
