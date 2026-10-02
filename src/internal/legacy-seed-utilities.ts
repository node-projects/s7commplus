// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { SeedConsts } from './legacy-seed-constants.js';
import { randomFillSync } from 'node:crypto';
import { HarpoAesCtr } from './legacy-aes.js';
import { KeyUtilities } from './legacy-crypto.js';
const u64 = (value: bigint) => BigInt.asUintN(64, value);
const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
export class HarpoSeedUtilities {
  static generateEncryptedSeed(destination: Uint8Array, publicKey: Uint8Array, challengeEncryptionKey: Uint8Array,
    fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    const startBytes = Buffer.alloc(72), aesKeyAndIv = Buffer.alloc(48);
    if (this.omsReverseRows(startBytes, publicKey, publicKey.subarray(32)) === 0) {
      const l1 = Buffer.alloc(32), v3 = Buffer.alloc(72), v4 = Buffer.alloc(72);
      do {
        fillRandom(l1); l1.reverse();
        this.seedFunction2(v3, SeedConsts.seed1, l1, 4);
        this.seedFunction2(v4, startBytes, l1, 4);
      } while (v3.readUInt32LE(64) === 1 || v4.readUInt32LE(64) === 1 || this.zeroCheck32(v4));
      destination.set(Buffer.from(v3.subarray(0, 32)).reverse());
      destination.set(Buffer.from(v3.subarray(32, 64)).reverse(), 32);
      KeyUtilities.deriveSeedEncryptionKeyAndIv(aesKeyAndIv, v4, destination);
      const aes = new HarpoAesCtr(aesKeyAndIv.subarray(0, 16));
      try {
        if (challengeEncryptionKey.length < 16 || destination.length < 96) throw new RangeError('Encrypted seed buffers too short');
        aes.init(aesKeyAndIv.subarray(32));
        aes.encryptCtr(challengeEncryptionKey.subarray(0, 16), destination.subarray(64));
        aes.calculateChecksum(destination.subarray(80, 96));
      } finally { aes.dispose(); aesKeyAndIv.fill(0); l1.fill(0); v3.fill(0); v4.fill(0); }
    }
  }
  static seedFunction2(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array, a4: number): void {
    if (view(a2).getUint32(64, true) === 1) { view(a1).setUint32(64, 1, true); return; }
    const v1 = Buffer.alloc(32), v2 = Buffer.alloc(32), v3 = Buffer.alloc(32), v4 = Buffer.alloc(128);
    const mask64SignBit = 1n << 63n, a3Qword = view(a3);
    let mask1 = mask64SignBit, v10 = 63;
    if (--a4 > -1) {
      let mask = mask1, v8 = a4;
      do {
        if ((a3Qword.getBigUint64(v8 * 8, true) & mask1) === 0n) {
          mask1 = mask >> 1n; mask = mask1;
          if (--v10 > -1) continue;
        }
        if (v10 > -1) break;
        a4--; v8--; mask1 = mask64SignBit; v10 = 63; mask = mask1;
      } while (v8 > -1);
    }
    if (a4 > -1) {
      let index = a4;
      do {
        if (v10 > -1) for (let i = v10; i >= 0; i--) {
          this.seedFunction3(v2, v3, v1, v2, v3, v1, v4);
          if ((a3Qword.getBigUint64(index * 8, true) & mask1) !== 0n) this.seedFunction4(v2, v3, v1, v2, v3, v1, a2, a2.subarray(32), v4);
          mask1 >>= 1n;
        }
        index--; v10 = 63; mask1 = mask64SignBit;
      } while (index + 1 > 0);
    }
    this.seedFunction5(a1, v2, v3, v1);
  }
  static pubKeyOp18(destination: Uint8Array, a2: Uint8Array, a3: Uint8Array): void {
    while ((destination[0] & 1) === 0) {
      this.pubKeyOp19(destination, 0n);
      let v2 = 0;
      if ((a2[0] & 1) !== 0) v2 = this.pubKeyOp8(a2, a2, a3);
      this.pubKeyOp19(a2, BigInt(v2));
    }
  }
  static pubKeyOp17(a1: Uint8Array, mask1: Uint8Array, a3: Uint8Array, mask2: Uint8Array): void {
    const v1 = Buffer.from(mask1.subarray(0, 32)), v2 = Buffer.from(a3.subarray(0, 32));
    const v3 = Buffer.from(mask2.subarray(0, 32)), v4 = Buffer.alloc(32);
    if ((this.seedMaskSub2(v2, mask2, 4) | 0) >= 0) this.pubKeyOp9(v2, v2, mask2, 0);
    if ((this.seedMaskSub2(v1, mask2, 4) | 0) >= 0) this.pubKeyOp9(v1, v1, mask2, 0);
    this.pubKeyOp18(v2, v1, mask2);
    let v5 = v3, v6 = v1, v10 = v4, v11 = v2, v8 = v3;
    while (!this.zeroCheck32(v8)) {
      this.pubKeyOp18(v5, v10, mask2);
      v8 = v5; let v9 = v6;
      if ((this.seedMaskSub2(v11, v5, 4) | 0) > 0) { v8 = v11; v9 = v10; v10 = v6; v11 = v5; }
      this.pubKeyOp9(v8, v8, v11, 0);
      if (this.pubKeyOp9(v10, v10, v9, 0) !== 0) this.pubKeyOp8(v10, v10, mask2);
      v5 = v8; v6 = v9;
    }
    a1.set(v6.subarray(0, 32));
  }
  static seedFunction3(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array, a4: Uint8Array, a5: Uint8Array, a6: Uint8Array, a7: Uint8Array): void {
    this.seedMask(a7, a6);
    const v1 = a7.subarray(32); this.seedMask(v1, a5);
    if (!this.zeroCheck32(a7) && !this.zeroCheck32(v1)) {
      const v2 = a7.subarray(64);
      this.pubKeyOp4(v2, a6); this.pubKeyOp4(v1, v2); this.pubKeyOp12(v1, SeedConsts.mask3, v1);
      this.pubKeyOp4(a7, a4);
      const v3 = a7.subarray(96);
      this.pubKeyOp16(v3, a7, a7); this.pubKeyOp16(a7, v3, a7); this.pubKeyOp16(a7, a7, v1);
      this.pubKeyOp12(a3, a5, a6); this.pubKeyOp16(a3, a3, a3);
      this.pubKeyOp4(v2, a5); this.pubKeyOp12(a2, v2, v2);
      for (let i = 0; i < 3; i++) this.pubKeyOp16(a2, a2, a2);
      this.pubKeyOp12(v2, v2, a4);
      for (let i = 0; i < 2; i++) this.pubKeyOp16(v2, v2, v2);
      this.pubKeyOp4(v1, a7);
      this.pubKeyOp15(a1, v1, v2); this.pubKeyOp15(a1, a1, v2); this.pubKeyOp15(v1, v2, a1);
      this.pubKeyOp12(v1, a7, v1); this.pubKeyOp15(a2, v1, a2);
    } else a3.fill(0, 0, 32);
  }
  static seedFunction4(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array, a4: Uint8Array, a5: Uint8Array, a6: Uint8Array, a7: Uint8Array, a8: Uint8Array, a9: Uint8Array): void {
    this.seedMask(a9, a6);
    if (!this.zeroCheck32(a6)) {
      this.pubKeyOp4(a9, a6);
      const v1 = a9.subarray(96); this.pubKeyOp12(v1, a9, a7);
      const v2 = a9.subarray(32); this.seedMask(v2, a4); this.seedMask(v1, v1);
      if (this.seedMaskSub2(v1, v2, 4) === 0) {
        this.pubKeyOp12(v1, a6, a9); this.pubKeyOp12(v1, v1, a8);
        this.seedMask(v2, a5); this.seedMask(v1, v1);
        if (this.seedMaskSub2(v1, v2, 4) === 0) this.seedFunction3(a1, a2, a3, a4, a5, a6, a9);
        else a3.fill(0, 0, 32);
      } else {
        this.pubKeyOp12(v2, a9, a6); this.pubKeyOp12(v2, v2, a8);
        this.pubKeyOp15(a9, v1, a4); this.pubKeyOp15(v2, v2, a5);
        this.pubKeyOp12(a3, a6, a9); this.pubKeyOp4(v1, a9);
        const v3 = a9.subarray(64);
        this.pubKeyOp12(v3, a4, v1); this.pubKeyOp12(a1, a9, v1); this.pubKeyOp12(a2, a5, a1);
        this.pubKeyOp16(a1, a1, v3); this.pubKeyOp16(a1, a1, v3);
        this.pubKeyOp4(a9, v2); this.pubKeyOp15(a1, a9, a1); this.pubKeyOp15(a9, v3, a1);
        this.pubKeyOp12(a9, v2, a9); this.pubKeyOp15(a2, a9, a2);
      }
    } else { a1.set(a7.subarray(0, 32)); a2.set(a8.subarray(0, 32)); a3.fill(0, 0, 32); view(a3).setBigUint64(0, 1n, true); }
  }
  static seedFunction5(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array, a4: Uint8Array): void {
    const v1 = Buffer.alloc(32); this.seedMask(v1, a4);
    if (!this.zeroCheck32(v1)) {
      const v2 = a1.subarray(32);
      this.pubKeyOp12(v2, a3, v1); this.pubKeyOp17(v1, SeedConsts.mask4, v1, SeedConsts.mask);
      this.pubKeyOp4(v1, v1); this.pubKeyOp12(a1, v1, a2);
      this.pubKeyOp4(v1, v1); this.pubKeyOp12(v2, v1, v2);
      view(a1).setBigUint64(64, 0n, true); this.seedMask(a1, a1); this.seedMask(v2, v2);
    } else view(a1).setBigUint64(64, 0n, true);
  }
  static pubKeyOp4(destination: Uint8Array, a2: Uint8Array): void {
    if (destination.length < 32 || a2.length < 32) throw new RangeError('Square requires 32-byte buffers');
    const source = view(a2), a2Qword = BigUint64Array.from({ length: 4 }, (_, i) => source.getBigUint64(i * 8, true));
    const v1Qword = new BigUint64Array(9);
    let v1ReadIndex = 1, v1WriteIndex = 4, a2Index = 0, v3 = 0;
    do {
      const t1 = a2Qword[a2Index];
      const v2 = this.pubKeyOp5(v1Qword.subarray(v1ReadIndex), t1, a2Qword.subarray(a2Index + 1), 0n, 3 - v3++);
      a2Index++; v1ReadIndex += 2; v1Qword[v1WriteIndex++] = v2;
    } while (v3 < 3);
    v1Qword[7] = v1Qword[6] >> 63n;
    let index = 6; v1ReadIndex = 5; v1WriteIndex = 6;
    do {
      const v4 = v1Qword[v1ReadIndex--];
      v1Qword[v1WriteIndex] = (v1Qword[v1WriteIndex] * 2n) | (v4 >> 63n); v1WriteIndex--;
    } while (--index > 0);
    let v5 = 0n; v1WriteIndex = 1; a2Index = 0; index = 4;
    do {
      const v6 = this.pubKeyOp5(v1Qword.subarray(v1WriteIndex - 1), a2Qword[a2Index], a2Qword.subarray(a2Index++), v5, 1);
      v1Qword[v1WriteIndex] += v6;
      v5 = v1Qword[v1WriteIndex] < v6 ? 1n : 0n; v1WriteIndex += 2;
    } while (--index > 0);
    const v1 = Buffer.alloc(72); v1Qword.forEach((word, i) => v1.writeBigUInt64LE(word, i * 8));
    this.pubKeyOp6(destination, v1);
  }
  static pubKeyOp12(destination: Uint8Array, a2: Uint8Array, a3: Uint8Array): void {
    const left = view(a2), right = view(a3);
    const a2Qword = BigUint64Array.from({ length: 4 }, (_, i) => left.getBigUint64(i * 8, true));
    const a3Qword = BigUint64Array.from({ length: 4 }, (_, i) => right.getBigUint64(i * 8, true));
    const v1 = new BigUint64Array(10);
    for (let i = 0; i < 4; i++) v1[i + 4] = this.pubKeyOp5(v1.subarray(i), a2Qword[i], a3Qword, 0n, 4);
    const bytes = Buffer.alloc(80); v1.forEach((word, i) => bytes.writeBigUInt64LE(word, i * 8));
    this.pubKeyOp6(destination, bytes);
  }
  static pubKeyOp6(destination: Uint8Array, a2: Uint8Array): void {
    const l1 = Buffer.alloc(32), l2 = Buffer.alloc(32);
    this.pubKeyOp7(l1, a2, 15, 14, 13, 12, 11, 0, 0, 0);
    this.pubKeyOp7(l2, a2, 0, 15, 14, 13, 12, 0, 0, 0);
    let l4 = this.pubKeyOp8(l1, l1, l2);
    l2.set(a2.subarray(0, 32));
    let l5 = l4 !== 0 ? 2 : 0, l6 = 0;
    for (let i = 0; i < 4; i++) {
      const t1 = l1.readBigUInt64LE(i * 8);
      l1.writeBigUInt64LE(u64((t1 * 2n) | BigInt(l6)), i * 8);
      l6 = (t1 & 0x8000000000000000n) !== 0n ? 1 : 0;
    }
    l4 = this.pubKeyOp8(l2, l2, l1);
    this.pubKeyOp7(l1, a2, 15, 14, 0, 0, 0, 10, 9, 8);
    const l11 = this.pubKeyOp8(l2, l2, l1);
    this.pubKeyOp7(l1, a2, 8, 13, 15, 14, 13, 11, 10, 9);
    const l7 = this.pubKeyOp8(l2, l2, l1);
    this.pubKeyOp7(l1, a2, 10, 8, 0, 0, 0, 13, 12, 11);
    const l8 = this.pubKeyOp9(l2, l2, l1, 0);
    this.pubKeyOp7(l1, a2, 11, 9, 0, 0, 15, 14, 13, 12);
    const l9 = this.pubKeyOp9(l2, l2, l1, 0);
    this.pubKeyOp7(l1, a2, 12, 0, 10, 9, 8, 15, 14, 13);
    const l10 = this.pubKeyOp9(l2, l2, l1, 0);
    this.pubKeyOp7(l1, a2, 13, 0, 11, 10, 9, 0, 15, 14);
    const l12 = this.pubKeyOp9(destination, l2, l1, 0);
    l5 = l5 + l4 + l6 + l11 + l7 - l8 - l9 - l10 - l12;
    if (l5 !== 0) {
      const t2 = Math.abs(l5), mask = SeedConsts.mask2.subarray((t2 - 1) * 32);
      l4 = l5 < 1 ? this.pubKeyOp9(destination, destination, mask, 0) : this.pubKeyOp8(destination, destination, mask);
      l5 = -l4;
      if (l5 !== 0) {
        if (l5 < 1) this.pubKeyOp9(destination, destination, SeedConsts.mask2, 0);
        else this.pubKeyOp8(destination, destination, SeedConsts.mask2);
      }
    }
    l5 = this.seedMaskSub2(destination, SeedConsts.mask, 4) | 0;
    if (l5 > -1) this.pubKeyOp9(destination, destination, SeedConsts.mask, 0);
  }
  static pubKeyOp5(output: BigUint64Array, a2: bigint, data: BigUint64Array, a4: bigint, size: number): bigint {
    for (let index = 0; index < size; index++) {
      let v3 = data[index] & 0xffffffffn;
      const v4 = data[index] >> 32n, v5 = u64(v3 * (a2 >> 32n));
      const v6 = u64(v3 * (a2 & 0xffffffffn) + a4);
      v3 = u64(v4 * (a2 & 0xffffffffn) + v5);
      const v7 = u64(v6 + (v3 << 32n));
      output[index] += v7;
      const t1 = v3 < v5 ? 1n : 0n, t2 = v6 < a4 ? 1n : 0n;
      const t3 = output[index] < v7 ? 1n : 0n, t4 = v7 < u64(v3 << 32n) ? 1n : 0n;
      a4 = u64((-t1 & 0x100000000n) + t2 + v4 * (a2 >> 32n) + (v3 >> 32n) + t3 + t4);
    }
    return a4;
  }
  static pubKeyOp7(a1: Uint8Array, a2: Uint8Array, a3 = 0, a4 = 0, a5 = 0, a6 = 0, a7 = 0, a8 = 0, a9 = 0, a10 = 0): void {
    if (a1.length < 32) throw new RangeError('Destination requires 32 bytes');
    a1.fill(0, 0, 32);
    const dst = view(a1), src = view(a2), indexes = [a3, a4, a5, a6, a7, a8, a9, a10];
    for (let i = 0; i < 8; i++) {
      if (indexes[i] === 0) continue;
      const t1 = BigInt(src.getUint32(indexes[i] * 4, true)), offset = (3 - (i >>> 1)) * 8;
      dst.setBigUint64(offset, dst.getBigUint64(offset, true) | ((i & 1) === 0 ? t1 << 32n : t1), true);
    }
  }
  static seedMask(destination: Uint8Array, a2: Uint8Array): void {
    if (destination.length < 32 || a2.length < 32) throw new RangeError('Seed mask requires 32-byte buffers');
    const overlaps = destination.buffer === a2.buffer && destination.byteOffset < a2.byteOffset + a2.byteLength && a2.byteOffset < destination.byteOffset + destination.byteLength;
    if (!overlaps) destination.set(a2.subarray(0, 32));
    while ((this.seedMaskSub2(destination, SeedConsts.mask, 4) | 0) >= 0) this.pubKeyOp9(destination, destination, SeedConsts.mask, 0);
  }
  static pubKeyOp16(destination: Uint8Array, a2: Uint8Array, a3: Uint8Array): void {
    const v1 = this.pubKeyOp8(destination, a2, a3);
    if (v1 !== 0 || (this.seedMaskSub2(destination, SeedConsts.mask, 4) | 0) >= 0) this.pubKeyOp9(destination, destination, SeedConsts.mask, 0);
  }
  static pubKeyOp15(destination: Uint8Array, a2: Uint8Array, a3: Uint8Array): void {
    if (this.pubKeyOp9(destination, a2, a3, 0) !== 0) this.pubKeyOp8(destination, destination, SeedConsts.mask);
  }
  static omsReverseRows(destination: Uint8Array, data1: Uint8Array, data2: Uint8Array, a2 = 0): number {
    if (a2 !== 0 && a2 !== 1) return 1;
    if (destination.length < 68 || data1.length < 32 || data2.length < 32) throw new RangeError('Seed row buffer too short');
    view(destination).setUint32(64, a2, true);
    destination.set(Buffer.from(data1.subarray(0, 32)).reverse());
    destination.set(Buffer.from(data2.subarray(0, 32)).reverse(), 32);
    return this.zeroCheck64(destination) ? 3 : 0;
  }
  static zeroCheck32(data: Uint8Array): boolean {
    if (data.length < 32) throw new RangeError('Zero check requires 32 bytes');
    for (let i = 0; i < 32; i++) if (data[i] !== 0) return false;
    return true;
  }
  static zeroCheck64(data: Uint8Array): boolean {
    if (data.length < 64) throw new RangeError('Zero check requires 64 bytes');
    for (let i = 0; i < 64; i++) if (data[i] !== 0) return false;
    return true;
  }
  static pubKeyOp8(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array): number {
    const dst = view(a1), left = view(a2), right = view(a3);
    const t1 = left.getBigUint64(0, true), v1 = u64(right.getBigUint64(0, true) + t1);
    dst.setBigUint64(0, v1, true);
    let overflow = t1 > v1 ? 1n : 0n;
    for (let index = 1; index <= 3; index++) {
      const v2 = left.getBigUint64(index * 8, true), v3 = right.getBigUint64(index * 8, true);
      const v4 = u64(v3 + overflow + v2);
      dst.setBigUint64(index * 8, v4, true);
      overflow = u64(v3 + overflow) < overflow || v4 < v2 ? 1n : 0n;
    }
    return Number(overflow);
  }
  static pubKeyOp9(a1: Uint8Array, a2: Uint8Array, a3: Uint8Array, a4: number): number {
    const dst = view(a1), left = view(a2), right = view(a3);
    const t1 = left.getBigUint64(0, true), v1 = u64(t1 - right.getBigUint64(0, true));
    dst.setBigUint64(0, v1, true);
    let v2 = t1 < v1 ? 1n : 0n;
    const subtract = (index: number) => {
      const v3 = left.getBigUint64(index * 8, true);
      v2 = u64(v3 - v2);
      const v4 = right.getBigUint64(index * 8, true), result = u64(v2 - v4);
      dst.setBigUint64(index * 8, result, true);
      v2 = v3 < v2 || v2 < result ? 1n : 0n;
    };
    for (let index = 1; index <= 3; index++) subtract(index);
    if (a4 !== 0) {
      let index = 5;
      do { subtract(index); } while (index++ - 3 < a4);
    }
    return Number(v2);
  }
  static seedMaskSub2(a1: Uint8Array, mask: Uint8Array, size: number): number {
    if (size === 0) return 0;
    const left = view(a1), right = view(mask);
    let index = size - 1;
    while (index > 0 && left.getBigUint64(index * 8, true) === right.getBigUint64(index * 8, true)) index--;
    const a = left.getBigUint64(index * 8, true), b = right.getBigUint64(index * 8, true);
    return a > b ? 1 : b > a ? 0xffffffff : 0;
  }
  static pubKeyOp19(destination: Uint8Array, a2: bigint): void {
    const dst = view(destination);
    for (let i = 0; i < 3; i++) dst.setBigUint64(i * 8, u64((dst.getBigUint64((i + 1) * 8, true) << 63n) | (dst.getBigUint64(i * 8, true) >> 1n)), true);
    dst.setBigUint64(24, u64((dst.getBigUint64(24, true) >> 1n) | (a2 << 63n)), true);
  }
}
