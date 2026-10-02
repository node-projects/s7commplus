import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
test('multi-variable requests match C# symbolic, raw, object-local and session-setup modes', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'multiRequest');
  assert.equal(vectors.length, 30);
  for (const v of vectors) {
    const addresses = Array.from({ length: v.count }, (_, i) => Object.assign(d.ItemAddress.parse('8A0E0001.80.2'), { symbolCrc: i }));
    const request = v.input === 'read' ? new d.GetMultiVariablesRequest(2) : new d.SetMultiVariablesRequest(2);
    if (request instanceof d.GetMultiVariablesRequest) { request.linkId = 0x1234; request.addressList = addresses; }
    else {
      request.inObjectId = v.input === 'object' ? 0xffffffff : 0;
      request.useRawAddressList = v.input === 'raw';
      request.addressListVar = addresses;
      request.addressList = Array.from({ length: v.count }, (_, i) => i + 128);
      request.valueList = Array.from({ length: v.count }, (_, i) => new d.ValueDInt(-i));
    }
    Object.assign(request, { sessionId: 0x12345678, sequenceNumber: 65535, integrityId: 128, withIntegrityId: v.integrity });
    if (v.input === 'setup') {
      const version = new d.ValueStruct(42); version.addStructElement(1, new d.ValueUDInt(7));
      request.setSessionSetupData(0x12345678, version);
    }
    const writer = new d.Writer();
    assert.equal(request.serialize(writer), v.length);
    assert.equal(writer.build().toString('hex'), v.hex, v.input);
    assert.equal(request.toString().replaceAll('\r\n', '\n'), v.diagnostic, v.input);
  }
});
test('ItemAddress exposes C#-named address operations', () => {
  const address = d.ItemAddress.parse('8A0E0001.80.2');
  assert.equal(address.getAccessString(), '8A0E0001.80.2');
  address.addLocalId(7);
  assert.equal(address.localIdCount, 3);
  assert.equal(address.getNumberOfFields(), 7);
  assert.equal(address.getLocalId(2), 7);
  address.copyLocalIds().pop();
  assert.equal(address.localIdCount, 3);
  assert.throws(() => address.getLocalId(3), RangeError);
  address.setAccessAreaToDatablock(65537);
  assert.equal(address.accessArea, 0x8a0e0001);
});
