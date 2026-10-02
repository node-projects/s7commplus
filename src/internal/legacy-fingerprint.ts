// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { ContextMutator, FingerprintConsts } from './legacy-fingerprint-tables.js';

export class HarpoFingerprint {
  static fingerprintChallenge(fingerprintDestination: Uint8Array, challenge: Uint8Array): void {
    if (fingerprintDestination.length < 8) throw new RangeError('Fingerprint destination must be at least 8 bytes long');
    if (challenge.length < 18) throw new RangeError('Challenge must be at least 18 bytes long');
    const smallContext = new Uint8Array(FingerprintConsts.smallContextLength);
    const bigContext = new Uint32Array(FingerprintConsts.bigContextLengthDword);
    this.initializeContexts(smallContext, bigContext, challenge);
    for (let i = 0; i < FingerprintConsts.numberOfMutations; i++) {
      this.fingerprintSubProcedure(FingerprintConsts.data1Collection[i], FingerprintConsts.xorMagic[i], FingerprintConsts.data2Collection[i], smallContext, bigContext);
      ContextMutator.mutate(bigContext, i);
    }
    this.finalFingerprint(fingerprintDestination, smallContext);
  }

  static initializeContexts(smallContext: Uint8Array, bigContext: Uint32Array, challenge: Uint8Array): void {
    if (smallContext.length < FingerprintConsts.smallContextLength || bigContext.length < FingerprintConsts.bigContextLengthDword || challenge.length < 18) throw new RangeError('Context or challenge is too short');
    bigContext.set(FingerprintConsts.bigContextInitialValue);
    smallContext.set(challenge.subarray(2, 18));
  }

  static fingerprintSubProcedure(data1: readonly number[], xorMagic: number, data2: readonly number[], smallContext: Uint8Array, bigContext: Uint32Array): void {
    let index = 0, ctxOffset = 0;
    do {
      const pwVar0 = this.pwVarRead(data1[index++], smallContext);
      const pwVar1 = this.pwVarRead(data1[index++], smallContext);
      const pwVar2 = data1[index++];
      const static3 = ((pwVar1 & 0xf) | (pwVar0 << 4)) & 0xff;
      const t1 = (static3 >>> 3) + (ctxOffset >>> 2);
      const static6 = bigContext[t1 % 0x2f] ^ xorMagic;
      const t4 = ((7 - (pwVar1 & 7)) * 4) & 0x1f;
      const static5 = (static6 >>> t4) & 0xff;
      const bVar3 = (pwVar2 & 1) * -4 + 4;
      const ctxBufferIndex = pwVar2 >>> 1;
      const t5 = bVar3 & 0x1f;
      const data2Index = (static3 >>> 1) + ctxOffset;
      // HarpoS7 views ushort data as little-endian bytes.
      const data2Byte = (data2[data2Index >>> 1] >>> ((data2Index & 1) * 8)) & 0xff;
      smallContext[ctxBufferIndex] = (((data2Byte >>> this.pwVarMask(pwVar1)) ^ static5) & 0xf) << t5 |
        ((0xf0 >>> t5) & smallContext[ctxBufferIndex]);
      ctxOffset += 0x80;
    } while (index < data1.length);
  }

  static finalFingerprint(fingerprint: Uint8Array, smallContext: Uint8Array): void {
    // These nibble selections are the reduced form of the upstream masked XORs.
    fingerprint[0] = (smallContext[93] << 4) | (smallContext[224] >>> 4);
    fingerprint[1] = (smallContext[189] & 0xf0) | (smallContext[53] & 0xf);
    fingerprint[2] = (smallContext[119] << 4) | (smallContext[86] & 0xf);
    fingerprint[3] = (smallContext[83] & 0xf0) | (smallContext[33] >>> 4);
    fingerprint[4] = (smallContext[229] & 0xf0) | (smallContext[58] & 0xf);
    fingerprint[5] = (smallContext[69] & 0xf0) | (smallContext[165] & 0xf);
    fingerprint[6] = (smallContext[63] & 0xf0) | (smallContext[89] >>> 4);
    fingerprint[7] = (smallContext[172] & 0xf0) | (smallContext[247] & 0xf);
  }
  private static pwVarMask(value: number): number { return (((value & 1) * -4) + 4) & 0x1f; }
  private static pwVarRead(value: number, smallContext: Uint8Array): number {
    return smallContext[value >>> 1] >>> this.pwVarMask(value);
  }
}
