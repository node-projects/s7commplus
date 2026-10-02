// DefaultPublicKeyStore is ported from HarpoS7 1.1.4 (MIT).
// See THIRD-PARTY-NOTICES.md.
import { legacyPublicKeys } from './legacy-public-keys.js';

export interface IPublicKeyStore {
  getPublicKeyLength(variableNameFingerprint: string): number;
  readPublicKey(destination: Uint8Array, variableNameFingerprint: string): void;
}

export class UnknownPublicKeyException extends Error {
  constructor(fingerprint: string) {
    super(`The key store does not contain a public key for the "${fingerprint}" fingerprint`);
    this.name = 'UnknownPublicKeyException';
  }
}

export class DefaultPublicKeyStore implements IPublicKeyStore {
  getPublicKeyLength(variableNameFingerprint: string): number {
    const family = DefaultPublicKeyStore.getFamilyPrefix(variableNameFingerprint);
    switch (family) {
      case '00': case '01': return 40;
      case '03': return 64;
      default: throw new RangeError(`Unsupported Siemens OMS public-key family prefix '${family}'.`);
    }
  }
  readPublicKey(destination: Uint8Array, variableNameFingerprint: string): void {
    const fingerprint = `${DefaultPublicKeyStore.getFamilyPrefix(variableNameFingerprint)}:${DefaultPublicKeyStore.getKeyId(variableNameFingerprint)}`;
    const hex = legacyPublicKeys[fingerprint];
    if (hex === undefined) throw new UnknownPublicKeyException(variableNameFingerprint);
    const key = Buffer.from(hex, 'hex');
    if (destination.length < key.length) throw new RangeError('Public-key destination too short');
    destination.set(key);
  }
  static getFamilyPrefix(variableNameFingerprint: string): string {
    if (!variableNameFingerprint?.trim() || variableNameFingerprint.length < 2) throw new RangeError('Fingerprint must start with a two-digit Siemens OMS key-family prefix.');
    return variableNameFingerprint.slice(0, 2);
  }
  static getKeyId(variableNameFingerprint: string): string {
    if (variableNameFingerprint.length < 3) throw new RangeError('Fingerprint key ID offset exceeds its length');
    return variableNameFingerprint.slice(3);
  }
}

export class LegacyPublicKeyCatalog {
  static getFingerprints(familyFingerprint: string): readonly string[] {
    if (!familyFingerprint?.trim() || familyFingerprint.length !== 2) return [];
    return Object.keys(legacyPublicKeys).filter(key => key.startsWith(`${familyFingerprint}:`)).sort();
  }
}
