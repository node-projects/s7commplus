import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { verifyReleaseArtifact } from '../scripts/release-artifact.mjs';
import { alreadyPublished } from '../scripts/check-registry.mjs';

test('release retries require identical registry bytes', async () => {
  const pkg = { name: 's7commplus', version: '6.18.0' };
  const query = async url => {
    assert.equal(url, 'https://registry.npmjs.org/s7commplus/6.18.0');
    return Response.json({ ...pkg, dist: { integrity: 'sha512-match' } });
  };
  assert.equal(await alreadyPublished(pkg, 'sha512-match', query), true);
  assert.equal(await alreadyPublished(pkg, 'sha512-match', async () => new Response(null, {status: 404})), false);
  await assert.rejects(alreadyPublished(pkg, 'sha512-other', query), /different artifact/);
  await assert.rejects(alreadyPublished(pkg, 'sha512-match', async () => new Response(null, {status: 503})), /503/);
});

test('release artifact is singular, version-matched and checksum-verified before publishing', () => {
  const directory = mkdtempSync(join(tmpdir(), 's7commplus-artifact-test-'));
  try {
    const bytes = Buffer.from('npm tarball fixture'), expected = { name: 's7commplus', version: '2.3.4' };
    const artifact = { ...expected, filename: 's7commplus-2.3.4.tgz',
      integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}`,
      shasum: createHash('sha1').update(bytes).digest('hex') };
    writeFileSync(join(directory, artifact.filename), bytes);
    assert.equal(verifyReleaseArtifact([artifact], directory, expected).filename, artifact.filename);
    assert.equal(verifyReleaseArtifact({ s7commplus: artifact }, directory, expected).filename, artifact.filename);
    assert.throws(() => verifyReleaseArtifact({ s7commplus: artifact, extra: artifact }, directory, expected));
    assert.throws(() => verifyReleaseArtifact({ other: artifact }, directory, expected));
    writeFileSync(join(directory, 'package.json'), JSON.stringify(expected));
    writeFileSync(join(directory, 'npm-pack.json'), JSON.stringify([artifact]));
    const outputPath = join(directory, 'github-output');
    const command = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/release-artifact.mjs', import.meta.url)), 'npm-pack.json'],
      { cwd: directory, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: outputPath } });
    assert.equal(command.status, 0, command.stderr);
    assert.equal(readFileSync(outputPath, 'utf8'), `tarball=${join(directory, artifact.filename).replaceAll('\\', '/')}\nintegrity=${artifact.integrity}\n`);
    for (const records of [[], [artifact, artifact], [{ ...artifact, version: '2.3.5' }],
      [{ ...artifact, name: 'other-package' }], [{ ...artifact, filename: '../outside.tgz' }],
      [{ ...artifact, filename: '..\\outside.tgz' }], [{ ...artifact, filename: 'package.tgz\noutput=x' }],
      [{ ...artifact, integrity: 'sha512-wrong' }], [{ ...artifact, shasum: 'wrong' }]])
      assert.throws(() => verifyReleaseArtifact(records, directory, expected));
    writeFileSync(join(directory, artifact.filename), Buffer.from('modified tarball'));
    assert.throws(() => verifyReleaseArtifact([artifact], directory, expected), /checksums/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('release version normalizes both manifests and prerelease dist-tags and rejects injection', () => {
  const dir = mkdtempSync(join(tmpdir(), 's7commplus-release-test-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    const script = join(dir, 'scripts/release-version.mjs');
    copyFileSync(new URL('../scripts/release-version.mjs', import.meta.url), script);
    writeFileSync(join(dir, 'package.json'), '{"version":"0.0.0"}');
    writeFileSync(join(dir, 'package-lock.json'), '{"version":"0.0.0","packages":{"":{"version":"0.0.0"}}}');
    for (const [tag, expected, pre] of [['v2.3.4', 'latest', false], ['2.3.4-beta.1', 'next', false], ['2.3.4', 'next', true]]) {
      const output = join(dir, 'output'); writeFileSync(output, '');
      const result = spawnSync(process.execPath, [script, tag], { encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: output, RELEASE_PRERELEASE: String(pre) } });
      assert.equal(result.status, 0, result.stderr);
      const version = tag.replace(/^v/, '');
      assert.equal(JSON.parse(readFileSync(join(dir, 'package.json'))).version, version);
      const lock = JSON.parse(readFileSync(join(dir, 'package-lock.json')));
      assert.equal(lock.version, version); assert.equal(lock.packages[''].version, version);
      assert.ok(readFileSync(output, 'utf8').includes(`npm_tag=${expected}\n`));
    }
    for (const tag of ['1.2.3.4', '01.2.3', '1.2.3-01', '1.2.3; echo oops', '1.2.3\nversion=x', '']) {
      assert.notEqual(spawnSync(process.execPath, [script, tag]).status, 0);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('npm publication requires full native parity and an empty unfinished-work list', () => {
  const manifest = JSON.parse(readFileSync(new URL('../parity.json', import.meta.url)));
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/check-release.mjs', import.meta.url))], { encoding: 'utf8' });
  if (manifest.completeCSharpFeatureParity && manifest.notYetPorted.length === 0) assert.equal(result.status, 0, result.stderr);
  else { assert.notEqual(result.status, 0); assert.match(result.stderr, /full C# feature parity is required/); }
  const directory = mkdtempSync(join(tmpdir(), 's7commplus-release-gate-'));
  try {
    mkdirSync(join(directory, 'scripts'));
    const script = join(directory, 'scripts/check-release.mjs');
    copyFileSync(fileURLToPath(new URL('../scripts/check-release.mjs', import.meta.url)), script);
    for (const completeCSharpFeatureParity of [false, true]) {
      for (const notYetPorted of [[], ['unfinished driver feature']]) {
        writeFileSync(join(directory, 'parity.json'), JSON.stringify({ completeCSharpFeatureParity, notYetPorted }));
        const attempt = spawnSync(process.execPath, [script], { encoding: 'utf8' });
        if (completeCSharpFeatureParity && notYetPorted.length === 0) assert.equal(attempt.status, 0, attempt.stderr);
        else { assert.notEqual(attempt.status, 0); assert.match(attempt.stderr, /full C# feature parity is required/); }
      }
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
