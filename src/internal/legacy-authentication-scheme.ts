// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { createHash, randomFillSync } from 'node:crypto';
import { RealPlcAuthenticator } from './legacy-real-plc-authenticator.js';
import { BlobMetadataWriter, CommonConstants, EPublicKeyFamily } from './legacy-blob-metadata.js';
import { KeyUtilities } from './legacy-crypto.js';
import { HarpoAesCtr } from './legacy-aes.js';
import { HarpoSeedUtilities } from './legacy-seed-utilities.js';

export class LegacyAuthenticationScheme {
  static authenticate(encryptedBlobData: Uint8Array, sessionKey: Uint8Array, challenge: Uint8Array,
    publicKey: Uint8Array, publicKeyFamily: EPublicKeyFamily, fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    switch (publicKeyFamily) {
      case EPublicKeyFamily.S71500:
      case EPublicKeyFamily.S71200:
        return this.authenticateRealPlc(encryptedBlobData, sessionKey, challenge, publicKey, publicKeyFamily, fillRandom);
      case EPublicKeyFamily.PlcSim:
        return this.authenticatePlcSim(encryptedBlobData, sessionKey, challenge, publicKey, fillRandom);
      default: throw new RangeError('Unsupported key family');
    }
  }
  static authenticatePlcSim(encryptedBlobData: Uint8Array, sessionKey: Uint8Array, challenge: Uint8Array,
    publicKey: Uint8Array, fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    if (encryptedBlobData.length < CommonConstants.encryptedBlobLengthPlcSim) throw new RangeError('Authentication blob destination too short');
    if (challenge.length < 18) throw new RangeError('Authentication challenge too short');
    const key1 = Buffer.alloc(24), key2 = Buffer.alloc(24), challengeKey = Buffer.alloc(16), iv = Buffer.alloc(16);
    let aes: HarpoAesCtr | undefined;
    try {
      fillRandom(key1); fillRandom(key2);
      KeyUtilities.deriveChallengeEncryptionKey(challengeKey, key2);
      fillRandom(iv);
      let offset = BlobMetadataWriter.writeMetadata(encryptedBlobData, publicKey, key1, EPublicKeyFamily.PlcSim);
      HarpoSeedUtilities.generateEncryptedSeed(encryptedBlobData.subarray(offset, offset + 96), publicKey, challengeKey, fillRandom);
      offset += 96;
      encryptedBlobData.set(iv, offset); offset += 16;
      aes = new HarpoAesCtr(challengeKey); aes.init(iv);
      aes.encryptCtr(challenge.subarray(2, 18), encryptedBlobData.subarray(offset)); offset += 16;
      aes.encryptCtr(key1, encryptedBlobData.subarray(offset)); offset += 24;
      aes.calculateChecksum(encryptedBlobData.subarray(offset, offset + 16));
      KeyUtilities.deriveSessionKey(sessionKey, key1, challenge);
    } finally { aes?.dispose(); key1.fill(0); key2.fill(0); challengeKey.fill(0); iv.fill(0); }
  }
  static authenticateRealPlc(encryptedBlobData: Uint8Array, sessionKey: Uint8Array, challenge: Uint8Array,
    publicKey: Uint8Array, publicKeyFamily: EPublicKeyFamily, fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    if (publicKeyFamily !== EPublicKeyFamily.S71500 && publicKeyFamily !== EPublicKeyFamily.S71200) throw new RangeError('Real PLC requires family 0 or 1');
    if (encryptedBlobData.length < CommonConstants.encryptedBlobLengthRealPlc) throw new RangeError('Authentication blob destination too short');
    const authenticator = new RealPlcAuthenticator(undefined, undefined, fillRandom), key2 = Buffer.alloc(24);
    try {
      let offset = authenticator.writeMetadata(encryptedBlobData, publicKey, publicKeyFamily);
      offset += authenticator.writeSeed(encryptedBlobData.subarray(offset), publicKey);
      offset += authenticator.encryptFullBlocks(encryptedBlobData.subarray(offset), challenge);
      authenticator.encryptFinalBlock(encryptedBlobData.subarray(offset));
      authenticator.extractKey2(key2);
      KeyUtilities.deriveSessionKey(sessionKey, key2, challenge);
    } finally { key2.fill(0); authenticator.dispose(); }
  }
}

export class LegitimateScheme {
  static readonly beefFragmentMetadataLength = 12;
  static readonly outputBlobDataLengthRealPlc = CommonConstants.encryptedLegitimationBlobLengthRealPlc;
  static readonly outputBlobDataLengthPlcSim = CommonConstants.encryptedLegitimationBlobLengthPlcSim;
  static readonly challengeLength = 20;
  static solveLegitimateChallengePlcSim(blobDataDestination: Uint8Array, challenge: Uint8Array,
    publicKey: Uint8Array, sessionKey: Uint8Array, password: string | Uint8Array,
    fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    const passwordHash = typeof password === 'string' ? createHash('sha1').update(password, 'utf8').digest() : password;
    if (blobDataDestination.length < this.outputBlobDataLengthPlcSim || challenge.length < 20 || passwordHash.length < 20) throw new RangeError('Legitimation destination, challenge or password hash too short');
    blobDataDestination.fill(0);
    const symmetricKey = Buffer.alloc(24), challengeKey = Buffer.alloc(16), iv = Buffer.alloc(16), concat = Buffer.alloc(32);
    let aes: HarpoAesCtr | undefined;
    try {
      KeyUtilities.deriveLegitimationChallengeKey(symmetricKey, sessionKey);
      KeyUtilities.deriveChallengeEncryptionKey(challengeKey, symmetricKey);
      BlobMetadataWriter.writeSeedBeefMetadata(blobDataDestination, publicKey, EPublicKeyFamily.PlcSim, symmetricKey);
      const seedOffset = BlobMetadataWriter.beefSeedMetadataLength;
      HarpoSeedUtilities.generateEncryptedSeed(blobDataDestination.subarray(seedOffset), publicKey, challengeKey, fillRandom);
      const ivChallengeMetadataOffset = seedOffset + 96;
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(ivChallengeMetadataOffset), 0, 0x40);
      fillRandom(iv);
      const ivOffset = ivChallengeMetadataOffset + this.beefFragmentMetadataLength;
      blobDataDestination.set(iv, ivOffset);
      aes = new HarpoAesCtr(challengeKey); aes.init(iv);
      const zeroCiphertextOffset = ivOffset + 16;
      aes.encryptCtr(Buffer.alloc(16), blobDataDestination.subarray(zeroCiphertextOffset));
      const encryptedHashOffset = zeroCiphertextOffset + 16;
      concat.set(passwordHash.subarray(0, 20)); concat.set(challenge.subarray(0, 12), 20);
      aes.encryptCtr(concat, blobDataDestination.subarray(encryptedHashOffset));
      const checksumMetadataOffset = encryptedHashOffset + 32;
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(checksumMetadataOffset), 1, 0x18);
      const challengePartOffset = checksumMetadataOffset + this.beefFragmentMetadataLength;
      aes.encryptCtr(challenge.subarray(challenge.length - 8), blobDataDestination.subarray(challengePartOffset));
      const checksumOffset = challengePartOffset + 8;
      aes.calculateChecksum(blobDataDestination.subarray(checksumOffset, checksumOffset + 16));
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(checksumOffset + 16), 2, 0);
    } finally {
      aes?.dispose(); symmetricKey.fill(0); challengeKey.fill(0); iv.fill(0); concat.fill(0);
      if (typeof password === 'string') passwordHash.fill(0);
    }
  }
  static solveLegitimateChallengeRealPlc(blobDataDestination: Uint8Array, challenge: Uint8Array,
    publicKey: Uint8Array, publicKeyFamily: EPublicKeyFamily, sessionKey: Uint8Array,
    password: string | Uint8Array, fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    const passwordHash = typeof password === 'string' ? createHash('sha1').update(password, 'utf8').digest() : password;
    if (blobDataDestination.length < this.outputBlobDataLengthRealPlc || challenge.length < 20 || passwordHash.length < 20) throw new RangeError('Legitimation destination, challenge or password hash too short');
    const challengeKey = Buffer.alloc(24);
    KeyUtilities.deriveLegitimationChallengeKey(challengeKey, sessionKey);
    const key2 = Buffer.concat([passwordHash, challenge]);
    const authenticator = new RealPlcAuthenticator(challengeKey, key2, fillRandom);
    try {
      BlobMetadataWriter.writeSeedBeefMetadata(blobDataDestination, publicKey, publicKeyFamily, challengeKey);
      let offset = BlobMetadataWriter.beefSeedMetadataLength;
      offset += authenticator.writeSeed(blobDataDestination.subarray(offset), publicKey);
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(offset), 0, 16 + 48);
      offset += this.beefFragmentMetadataLength;
      offset += authenticator.encryptFullBlocks(blobDataDestination.subarray(offset), Buffer.alloc(20));
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(offset), 1, authenticator.key2LeftOverLength + 16);
      offset += this.beefFragmentMetadataLength;
      offset += authenticator.encryptFinalBlock(blobDataDestination.subarray(offset));
      this.writeFragmentBeefMetadata(blobDataDestination.subarray(offset), 2, 0);
    } finally {
      challengeKey.fill(0); key2.fill(0); authenticator.dispose();
      if (typeof password === 'string') passwordHash.fill(0);
    }
  }
  static writeFragmentBeefMetadata(destination: Uint8Array, index: number, length: number): void {
    if (!Number.isInteger(index) || index < 0 || index > 0x7fffffff || !Number.isInteger(length) || length < 0 || length > 0x7fffffff || destination.length < 12) throw new RangeError('Invalid fragment metadata');
    const dwords = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    dwords.setUint32(0, 0xdeadbeef, true); dwords.setUint32(4, index, true); dwords.setUint32(8, length, true);
  }
}
