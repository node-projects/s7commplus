// ReadTags/WriteTags from ClientApi/PlcTags.cs. LGPL-3.0-or-later.
import type { ItemAddress } from '../address.js';
import type { PValue } from '../core/p-value.js';
import type { PlcTag } from './plc-tag.js';
export interface PlcTagValueSession {
  readValues(addresses: ItemAddress[]): Promise<{ result: number; values: unknown[]; errors: bigint[] }>;
  writeValues(addresses: ItemAddress[], values: PValue[]): Promise<{ result: number; errors: bigint[] }>;
}
export class PlcTagOperations {
  static async readTags(session: PlcTagValueSession, plcTags: Iterable<PlcTag>): Promise<number> {
    const tags = [...plcTags], readlist = tags.map(tag => tag.address);
    const { result, values, errors } = await session.readValues(readlist);
    if (result === 0) {
      for (let index = 0; index < tags.length; index++) {
        if (index >= values.length || index >= errors.length) throw new RangeError('Incomplete tag read results');
        tags[index].processReadResult(values[index], errors[index]);
      }
    }
    return result;
  }
  static async writeTags(session: PlcTagValueSession, plcTags: Iterable<PlcTag>): Promise<number> {
    const tags = [...plcTags], writelist = tags.map(tag => tag.address), values = tags.map(tag => tag.getWriteValue());
    const { result, errors } = await session.writeValues(writelist, values);
    if (result === 0) {
      for (let index = 0; index < tags.length; index++) {
        if (index >= errors.length) throw new RangeError('Incomplete tag write results');
        tags[index].processWriteResult(errors[index]);
      }
    }
    return result;
  }
}
