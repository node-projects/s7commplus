import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('request classes reproduce C# wire bytes, lengths and diagnostics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'basicRequest');
  assert.equal(vectors.length, 288);
  for (const vector of vectors) {
    const request = vector.input === 'InitSslRequest'
      ? new driver.InitSslRequest(vector.version, vector.sequence, vector.sample) : new driver[vector.input](vector.version);
    request.sessionId = vector.sample;
    request.sequenceNumber = vector.sequence;
    request.integrityId = vector.sample;
    request.withIntegrityId = vector.integrity;
    if (request instanceof driver.DeleteObjectRequest) request.deleteObjectId = vector.sample;
    if (request instanceof driver.GetVariableRequest) {
      request.inObjectId = request.address = vector.sample;
      request.transportFlags = 0x74;
    }
    if (request instanceof driver.GetVarSubstreamedRequest) {
      request.useOldFirmwareV2IntegrityFraming = vector.oldFraming;
      request.inObjectId = vector.sample;
      request.address = vector.sample & 0xffff;
      request.transportFlags = 0x74;
    }
    if (request instanceof driver.SetVariableRequest) {
      request.inObjectId = request.address = vector.sample;
      request.value = new driver.ValueDInt(vector.sample | 0);
      request.transportFlags = 0x74;
    }
    const writer = new driver.Writer().u8(99);
    assert.equal(request.serialize(writer), vector.length);
    assert.equal(writer.build().subarray(1).toString('hex'), vector.hex);
    assert.equal(request.getProtocolVersion(), vector.version);
    assert.equal(request.toString().replaceAll('\r\n', '\n'), vector.diagnostic);
  }
});
