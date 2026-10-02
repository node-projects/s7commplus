import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32') throw new Error('The Framework driver oracle requires Windows.');
const root = fileURLToPath(new URL('../', import.meta.url));
const project = join(root, 'parity-framework/S7CommPlusDriver.NodeParity.Framework.csproj');
execFileSync('dotnet', ['build', project, '--configuration', 'Release'], { stdio: 'inherit', windowsHide: true });
const tempRoot = resolve(tmpdir()), temp = mkdtempSync(join(tempRoot, 's7commplus-framework-tags-'));
try {
  const output = join(temp, 'vectors.json');
  execFileSync(join(root, 'parity-framework/bin/Release/net48/S7CommPlusDriver.Tests.exe'), [output], { stdio: 'inherit', windowsHide: true });
  const actual = JSON.parse(readFileSync(output, 'utf8'));
  assert.equal(actual.runtime, 'net48'); assert.equal(actual.vectors.length, 1720);
  assert.equal(actual.vectors.filter(v => v.kind === 'charTagBehavior').length, 270);
  assert.equal(actual.vectors.filter(v => v.kind === 'charTagReadBehavior').length, 774);
  assert.equal(actual.vectors.filter(v => v.kind === 'charTagEncodingChange').length, 60);
  const target = join(root, 'test/framework-string-tag-vectors.json');
  if (process.argv.includes('--write')) writeFileSync(target, JSON.stringify(actual) + '\n');
  else assert.deepEqual(actual, JSON.parse(readFileSync(target, 'utf8')), 'Framework tag fixtures differ from the current C# driver; regenerate and review.');
  console.log('1720 public UTF-7 STRING/CHAR tag calls match the actual .NET Framework driver.');
} finally {
  const cleanup = resolve(temp);
  if (dirname(cleanup) !== tempRoot || !basename(cleanup).startsWith('s7commplus-framework-tags-')) throw new Error('Unexpected oracle cleanup path');
  rmSync(cleanup, { recursive: true, force: true });
}
