// Aggregate tag operations from S7CommPlusClient.cs. LGPL-3.0-or-later.
import type { PlcTag } from '../client-api/plc-tag.js';
import { S7CommPlusBatchResult, S7CommPlusTagReadResult, S7CommPlusWriteResult } from '../results.js';
const missingError = 0xffffffffffffffffn;
export class AggregateTagOperations {
  static materialize(tags: Iterable<PlcTag>): PlcTag[] {
    if (tags == null) throw new TypeError('Tags are required');
    const result = [...tags];
    if (result.some(tag => tag == null)) throw new TypeError('Tag list cannot contain null entries.');
    return result;
  }
  static expandAggregateTags(tags: readonly PlcTag[]): readonly PlcTag[] {
    if (!tags.some(tag => tag.aggregateElements.length > 0)) return tags;
    return tags.flatMap(tag => tag.aggregateElements.length ? [...tag.aggregateElements] : [tag]);
  }
  static completeRead(tags: readonly PlcTag[], values: readonly unknown[], errors: readonly bigint[]): S7CommPlusBatchResult<S7CommPlusTagReadResult> {
    const items: S7CommPlusTagReadResult[] = []; let requestIndex = 0;
    for (const tag of tags) {
      let aggregateError = 0n;
      if (!tag.aggregateElements.length) {
        aggregateError = errors[requestIndex] ?? missingError;
        tag.processReadResult(values[requestIndex] ?? null, aggregateError); requestIndex++;
      } else {
        for (const element of tag.aggregateElements) {
          const error = errors[requestIndex] ?? missingError;
          element.processReadResult(values[requestIndex] ?? null, error);
          if (aggregateError === 0n && error !== 0n) aggregateError = error;
          requestIndex++;
        }
        tag.completeAggregateRead(aggregateError);
      }
      items.push(new S7CommPlusTagReadResult(tag, aggregateError));
    }
    return new S7CommPlusBatchResult(items);
  }
  static completeWrite(tags: readonly PlcTag[], errors: readonly bigint[]): S7CommPlusBatchResult<S7CommPlusWriteResult> {
    const items: S7CommPlusWriteResult[] = []; let requestIndex = 0;
    for (const tag of tags) {
      let aggregateError = 0n;
      if (!tag.aggregateElements.length) aggregateError = errors[requestIndex++] ?? missingError;
      else for (const element of tag.aggregateElements) {
        const error = errors[requestIndex++] ?? missingError; element.processWriteResult(error);
        if (aggregateError === 0n && error !== 0n) aggregateError = error;
      }
      tag.processWriteResult(aggregateError); items.push(new S7CommPlusWriteResult(tag.address, aggregateError));
    }
    return new S7CommPlusBatchResult(items);
  }
}
