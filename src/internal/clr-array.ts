// Native equivalent of the dimension check made by CLR new T[uintCount].
import { requireClrReference } from './clr-reference.js';

export function throwClrIndexOutOfRange(): never {
  throw Object.assign(new RangeError('Index was outside the bounds of the array.'), { name: 'IndexOutOfRangeException' });
}

export function readClrArrayElement<T>(array: ArrayLike<T> | null | undefined, index: number): T {
  const values = requireClrReference(array);
  if (!Number.isInteger(index) || index < 0 || index >= values.length) throwClrIndexOutOfRange();
  return values[index];
}

/** IReadOnlyList indexing uses its collection guard, including CLR arrays. */
export function readClrListElement<T>(list: ArrayLike<T> | null | undefined, index: number): T {
  const values = requireClrReference(list);
  if (!Number.isInteger(index) || index < 0 || index >= values.length) throw Object.assign(
    new RangeError("Index was out of range. Must be non-negative and less than the size of the collection. (Parameter 'index')"),
    { name: 'ArgumentOutOfRangeException', paramName: 'index', actualValue: null });
  return values[index];
}

export function ensureClrArrayLength(count: number): void {
  if (count > 0x7fffffff) {
    const error = new RangeError('Arithmetic operation resulted in an overflow.');
    error.name = 'OverflowException'; throw error;
  }
}
