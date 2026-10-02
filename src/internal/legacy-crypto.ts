// Native port of HarpoS7 1.1.4 (19411a787fe32072af5eec8be26fbb9ed383abb3).
// Copyright © 2024 bonk. MIT; see THIRD-PARTY-NOTICES.md.
import { createHash, createHmac } from 'node:crypto';
import { HarpoFingerprint } from './legacy-fingerprint.js';
export class HarpoPacketDigest {
  static readonly digestLength = 32;
  static calculateDigest(destination: Uint8Array, data: Uint8Array, sessionKey: Uint8Array): void {
    if (destination.length < 32) throw new RangeError('Destination must be at least 32 bytes long');
    if (sessionKey.length < 24) throw new RangeError('Session key must be at least 24 bytes long');
    destination.set(createHmac('sha256', sessionKey.subarray(0, 24)).update(data).digest(), 0);
  }
}
export class KeyUtilities {
  static deriveSessionKey(destination: Uint8Array, key1: Uint8Array, challenge: Uint8Array): void {
    if (destination.length < 24 || key1.length < 24 || challenge.length < 18) throw new RangeError('Session key derivation requires 24 destination/key and 18 challenge bytes');
    const source = Buffer.alloc(24);
    HarpoFingerprint.fingerprintChallenge(source.subarray(0, 8), challenge);
    source.set(challenge.subarray(2, 18), 8);
    const digest = createHmac('sha256', key1.subarray(0, 24)).update(source).digest();
    destination.set(digest.subarray(0, 24)); source.fill(0); digest.fill(0);
  }
  static deriveChallengeEncryptionKey(destination: Uint8Array, randomKey: Uint8Array): void {
    if (randomKey.length < 24) throw new RangeError('The random key must be at least 24 bytes long');
    if (destination.length < 16) throw new RangeError('Key destination must be at least 16 bytes long');
    const magic = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]);
    destination.set(createHash('sha256').update(randomKey.subarray(0, 24)).update(magic).digest().subarray(0, 16));
  }
  static deriveSeedEncryptionKeyAndIv(destination: Uint8Array, a2: Uint8Array, a3: Uint8Array): void {
    if (destination.length < 48 || a2.length < 32 || a3.length < 64) throw new RangeError('Seed key derivation requires 48 destination, 32 A2 and 64 A3 bytes');
    const source = Buffer.alloc(97); Buffer.from(a2.subarray(0, 32)).reverse().copy(source);
    source.set(a3.subarray(0, 64), 32);
    try {
      for (const offset of [0, 32]) {
        source[96] = offset; const digest = createHash('sha256').update(source).digest();
        destination.set(digest.subarray(0, Math.min(48 - offset, 32)), offset); digest.fill(0);
      }
    } finally { source.fill(0); }
  }
  static deriveLegitimationChallengeKey(destination: Uint8Array, sessionKey: Uint8Array): void {
    if (sessionKey.length < 24 || destination.length < 24) throw new RangeError('Session key and destination must be at least 24 bytes long');
    // The C# Span.CopyTo targets exactly 24 bytes and rejects longer source keys.
    if (sessionKey.length > 24) throw new RangeError('Session key exceeds the 24-byte destination');
    const digest = createHash('sha256').update(sessionKey).update('MISTRUST', 'ascii').digest();
    destination.set(digest.subarray(4, 28)); digest.fill(0);
  }
}
