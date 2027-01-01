// Port of S7CommPlusBrowseNode.cs. LGPL-3.0-or-later.
/** One direct child of a lazily browsed PLC data-block interface. */
export class S7CommPlusBrowseNode {
  name: string | null = null;
  symbolPath: string | null = null;
  softdatatype = 0;
  isStructure = false;
  nativeTypeName: string | null = null;
  hasChildren = false;
  isArray = false;
  /** Element count for a one-dimensional array with resolved bounds. */
  arrayDimension: number | null = null;
  stringLength: number | null = null;
  /** Accumulated protocol address when a leaf address is available. */
  accessSequence: string | null = null;

  constructor(fields: Partial<S7CommPlusBrowseNode> = {}) {
    Object.assign(this, fields);
  }

  toString(): string | null { return this.symbolPath ?? this.name; }
}
