// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
const carry = (a: number, b: number) => (a >>> 0) < (b >>> 0) ? 1 : 0;
function words(source: Uint8Array, count: number): Uint32Array {
  if (source.length < count * 4) throw new RangeError('Integer buffer too short');
  const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
  return Uint32Array.from({ length: count }, (_, i) => view.getUint32(i * 4, true));
}
function writeWords(destination: Uint8Array, source: Uint32Array): void {
  if (destination.length < source.length * 4) throw new RangeError('Integer destination too short');
  const view = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
  source.forEach((v, i) => view.setUint32(i * 4, v, true));
}
export class BigIntOperations {
  static readonly prepareDestinationSize = 20;
  static readonly prepareSourceSize = 24;
  static readonly finalizeDestinationSize = 24;
  static readonly finalizeSourceSize = 20;
  static prepare(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < 20) throw new RangeError('Prepare destination too short');
    const src = words(source, 6), dst = new Uint32Array(5);
    let temp0 = src[0], temp1 = ((src[1] << 26) + (temp0 >>> 2)) >>> 0;
    dst[0] = temp1;
    temp1 = ((carry(temp1, temp0) >>> 2) + (src[1] >>> 6)) >>> 0;
    temp0 = (Math.imul(src[2], 0x400000) + temp1) >>> 0; dst[1] = temp0;
    temp1 = (carry(temp0, temp1) + (src[2] >>> 10)) >>> 0;
    temp0 = (Math.imul(src[3], 0x40000) + temp1) >>> 0; dst[2] = temp0;
    temp1 = (carry(temp0, temp1) + (src[3] >>> 14)) >>> 0;
    temp0 = (Math.imul(src[4], 0x4000) + temp1) >>> 0; dst[3] = temp0;
    temp1 = (carry(temp0, temp1) + (src[4] >>> 18)) >>> 0;
    temp0 = (Math.imul(src[5], 0x400) + temp1) >>> 0; dst[4] = temp0;
    temp0 = Math.imul(carry(temp0, temp1) + (src[5] >>> 22), 47) >>> 0;
    if (temp0 !== 0) {
      dst[0] += temp0; dst[1] += carry(dst[0], temp0);
      temp0 = carry(dst[1], carry(dst[0], temp0)); dst[2] += temp0;
      temp0 = carry(dst[2], temp0); dst[3] += temp0;
      temp0 = carry(dst[3], temp0); dst[4] += temp0;
      dst[0] += carry(dst[4], temp0) * 47;
    }
    writeWords(destination, dst);
  }
  static finalize(destination: Uint8Array, source: Uint8Array): void {
    if (source.length === 0) throw new RangeError('Source cannot be empty');
    const realSource = Buffer.alloc(20); realSource.set(source.subarray(0, 20));
    const src = words(realSource, 5), dst = new Uint32Array(6);
    dst[0] = (src[0] & 0xfffffff) << 2;
    dst[1] = ((src[1] << 6) | (src[0] >>> 26)) & 0x3ffffffc;
    dst[2] = ((src[2] << 10) | (src[1] >>> 22)) & 0x3ffffffc;
    dst[3] = ((src[2] >>> 18) | (src[3] << 14)) & 0x3ffffffc;
    dst[4] = ((src[4] << 18) | (src[3] >>> 14)) & 0x3ffffffc;
    dst[5] = (src[4] >>> 10) & 0x3ffffc;
    writeWords(destination, dst);
  }
  static prepareFinalize(destinationSource: Uint8Array): void {
    const dst = words(destinationSource, 6);
    let temp0 = (Math.imul(dst[1], 0x4000000) + (dst[0] >>> 2)) >>> 0;
    let temp1 = (carry(temp0, dst[0] >>> 2) + (dst[1] >>> 6)) >>> 0;
    let temp2 = (Math.imul(dst[2], 0x400000) + temp1) >>> 0;
    temp1 = (carry(temp2, temp1) + (dst[2] >>> 10)) >>> 0;
    let temp3 = (Math.imul(dst[3], 0x40000) + temp1) >>> 0;
    temp1 = (carry(temp3, temp1) + (dst[3] >>> 14)) >>> 0;
    let temp4 = (Math.imul(dst[4], 0x4000) + temp1) >>> 0;
    temp1 = (carry(temp4, temp1) + (dst[4] >>> 18)) >>> 0;
    let temp5 = (Math.imul(dst[5], 0x400) + temp1) >>> 0;
    temp1 = Math.imul(carry(temp5, temp1) + (dst[5] >>> 22), 47) >>> 0;
    if (temp1 !== 0) {
      let temp6 = carry(temp0 + temp1, temp1);
      temp2 = (temp2 + temp6) >>> 0; temp6 = carry(temp2, temp6);
      temp3 = (temp3 + temp6) >>> 0; temp6 = carry(temp3, temp6);
      temp4 = (temp4 + temp6) >>> 0; temp6 = carry(temp4, temp6);
      temp5 = (temp5 + temp6) >>> 0;
      temp0 = (temp0 + temp1 + carry(temp5, temp6) * 47) >>> 0;
    }
    dst[0] = (temp0 & 0xfffffff) << 2;
    dst[1] = ((temp2 << 6) | (temp0 >>> 26)) & 0x3ffffffc;
    dst[2] = ((temp3 << 10) | (temp2 >>> 22)) & 0x3ffffffc;
    dst[3] = ((temp4 << 14) | (temp3 >>> 18)) & 0x3ffffffc;
    dst[4] = ((temp5 << 18) | (temp4 >>> 14)) & 0x3ffffffc;
    dst[5] = (temp5 >>> 10) & 0x3ffffc;
    writeWords(destinationSource, dst);
  }
  static rotateRight30(destination: Uint8Array): void {
    const dst = words(destination, 6); dst[5] = dst[4] >>> 30;
    for (let i = 4; i > 0; i--) dst[i] = (dst[i - 1] >>> 30) | (dst[i] << 2);
    dst[0] <<= 2; writeWords(destination, dst);
  }
  static rotateLeft31(destination: Uint8Array): void {
    const dst = words(destination, 4), first = dst[0];
    for (let i = 0; i < 3; i++) dst[i] = (dst[i + 1] << 31) | (dst[i] >>> 1);
    dst[3] = (dst[3] >>> 1) ^ (-((first & 1) !== 0 ? 1 : 0) & 0xe1000000);
    writeWords(destination, dst);
  }
}

function readInteger(source: Uint8Array): bigint {
  let value = 0n;
  for (let i = source.length - 1; i >= 0; i--) value = (value << 8n) | BigInt(source[i]);
  return value;
}
function integerBytes(value: bigint): Buffer {
  const bytes: number[] = [];
  do { bytes.push(Number(value & 255n)); value >>= 8n; } while (value > 0n);
  return Buffer.from(bytes);
}
function prepareInteger(source: Uint8Array): bigint {
  const buffer = Buffer.alloc(20); BigIntOperations.prepare(buffer, source); return readInteger(buffer);
}
export class BigIntegerCompressor {
  static compress(integerBuffer: Uint8Array): { needsCompression: boolean; length: number } {
    let length = integerBuffer.length;
    if (length > 20) {
      const overflowInt = readInteger(integerBuffer.subarray(20));
      const compressedProduct = readInteger(integerBuffer.subarray(0, 20));
      const product = integerBytes(overflowInt * 47n + compressedProduct);
      integerBuffer.set(product); length = product.length;
    }
    return { needsCompression: length > 20, length };
  }
  static finalCompress(integerBuffer: Uint8Array): void {
    if (integerBuffer.length <= 20) throw new RangeError('Integer does not need compression');
    const view = new DataView(integerBuffer.buffer, integerBuffer.byteOffset, integerBuffer.byteLength);
    view.setUint32(0, view.getUint32(0, true) + 47, true);
  }
}
export class BigIntAddition {
  static readonly destinationSize = 24;
  static readonly source1Size = 24;
  static readonly source2Size = 24;
  static execute(destination: Uint8Array, source1: Uint8Array, source2: Uint8Array): void {
    if (destination.length < 24) throw new RangeError('Addition destination too short');
    const sumBuffer = integerBytes(prepareInteger(source1) + prepareInteger(source2));
    if (sumBuffer.length > 20) {
      const sum = new DataView(sumBuffer.buffer, sumBuffer.byteOffset, sumBuffer.byteLength);
      sum.setUint32(0, sum.getUint32(0, true) + 47, true);
      let carryValue = sum.getUint32(0, true) < 47 ? 1 : 0;
      if (carryValue !== 0) {
        for (let i = 1; i < 4; i++) {
          sum.setUint32(i * 4, sum.getUint32(i * 4, true) + carryValue, true);
          carryValue = sum.getUint32(i * 4, true) < carryValue ? 1 : 0;
        }
        if (carryValue !== 0) sum.setUint32(0, sum.getUint32(0, true) + 94, true);
      }
    }
    BigIntOperations.finalize(destination, sumBuffer);
  }
}
export class BigIntSubtraction {
  static readonly destinationSize = 24;
  static readonly minuendSize = 24;
  static readonly subtrahendSize = 24;
  static execute(destination: Uint8Array, minuend: Uint8Array, subtrahend: Uint8Array): void {
    if (destination.length < 24) throw new RangeError('Subtraction destination too short');
    let difference = prepareInteger(minuend) - prepareInteger(subtrahend);
    if (difference < 0n) difference -= 47n;
    // Preserve the upstream sign extension and truncation to 20 bytes.
    BigIntOperations.finalize(destination, integerBytes(BigInt.asUintN(160, difference)));
  }
}
function finalizeProduct(destination: Uint8Array, product: bigint): void {
  const buffer = integerBytes(product);
  let compressed = BigIntegerCompressor.compress(buffer);
  if (compressed.needsCompression) {
    compressed = BigIntegerCompressor.compress(buffer.subarray(0, compressed.length));
    if (compressed.needsCompression) BigIntegerCompressor.finalCompress(buffer.subarray(0, compressed.length));
  }
  BigIntOperations.finalize(destination, buffer.subarray(0, compressed.length));
}
export class BigIntMultiplication {
  static readonly destinationSize = 24;
  static readonly source1Size = 24;
  static readonly source2Size = 24;
  static execute(destination: Uint8Array, source1: Uint8Array, source2: Uint8Array): void {
    if (destination.length < 24) throw new RangeError('Multiplication destination too short');
    finalizeProduct(destination, prepareInteger(source1) * prepareInteger(source2));
  }
}
export class BigIntSquare {
  static readonly destinationSize = 24;
  static readonly sourceSize = 24;
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < 24) throw new RangeError('Square destination too short');
    finalizeProduct(destination, prepareInteger(source) ** 2n);
  }
}
