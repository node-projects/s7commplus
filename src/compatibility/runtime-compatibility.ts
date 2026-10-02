// Port of Compatibility/RuntimeCompatibility.cs. LGPL-3.0-or-later.
import { createHash, createHmac, randomFillSync } from 'node:crypto';
import { ordinalIgnoreCaseKey } from '../internal/string-compatibility.js';

export class RuntimeCompatibility {
  private constructor() {}
  static get tickCount64(): bigint { return process.hrtime.bigint() / 1000000n; }
  static get unixEpoch(): Date { return new Date(0); }
  static fillRandom(destination: Uint8Array): void { randomFillSync(destination); }
  static replaceOrdinalIgnoreCase(value: string, oldValue: string, newValue: string | null): string {
    if (!oldValue) throw new TypeError('The value to replace cannot be empty.');
    const oldKey = ordinalIgnoreCaseKey(oldValue);
    // Compare UTF-16 windows so searches for an individual surrogate retain
    // C# substring behavior even inside a case-mapped supplementary character.
    const indexOf = (start: number): number => {
      for (let position = start; position + oldValue.length <= value.length; position++)
        if (ordinalIgnoreCaseKey(value.slice(position, position + oldValue.length)) === oldKey) return position;
      return -1;
    };
    let startIndex = 0, matchIndex = indexOf(0);
    if (matchIndex < 0) return value;
    let builder = '';
    while (matchIndex >= 0) {
      builder += value.slice(startIndex, matchIndex) + (newValue ?? '');
      startIndex = matchIndex + oldValue.length;
      matchIndex = indexOf(startIndex);
    }
    return builder + value.slice(startIndex);
  }
  static toHexString(value: Uint8Array): string { return Buffer.from(value).toString('hex').toUpperCase(); }
  static fromHexString(value: string): Buffer {
    if (value == null) throw new TypeError('value is required');
    if (value.length % 2 !== 0) throw new RangeError('Hexadecimal text must contain an even number of characters.');
    const bytes = Buffer.alloc(value.length / 2);
    for (let index = 0; index < bytes.length; index++) {
      const pair = value.slice(index * 2, index * 2 + 2);
      // Convert.ToByte(pair, 16) also accepts a leading positive sign.
      if (!/^(?:[\da-f]{2}|\+[\da-f])$/i.test(pair)) throw new RangeError('Invalid hexadecimal text.');
      bytes[index] = parseInt(pair, 16);
    }
    return bytes;
  }
  static sha256(value: Uint8Array): Buffer { return createHash('sha256').update(value).digest(); }
  static hmacSha256(key: Uint8Array, value: Uint8Array, destination: Uint8Array): void {
    if (destination.length < 32) throw new RangeError('Destination is too short.');
    destination.set(createHmac('sha256', key).update(value).digest());
  }
  static splitAndTrim(value: string, separator: string): string[] {
    if (separator.length !== 1) throw new TypeError('separator must be one UTF-16 character');
    return value.split(separator).filter(part => part.length !== 0).map(part => part.replace(/^[\u0009-\u000d\u0085\p{Z}]+|[\u0009-\u000d\u0085\p{Z}]+$/gu, ''));
  }
  static waitAsync<T>(task: Promise<T>, signal?: AbortSignal): Promise<T>;
  static waitAsync<T>(task: Promise<T>, timeoutMilliseconds: number, signal?: AbortSignal): Promise<T>;
  static waitAsync<T>(task: Promise<T>, timeoutOrSignal?: number | AbortSignal, cancellationSignal?: AbortSignal): Promise<T> {
    const timeout = typeof timeoutOrSignal === 'number' ? timeoutOrSignal : -1;
    const signal = typeof timeoutOrSignal === 'number' ? cancellationSignal : timeoutOrSignal;
    if (!Number.isFinite(timeout) || timeout < -1 || timeout > 4294967294) return Promise.reject(new RangeError('Invalid timeout'));
    return new Promise<T>((resolve, reject) => {
      let complete = false, timer: ReturnType<typeof setTimeout> | undefined;
      const finish = (error: unknown, value?: T, failed = false) => {
        if (complete) return; complete = true; clearTimeout(timer); signal?.removeEventListener('abort', abort);
        if (failed) reject(error); else resolve(value!);
      };
      const abort = () => finish(signal!.reason, undefined, true);
      // Already-completed tasks take precedence over cancellation/zero timeout.
      task.then(value => finish(undefined, value), error => finish(error, undefined, true));
      signal?.addEventListener('abort', abort, { once: true });
      if (signal?.aborted) queueMicrotask(abort);
      if (timeout >= 0) {
        const deadline = performance.now() + timeout;
        const expire = () => {
          if (complete) return;
          const remaining = deadline - performance.now();
          if (remaining > 0) { timer = setTimeout(expire, Math.min(remaining, 2147483647)); return; }
          const error = new Error('The operation has timed out.'); error.name = 'TimeoutError'; finish(error, undefined, true);
        };
        timer = setTimeout(expire, Math.min(timeout, 2147483647));
      }
    });
  }
  static *chunk<T>(source: Iterable<T>, size: number): IterableIterator<T[]> {
    if (source == null) throw new TypeError('source is required');
    if (!Number.isInteger(size) || size <= 0) throw new RangeError('size must be positive');
    let chunk: T[] = [];
    for (const item of source) {
      chunk.push(item);
      if (chunk.length === size) { yield chunk; chunk = []; }
    }
    if (chunk.length > 0) yield chunk;
  }
}
