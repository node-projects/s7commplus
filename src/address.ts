import { Ids } from './constants.js';
import { integer, Writer } from './binary.js';
import { S7p } from './core/s7p.js';
import { EOL } from 'node:os';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';

function invalidAccessString(message: string): never {
  throw Object.assign(new TypeError(`${message} (Parameter 'variableAccessString')`), { name: 'ArgumentException', paramName: 'variableAccessString' });
}

export class ItemAddress {
  private static readonly inlineLocalIdCapacity = 4;
  private localId0 = 0;
  private localId1 = 0;
  private localId2 = 0;
  private localId3 = 0;
  private compactLocalIdCount = 0;
  private overflowLocalIds: number[] | null = null;
  private materializedLocalIds: number[] | null = null;
  accessArea = 0;
  accessSubArea: number = Ids.DB_ValueActual;
  symbolCrc = 0;
  constructor(area?: number | string | null, subArea: number = Ids.DB_ValueActual, localIds?: number[], symbolCrc = 0) {
    if (area === null) invalidAccessString('Variable access string is required.');
    if (typeof area !== 'string') {
      this.accessArea = area ?? 0; this.accessSubArea = subArea; this.symbolCrc = symbolCrc;
      if (localIds !== undefined) this.lid = localIds;
      return;
    }
    if (isNullOrWhiteSpace(area)) invalidAccessString('Variable access string is required.');
    this.accessSubArea = 0;
    let fieldStart = 0, fieldIndex = 0;
    while (fieldStart < area.length) {
      let fieldEnd = area.indexOf('.', fieldStart);
      if (fieldEnd < 0) fieldEnd = area.length;
      const id = ItemAddress.tryParseHexField(area, fieldStart, fieldEnd - fieldStart);
      if (id === null) invalidAccessString('Variable access string contains an invalid hexadecimal field.');
      if (fieldIndex === 0) this.accessArea = id;
      else this.addLocalId(id);
      fieldIndex++; fieldStart = fieldEnd + 1;
    }
    if (fieldIndex < 2) invalidAccessString('Variable access string must contain an access area and at least one local ID field.');
    if (this.accessArea >= 0x8a0e0000) this.accessSubArea = Ids.DB_ValueActual;
    else if ([Ids.NativeObjects_theS7Timers_Rid, Ids.NativeObjects_theS7Counters_Rid, Ids.NativeObjects_theIArea_Rid,
      Ids.NativeObjects_theQArea_Rid, Ids.NativeObjects_theMArea_Rid].some(id => id === this.accessArea)) this.accessSubArea = Ids.ControllerArea_ValueActual;
  }
  static parse(text: string): ItemAddress {
    if (typeof text !== 'string') throw new TypeError('Variable access string is required.');
    return new ItemAddress(text);
  }
  static datablock(number: number, ...localIds: number[]): ItemAddress {
    return new ItemAddress(0x8a0e0000 + integer(number, 65535, 'DB number'), Ids.DB_ValueActual, localIds);
  }
  getAccessString(): string {
    let result = this.accessArea.toString(16).toUpperCase();
    for (let index = 0; index < this.localIdCount; index++) result += '.' + this.getLocalId(index).toString(16).toUpperCase();
    return result;
  }
  get localIds(): number[] { return this.lid; }
  set localIds(value: number[]) { this.lid = value; }
  get lid(): number[] {
    if (this.materializedLocalIds === null) this.materializedLocalIds = this.copyLocalIds();
    return this.materializedLocalIds;
  }
  set lid(value: number[]) {
    if (!value) throw new TypeError('Local IDs required');
    this.materializedLocalIds = value; this.compactLocalIdCount = 0; this.overflowLocalIds = null;
  }
  get localIdCount(): number { return this.materializedLocalIds?.length ?? this.compactLocalIdCount; }
  addLocalId(value: number): void {
    if (this.materializedLocalIds !== null) { this.materializedLocalIds.push(value); return; }
    const index = this.compactLocalIdCount++;
    switch (index) {
      case 0: this.localId0 = value; return;
      case 1: this.localId1 = value; return;
      case 2: this.localId2 = value; return;
      case 3: this.localId3 = value; return;
    }
    const overflowIndex = index - ItemAddress.inlineLocalIdCapacity;
    if (this.overflowLocalIds === null) this.overflowLocalIds = new Array<number>(4).fill(0);
    else if (overflowIndex === this.overflowLocalIds.length) this.overflowLocalIds.length *= 2;
    this.overflowLocalIds[overflowIndex] = value;
  }
  getLocalId(index: number): number {
    if (!Number.isInteger(index) || index < 0 || index >= this.localIdCount) throw new RangeError('Local ID index out of range');
    return this.materializedLocalIds !== null ? this.materializedLocalIds[index] : this.getCompactLocalId(index);
  }
  copyLocalIds(): number[] { return Array.from({ length: this.localIdCount }, (_, index) => this.getLocalId(index)); }
  private getCompactLocalId(index: number): number {
    switch (index) {
      case 0: return this.localId0;
      case 1: return this.localId1;
      case 2: return this.localId2;
      case 3: return this.localId3;
      default: return this.overflowLocalIds![index - ItemAddress.inlineLocalIdCapacity];
    }
  }
  private static tryParseHexField(value: string, start: number, length: number): number | null {
    if (length <= 0) return null;
    let result = 0;
    for (let index = start; index < start + length; index++) {
      const character = value.charCodeAt(index);
      const digit = character >= 48 && character <= 57 ? character - 48
        : character >= 65 && character <= 70 ? character - 65 + 10 : character >= 97 && character <= 102 ? character - 97 + 10 : -1;
      if (digit < 0 || result > Math.floor((0xffffffff - digit) / 16)) return null;
      result = result * 16 + digit;
    }
    return result;
  }
  getNumberOfFields(): number { return this.fieldCount; }
  setAccessAreaToDatablock(number: number): void { this.accessArea = (number & 0xffff) + 0x8a0e0000; }
  getSerializedLength(omitSymbolCrc = false): number {
    let length = S7p.getUInt32VlqLength(omitSymbolCrc ? 0 : this.symbolCrc)
      + S7p.getUInt32VlqLength(this.accessArea) + S7p.getUInt32VlqLength(this.localIdCount + 1)
      + S7p.getUInt32VlqLength(this.accessSubArea);
    for (let index = 0; index < this.localIdCount; index++) length += S7p.getUInt32VlqLength(this.getLocalId(index));
    return length;
  }
  serialize(buffer: Writer, omitSymbolCrc = false): number {
    const start = buffer.length; this.encode(buffer, omitSymbolCrc); return buffer.length - start;
  }
  toString(): string {
    let text = '<ItemAddress>' + EOL + '<SymbolCrc>' + this.symbolCrc + '</SymbolCrc>' + EOL
      + '<AccessArea>' + this.accessArea + '</AccessArea>' + EOL + '<NumberOfIDs>' + (this.localIdCount + 1)
      + '</NumberOfIDs>' + EOL + '<AccessSubArea>' + this.accessSubArea + '</AccessSubArea>' + EOL;
    for (let index = 0; index < this.localIdCount; index++) text += '<LIDvalue>' + this.getLocalId(index) + '</LIDvalue>' + EOL;
    return text + '</ItemAddress>' + EOL;
  }
  get fieldCount(): number { return 4 + this.localIdCount; }
  encode(w = new Writer(), omitSymbolCrc = false): Writer {
    w.vlq(omitSymbolCrc ? 0 : this.symbolCrc).vlq(this.accessArea).vlq(this.localIdCount + 1).vlq(this.accessSubArea);
    for (let index = 0; index < this.localIdCount; index++) w.vlq(this.getLocalId(index));
    return w;
  }
}
