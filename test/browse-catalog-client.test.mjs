import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusBrowseOptions, S7CommPlusArrayDimension, S7CommPlusConnectionState, VarInfo, Softdatatype } from '../dist/index.js';

function vectors(kind) {
  return JSON.parse(readFileSync(process.env.S7COMMPLUS_BROWSE_CATALOG_CLIENT_VECTORS
    ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === kind);
}
function fault(error, signal) {
  if (!error) return null;
  if (signal?.aborted && error === signal.reason) return { type: 'cancellation', message: '<cancelled>', paramName: null, operation: null, code: null };
  return { type: error.name, message: error.message, paramName: error.paramName ?? null, operation: error.operation ?? null, code: error.errorCode ?? null };
}
const catalog = c => ({ hash: c.programStructureHash, requested: c.requestedSymbolCount, resolved: c.resolvedSymbolCount, missing: [...c.missingSymbols] });
const tags = result => [...result].map(([symbol, tag]) => ({ symbol, name: tag.name, access: tag.address.getAccessString(), datatype: tag.datatype }));
function fixture(variables) {
  const config = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', autoReconnect: false, requestTimeout: 321, browseTimeout: 654 });
  const client = new S7CommPlusClient(config), budgets = []; let connected = false, connects = 0, browses = 0, expanded = null;
  Object.defineProperty(client.protocolSession, 'isConnected', { get: () => connected });
  client.protocolSession.connect = async (_wire, _options, _signal, before) => { before?.(); connects++; connected = true; return 0; };
  client.protocolSession.tryDisconnect = async () => { connected = false; return 0; };
  client.protocolSession.browseVariables = async expand => {
    browses++; expanded = expand; budgets.push(client.protocolSession.readTimeout); return { result: 0, varInfoList: variables };
  };
  return { client, budgets, get connects() { return connects; }, get browses() { return browses; }, get expanded() { return expanded; } };
}

test('browse/catalog client guards match actual C# named failures, whitespace, validation timing, disposal and cancellation order', async () => {
  const cases = vectors('browseCatalogGuard'); assert.equal(cases.length, 288);
  for (const v of cases) {
    const f = fixture(null), { client } = f; if (v.disposed) await client.disposeAsync();
    const controller = new AbortController(); if (v.cancelled) controller.abort(); const signal = controller.signal;
    let result = null, failure, sync = false, pending;
    try {
      if (v.operation === 'static') result = catalog(S7CommPlusClient.createTagAccessorCatalog(v.nullVariables ? null : [], v.names, v.hash));
      else if (v.operation === 'browse') pending = client.browseAsync(v.expand === null ? null
        : Object.assign(new S7CommPlusBrowseOptions(), { expandPrimitiveArrayElements: v.expand }), signal);
      else if (v.operation === 'catalog') pending = client.createTagAccessorCatalogAsync(v.names, v.hash, signal);
      else pending = client.getTagsBySymbolsAsync(v.names, signal);
    } catch (error) { failure = error; sync = true; }
    if (pending) try {
      const value = await pending;
      result = v.operation === 'browse' ? { count: value.length, expanded: f.expanded }
        : v.operation === 'catalog' ? catalog(value) : { count: value.size };
    } catch (error) { failure = error; }
    assert.deepEqual({ result, sync, fault: fault(failure, signal), connects: f.connects, browses: f.browses,
      budgets: f.budgets, state: S7CommPlusConnectionState[client.state], cached: client.symbolCatalog !== null },
      Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'operation', 'nullVariables', 'hash', 'names', 'disposed', 'cancelled', 'expand'].includes(key))),
      `${v.operation}:${JSON.stringify(v.hash)}:${JSON.stringify(v.names)}:${v.disposed}:${v.cancelled}:${v.expand}`);
    await client.disposeAsync();
  }
});

test('array dimension constructor errors, unsigned upper bounds and immutable public members match actual C#', () => {
  const cases = vectors('browseArrayDimension'); assert.equal(cases.length, 25);
  for (const v of cases) {
    let value = null, failure;
    try {
      const dimension = new S7CommPlusArrayDimension(v.lower, v.count);
      value = { lowerBound: dimension.lowerBound, elementCount: dimension.elementCount, upperBound: dimension.upperBound,
        lowerReadOnly: Object.getOwnPropertyDescriptor(dimension, 'lowerBound').writable === false,
        countReadOnly: Object.getOwnPropertyDescriptor(dimension, 'elementCount').writable === false };
      assert.throws(() => { dimension.lowerBound = 12; }, TypeError); assert.throws(() => { dimension.elementCount = 9; }, TypeError);
      assert.equal(dimension.lowerBound, v.lower); assert.equal(dimension.elementCount, v.count);
    } catch (error) { failure = error; }
    assert.deepEqual({ value, fault: fault(failure) }, { value: v.value, fault: v.fault }, `${v.lower}:${v.count}`);
  }
});

test('null/empty and retained browse catalogs match C# metadata ownership, duplicate order, one-shot isolation, reconnect and invalidation', async () => {
  const cases = vectors('browseCatalogWorkflow'); assert.equal(cases.length, 8);
  for (const v of cases) {
    const make = (name, accessSequence) => Object.assign(new VarInfo(), { name, accessSequence, softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_DINT });
    const variables = v.mode === 'null' ? null : [];
    if (['populated', 'duplicates'].includes(v.mode)) {
      variables.push(make('DB.Value', '8A0E0001.2')); if (v.mode === 'duplicates') variables.push(make('DB.Value', '8A0E0009.2'));
    }
    const f = fixture(variables), { client } = f, results = [];
    async function action(signal) {
      results.push({ stage: 'first', tags: tags(await client.getTagsBySymbolsAsync(['DB.Value', 'Missing'], signal)) });
      if (variables?.length) { variables[0].name = 'DB.Renamed'; variables[0].accessSequence = '8A0E0002.2'; variables.push(make('DB.New', '8A0E0003.2')); }
      const requested = ['DB.Value', 'DB.Renamed', 'DB.New', 'Missing'];
      results.push({ stage: 'mutated', tags: tags(await client.getTagsBySymbolsAsync(requested, signal)) });
      const oneShot = await client.createTagAccessorCatalogAsync(requested, ' hash ', signal);
      results.push({ stage: 'oneShot', catalog: catalog(oneShot), tags: tags(oneShot.createTags(requested)) });
      results.push({ stage: 'afterOneShot', tags: tags(await client.getTagsBySymbolsAsync(requested, signal)) });
      await client.disconnectAsync(signal); await client.connectAsync(signal);
      results.push({ stage: 'reconnected', tags: tags(await client.getTagsBySymbolsAsync(requested, signal)) });
      await client.invalidateSymbolCatalogAsync(signal);
      results.push({ stage: 'invalidated', tags: tags(await client.getTagsBySymbolsAsync(requested, signal)) });
    }
    if (v.scoped) await client.executeWithTimeoutAsync(987, action); else await action();
    assert.deepEqual({ results, budgets: f.budgets, connects: f.connects, browses: f.browses,
      restoredTimeout: client.protocolSession.requestTimeoutMilliseconds, state: S7CommPlusConnectionState[client.state] },
      Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'mode', 'scoped'].includes(key))), `${v.mode}:${v.scoped}`);
    await client.disposeAsync();
  }
});
