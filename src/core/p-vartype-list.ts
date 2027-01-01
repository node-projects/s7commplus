// Port of Core/PVartypeList.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, ProtocolError } from '../binary.js';
import { EOL } from 'node:os';
import { OffsetInfoType, POffsetInfoType } from './p-offset-info-type.js';
import { S7p } from './s7p.js';

export class PVartypeList {
  toString(): string {
    return '<VartypeList>' + EOL + '<FirstId>' + this.firstId + '</FirstId>' + EOL
      + this.elements!.map((e, i) => `<Element index="${i + 1}">` + EOL + e.toString() + '</Element>' + EOL).join('')
      + '</VartypeList>' + EOL;
  }
  elements: PVartypeListElement[] | null = null;
  firstId = 0;

  deserialize(buffer: Reader): number {
    let ret = 0;
    this.elements = [];
    let decodedLength = S7p.decodeUInt16(buffer);
    ret += decodedLength.length;
    let blockLength = decodedLength.value;
    let maxret = ret + blockLength;
    const firstId = S7p.decodeUInt32LE(buffer);
    ret += firstId.length;
    this.firstId = firstId.value;
    while (blockLength > 0) {
      if (maxret > buffer.buffer.length) throw new ProtocolError('Variable-type block length exceeds the available payload.');
      while (ret < maxret) {
        const positionBefore = buffer.offset;
        const element = new PVartypeListElement();
        ret += element.deserialize(buffer);
        this.elements.push(element);
        if (buffer.offset <= positionBefore) throw new ProtocolError('Variable-type parser made no progress.');
      }
      decodedLength = S7p.decodeUInt16(buffer);
      ret += decodedLength.length;
      blockLength = decodedLength.value;
      maxret = ret + blockLength;
    }
    return ret;
  }
}

export class PVartypeListElement {
  toString(): string {
    return '<VartypeListElement>' + EOL + '<LID>' + this.lid + '</LID>' + EOL
      + '<SymbolCRC>' + this.symbolCrc + '</SymbolCRC>' + EOL + '<AttributeFlags>' + this.attributeFlags + '</AttributeFlags>' + EOL
      + '<BitoffsetinfoFlags>' + this.bitoffsetinfoFlags + '</BitoffsetinfoFlags>' + EOL
      + '<OffsetInfoType>' + this.offsetInfoType!.toString() + '</OffsetInfoType>' + EOL + '</VartypeListElement>' + EOL;
  }
  lid = 0;
  symbolCrc = 0;
  softdatatype = 0;
  attributeFlags = 0;
  bitoffsetinfoFlags = 0;
  offsetInfoType: POffsetInfoType | null = null;

  getAttributeSection(): number { return (this.attributeFlags & 0x0070) >> 4; }
  getAttributeBitoffset(): number { return this.attributeFlags & 0x0007; }
  getBoolBitOffset(optimized: boolean): number {
    // Standard records carry separate positions even with the classic flag clear.
    if ((this.attributeFlags >> 12) === OffsetInfoType.Std)
      return optimized ? this.getBitoffsetinfoOptimizedBitoffset() : this.getBitoffsetinfoNonoptimizedBitoffset();
    return !optimized && this.getBitoffsetinfoFlagClassic() ? this.getBitoffsetinfoNonoptimizedBitoffset() : this.getAttributeBitoffset();
  }
  getAttributeFlagHmiVisible(): boolean { return (this.attributeFlags & 0x0800) !== 0; }
  getAttributeFlagHmiAccessible(): boolean { return (this.attributeFlags & 0x0200) !== 0; }
  getAttributeFlagOptimizedAccess(): boolean { return (this.attributeFlags & 0x0080) !== 0; }
  getAttributeFlagHmiReadonly(): boolean { return (this.attributeFlags & 0x0400) !== 0; }
  getBitoffsetinfoFlagRetain(): boolean { return (this.bitoffsetinfoFlags & 0x80) !== 0; }
  getBitoffsetinfoFlagClassic(): boolean { return (this.bitoffsetinfoFlags & 0x08) !== 0; }
  getBitoffsetinfoNonoptimizedBitoffset(): number { return (this.bitoffsetinfoFlags & 0x70) >> 4; }
  getBitoffsetinfoOptimizedBitoffset(): number { return this.bitoffsetinfoFlags & 0x07; }

  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.lid = S7p.decodeUInt32LE(buffer).value;
    this.symbolCrc = S7p.decodeUInt32LE(buffer).value;
    this.softdatatype = S7p.decodeByte(buffer).value;
    this.attributeFlags = S7p.decodeUInt16(buffer).value;
    const offsetInfoType = (this.attributeFlags & 0xf000) >> 12;
    this.bitoffsetinfoFlags = S7p.decodeByte(buffer).value;
    this.offsetInfoType = POffsetInfoType.deserialize(buffer, offsetInfoType);
    return buffer.offset - start;
  }
}
