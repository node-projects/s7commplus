import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Writer } from '../dist/binary.js';
import { Ids } from '../dist/constants.js';
import { CreateObjectResponse } from '../dist/core/create-object-response.js';
import { PObject } from '../dist/core/p-object.js';
import { ValueStruct } from '../dist/core/struct-values.js';
import { ValueWString, ValueUSIntArray } from '../dist/core/primitive-values.js';
import { LegacyChallengeHandshake } from '../dist/internal/legacy-challenge-handshake.js';
test('legacy family/version parsing preserves C# numeric, whitespace and ordinal casing rules', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyHandshakeBoundary');
  assert.equal(vectors.length, 67);
  for (const v of vectors) {
    const response = new CreateObjectResponse(1); response.objectIds = [v.sessionId]; response.responseObject = new PObject();
    if (v.fingerprint !== null) response.responseObject.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(v.fingerprint));
    response.responseObject.addAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(Array.from({ length: 20 }, (_, i) => i)));
    if (v.version !== null) {
      const version = new ValueStruct(Ids.LID_SessionVersionStruct);
      version.addStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(v.version));
      response.responseObject.addAttribute(Ids.ServerSessionVersion, version);
    }
    const handshake = LegacyChallengeHandshake.tryParse(Buffer.from(v.pdu, 'hex'), response);
    assert.equal(handshake !== null, v.parsed, JSON.stringify(v));
    if (handshake) {
      assert.equal(handshake.authenticationFrameKind, v.frame, JSON.stringify(v));
      assert.equal(handshake.serverSessionVersion, v.parsedVersion, JSON.stringify(v));
      assert.equal(handshake.keyFamily, v.family, JSON.stringify(v));
    }
  }
});
test('legacy parsed/raw handshakes, frame selection and request bytes match C#', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyHandshake');
  assert.equal(vectors.length, 120);
  for (const v of vectors) {
    const response = new CreateObjectResponse(1); response.objectIds = [v.sessionId]; response.responseObject = new PObject();
    const version = new ValueStruct(Ids.LID_SessionVersionStruct);
    version.addStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(v.version));
    const challenge = Array.from({ length: 20 }, (_, i) => i * 7);
    if (!v.raw) {
      response.responseObject.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(v.fingerprint));
      response.responseObject.addAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(challenge));
      response.responseObject.addAttribute(Ids.ServerSessionVersion, version);
    }
    const handshake = LegacyChallengeHandshake.tryParse(Buffer.from(v.pdu, 'hex'), response);
    assert.ok(handshake); assert.equal(handshake.fingerprint, v.fingerprint);
    assert.equal(handshake.authenticationFrameKind, v.frame); assert.equal(handshake.serverSessionVersion, v.parsedVersion);
    assert.equal(handshake.keyFamily, v.family); assert.equal(handshake.omsKeyFamily, v.omsFamily);
    assert.deepEqual(handshake.challenge, Buffer.from(challenge)); assert.equal(handshake.sessionId, v.sessionId);
    const publicId = Buffer.from([0, 1, 2, 3, 4, 5, 6, 7]), sessionKeyId = Buffer.from([255, 254, 253, 252, 251, 250, 249, 248]);
    const blob = Buffer.from(Array.from({ length: v.family === 3 ? 216 : 180 }, (_, i) => i));
    const request = LegacyChallengeHandshake.createAuthenticationRequest(v.family, v.sessionId, publicId, sessionKeyId, blob, version, v.role, v.frame);
    const writer = new Writer(); request.serialize(writer); assert.equal(writer.build().toString('hex'), v.request);
    const renewal = LegacyChallengeHandshake.createSessionKeyRenewalRequest(v.family, v.sessionId, publicId, sessionKeyId, blob);
    const renewalWriter = new Writer(); renewal.serialize(renewalWriter); assert.equal(renewalWriter.build().toString('hex'), v.renewal);
  }
});
