import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

test('internal API check detects incompatible CLR output types and lost byte-count returns', () => {
  const contracts = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
    .filter(vector => vector.kind === 'internalApi');
  assert.ok(contracts.length > 100);
  const temporaryRoot = realpathSync(tmpdir());
  const directory = mkdtempSync(join(temporaryRoot, 's7-internal-api-'));
  const oracle = join(directory, 'api.json');
  const script = fileURLToPath(new URL('../scripts/report-internal-api.mjs', import.meta.url));
  const run = () => spawnSync(process.execPath, [script, '--signatures', '--oracle-file', oracle], { encoding: 'utf8', timeout: 60000 });
  try {
    writeFileSync(oracle, JSON.stringify(contracts));
    const baseline = run();
    assert.equal(baseline.status, 0, baseline.stderr + baseline.stdout);

    const changedOutput = structuredClone(contracts);
    const service = changedOutput.find(contract => contract.fullName === 'S7CommPlusDriver.S7CommPlusAlarmSubscriptionService');
    service.members.find(member => member.name === 'Create' && member.parameters.some(parameter => parameter.out))
      .parameters.find(parameter => parameter.out).type = 'System.String&';
    writeFileSync(oracle, JSON.stringify(changedOutput));
    const outputFailure = run();
    assert.equal(outputFailure.status, 1, outputFailure.stderr + outputFailure.stdout);
    assert.match(outputFailure.stdout, /Internal output needs review: S7CommPlusDriver\.S7CommPlusAlarmSubscriptionService\.Create\.subscriptionObjectId/);

    const changedReturn = structuredClone(contracts);
    const codec = changedReturn.find(contract => contract.fullName === 'S7CommPlusDriver.S7p');
    codec.members.find(member => member.name === 'DecodeHeader').returnType = 'System.String';
    writeFileSync(oracle, JSON.stringify(changedReturn));
    const returnFailure = run();
    assert.equal(returnFailure.status, 1, returnFailure.stderr + returnFailure.stdout);
    assert.match(returnFailure.stdout, /Internal return type needs review: S7CommPlusDriver\.S7p\.DecodeHeader/);
  } finally {
    const resolved = realpathSync(directory);
    assert.equal(dirname(resolved), temporaryRoot);
    assert.ok(basename(resolved).startsWith('s7-internal-api-'));
    rmSync(directory, { recursive: true, force: true });
  }
});
