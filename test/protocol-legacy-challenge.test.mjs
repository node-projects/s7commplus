import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer } from '../dist/binary.js';
import { Ids, Functioncode } from '../dist/constants.js';
import { S7CommPlusClientOptions } from '../dist/client-options.js';
import { S7CommPlusProtocolLegacyChallenge } from '../dist/internal/protocol-legacy-challenge.js';
import { LegacyChallengeHandshake } from '../dist/internal/legacy-challenge-handshake.js';
import { CreateObjectResponse } from '../dist/core/create-object-response.js';
import { PObject } from '../dist/core/p-object.js';
import { ValueWString, ValueUSIntArray } from '../dist/core/primitive-values.js';
import { ValueBlob } from '../dist/core/blob-values.js';
import { S7Consts } from '../dist/net/errors.js';
const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'legacyPlcSimScheme');
const random = () => { let i = 0; return bytes => bytes.fill([0x33, 0x44, 0x55, 0x66][i++ % 4]); };
const challenge = Array.from({ length: 20 }, (_, i) => i * 7);
function handshake(fingerprint) {
  const response = new CreateObjectResponse(1); response.objectIds = [0x256]; response.responseObject = new PObject();
  response.responseObject.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(fingerprint));
  response.responseObject.addAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(challenge));
  return LegacyChallengeHandshake.tryParse(Buffer.alloc(0), response);
}
test('legacy authentication orchestration uses the resolver and preserves C# full blob/key output', () => {
  const options = new S7CommPlusClientOptions(), publicKey = Buffer.from(vector.publicKey, 'hex');
  options.legacyPublicKeyResolver = fingerprint => { assert.equal(fingerprint, '03:custom'); return publicKey; };
  const helper = new S7CommPlusProtocolLegacyChallenge({}, () => {}, random());
  const result = helper.tryCreateLegacyAuthentication(handshake('03:custom'), options);
  assert.equal(result.keyBlob.toString('hex'), vector.blob.slice(0, 432));
  assert.equal(result.sessionKey.toString('hex'), vector.sessionKey);
  assert.equal(result.keyFamily, 3); assert.notEqual(result.publicKey, publicKey);
  assert.equal(helper.legacyAttemptedPublicKeyFingerprint, null);
});
test('legacy public-key discovery honors disabled fallback, overrides and unknown keys', () => {
  const options = new S7CommPlusClientOptions(); options.legacyPublicKeyFallbackEnabled = false;
  const helper = new S7CommPlusProtocolLegacyChallenge({}, () => {}, random());
  assert.equal(helper.tryCreateLegacyAuthentication(handshake('03'), options), null);
  options.legacyPublicKeyFingerprintOverride = '03:unknown';
  assert.equal(helper.tryCreateLegacyAuthentication(handshake('03'), options), null);
  options.legacyPublicKeyFingerprintOverride = null; options.legacyPublicKeyFallbackEnabled = true;
  const result = helper.tryCreateLegacyAuthentication(handshake('03'), options);
  assert.ok(result); assert.ok(helper.legacyPublicKeyFallbackFingerprints.length > 1);
  assert.equal(helper.legacyAttemptedPublicKeyFingerprint, helper.legacyPublicKeyFallbackFingerprints[0]);
});
test('legacy key renewal switches keys only after successful acknowledgment and preserves old key on failure', async () => {
  for (const failure of ['none', 'challengeTransport', 'challengeValue', 'renewalTransport', 'renewalCode']) {
    const publicKey = Buffer.from(vector.publicKey, 'hex');
    let calls = 0, installed;
    const session = { sessionId: 0x256, receivedPdu: null, async sendFunctionAndWait(request) {
      calls++; assert.equal(installed, undefined);
      request.sequenceNumber = 1;
      if (calls === 1 && failure === 'challengeTransport') return 123;
      if (calls === 2 && failure === 'renewalTransport') return 456;
      const writer = new Writer().u8(3).u8(0x32).u16(0).u16(request.functionCode).u16(0).u16(1).u8(0x34).vlq(failure === 'renewalCode' && calls === 2 ? 1 : 0, 64);
      if (calls === 1) {
        assert.equal(request.functionCode, Functioncode.GetVarSubStreamed); assert.equal(request.address, Ids.ServerSessionRequest);
        writer.u8(1);
        (failure === 'challengeValue' ? new ValueBlob(0, Buffer.alloc(20)) : new ValueUSIntArray(challenge)).serialize(writer);
      } else {
        assert.equal(request.functionCode, Functioncode.SetVariable); assert.equal(request.address, Ids.SessionKey);
        assert.equal(request.value.getStructElement(Ids.SecurityKeyEncryptedKey).getValue().toString('hex'), vector.blob.slice(0, 432));
      }
      writer.vlq(0);
      const bytes = writer.build();
      // The response dispatcher applies the acknowledged renewal before releasing the waiter.
      helper.applyLegacySessionKeyRenewal(new Reader(bytes), request.functionCode, request.sequenceNumber);
      session.receivedPdu = new Reader(bytes); return 0;
    }};
    const helper = new S7CommPlusProtocolLegacyChallenge(session, key => { assert.equal(calls, 2); installed = Buffer.from(key); }, random());
    const result = await helper.renewLegacySessionKey(3, publicKey);
    if (failure === 'none') { assert.equal(result, 0); assert.equal(installed.toString('hex'), vector.sessionKey); }
    else { assert.equal(installed, undefined); assert.equal(result, failure === 'challengeTransport' ? 123 : failure === 'renewalTransport' ? 456 : S7Consts.errS7CommPlusLegacyAuthentication); }
  }
});
