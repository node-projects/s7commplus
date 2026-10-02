// Port of Core/PVarnameList.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, ProtocolError } from '../binary.js';
import { EOL } from 'node:os';
import { S7p } from './s7p.js';

export class PVarnameList {
  toString(): string {
    return '<VarnameList>' + EOL + this.names!.map((name, i) => `<Name index="${i + 1}">${name}</Name>` + EOL).join('') + '</VarnameList>' + EOL;
  }
  names: string[] | null = null;

  deserialize(buffer: Reader): number {
    let ret = 0;
    this.names = [];
    let decodedLength = S7p.decodeUInt16(buffer);
    ret += decodedLength.length;
    let blockLength = decodedLength.value;
    let maxret = ret + blockLength;
    while (blockLength > 0) {
      if (maxret > buffer.buffer.length) throw new ProtocolError('Variable-name block length exceeds the available payload.');
      while (ret < maxret) {
        const positionBefore = buffer.offset;
        const nameLength = S7p.decodeByte(buffer);
        ret += nameLength.length;
        const name = S7p.decodeWString(buffer, nameLength.value);
        ret += name.length;
        this.names.push(name.value);
        ret += S7p.decodeByte(buffer).length;
        if (buffer.offset <= positionBefore) throw new ProtocolError('Variable-name parser made no progress.');
      }
      decodedLength = S7p.decodeUInt16(buffer);
      ret += decodedLength.length;
      blockLength = decodedLength.value;
      maxret = ret + blockLength;
    }
    return ret;
  }
}
