import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusTagAccessorCatalog as Catalog, PlcTagDInt, ItemAddress, Softdatatype, Reader, Writer } from '../dist/index.js';

function vectors(kind) {
  return JSON.parse(readFileSync(process.env.S7COMMPLUS_ACCESSOR_CATALOG_BEHAVIOR_VECTORS
    ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === kind);
}
function fault(error) {
  return { type: error.name, message: error.message.replaceAll('\r\n', '\n'), parameter: error.paramName ?? null,
    cause: error.cause ? { type: error.cause.name, message: error.cause.message.replaceAll('\r\n', '\n') } : null };
}
function call(action) {
  try { return { value: action(), error: null }; }
  catch (error) { return { value: null, error: fault(error) }; }
}
const snapshot = catalog => ({ hash: catalog.programStructureHash, requested: catalog.requestedSymbolCount, resolved: catalog.resolvedSymbolCount,
  missing: [...catalog.missingSymbols], wire: call(() => catalog.writeTo().toString('hex')) });
function resolved(shape) {
  if (shape === 'nullMap') return null;
  if (shape === 'missing') return new Map();
  const scalar = (name, address) => new PlcTagDInt(name, address, Softdatatype.S7COMMP_SOFTDATATYPE_DINT);
  const tag = scalar('Original', shape === 'nullAddress' ? null : Object.assign(new ItemAddress('8A0E0001.2'), { symbolCrc: 123 }));
  if (shape === 'aggregate' || shape === 'nullElement') tag.setAggregateElements([
    scalar('Child', new ItemAddress('8A0E0001.2.0')), shape === 'nullElement' ? null : scalar('Second', new ItemAddress('8A0E0001.2.1'))]);
  if (shape === 'nullAggregate') tag.elements = null;
  return new Map([['Scalar', shape === 'nullTag' ? null : tag], ['', shape === 'nullTag' ? null : tag]]);
}

test('accessor catalog constructors match actual C# validation order, nullable descriptors, duplicates and snapshots', () => {
  const cases = vectors('accessorCatalogConstructor'); assert.equal(cases.length, 392);
  for (const v of cases) assert.deepEqual(call(() => snapshot(new Catalog(v.hash, v.names, resolved(v.shape)))), v.result, JSON.stringify(v));
  const catalog = new Catalog('hash', [], new Map());
  assert.throws(() => { catalog.programStructureHash = 'other'; }, TypeError);
  assert.equal(catalog.programStructureHash, 'hash');
});

test('accessor catalog queries preserve complete C# named errors and early return/normalization order', () => {
  const cases = vectors('accessorCatalogQuery'); assert.equal(cases.length, 40);
  for (const v of cases) {
    const catalog = new Catalog('hash', ['Scalar', 'Missing', 'Other', '\ufeff'], resolved('scalar'));
    const result = call(() => v.operation === 'covers' ? catalog.coversSymbols(v.names) : v.operation === 'normalize' ? Catalog.normalizeSymbols(v.names)
      : [...(v.operation === 'create' ? catalog.createTags(v.names) : catalog.createTagDictionary(v.names))].map(([key, tag]) => ({ key, name: tag?.name ?? null })));
    assert.deepEqual(result, v.result, JSON.stringify(v));
  }
});

test('catalog missing-symbol arrays retain C# ownership and influence result removal without mutating stored descriptors', () => {
  const cases = vectors('accessorCatalogMissingOwnership'); assert.equal(cases.length, 5);
  for (const v of cases) {
    const catalog = new Catalog('hash', ['Missing', 'Scalar', 'Other'], resolved('scalar')), missing = catalog.missingSymbols;
    if (v.mutation !== 'none') missing[0] = v.mutation === 'null' ? null : v.mutation === 'duplicate' ? 'Other' : 'Scalar';
    if (v.mutation === 'both') missing[1] = 'Absent';
    assert.equal(catalog.missingSymbols === missing, v.retained);
    assert.deepEqual(snapshot(catalog), v.snapshot, v.mutation);
    assert.deepEqual(call(() => [...catalog.createTagDictionary(['Missing', 'Scalar', 'Other'])].map(([key, tag]) => ({ key, name: tag?.name ?? null }))), v.result, v.mutation);
  }
  const empties = vectors('accessorCatalogEmptyOwnership'); assert.equal(empties.length, 9);
  for (const v of empties) {
    const names = shape => shape === 'empty' ? [] : shape === 'scalar' ? ['Scalar'] : ['Missing'];
    const first = new Catalog('hash', names(v.left), resolved('scalar')), second = new Catalog('hash', names(v.right), resolved('scalar'));
    assert.equal(first.missingSymbols === second.missingSymbols, v.shared);
    assert.equal(!Object.getOwnPropertyDescriptor(first.missingSymbols, 'length').writable, v.fixedSize);
    assert.equal(!!Object.getOwnPropertyDescriptor(first, 'programStructureHash').writable, v.hashWritable);
  }
});

test('catalog stream guards and partial binary reads retain C# named errors, causes and consumed prefixes', () => {
  const guards = vectors('accessorCatalogStreamGuard'); assert.equal(guards.length, 24);
  for (const v of guards) {
    const result = call(() => {
      if (v.operation === 'read') return snapshot(Catalog.readFrom(v.nullSource ? null : Object.assign(new Reader(Buffer.alloc(0)), { canRead: !v.unavailable }), v.hash));
      const catalog = new Catalog('hash', ['Scalar'], resolved('scalar'));
      return catalog.writeTo(v.nullSource ? null : Object.assign(new Writer(), { canWrite: !v.unavailable })).toString('hex');
    });
    assert.deepEqual(result, v.result, JSON.stringify(v));
  }
  const reads = vectors('accessorCatalogReadFailure'); assert.ok(reads.length > 100);
  for (const v of reads) {
    const source = new Reader(Buffer.from(v.hex, 'hex'));
    assert.deepEqual(call(() => snapshot(Catalog.readFrom(source, 'hash'))), v.result, v.hex);
    assert.equal(source.offset, v.position, v.hex);
  }
});

test('catalog injected stream failures preserve actual C# wrapping, original exception identity and partial bytes', () => {
  const cases = vectors('accessorCatalogInjectedStream'); assert.equal(cases.length, 70);
  for (const v of cases) {
    const failure = Object.assign(new Error(v.type === 'ArgumentException' ? "injected (Parameter 'probe')" : 'injected'), { name: v.type });
    if (v.type === 'ArgumentException') failure.paramName = 'probe';
    let remaining = v.budget, caught = null;
    const reader = new Reader(Buffer.from(v.input, 'hex'));
    const originalRead = reader.bytes.bind(reader);
    reader.bytes = length => {
      if (remaining < length) { originalRead(remaining); remaining = 0; throw failure; }
      remaining -= length; return originalRead(length);
    };
    const writer = new Writer(), originalWrite = writer.bytes.bind(writer);
    writer.bytes = bytes => {
      if (remaining < bytes.length) { originalWrite(bytes.subarray(0, remaining)); remaining = 0; throw failure; }
      remaining -= bytes.length; return originalWrite(bytes);
    };
    try {
      if (v.operation === 'read') Catalog.readFrom(reader, 'hash');
      else new Catalog('hash', ['Scalar'], resolved('aggregate')).writeTo(writer);
    } catch (error) { caught = error; }
    assert.deepEqual(caught ? fault(caught) : null, v.error, JSON.stringify(v));
    assert.equal(caught === failure, v.original, JSON.stringify(v));
    assert.equal(caught?.cause === failure, v.originalCause, JSON.stringify(v));
    assert.equal(v.operation === 'read' ? reader.offset : writer.length, v.position);
    assert.equal(v.operation === 'read' ? reader.buffer.toString('hex') : writer.build().toString('hex'), v.bytes);
  }
});
