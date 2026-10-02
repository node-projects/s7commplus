import { readFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { packageRoot, csharpRoot } from './csharp-paths.mjs';

const provenance = JSON.parse(readFileSync(resolve(packageRoot, 'csharp-source.json'), 'utf8'));
const repository = provenance.repository.replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '');
if (!/^[\w.-]+\/[\w.-]+$/.test(repository) || !/^[0-9a-f]{40}$/.test(provenance.commit)) throw Error('Invalid pinned C# repository or commit');
const hash = file => createHash('sha256').update(readFileSync(resolve(packageRoot, file))).digest('hex');
if (provenance.overlay && (provenance.overlay.path !== 'upstream/csharp-working-tree.patch' ||
  hash(provenance.overlay.path) !== provenance.overlay.sha256)) throw Error('C# source overlay checksum differs');
if (hash('csharp-baseline.json') !== provenance.baselineSha256) throw Error('C# baseline changed without a provenance review');
if (process.argv.includes('--verify-root')) {
  execFileSync(process.execPath, [resolve(packageRoot, 'scripts/sync.mjs')], {
    env: { ...process.env, S7COMMPLUS_CSHARP_ROOT: csharpRoot }, stdio: 'inherit', windowsHide: true,
  });
}
if (process.argv.includes('--github-output')) {
  if (!process.env.GITHUB_OUTPUT) throw Error('GITHUB_OUTPUT is missing');
  appendFileSync(process.env.GITHUB_OUTPUT, `repository=${repository}\ncommit=${provenance.commit}\noverlay=${Boolean(provenance.overlay)}\n`);
}
// Keep stdout clean for npm pack --json, which also runs this check in prepack.
console.error(`C# source: ${repository}@${provenance.commit}${provenance.overlay ? ' + reviewed working-tree overlay' : ''}`);
