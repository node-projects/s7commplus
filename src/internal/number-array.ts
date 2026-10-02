/** V8's packed-double array storage can canonicalize NaN payload bits. An
 * accessor keeps the original Number available for lossless wire serialization. */
export function appendNumberPreservingNaN(array: number[], value: number): void {
  setNumberPreservingNaN(array, array.length, value);
}
export function setNumberPreservingNaN(array: unknown[], index: number, value: number): void {
  if (!Number.isNaN(value)) { array[index] = value; return; }
  let retained = value;
  Object.defineProperty(array, index, {
    get: () => retained, set: (next: number) => { retained = next; },
    enumerable: true, configurable: true,
  });
}
export function copyNumberArray(value: readonly number[], singlePrecision = false): number[] {
  const copy: number[] = [];
  for (let index = 0; index < value.length; index++)
    appendNumberPreservingNaN(copy, singlePrecision && !Number.isNaN(value[index]) ? Math.fround(value[index]) : value[index]);
  return singlePrecision ? retainSingleArray(copy)! : copy;
}

/** Preserve a Single parameter's storage conversion without quieting NaN bits. */
export function toSingle(value: number): number { return Number.isNaN(value) ? value : Math.fround(value); }

/** A CLR float[] retains its reference and rounds every existing element store. */
export function retainSingleArray(value: number[] | null): number[] | null {
  if (value === null) return null;
  for (let index = 0; index < value.length; index++) {
    let stored = toSingle(value[index]);
    Object.defineProperty(value, index, {
      get: () => stored, set: (next: number) => { stored = toSingle(next); },
      enumerable: true, configurable: true,
    });
  }
  return value;
}
