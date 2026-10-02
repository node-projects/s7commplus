// Non-list S7p.DecodeObject semantics used by session responses. LGPL-3.0-or-later.
import { Reader } from '../binary.js';
import { PObject } from './p-object.js';
import { S7p } from './s7p.js';

/** A supplied object receives children; a null object receives the first header.
 * Like C#, consumes the terminating marker and excludes value bytes from count. */
export function decodeResponseObject(buffer: Reader, object: PObject | null = null, depth = 0): { object: PObject | null; count: number } {
  const decoded = S7p.decodeObject(buffer, object, false, depth);
  return { object: decoded.value, count: decoded.length };
}
