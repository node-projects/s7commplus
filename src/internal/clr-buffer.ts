import { EOL } from 'node:os';
import { requireClrArgument } from './clr-reference.js';

/** Buffer.BlockCopy from a CLR UInt16 array, with offsets/count in bytes. */
export function blockCopyUInt16(source: ArrayLike<number> | null, sourceOffset: number,
  destination: Uint8Array | null, destinationOffset: number, count: number): void {
  const src = requireClrArgument(source, 'src'), dst = requireClrArgument(destination, 'dst');
  for (const [parameter, value] of [['srcOffset', sourceOffset], ['dstOffset', destinationOffset], ['count', count]] as const) {
    if (value < 0) throw Object.assign(new RangeError(`${parameter} ('${value}') must be a non-negative value. (Parameter '${parameter}')${EOL}Actual value was ${value}.`),
      { name: 'ArgumentOutOfRangeException', paramName: parameter, actualValue: value });
  }
  if (sourceOffset > src.length * 2 - count || destinationOffset > dst.length - count) {
    throw Object.assign(new RangeError('Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.'),
      { name: 'ArgumentException' });
  }
  for (let index = 0; index < count; index++) {
    const byteOffset = sourceOffset + index;
    dst[destinationOffset + index] = (src[byteOffset >>> 1] >>> ((byteOffset & 1) * 8)) & 255;
  }
}
