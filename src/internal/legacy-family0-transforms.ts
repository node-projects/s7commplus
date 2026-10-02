// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { Monolith9, Monolith10 } from './legacy-monoliths/index.js';
import { Transform1Data, SharedData } from './legacy-monoliths/data.js';
import { Transform12Data, BlobReader } from './legacy-monoliths/transform12-data.js';
import { BigIntAddition, BigIntSubtraction, BigIntMultiplication, BigIntSquare } from './legacy-bigint.js';


export class Transform12 {
  static readonly contextSize = 4 * 894;
  static execute(context: Uint8Array, index: number, count: number): void {
    if (count === 0) return;
    if (context.length < this.contextSize) throw new RangeError('Transform12 context too short');
    const metadata = BlobReader.transform12Metadata;
    for (let i = 0; i < count; i++) {
      const metadataDword = metadata.readUInt32LE((index + i) * 4);
      const dstIndex = ((metadataDword >>> 22) & 255) * 24;
      const dst = context.subarray(dstIndex);
      let intermediateIndex = (metadataDword >>> 11) & 0x3ff;
      const src = intermediateIndex < 256 ? context.subarray(intermediateIndex * 24) : Transform12Data.bigIntData.subarray((intermediateIndex - 256) * 24);
      intermediateIndex = metadataDword & 0x3ff;
      const src2 = intermediateIndex < 256 ? context.subarray(intermediateIndex * 24) : Transform12Data.bigIntData.subarray((intermediateIndex - 256) * 24);
      switch (metadataDword >>> 30) {
        case 0: BigIntMultiplication.execute(dst, src, src2); break;
        case 1: BigIntSquare.execute(dst, src); break;
        case 2: BigIntAddition.execute(dst, src, src2); break;
        default: BigIntSubtraction.execute(dst, src, src2); break;
      }
    }
  }
}

export class PreSeedTransform {
  static readonly sourceSize = 24;
  static readonly destinationSize = 60;
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < this.destinationSize || source.length < this.sourceSize) throw new RangeError('Pre-seed transform buffer too short');
    const workBuffer = Buffer.alloc(197 * 4);
    for (const [i, value] of Transform1Data.data.entries()) workBuffer.writeUInt32LE(value, i * 4);
    for (const [i, value] of [0x4f5bb379, 0x90ba725f, 0x36a4d7bb].entries()) workBuffer.writeUInt32LE(value, (194 + i) * 4);
    const monolith9Destination = Buffer.alloc(24);
    for (let i = 0; i < 3; i++) {
      workBuffer.set(source.subarray(i * 8, i * 8 + 8), 192 * 4);
      Monolith9.execute(monolith9Destination, workBuffer);
      const dstCopyLength = i < 2 ? 24 : 12;
      destination.set(monolith9Destination.subarray(0, dstCopyLength), i * 24);
    }
  }
}

export class KeyDerivationTransform {
  static readonly sourceSize = 60;
  static readonly destinationSize = 48;
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < this.destinationSize || source.length < this.sourceSize) throw new RangeError('Key derivation transform buffer too short');
    const buffer1 = Buffer.alloc(96), buffer2 = Buffer.alloc(197 * 4);
    buffer1.writeUInt32LE(0xffffffff, 0); buffer1.writeUInt32LE(0xffffffff, 4); buffer1.writeUInt32LE(0xffff, 8);
    buffer1.set(source.subarray(0, 60), 12);
    Monolith10.execute(buffer2, buffer1);
    const monolith9Destination = Buffer.alloc(24);
    for (let i = 0; i < 6; i++) {
      buffer2.writeUInt32LE(SharedData.data[i * 2], 192 * 4);
      buffer2.writeUInt32LE(SharedData.data[i * 2 + 1], 193 * 4);
      for (let j = 0; j < 3; j++) buffer2.writeUInt32LE(SharedData.data[18 + i * 3 + j], (194 + j) * 4);
      Monolith9.execute(monolith9Destination, buffer2);
      destination.set(monolith9Destination.subarray(0, 8), i * 8);
      if (i === 2) { buffer1.fill(0, 0, 12); Monolith10.execute(buffer2, buffer1); }
    }
  }
}

export class Transform13 {
  static readonly sourceSize = 60;
  static readonly destinationSize = 60;
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < 60 || source.length < 60) throw new RangeError('Transform13 buffer too short');
    const monolith10Mask = Buffer.alloc(72); monolith10Mask.fill(255, 0, 10);
    monolith10Mask.set(source.subarray(0, 60), 12);
    const monolith10Destination = Buffer.alloc(197 * 4), monolith9Destination = Buffer.alloc(24);
    Monolith10.execute(monolith10Destination, monolith10Mask);
    for (let i = 6; i < 9; i++) {
      monolith10Destination.writeUInt32LE(SharedData.data[i * 2], 192 * 4);
      monolith10Destination.writeUInt32LE(SharedData.data[i * 2 + 1], 193 * 4);
      for (const [j, magic] of [0x4f5bb379, 0x90ba725f, 0x36a4d7bb].entries()) monolith10Destination.writeUInt32LE(magic, (194 + j) * 4);
      Monolith9.execute(monolith9Destination, monolith10Destination);
      destination.set(monolith9Destination.subarray(0, i < 8 ? 24 : 12), 24 * (i - 6));
      if (i === 7) { monolith10Mask.fill(0, 0, 12); Monolith10.execute(monolith10Destination, monolith10Mask); }
    }
  }
}

function view(bytes: Uint8Array): DataView { return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); }

export class LutGenerator {
  static readonly sourceSize = 16;
  static readonly destinationSize = 4096;
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (destination.length < this.destinationSize || source.length < this.sourceSize) throw new RangeError('Lookup generation requires 4096 destination bytes and 16 source bytes');
    destination.fill(0, 0, 16); destination.set(source.subarray(0, 16), 16);
    const dst = view(destination);
    for (let i = 1; i < 128; i *= 2) {
      const multiplicandLow = dst.getBigUint64(i * 16, true);
      const multiplicandHigh = dst.getBigUint64(i * 16 + 8, true);
      let productLow = BigInt.asUintN(64, multiplicandLow << 1n);
      const productHigh = BigInt.asUintN(64, (multiplicandHigh << 1n) | (multiplicandLow >> 63n));
      if ((multiplicandHigh >> 63n) !== 0n) productLow ^= 0x0100008005n;
      const productIndex = i * 2;
      dst.setBigUint64(productIndex * 16, productLow, true);
      dst.setBigUint64(productIndex * 16 + 8, productHigh, true);
      for (let j = 1; j < productIndex; j++) {
        dst.setBigUint64((productIndex + j) * 16, dst.getBigUint64(j * 16, true) ^ productLow, true);
        dst.setBigUint64((productIndex + j) * 16 + 8, dst.getBigUint64(j * 16 + 8, true) ^ productHigh, true);
      }
    }
  }
}

export class ChecksumTransform {
  static readonly keySize = 16;
  static readonly destinationSize = 16;
  static readonly lookupTableSize = LutGenerator.destinationSize;
  static execute(destination: Uint8Array, key: Uint8Array, lookupTable: Uint8Array): void {
    if (destination.length < 16 || key.length < 16 || lookupTable.length < this.lookupTableSize) throw new RangeError('Checksum requires 16 destination/key bytes and a 4096-byte lookup table');
    const workBuffer = new Uint32Array(8), keyDwords = view(key), lutDwords = view(lookupTable);
    for (let i = 24; i > 0; i -= 8) {
      for (let j = 0; j < 4; j++) {
        const lutIndex = ((keyDwords.getUint32(j * 4, true) >>> i) & 255) << 2;
        this.xor128(workBuffer.subarray(j), lutDwords, lutIndex);
      }
      for (let j = 7; j >= 1; j--) workBuffer[j] = (workBuffer[j - 1] >>> 24) | (workBuffer[j] << 8);
      workBuffer[0] <<= 8;
    }
    for (let i = 0; i < 4; i++) this.xor128(workBuffer.subarray(i), lutDwords, (keyDwords.getUint32(i * 4, true) & 255) << 2);
    const dst = view(destination);
    const temp = (((workBuffer[7] >>> 13) ^ workBuffer[7]) >>> 17) ^ workBuffer[4] ^ workBuffer[7];
    dst.setUint32(0, (((temp << 13) ^ temp) << 2) ^ workBuffer[0] ^ temp, true);
    dst.setUint32(4, (((temp >>> 13) ^ temp) >>> 17) ^ (((workBuffer[5] << 13) ^ workBuffer[5]) << 2) ^ workBuffer[1] ^ temp ^ workBuffer[5], true);
    dst.setUint32(8, (((workBuffer[5] >>> 13) ^ workBuffer[5]) >>> 17) ^ (((workBuffer[6] << 13) ^ workBuffer[6]) << 2) ^ workBuffer[2] ^ workBuffer[5] ^ workBuffer[6], true);
    dst.setUint32(12, (((workBuffer[6] >>> 13) ^ workBuffer[6]) >>> 17) ^ (((workBuffer[7] << 13) ^ workBuffer[7]) << 2) ^ workBuffer[3] ^ workBuffer[6] ^ workBuffer[7], true);
  }
  private static xor128(destinationSource: Uint32Array, xorB: DataView, offset: number): void {
    for (let i = 0; i < 4; i++) destinationSource[i] ^= xorB.getUint32((offset + i) * 4, true);
  }
}



