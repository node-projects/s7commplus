// Port of Core/GetMultiVariablesReadResponse.cs. LGPL-3.0-or-later.
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import { S7Consts } from '../net/errors.js';
import type { PValue as WireValue } from '../values.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import { PValue } from './p-value.js';
import './primitive-values.js';
import './descriptor-values.js';
import './time-values.js';
import './blob-values.js';
import './struct-values.js';

/** Decode directly into the disjoint staging range assigned to each batch. */
export class GetMultiVariablesReadResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  protocolVersion = 0;
  readonly functionCode = Functioncode.GetMultiVariables;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;

  static readHeader(pdu: Reader): GetMultiVariablesReadResponse | null {
    if (pdu.remaining < 11) return null;
    const version = pdu.u8(), opcode = pdu.u8();
    pdu.u16();
    const fn = pdu.u16();
    pdu.u16();
    const sequence = pdu.u16(), flags = pdu.u8();
    if (opcode !== Opcode.Response || fn !== Functioncode.GetMultiVariables) return null;
    const response = new GetMultiVariablesReadResponse();
    response.protocolVersion = version;
    response.sequenceNumber = sequence;
    response.transportFlags = flags;
    return response;
  }

  readItems(pdu: Reader, values: (WireValue | null)[], errors: bigint[], start: number, count: number): number {
    if (!Number.isInteger(start) || !Number.isInteger(count) || start < 0 || count < 0
      || start > values.length - count || start > errors.length - count) throw new RangeError('count');
    this.returnValue = pdu.vlq(64);
    for (let item = pdu.count(); item !== 0; item = pdu.count()) {
      const index = start + item - 1;
      if (item > count || values[index] != null) return S7Consts.errIsoInvalidPDU;
      values[index] = PValue.deserialize(pdu);
      errors[index] = 0n;
    }
    let seenErrors: Set<number> | undefined;
    for (let item = pdu.count(); item !== 0; item = pdu.count()) {
      if (item > count || seenErrors?.has(item)) return S7Consts.errIsoInvalidPDU;
      (seenErrors ??= new Set<number>()).add(item);
      errors[start + item - 1] = pdu.vlq(64);
    }
    if (this.withIntegrityId) this.integrityId = pdu.count();
    return 0;
  }
}
