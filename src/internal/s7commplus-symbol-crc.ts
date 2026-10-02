// Port of Internal/S7CommPlusSymbolCrc.cs. Copyright (C) DotNetProjects. LGPL-3.0-or-later.
import { Softdatatype } from '../constants.js';

export class SymbolCrcPathSegment {
  private constructor(
    readonly memberName: string,
    readonly softdatatype: number,
    readonly isArray: boolean,
    readonly elementSoftdatatype: number,
    readonly lowerBound: number,
  ) {}

  static member(memberName: string | null, softdatatype: number): SymbolCrcPathSegment {
    return new SymbolCrcPathSegment(memberName ?? '', softdatatype, false, 0, 0);
  }
  static array(memberName: string | null, elementSoftdatatype: number, lowerBound: number): SymbolCrcPathSegment {
    return new SymbolCrcPathSegment(memberName ?? '', Softdatatype.S7COMMP_SOFTDATATYPE_ARRAY, true, elementSoftdatatype, lowerBound);
  }
}

const polynomial = 0xf4acfb13;
const arrayTypeCode = 0x10;
const structChildDelimiter = 0x89;

function createTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < table.length; i++) {
    let crc = i << 24;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x80000000) !== 0 ? (crc << 1) ^ polynomial : crc << 1;
    }
    table[i] = crc >>> 0;
  }
  return table;
}

const table = createTable();

class Crc32 {
  private state = 0;
  get value(): number { return this.state; }
  updateString(value: string | null): void {
    const bytes = Buffer.from(value ?? '', 'utf8');
    for (let i = 0; i < bytes.length; i++) this.updateByte(bytes[i]);
  }
  updateInt32LittleEndian(value: number): void {
    this.updateByte(value & 0xff);
    this.updateByte((value >> 8) & 0xff);
    this.updateByte((value >> 16) & 0xff);
    this.updateByte((value >> 24) & 0xff);
  }
  updateUInt32LittleEndian(value: number): void {
    this.updateByte(value & 0xff);
    this.updateByte((value >>> 8) & 0xff);
    this.updateByte((value >>> 16) & 0xff);
    this.updateByte((value >>> 24) & 0xff);
  }
  updateByte(value: number): void {
    this.state = (table[(value ^ (this.state >>> 24)) & 0xff] ^ (this.state << 8)) >>> 0;
  }
}

export class S7CommPlusSymbolCrc {
  static readonly PathSegment = SymbolCrcPathSegment;

  static computeItemCrc(memberName: string | null, softdatatype: number): number {
    return this.finalizeItemCrc(this.memberInnerCrc(memberName, this.mapSoftdatatypeToTypeCode(softdatatype)));
  }
  static computeArrayItemCrc(memberName: string | null, elementSoftdatatype: number, lowerBound: number): number {
    return this.finalizeItemCrc(this.memberInnerCrc(memberName, arrayTypeCode, this.mapSoftdatatypeToTypeCode(elementSoftdatatype), lowerBound));
  }
  static computeFromSegments(pathSegments: readonly SymbolCrcPathSegment[] | null): number {
    if (pathSegments === null || pathSegments.length === 0) return 0;
    if (pathSegments.length === 1) {
      const segment = pathSegments[0];
      return segment.isArray
        ? this.computeArrayItemCrc(segment.memberName, segment.elementSoftdatatype, segment.lowerBound)
        : this.computeItemCrc(segment.memberName, segment.softdatatype);
    }
    const crc = new Crc32();
    crc.updateUInt32LittleEndian(this.segmentInnerCrc(pathSegments[0]));
    for (let i = 1; i < pathSegments.length; i++) {
      crc.updateByte(structChildDelimiter);
      crc.updateUInt32LittleEndian(this.segmentInnerCrc(pathSegments[i]));
    }
    return crc.value;
  }
  private static segmentInnerCrc(segment: SymbolCrcPathSegment): number {
    return segment.isArray
      ? this.memberInnerCrc(segment.memberName, arrayTypeCode, this.mapSoftdatatypeToTypeCode(segment.elementSoftdatatype), segment.lowerBound)
      : this.memberInnerCrc(segment.memberName, this.mapSoftdatatypeToTypeCode(segment.softdatatype));
  }
  private static memberInnerCrc(memberName: string | null, typeCode: number, elementTypeCode?: number, lowerBound = 0): number {
    const crc = new Crc32();
    crc.updateString(memberName);
    crc.updateByte(typeCode);
    if (elementTypeCode !== undefined) {
      crc.updateByte(elementTypeCode);
      crc.updateInt32LittleEndian(lowerBound);
    }
    return crc.value;
  }
  private static finalizeItemCrc(innerCrc: number): number {
    const crc = new Crc32();
    crc.updateUInt32LittleEndian(innerCrc);
    return crc.value;
  }
  private static mapSoftdatatypeToTypeCode(softdatatype: number): number {
    switch (softdatatype) {
      case Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL:
        return Softdatatype.S7COMMP_SOFTDATATYPE_BOOL;
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMIDENT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTANY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTATT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_FOLDER:
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMAID:
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMLINK:
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTHWINT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNRID:
        return Softdatatype.S7COMMP_SOFTDATATYPE_DWORD;
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWANY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIOSYSTEM:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDPMASTER:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDEVICE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDPSLAVE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIO:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWMODULE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWSUBMODULE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWHSC:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWPWM:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWPTO:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWINTERFACE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIEPORT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNANY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNPRG:
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNOUC:
        return Softdatatype.S7COMMP_SOFTDATATYPE_WORD;
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBANY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBDELAY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBTOD:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBCYCLIC:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBATT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBPCYCLE:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBHWINT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBDIAG:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBTIMEERROR:
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBSTARTUP:
        return Softdatatype.S7COMMP_SOFTDATATYPE_INT;
      case Softdatatype.S7COMMP_SOFTDATATYPE_PORT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_RTM:
      case Softdatatype.S7COMMP_SOFTDATATYPE_PIP:
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBANY:
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBWWW:
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBDYN:
        return Softdatatype.S7COMMP_SOFTDATATYPE_UINT;
      default:
        return softdatatype & 0xff;
    }
  }
}
