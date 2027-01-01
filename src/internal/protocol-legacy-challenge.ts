// Legacy authentication/key renewal from S7CommPlusProtocolSession.LegacyChallenge.cs.
// LGPL-3.0-or-later. Transport calls are asynchronous in the native port.
import { randomFillSync } from 'node:crypto';
import { isNullOrWhiteSpace } from './string-compatibility.js';
import { S7CommPlusClientOptions } from '../client-options.js';
import { Ids } from '../constants.js';
import type { Reader } from '../binary.js';
import { GetVarSubstreamedRequest, type SetVariableRequest } from '../core/basic-requests.js';
import { GetVarSubstreamedResponse } from '../core/get-var-substreamed-response.js';
import { SetVariableResponse } from '../core/set-variable-response.js';
import { ValueUSIntArray } from '../core/primitive-values.js';
import { S7Consts } from '../net/errors.js';
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
import { LegacyChallengeHandshake } from './legacy-challenge-handshake.js';
import { LegacyAuthenticationScheme } from './legacy-authentication-scheme.js';
import { CommonConstants, EPublicKeyFamily, KeyExtensions } from './legacy-blob-metadata.js';
import { DefaultPublicKeyStore, LegacyPublicKeyCatalog, UnknownPublicKeyException } from './legacy-public-key-catalog.js';

export interface LegacyAuthenticationData {
  keyBlob: Buffer; sessionKey: Buffer; keyFamily: EPublicKeyFamily; publicKey: Buffer;
}

class PendingLegacySessionKeyRenewal {
  constructor(readonly request: SetVariableRequest, readonly newSessionKey: Buffer) {}
}

export class S7CommPlusProtocolLegacyChallenge {
  private pendingRenewal?: PendingLegacySessionKeyRenewal;
  get hasPendingRenewal(): boolean { return this.pendingRenewal !== undefined; }
  clearPendingRenewal(): void {
    this.pendingRenewal?.newSessionKey.fill(0);
    this.pendingRenewal = undefined;
  }
  applyLegacySessionKeyRenewal(pdu: Reader, functionCode: number, sequenceNumber: number): void {
    const pending = this.pendingRenewal;
    if (!pending || pending.request.functionCode !== functionCode || pending.request.sequenceNumber !== sequenceNumber) return;
    if (SetVariableResponse.deserializeFromPdu(pdu)?.returnValue !== 0n) return;
    this.pendingRenewal = undefined;
    this.setSessionKey(pending.newSessionKey);
  }
  legacyPublicKeyFallbackFingerprints: readonly string[] | null = null;
  legacyAttemptedPublicKeyFingerprint: string | null = null;
  constructor(private readonly session: IS7CommPlusProtocolSession,
    private readonly setSessionKey: (key: Uint8Array) => void,
    private readonly fillRandom: (buffer: Uint8Array) => void = randomFillSync) {}

  tryCreateLegacyAuthentication(challenge: LegacyChallengeHandshake, options: S7CommPlusClientOptions): LegacyAuthenticationData | null {
    let sessionKey: Buffer | undefined;
    try {
      let resolved = options.legacyPublicKeyResolver?.(challenge.fingerprint);
      if (!resolved?.length) {
        let fingerprint = options.getLegacyPublicKeyFingerprint(challenge.fingerprint);
        if (fingerprint?.length === 2 && options.legacyPublicKeyFallbackEnabled) {
          const candidates = LegacyPublicKeyCatalog.getFingerprints(fingerprint);
          if (candidates.length) { this.legacyPublicKeyFallbackFingerprints = candidates; fingerprint = candidates[0]; }
          else fingerprint = null;
        }
        if (fingerprint === null || isNullOrWhiteSpace(fingerprint) || fingerprint.length === 2) {
          options.logger?.log('debug', `Legacy S7CommPlus PLC ${options.address}:${options.port} reported incomplete public-key fingerprint ${challenge.fingerprint ?? '(null)'}, and automatic public-key fallback is ${options.legacyPublicKeyFallbackEnabled ? 'unavailable' : 'disabled'}.`);
          return null;
        }
        if (fingerprint !== challenge.fingerprint) {
          options.logger?.log('debug', `Legacy S7CommPlus PLC ${options.address}:${options.port} reported family-only public-key fingerprint ${challenge.fingerprint ?? '(null)'}; using public-key fingerprint ${fingerprint}.`);
        }
        this.legacyAttemptedPublicKeyFingerprint = fingerprint;
        const store = new DefaultPublicKeyStore();
        resolved = Buffer.alloc(store.getPublicKeyLength(fingerprint)); store.readPublicKey(resolved, fingerprint);
      }
      const publicKey = Buffer.from(resolved), keyFamily = challenge.keyFamily;
      sessionKey = Buffer.alloc(24);
      const keyBlob = Buffer.alloc(keyFamily === EPublicKeyFamily.PlcSim ? CommonConstants.encryptedBlobLengthPlcSim : CommonConstants.encryptedBlobLengthRealPlc);
      LegacyAuthenticationScheme.authenticate(keyBlob, sessionKey, challenge.challenge, publicKey, keyFamily, this.fillRandom);
      return { keyBlob, sessionKey, keyFamily, publicKey };
    } catch (error) {
      sessionKey?.fill(0);
      if (error instanceof UnknownPublicKeyException) {
        options.logger?.log('debug', `Legacy S7CommPlus public key ${challenge.fingerprint ?? '(null)'} is not available.`, error);
      } else {
        options.logger?.log('debug', `Legacy S7CommPlus authentication blob creation failed for PLC ${options.address}:${options.port}.`, error as Error);
      }
      return null;
    }
  }

  async renewLegacySessionKey(keyFamily: EPublicKeyFamily, publicKey: Uint8Array): Promise<number> {
    const challengeRequest = new GetVarSubstreamedRequest(2);
    challengeRequest.inObjectId = this.session.sessionId; challengeRequest.address = Ids.ServerSessionRequest;
    let result = await this.session.sendFunctionAndWait(challengeRequest);
    if (result !== 0) return result;
    const response = GetVarSubstreamedResponse.deserializeFromPdu(this.session.receivedPdu);
    if (!response || response.returnValue !== 0n || !(response.value instanceof ValueUSIntArray)) return S7Consts.errS7CommPlusLegacyAuthentication;
    const challenge = response.value.getValue();
    if (challenge === null || challenge.length !== 20) return S7Consts.errS7CommPlusLegacyAuthentication;
    const newSessionKey = Buffer.alloc(24);
    try {
      const blob = Buffer.alloc(keyFamily === EPublicKeyFamily.PlcSim ? CommonConstants.encryptedBlobLengthPlcSim : CommonConstants.encryptedBlobLengthRealPlc);
      LegacyAuthenticationScheme.authenticate(blob, newSessionKey, Buffer.from(challenge), publicKey, keyFamily, this.fillRandom);
      const publicKeyId = Buffer.alloc(8), sessionKeyId = Buffer.alloc(8);
      KeyExtensions.deriveKeyId(publicKey, publicKeyId); KeyExtensions.deriveKeyId(newSessionKey, sessionKeyId);
      const request = LegacyChallengeHandshake.createSessionKeyRenewalRequest(keyFamily, this.session.sessionId, publicKeyId, sessionKeyId, blob);
      if (!request) return S7Consts.errS7CommPlusLegacyAuthentication;
      this.pendingRenewal = new PendingLegacySessionKeyRenewal(request, newSessionKey);
      try {
        result = await this.session.sendFunctionAndWait(request);
        if (result !== 0) return result;
        const renewal = SetVariableResponse.deserializeFromPdu(this.session.receivedPdu);
        if (!renewal || renewal.returnValue !== 0n) return S7Consts.errS7CommPlusLegacyAuthentication;
        return 0;
      } finally {
        if (this.pendingRenewal?.request === request) this.pendingRenewal = undefined;
      }
    } finally { newSessionKey.fill(0); }
  }
}
