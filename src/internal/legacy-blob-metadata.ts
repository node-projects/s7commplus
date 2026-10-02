// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { createHash } from 'node:crypto';

export enum EPublicKeyFamily { S71500 = 0, S71200 = 1, PlcSim = 3 }

export class CommonConstants {
  static readonly encryptedBlobLengthRealPlc = 180;
  static readonly encryptedBlobLengthPlcSim = 216;
  static readonly encryptedLegitimationBlobOverhead = 68;
  static readonly encryptedLegitimationBlobLengthRealPlc = 248;
  static readonly encryptedLegitimationBlobLengthPlcSim = 284;
  static readonly publicKeyLengthRealPlc = 40;
  static readonly publicKeyLengthPlcSim = 64;
  static readonly encryptedSeedLengthRealPlc = 60;
  static readonly encryptedSeedLength = 96;
  static readonly aesKeyLengthInBytes = 16;
  static readonly aesIvLength = 16;
  static readonly aesBlockLength = 16;
  static readonly aesBlockSize = 32;
}

export class SiemensCsiKeyFlags {
  static readonly keyTypeSymmetricSessionKey = 0x01;
  static readonly keyTypeCpuPublicKey = 0x02;
  static readonly keyTypeFamilyPublicKey = 0x04;
  static readonly keyTypeCommPublicKey = 0x10;
  static readonly keyFamilyCpu1500 = 0;
  static readonly keyFamilyCpu1200 = 0x100;
  static readonly keyFamilyWinAc = 0x200;
  static readonly keyFamilyVPlc = 0x300;
  static readonly keyFamilyOpenSsl = 0x8000;
  static readonly keyFamilyPms = 0x8200;
  static readonly keyFamilyNoSecurity = 0xff00;
  static getFamilyFlags(keyFamily: EPublicKeyFamily): number {
    switch (keyFamily) {
      case EPublicKeyFamily.S71500: return this.keyFamilyCpu1500;
      case EPublicKeyFamily.S71200: return this.keyFamilyCpu1200;
      case EPublicKeyFamily.PlcSim: return this.keyFamilyVPlc;
      default: throw new RangeError('Invalid public key family');
    }
  }
  static getSymmetricKeyFlags(keyFamily: EPublicKeyFamily): number { return this.keyTypeSymmetricSessionKey | this.getFamilyFlags(keyFamily); }
  static getCommPublicKeyFlags(keyFamily: EPublicKeyFamily): number { return this.keyTypeCommPublicKey | this.getFamilyFlags(keyFamily); }
  static getSiemensFamilyName(keyFamily: EPublicKeyFamily): string {
    switch (keyFamily) {
      case EPublicKeyFamily.S71500: return 'KeyFamilyCPU1500';
      case EPublicKeyFamily.S71200: return 'KeyFamilyCPU1200';
      case EPublicKeyFamily.PlcSim: return 'KeyFamilyVPLC';
      default: return `UnknownKeyFamily(${keyFamily})`;
    }
  }
}

export class KeyExtensions {
  static deriveKeyId(key: Uint8Array, keyId: Uint8Array): void {
    if (key.length < 24 || keyId.length < 8) throw new RangeError('Key ID derivation requires 24 key bytes and 8 output bytes');
    const digest = createHash('sha256').update(key.subarray(0, 24)).update('DERIVE', 'ascii').digest();
    keyId.set(digest.subarray(0, 8)); digest.fill(0);
  }
}

export class BlobMetadataWriter {
  static readonly beefSeedMetadataLength = 64;
  static writeMetadata(blobData: Uint8Array, publicKey: Uint8Array, key1: Uint8Array, keyFamily: EPublicKeyFamily): number {
    this.getBlobLength(keyFamily);
    const publicKeyLength = keyFamily === EPublicKeyFamily.PlcSim ? CommonConstants.publicKeyLengthPlcSim : CommonConstants.publicKeyLengthRealPlc;
    if (publicKey.length < publicKeyLength || blobData.length < 48) throw new RangeError('Public key or metadata destination is too short');
    const dwords = new DataView(blobData.buffer, blobData.byteOffset, blobData.byteLength);
    dwords.setUint32(0, 0xfee1dead, true);
    dwords.setUint32(4, this.getBlobLength(keyFamily), true);
    dwords.setUint32(8, 1, true); dwords.setUint32(12, 1, true);
    KeyExtensions.deriveKeyId(key1, blobData.subarray(16));
    dwords.setUint32(24, this.getSymmetricKeyFlags(keyFamily), true); dwords.setUint32(28, 0, true);
    KeyExtensions.deriveKeyId(publicKey, blobData.subarray(32));
    dwords.setUint32(40, this.getPublicKeyFlags(keyFamily), true); dwords.setUint32(44, 0, true);
    return 48;
  }
  static writeSeedBeefMetadata(destination: Uint8Array, publicKey: Uint8Array, keyFamily: EPublicKeyFamily, symmetricKey: Uint8Array): void {
    if (destination.length < 64) throw new RangeError('Seed metadata destination is too short');
    const dwords = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    dwords.setUint32(0, 0xdeadbeef, true);
    dwords.setUint32(4, this.getLegitimationSeedFragmentLength(keyFamily), true);
    dwords.setUint32(8, 1, true); dwords.setUint32(12, 2, true);
    destination[0x15] = 4;
    KeyExtensions.deriveKeyId(publicKey, destination.subarray(0x1c));
    dwords.setUint32(36, this.getPublicKeyFlags(keyFamily), true); dwords.setUint32(40, 0, true);
    KeyExtensions.deriveKeyId(symmetricKey, destination.subarray(0x2c));
    dwords.setUint32(52, this.getSymmetricKeyFlagsLegitimation(keyFamily), true); dwords.setUint32(56, 0, true);
    dwords.setUint32(60, this.getEncryptedSeedLength(keyFamily), true);
  }
  static getBlobLength(keyFamily: EPublicKeyFamily): number {
    SiemensCsiKeyFlags.getFamilyFlags(keyFamily);
    return keyFamily === EPublicKeyFamily.PlcSim ? CommonConstants.encryptedBlobLengthPlcSim : CommonConstants.encryptedBlobLengthRealPlc;
  }
  static getLegitimationSeedFragmentLength(keyFamily: EPublicKeyFamily): number { return this.beefSeedMetadataLength + this.getEncryptedSeedLength(keyFamily); }
  static getSymmetricKeyFlags(keyFamily: EPublicKeyFamily): number { return SiemensCsiKeyFlags.getSymmetricKeyFlags(keyFamily); }
  static getSymmetricKeyFlagsLegitimation(keyFamily: EPublicKeyFamily): number {
    SiemensCsiKeyFlags.getFamilyFlags(keyFamily);
    return keyFamily === EPublicKeyFamily.PlcSim ? SiemensCsiKeyFlags.getSymmetricKeyFlags(keyFamily) : 1;
  }
  static getPublicKeyFlags(keyFamily: EPublicKeyFamily): number { return SiemensCsiKeyFlags.getCommPublicKeyFlags(keyFamily); }
  static getEncryptedSeedLength(keyFamily: EPublicKeyFamily): number {
    SiemensCsiKeyFlags.getFamilyFlags(keyFamily);
    return keyFamily === EPublicKeyFamily.PlcSim ? CommonConstants.encryptedSeedLength : CommonConstants.encryptedSeedLengthRealPlc;
  }
}
