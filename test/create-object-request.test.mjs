import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CreateObjectRequest, LegacyServerSessionRole, PObject, Ids, ValueRID, ValueDInt, ValueWString, Writer } from '../dist/index.js';

test('CreateObject session requests match C# bytes and diagnostics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'createObjectRequest');
  assert.equal(vectors.length, 24);
  for (const v of vectors) {
    const request = Object.assign(new CreateObjectRequest(v.version, 65535, v.integrity), { sessionId: 0xffffffff, integrityId: 0xffffffff });
    if (v.mode === 'null') request.setNullServerSessionData();
    else if (v.mode === 'custom') {
      request.setRequestIdValue(128, new ValueDInt(-128));
      const obj = new PObject(42, 43, 44);
      obj.addAttribute(45, new ValueWString('世界'));
      request.setRequestObject(obj);
    } else {
      request.setTiaServerSessionData(v.mode === 'engineering' ? LegacyServerSessionRole.EngineeringSystem : LegacyServerSessionRole.Hmi);
      const attrs = request.requestObject.attributes;
      const rid = attrs.get(Ids.ServerSessionClientRID).value;
      assert.ok(rid > 0 && rid <= 0xffffffff);
      assert.equal(attrs.get(Ids.ObjectVariableTypeName).value, `${attrs.get(Ids.ServerSessionHost).value}_${rid.toString(16).toUpperCase().padStart(8, '0')}_1600.1.115.1`);
      assert.ok(attrs.get(Ids.ServerSessionUser).value.length > 0);
      attrs.set(Ids.ServerSessionClientRID, new ValueRID(0x1234abcd));
      attrs.set(Ids.ServerSessionHost, new ValueWString('test-host'));
      attrs.set(Ids.ServerSessionUser, new ValueWString('test-user'));
      attrs.set(Ids.ObjectVariableTypeName, new ValueWString('test-host_1234ABCD_1600.1.115.1'));
    }
    const writer = new Writer();
    assert.equal(request.serialize(writer), v.length);
    assert.equal(writer.build().toString('hex'), v.hex);
    assert.equal(request.toString().replaceAll('\r\n', '\n'), v.diagnostic);
  }
});
