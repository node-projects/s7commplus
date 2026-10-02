// Port of S7CommPlusTisResultParser. LGPL-3.0-or-later.
import { S7CommPlusTisResultModel, S7CommPlusTisValueModel, S7CommPlusTisValueResult, S7CommPlusTisWatchPointResult } from '../tis-watch.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey } from './string-compatibility.js';
import { RuntimeCompatibility } from '../compatibility/runtime-compatibility.js';
import { requireClrReference } from './clr-reference.js';
export class S7CommPlusTisResultParser {
  static parse(result: Buffer | null, model: S7CommPlusTisResultModel | null): S7CommPlusTisWatchPointResult[] {
    const output: S7CommPlusTisWatchPointResult[] = [];
    if (!result || !model) return output;
    for (const entry of model.watchPoints) {
      const watchPoint = requireClrReference(entry);
      const rawWord = this.tryReadUInt32(result, watchPoint.rloOffset) ?? 0;
      const executed = rawWord !== 0;
      const rlo = executed ? (rawWord & 0x80000000) !== 0 : null;
      const executionCount = rawWord & 0x3fffffff;
      const values = watchPoint.values.map(value => this.parseValue(result, value));
      output.push(new S7CommPlusTisWatchPointResult(watchPoint.networkId, watchPoint.uid, watchPoint.pin,
        rlo, rawWord, executionCount, values));
    }
    return output;
  }
  private static parseValue(result: Buffer, model: S7CommPlusTisValueModel): S7CommPlusTisValueResult {
    requireClrReference(model);
    const length = Math.max(0, model.byteLength), raw = Buffer.alloc(length);
    // C# model offsets and lengths are Int32, including unchecked addition.
    if (model.valueOffset >= 0 && ((model.valueOffset + length) | 0) <= result.length) {
      // Array.Copy still validates the original Int32 index after the unchecked guard.
      if (model.valueOffset > result.length - length) throw Object.assign(new RangeError("Source array was not long enough. Check the source index, length, and the array's lower bounds. (Parameter 'sourceArray')"),
        { name: 'ArgumentException', paramName: 'sourceArray' });
      result.copy(raw, 0, model.valueOffset, model.valueOffset + length);
    }
    const validity = model.validityOffset >= 0 && model.validityOffset < result.length ? result[model.validityOffset] : null;
    const count = this.tryReadUInt16(result, model.validCountOffset);
    let boolValue = this.isBoolDataType(model.dataType) || (isNullOrWhiteSpace(model.dataType) && length === 1) ? raw.some(value => value !== 0) : null;
    if (boolValue !== null && model.invertBool) boolValue = !boolValue;
    return new S7CommPlusTisValueResult(model.networkId, model.uid, model.pin, model.dataType, raw, boolValue, validity, count);
  }
  private static isBoolDataType(type: string | null): boolean {
    if (isNullOrWhiteSpace(type)) return false;
    const decoded = ordinalIgnoreCaseKey(RuntimeCompatibility.replaceOrdinalIgnoreCase(type!, '&quot;', '"'));
    return decoded.includes('BOOL') || decoded.includes('BOOLEAN');
  }
  private static tryReadUInt32(data: Buffer, offset: number): number | null {
    if (offset < 0 || ((offset + 4) | 0) > data.length) return null;
    if (offset > data.length - 4) throw Object.assign(new RangeError('Specified argument was out of the range of valid values.'), { name: 'ArgumentOutOfRangeException' });
    return data.readUInt32BE(offset);
  }
  private static tryReadUInt16(data: Buffer, offset: number): number | null {
    if (offset < 0 || ((offset + 2) | 0) > data.length) return null;
    if (offset > data.length - 2) throw Object.assign(new RangeError('Specified argument was out of the range of valid values.'), { name: 'ArgumentOutOfRangeException' });
    return data.readUInt16BE(offset);
  }
}
