// Port of S7CommPlusReadPipeline. LGPL-3.0-or-later.
import type { Reader } from '../binary.js';
import type { GetMultiVariablesRequest } from '../core/multi-variable-requests.js';
import { GetMultiVariablesReadResponse } from '../core/get-multi-variables-read-response.js';
import { S7Consts } from '../net/errors.js';
import type { PValue } from '../core/p-value.js';

type Reply = { result: number; pdu: Reader | null };
class PendingRead {
  request!: GetMultiVariablesRequest;
  start = 0;
  count = 0;
}
type Completed = Reply & { batch: PendingRead };

export class S7CommPlusReadPipeline {
  static async execute(depth: number, create: (start: number) => GetMultiVariablesRequest,
    send: (request: GetMultiVariablesRequest) => Promise<Reply>,
    validate: (request: GetMultiVariablesRequest, response: GetMultiVariablesReadResponse) => number,
    values: (PValue | null)[], errors: bigint[]): Promise<number> {
    // The session dispatcher owns the sequence-number map. Each promise retains
    // its original output range even when later requests finish first.
    const pending = new Map<number, Promise<Completed>>();
    let next = 0;
    while (next < values.length || pending.size > 0) {
      while (pending.size < depth && next < values.length) {
        const batch = new PendingRead();
        batch.start = next;
        batch.request = create(next);
        batch.count = batch.request.itemCount;
        pending.set(next, send(batch.request).then(reply => ({ ...reply, batch })));
        next += batch.count;
      }
      const { result, pdu, batch: { request, start, count } } = await Promise.race(pending.values());
      if (result !== 0) return result;
      if (!pdu) return S7Consts.errIsoInvalidPDU5;
      const response = GetMultiVariablesReadResponse.readHeader(pdu);
      if (!response || response.sequenceNumber !== request.sequenceNumber) return S7Consts.errIsoInvalidPDU5;
      response.withIntegrityId = request.withIntegrityId;
      const decoded = response.readItems(pdu, values, errors, start, count);
      if (decoded !== 0) return decoded;
      const checked = validate(request, response);
      if (checked !== 0) return checked;
      if (request.withIntegrityId && response.integrityId !== ((request.integrityId + request.sequenceNumber) >>> 0))
        return S7Consts.errIsoInvalidPDU;
      pending.delete(start);
    }
    return 0;
  }
}
