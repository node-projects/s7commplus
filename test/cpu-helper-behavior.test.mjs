import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
const Service = d.S7CommPlusMetadataService;
const vectors = JSON.parse(readFileSync(process.env.S7_CPU_HELPER_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const values = {
  USInt: 8,
  UInt: 8,
  UDInt: 8,
  ULInt: 8n,
  SInt: -8,
  Int: -8,
  DInt: -8,
  LInt: 9007199254740993n,
  Byte: 8,
  Word: 8,
  DWord: 8,
  LWord: 9007199254740993n,
  Real: 1.1,
  LReal: 2.5,
  Timespan: 1500000n,
};
function input(v) {
  if (v.type === 'null') return null;
  if (v.type === 'Bool') return new d.ValueBool(true);
  if (v.type === 'WString') return new d.ValueWString('8');
  if (v.type === 'Struct') return new d.ValueStruct(1);
  if (v.type === 'DIntArray') return new d.ValueDIntArray([8]);
  const special = { nan: NaN, infinity: Infinity, negativeInfinity: -Infinity, above32: 2147483648,
    above64: 9223372036854775808, negativeZero: -0 };
  const value = Object.hasOwn(special, v.mode) ? special[v.mode] : values[v.type];
  const Type = d['Value' + v.type];
  const output = new Type(value);
  return { output, Type };
}
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
function wireSession(v) {
  const calls = []; let index = 0;
  const session = { sessionId: 1, checkResponse: () => 0, receivedPdu: new d.Reader(Buffer.alloc(0)), async sendFunctionAndWait(request) {
    const output = new d.Writer(); request.serialize(output); calls.push('send:' + output.build().toString('hex'));
    const reply = v.replies[index++]; assert.ok(reply);
    if (reply.hex !== null) session.receivedPdu = new d.Reader(Buffer.from(reply.hex, 'hex'));
    return reply.result;
  } };
  return { session, calls, consumed: () => index };
}
function number(value) { return typeof value === 'bigint' ? String(value) : value; }
test('CPU culture decoder preserves C# null stages, output publication and typed getter dispatch', async () => {
  const cases = vectors.filter(v => v.kind === 'cpuCultureHelperBehavior'); assert.equal(cases.length, 9);
  for (const v of cases) {
    const { session, calls, consumed } = wireSession(v); let shadowCalls = 0, checkCalls = 0;
    session.checkResponse = (request, response) => {
      checkCalls++;
      const root = new d.PObject(d.Ids.NativeObjects_theTextContainer_Rid, d.Ids.TextContainer_Class_Rid);
      const value = v.mode === 'nullArray' ? new d.ValueUIntArray(null) : v.mode === 'shadowScalar' ? new d.ValueUInt(1031)
        : v.mode === 'nullValue' ? null : new d.ValueUIntArray(v.mode === 'empty' ? [] : [1031, 1033]);
      if (['shadowArray', 'shadowScalar'].includes(v.mode)) value.getValue = () => { shadowCalls++; throw new Error('shadow cultures'); };
      if (v.mode !== 'missing') root.addAttribute(d.Ids.TextContainer_LCIDs_Aid, value);
      if (v.mode === 'nullAttributes') root.attributes = null;
      response.objects = v.mode === 'nullObjects' ? null : v.mode === 'nullObject' ? [null] : [root];
      return 0;
    };
    let result = null, output = null, error;
    try { const reply = await new Service(session).getCpuCultureInfo(); result = reply.result; output = reply.cultureInfo; }
    catch (caught) { error = caught; }
    const summary = output === null ? null : {
      languageIds: output.languageIds, cultures: output.cultures.map(c => ({ lcid: c.lcid, name: c.name })),
      unresolvedLanguageIds: output.unresolvedLanguageIds, primaryLanguageId: output.primaryLanguageId,
      primaryCulture: output.primaryCulture === null ? null : { lcid: output.primaryCulture.lcid, name: output.primaryCulture.name },
    };
    assert.deepEqual({ result, output: summary, shadowCalls, checkCalls, error: fault(error), calls },
      { result: v.result, output: v.output, shadowCalls: v.shadowCalls, checkCalls: v.checkCalls, error: v.error, calls: v.calls }, v.mode);
    assert.equal(consumed(), v.replies.length);
  }
});
test('CPU numeric helpers retain actual C# success flags, failed/throwing output defaults and nonvirtual getters', () => {
  const cases = vectors.filter(v => v.kind === 'cpuHelperBehavior'); assert.equal(cases.length, 164);
  for (const v of cases) {
    let provided = input(v), shadowCalls = 0;
    if (provided?.output) {
      provided = provided.output;
      if (v.mode === 'shadow') provided.getValue = () => { shadowCalls++; throw new Error('shadow getter'); };
    }
    const output = { value: v.method === 'TryGetInt64' ? 77n : 77 };
    let success = null, error;
    try { success = Service[v.method[0].toLowerCase() + v.method.slice(1)](provided, output); }
    catch (caught) { error = caught; }
    assert.deepEqual({ success, output: number(output.value), shadowCalls, error: fault(error) },
      { success: v.success, output: v.method === 'TryGetInt64' ? v.output : Number(v.output), shadowCalls: v.shadowCalls, error: v.error }, v.method + '/' + v.type + '/' + v.mode);
  }
});
test('CPU struct helper distinguishes missing and stored-null entries through the actual C# out contract', () => {
  const cases = vectors.filter(v => v.kind === 'cpuStructHelperBehavior'); assert.equal(cases.length, 8);
  for (const v of cases) {
    const structure = new d.ValueStruct(1), provided = v.mode === 'presentNull' ? null : new d.ValueDInt(8);
    if (!['missing', 'shadowMissing'].includes(v.mode)) structure.addStructElement(v.id >>> 0, provided);
    let shadowCalls = 0;
    if (v.mode.startsWith('shadow')) structure.getStructElement = () => { shadowCalls++; throw new Error('shadow lookup'); };
    const input = v.mode === 'null' ? null : v.mode === 'scalar' ? new d.ValueDInt(8) : structure;
    const output = { value: new d.ValueBool(true) };
    const success = Service.tryGetStructElement(input, v.id, output);
    assert.deepEqual({ success, isNull: output.value === null, retainedElement: output.value === null || output.value === provided, shadowCalls },
      { success: v.success, isNull: v.isNull, retainedElement: v.retainedElement, shadowCalls: v.shadowCalls }, v.mode);
  }
});
test('CPU project helper uses C# declaring-class getters with null arrays and null names', () => {
  const cases = vectors.filter(v => v.kind === 'cpuProjectHelperBehavior'); assert.equal(cases.length, 10);
  for (const v of cases) {
    const provided = new d.ValueWStringArray(v.input); let shadowCalls = 0;
    if (v.shadow) provided.getValue = () => { shadowCalls++; throw new Error('shadow names'); };
    assert.deepEqual({ output: Service.getOptionalCpuProjectName(provided), shadowCalls },
      { output: v.output, shadowCalls: v.shadowCalls }, v.mode + '/' + v.shadow);
  }
});
test('CPU read helpers retain actual C# output defaults, ushort addresses, packets and exceptions', async () => {
  const cases = vectors.filter(v => v.kind === 'cpuReadHelperBehavior'); assert.equal(cases.length, 36);
  for (const v of cases) {
    const { session, calls, consumed } = wireSession(v);
    const service = new Service(session), output = { value: v.method === 'ReadOptionalMemorySize' ? 77n : 77 };
    let result = null, error;
    try { result = await service[v.method[0].toLowerCase() + v.method.slice(1)](v.address, output); }
    catch (caught) { error = caught; }
    assert.deepEqual({ result, output: number(output.value), error: fault(error), calls },
      { result: v.result, output: v.method === 'ReadOptionalMemorySize' ? v.output : Number(v.output), error: v.error, calls: v.calls }, v.method + '/' + v.mode + '/' + v.address);
    assert.equal(consumed(), v.replies.length);
  }
});
test('CPU memory-area helper preserves C# partial collections, first-error refs, two reads and add failures', async () => {
  const cases = vectors.filter(v => v.kind === 'cpuMemoryHelperBehavior'); assert.equal(cases.length, 60);
  for (const v of cases) {
    const { session, calls, consumed } = wireSession(v), service = new Service(session);
    const areas = v.collection === 'null' ? null : [new d.S7CommPlusCpuMemoryArea('seed', 'Seed', 10n, 5n)];
    if (v.collection === 'reject') areas.push = () => {
      throw Object.assign(new Error('area add failed'), { name: 'InvalidOperationException' });
    };
    const firstError = { value: v.initialError }; let error;
    try { await service.readMemoryArea(areas, firstError, null, null, -1, 65536); }
    catch (caught) { error = caught; }
    assert.deepEqual({ firstError: firstError.value,
      areas: areas?.map(area => ({ key: area.key, name: area.name, total: String(area.totalBytes), used: String(area.usedBytes) })) ?? null,
      error: fault(error), calls }, { firstError: v.firstError, areas: v.areas, error: v.error, calls: v.calls },
      v.mode + '/' + v.initialError + '/' + v.collection);
    assert.equal(consumed(), v.replies.length);
  }
});
test('CPU recursive traversal preserves C# null-predicate/null-object stages and nonvirtual child lookup', () => {
  const cases = vectors.filter(v => v.kind === 'cpuTraversalHelperBehavior'); assert.equal(cases.length, 9);
  for (const v of cases) {
    const parent = new d.PObject(1, 10); parent.addObject(new d.PObject(2, 20)); let shadowCalls = 0;
    if (v.mode === 'shadowChild') parent.getObjects = () => { shadowCalls++; throw new Error('shadow children'); };
    const objects = v.mode === 'nullBoth' ? null : v.mode === 'emptyNullPredicate' ? []
      : v.mode.startsWith('nullObject') ? [null, parent] : [parent];
    const visited = [];
    const predicate = ['nullBoth', 'emptyNullPredicate', 'nullPredicate'].includes(v.mode) ? null : object => {
      visited.push(object?.relationId ?? null);
      return v.mode === 'nullObjectFound' || object?.relationId === (v.mode === 'root' ? 1 : ['child', 'shadowChild'].includes(v.mode) ? 2 : 999);
    };
    let found = null, error;
    try { found = Service.findObject(objects, predicate); } catch (caught) { error = caught; }
    assert.deepEqual({ visited, found: found?.relationId ?? null, shadowCalls, error: fault(error) },
      { visited: v.visited, found: v.found, shadowCalls: v.shadowCalls, error: v.error }, v.mode);
  }
});

