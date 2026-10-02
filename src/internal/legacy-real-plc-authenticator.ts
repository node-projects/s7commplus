// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { createCipheriv, randomFillSync } from 'node:crypto';
import { BlobMetadataWriter, EPublicKeyFamily } from './legacy-blob-metadata.js';
import { PreSeedTransform, KeyDerivationTransform, ChecksumTransform, LutGenerator } from './legacy-family0-transforms.js';
import { BigIntOperations } from './legacy-bigint.js';
import { SeedTransform } from './legacy-seed-transform.js';

export class RealPlcAuthenticator {
  private readonly iv = Buffer.alloc(16);
  private readonly key1 = Buffer.alloc(24);
  private readonly key2: Buffer;
  private readonly lookupTable = Buffer.alloc(LutGenerator.destinationSize);
  private readonly checksum = Buffer.alloc(16);
  private readonly challengeEncryptionKey = Buffer.alloc(16);
  private readonly checksumEncryptionKey = Buffer.alloc(16);
  private activeKey = this.challengeEncryptionKey;
  private encryptedBytes = 0;
  private disposed = false;
  get key2LeftOverLength(): number { return this.key2.length % 16; }
  constructor(key1: Uint8Array = Buffer.alloc(0), key2: Uint8Array = Buffer.alloc(0),
    private readonly fillRandom: (buffer: Uint8Array) => void = randomFillSync) {
    this.key2 = key2.length === 0 ? Buffer.alloc(24) : Buffer.from(key2);
    if (key2.length === 0) fillRandom(this.key2);
    if (key1.length === 0) fillRandom(this.key1); else this.key1.set(key1);
    fillRandom(this.iv);
  }
  writeMetadata(destination: Uint8Array, publicKey: Uint8Array, keyFamily: EPublicKeyFamily): number {
    this.ensureActive();
    if (keyFamily !== EPublicKeyFamily.S71500 && keyFamily !== EPublicKeyFamily.S71200) throw new RangeError('Unsupported real-PLC key family');
    return BlobMetadataWriter.writeMetadata(destination, publicKey, this.key2, keyFamily);
  }
  writeSeed(destination: Uint8Array, publicKey: Uint8Array): number {
    this.ensureActive();
    const t1 = Buffer.alloc(PreSeedTransform.destinationSize);
    PreSeedTransform.execute(t1, this.key1);
    SeedTransform.execute(destination, publicKey, t1, this.fillRandom);
    this.deriveKeysAndLookupTable(t1);
    ChecksumTransform.execute(this.checksum, this.iv, this.lookupTable);
    t1.fill(0);
    return SeedTransform.destinationSize;
  }
  encryptFullBlocks(destination: Uint8Array, challenge: Uint8Array): number {
    this.ensureActive();
    if (challenge.length < 18) throw new RangeError('Challenge requires at least 18 bytes');
    let offset = 0;
    destination.set(this.iv, offset); offset += 16;
    const ciphertextBlock = this.encryptEcb(this.iv);
    this.xor(ciphertextBlock, challenge.subarray(2, 18));
    destination.set(ciphertextBlock, offset); offset += 16; this.encryptedBytes += 16;
    BigIntOperations.rotateLeft31(this.iv); this.updateChecksum(ciphertextBlock);
    for (let i = 0; i < Math.floor(this.key2.length / 16); i++) {
      ciphertextBlock.set(this.encryptEcb(this.iv));
      this.xor(ciphertextBlock, this.key2.subarray(i * 16, i * 16 + 16));
      destination.set(ciphertextBlock, offset); offset += 16; this.encryptedBytes += 16;
      BigIntOperations.rotateLeft31(this.iv); this.updateChecksum(ciphertextBlock);
    }
    return offset;
  }
  encryptFinalBlock(destination: Uint8Array): number {
    this.ensureActive();
    const leftOverStartIndex = this.key2.length - this.key2LeftOverLength;
    const ciphertextBlock = this.encryptEcb(this.iv);
    this.xor(ciphertextBlock, this.key2.subarray(leftOverStartIndex));
    destination.set(ciphertextBlock.subarray(0, this.key2LeftOverLength));
    this.encryptedBytes += this.key2LeftOverLength;
    const offset = this.key2LeftOverLength;
    ciphertextBlock.fill(0, this.key2LeftOverLength); this.updateChecksum(ciphertextBlock);
    this.checksum.writeUInt32LE((this.checksum.readUInt32LE(12) ^ this.encryptedBytes) >>> 0, 12);
    ChecksumTransform.execute(this.checksum, this.checksum, this.lookupTable);
    this.activeKey = this.checksumEncryptionKey;
    destination.set(this.encryptEcb(this.checksum), offset);
    return offset + 16;
  }
  extractKey2(destination: Uint8Array): void { this.ensureActive(); destination.set(this.key2); }
  private deriveKeysAndLookupTable(t1: Uint8Array): void {
    const transform2Buffer = Buffer.alloc(KeyDerivationTransform.destinationSize); KeyDerivationTransform.execute(transform2Buffer, t1);
    this.challengeEncryptionKey.set(transform2Buffer.subarray(0, 16)); this.activeKey = this.challengeEncryptionKey;
    this.checksumEncryptionKey.set(transform2Buffer.subarray(16, 32));
    LutGenerator.execute(this.lookupTable, transform2Buffer.subarray(32)); transform2Buffer.fill(0);
  }
  private updateChecksum(ciphertextBlock: Uint8Array): void {
    this.xor(this.checksum, ciphertextBlock); ChecksumTransform.execute(this.checksum, this.checksum, this.lookupTable);
  }
  private xor(destination: Uint8Array, source: Uint8Array): void {
    if (source.length > destination.length) throw new RangeError('XOR source is too long');
    for (let i = 0; i < source.length; i++) destination[i] ^= source[i];
  }
  private encryptEcb(source: Uint8Array): Buffer {
    const cipher = createCipheriv('aes-128-ecb', this.activeKey, null).setAutoPadding(false);
    return Buffer.concat([cipher.update(source), cipher.final()]);
  }
  private ensureActive(): void { if (this.disposed) throw new Error('Authenticator has been disposed'); }
  dispose(): void {
    for (const buffer of [this.iv, this.key1, this.key2, this.lookupTable, this.checksum, this.challengeEncryptionKey, this.checksumEncryptionKey]) buffer.fill(0);
    this.disposed = true;
  }
}

