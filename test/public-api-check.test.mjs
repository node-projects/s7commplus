import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

test('public API gate rejects missing arguments, incompatible types and mixed-overload matches', () => {
  const contracts = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
    .filter(vector => vector.kind === 'publicApi');
  assert.ok(contracts.length > 100);
  const temporaryRoot = realpathSync(tmpdir());
  const directory = mkdtempSync(join(temporaryRoot, 's7-api-audit-'));
  const oracle = join(directory, 'api.json');
  const script = fileURLToPath(new URL('../scripts/check-public-api.mjs', import.meta.url));
  const run = () => spawnSync(process.execPath, [script, '--signatures', '--oracle-file', oracle], { encoding: 'utf8', timeout: 60000 });
  try {
    writeFileSync(oracle, JSON.stringify(contracts));
    const baseline = run();
    assert.equal(baseline.status, 0, baseline.stderr + baseline.stdout);

    const changedType = structuredClone(contracts);
    const list = changedType.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusTextList');
    list.members.find(member => member.name === 'TryResolve').parameters[0].type = 'System.String';
    writeFileSync(oracle, JSON.stringify(changedType));
    const typeFailure = run();
    assert.equal(typeFailure.status, 1, typeFailure.stderr);
    assert.match(typeFailure.stderr, /Parameter types need review: S7CommPlusDriver\.S7CommPlusTextList\.TryResolve/);

    const changedReturn = structuredClone(contracts);
    const catalog = changedReturn.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusTagAccessorCatalog');
    catalog.members.find(member => member.name === 'CoversSymbols').returnType = 'System.String';
    writeFileSync(oracle, JSON.stringify(changedReturn));
    const returnFailure = run();
    assert.equal(returnFailure.status, 1, returnFailure.stderr);
    assert.match(returnFailure.stderr, /Return type needs review: S7CommPlusDriver\.S7CommPlusTagAccessorCatalog\.CoversSymbols/);

    const changedConstructor = structuredClone(contracts);
    const entry = changedConstructor.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusTextListEntry');
    entry.constructors[0].parameters.push({ name: 'newRequiredFlag', type: 'System.Boolean', optional: false, out: false, paramArray: false });
    writeFileSync(oracle, JSON.stringify(changedConstructor));
    const overloadFailure = run();
    assert.equal(overloadFailure.status, 1, overloadFailure.stderr);
    assert.match(overloadFailure.stderr, /Signature needs review: S7CommPlusDriver\.S7CommPlusTextListEntry\.constructor/);

    const mixedOverload = structuredClone(contracts);
    const client = mixedOverload.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusClient');
    const subscription = client.members.find(member => member.name === 'SubscribeAlarmsAsync' && member.parameters.length === 5);
    // The four-input numeric-ID overload matches these primitive inputs, while
    // only the five-argument iterable-ID overload matches the declared count.
    subscription.parameters[0].type = 'System.Int32';
    subscription.parameters[1].type = 'System.Object';
    subscription.parameters[4].out = true;
    writeFileSync(oracle, JSON.stringify(mixedOverload));
    const mixedFailure = run();
    assert.equal(mixedFailure.status, 1, mixedFailure.stderr);
    assert.match(mixedFailure.stderr, /Overload compatibility needs review: S7CommPlusDriver\.S7CommPlusClient\.SubscribeAlarmsAsync/);

    const changedTuple = structuredClone(contracts);
    const content = changedTuple.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusClientBlockContent');
    const deconstruct = content.members.find(member => member.name === 'Deconstruct');
    const numericOutput = deconstruct.parameters.find(parameter => parameter.type === 'System.UInt32&' || parameter.type === 'System.Int32&');
    assert.ok(numericOutput);
    numericOutput.type = 'System.Boolean&';
    writeFileSync(oracle, JSON.stringify(changedTuple));
    const tupleFailure = run();
    assert.equal(tupleFailure.status, 1, tupleFailure.stderr);
    assert.match(tupleFailure.stderr, /Out-return shape needs review: S7CommPlusDriver\.S7CommPlusClientBlockContent\.Deconstruct/);
  } finally {
    const resolved = realpathSync(directory);
    assert.equal(dirname(resolved), temporaryRoot);
    assert.ok(basename(resolved).startsWith('s7-api-audit-'));
    rmSync(directory, { recursive: true, force: true });
  }
});
