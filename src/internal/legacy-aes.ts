// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { createCipheriv } from 'node:crypto';
import { AesConsts } from './legacy-aes-tables.js';

export class HarpoHash {
  static lut1(output: Uint32Array, a1: Uint32Array): void {
    let t1 = a1[3];
    const index = (((t1 >>> 17) & 0x80808080) * 2) >>> 0;
    const t2 = AesConsts.lutSeed.readUInt16LE(index);
    const lutSeedInit = (val1: number) => ((((val1 >>> 17) | (t1 << 15)) ^ (t1 >>> 1)) & 0x7f7f7f7f) ^ ((val1 >>> 17) | (t1 << 15));
    output[3] = lutSeedInit(a1[2]);
    t1 = a1[2]; output[2] = lutSeedInit(a1[1]);
    t1 = a1[1]; output[1] = lutSeedInit(a1[0]);
    t1 = a1[0]; output[0] = (((t1 << 15) ^ (t1 >>> 1)) & 0x7f7f7f7f) ^ (t1 << 15) ^ t2;
  }
  static generateLookupTable(key: Uint8Array, destination: Uint32Array): void {
    if (key.length < 16 || destination.length < 1024) throw new RangeError('Hash lookup table requires 16 key bytes and 1024 words');
    destination.fill(0, 0, 4);
    const keyView = new DataView(key.buffer, key.byteOffset, key.byteLength);
    for (let i = 0; i < Math.floor(key.length / 4); i++) destination[0x200 + i] = keyView.getUint32(i * 4, true);
    let index = 0x40;
    do {
      this.lut1(destination.subarray(index * 4), destination.subarray(index * 8));
      index >>>= 1;
    } while (index !== 0);
    index = 2;
    do {
      const j = index << 4;
      let k = index - 1, dest1 = (0x18 + j) / 4, dest2 = 0x18 / 4;
      const l = j / 4;
      do {
        destination[dest1 - 2] = destination[dest2 - 2] ^ destination[l];
        destination[dest1 - 1] = destination[dest2 - 1] ^ destination[l + 1];
        destination[dest1] = destination[dest2] ^ destination[l + 2];
        destination[dest1 + 1] = destination[dest2 + 1] ^ destination[l + 3];
        dest1 += 4; dest2 += 4;
      } while (--k !== 0);
      index *= 2;
    } while (index < 0x100);
  }
  static hash(output: Uint8Array, lut: Uint32Array): void {
    if (output.length < 16 || lut.length < 1024) throw new RangeError('Hash requires 16 output bytes and 1024 lookup words');
    let t1 = 0, t2 = 0, t3 = 0, t4 = 0;
    for (let i = 15; i >= 0; i--) {
      const v1 = t3 >>> 24, v2 = t2 >>> 24, v3 = t1 >>> 24, t5 = output[i] * 4;
      t1 = (t1 << 8) ^ AesConsts.harpoHashSeed[t4 >>> 24] ^ lut[t5];
      t2 = ((t2 << 8) | v3) ^ lut[t5 + 1];
      t3 = ((t3 << 8) | v2) ^ lut[t5 + 2];
      t4 = ((t4 << 8) | v1) ^ lut[t5 + 3];
    }
    const view = new DataView(output.buffer, output.byteOffset, output.byteLength);
    for (const [i, value] of [t1, t2, t3, t4].entries()) view.setUint32(i * 4, value, true);
  }
}

export class HarpoAes {
  private readonly key: Buffer;
  private disposed = false;
  constructor(key: Uint8Array) {
    if (key.length !== 16) throw new RangeError('Harpo AES requires a 16-byte key');
    this.key = Buffer.from(key);
  }
  encryptEcb(plaintext: Uint8Array, ciphertext: Uint8Array): void {
    if (this.disposed) throw new Error('Harpo AES has been disposed');
    const length = Math.ceil(plaintext.length / 16) * 16;
    if (ciphertext.length < length) throw new RangeError('Ciphertext destination is too short');
    const padded = Buffer.alloc(length); padded.set(plaintext);
    const cipher = createCipheriv('aes-128-ecb', this.key, null).setAutoPadding(false);
    ciphertext.set(Buffer.concat([cipher.update(padded), cipher.final()])); padded.fill(0);
  }
  xor(output: Uint32Array, a: Uint32Array, b: Uint32Array): void {
    if (a.length < output.length || b.length < output.length) throw new RangeError('XOR input is too short');
    for (let i = 0; i < output.length; i++) output[i] = a[i] ^ b[i];
  }
  dispose(): void { this.key.fill(0); this.disposed = true; }
}

export class HarpoAesCtr extends HarpoAes {
  private readonly lut = new Uint32Array(1024);
  private readonly counter = Buffer.alloc(16);
  private readonly aes2 = Buffer.alloc(16);
  private readonly aes3 = Buffer.alloc(16);
  private readonly aes4 = Buffer.alloc(16);
  private readonly ivExtension = Buffer.alloc(16);
  private var1 = 0;
  private var2 = 0;

  init(iv: Uint8Array): void {
    this.ivExtension.fill(0); this.aes4.fill(0);
    this.encryptEcb(this.aes4, this.aes4);
    HarpoHash.generateLookupTable(this.aes4, this.lut);
    if (iv.length % 16 !== 0) throw new RangeError('HarpoS7 supports IV lengths divisible by 16');
    for (let i = 0; i < iv.length / 16; i++) {
      // Preserve the upstream dword offset (i, not i * 4).
      this.xorBytes(this.ivExtension, this.ivExtension, iv.subarray(i * 4));
      HarpoHash.hash(this.ivExtension, this.lut);
    }
    const ivLen = iv.length << 3;
    for (let i = 15; i >= 12; i--) this.ivExtension[i] ^= ivLen >>> ((15 - i) * 8);
    this.ivExtension[11] ^= iv.length >>> 29;
    HarpoHash.hash(this.ivExtension, this.lut);
    this.counter.set(this.ivExtension); this.aes3.fill(0); this.var1 = 0; this.var2 = 0;
  }

  encryptCtr(plaintext: Uint8Array, destination: Uint8Array): void {
    if (destination.length < plaintext.length) throw new RangeError('Ciphertext destination is too short');
    let v1 = this.var2 & 15;
    if (this.var2 === 0 && this.var1 !== 0 && (this.var1 & 15) !== 0) HarpoHash.hash(this.aes3, this.lut);
    let v4 = 0;
    if (v1 !== 0) {
      if (plaintext.length !== 0) {
        do {
          if (v1 > 15) break;
          // The upstream continuation indexes input and output by v1.
          if (v1 >= plaintext.length || v1 >= destination.length) throw new RangeError('Partial-block continuation input is too short');
          const v3 = this.aes2[v1] ^ plaintext[v1];
          destination[v1] = v3; this.aes3[v1] ^= v3; v1++;
        } while (++v4 < plaintext.length);
      }
      if (v1 === 16) { HarpoHash.hash(this.aes3, this.lut); v1 = 0; }
    }
    if (v4 + 16 <= plaintext.length) {
      let outIndex = v4;
      do {
        this.incrementCounter(); this.encryptEcb(this.counter, this.aes2);
        this.xorBytes(destination.subarray(outIndex, outIndex + 16), plaintext.subarray(v4), this.aes2);
        this.xorBytes(this.aes3, this.aes3, destination.subarray(outIndex, outIndex + 16));
        HarpoHash.hash(this.aes3, this.lut);
        outIndex += 16; v4 += 16;
      } while (outIndex + 16 <= plaintext.length);
    }
    if (plaintext.length > v4) {
      this.incrementCounter(); this.encryptEcb(this.counter, this.aes2);
      let aes3Index = v1, v2 = plaintext.length - v4, outIndex = v4;
      v4 += v2;
      do {
        const value = this.aes2[aes3Index] ^ plaintext[outIndex];
        destination[outIndex++] = value; this.aes3[aes3Index++] ^= value;
      } while (--v2 !== 0);
    }
    this.var2 = (this.var2 + v4) >>> 0;
  }

  calculateChecksum(destination: Uint8Array): boolean {
    if (destination.length === 0 || destination.length > 16) throw new RangeError('Checksum destination must contain 1 to 16 bytes');
    if (this.var2 === 0 && this.var1 !== 0 && (this.var1 & 15) !== 0) HarpoHash.hash(this.aes3, this.lut);
    if (this.var2 !== 0 && (this.var2 & 15) !== 0) HarpoHash.hash(this.aes3, this.lut);
    const v1 = this.var2 << 3, v2 = this.var1 << 3;
    for (let i = 15; i >= 12; i--) this.aes3[i] ^= v1 >>> ((15 - i) * 8);
    this.aes3[11] ^= this.var2 >>> 29;
    for (let i = 7; i >= 4; i--) this.aes3[i] ^= v2 >>> ((7 - i) * 8);
    this.aes3[3] ^= this.var1 >>> 29;
    HarpoHash.hash(this.aes3, this.lut); this.encryptEcb(this.ivExtension, this.aes2);
    for (let i = 0; i < destination.length; i++) destination[i] = this.aes2[i] ^ this.aes3[i];
    return true;
  }
  private incrementCounter(): void {
    let v2 = 16;
    do { if (v2 < 13) break; this.counter[--v2]++; } while (this.counter[v2] === 0);
  }
  private xorBytes(destination: Uint8Array, a: Uint8Array, b: Uint8Array): void {
    if (a.length < destination.length || b.length < destination.length) throw new RangeError('XOR input is too short');
    for (let i = 0; i < destination.length; i++) destination[i] = a[i] ^ b[i];
  }
  override dispose(): void {
    super.dispose(); this.lut.fill(0);
    for (const buffer of [this.counter, this.aes2, this.aes3, this.aes4, this.ivExtension]) buffer.fill(0);
  }
}
