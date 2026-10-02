// Run only after the corresponding native implementation and tests are reviewed.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { csharpRoot, packageRoot } from './csharp-paths.mjs';
if (!process.argv.includes('--record-reviewed-provenance')) throw Error('Requires --record-reviewed-provenance');
// Recording provenance cannot silently acknowledge unreviewed source drift.
execFileSync(process.execPath, [resolve(packageRoot, 'scripts/sync.mjs')], { stdio: 'inherit', windowsHide: true });
const git = args => execFileSync('git', ['-C', csharpRoot, ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
let patch = git(['diff', '--no-ext-diff', '--binary', '--full-index', 'HEAD', '--', 'src']).replace(/\r\n/g, '\n');
const untracked = git(['ls-files', '--others', '--exclude-standard', '--', 'src']).trim().split('\n').filter(Boolean);
for (const path of untracked) {
  if (!/^src\/[\w./-]+$/.test(path)) throw Error(`Unsupported overlay path: ${path}`);
  const text = readFileSync(resolve(csharpRoot, path), 'utf8').replace(/\r\n/g, '\n');
  if (text.includes('\0')) throw Error('Binary additions require an explicitly reviewed patch');
  const lines = text.split('\n'); if (text.endsWith('\n')) lines.pop();
  patch += `diff --git a/${path} b/${path}\nnew file mode 100644\n--- /dev/null\n+++ b/${path}\n@@ -0,0 +1,${lines.length} @@\n`;
  patch += lines.map(line => '+' + line + '\n').join('');
  if (!text.endsWith('\n')) patch += '\\ No newline at end of file\n';
}
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const patchPath = resolve(packageRoot, 'upstream/csharp-working-tree.patch');
if (patch) {
  mkdirSync(resolve(packageRoot, 'upstream'), { recursive: true });
  writeFileSync(patchPath, patch);
} else if (existsSync(patchPath)) {
  unlinkSync(patchPath);
}
const provenance = {
  repository: git(['remote', 'get-url', 'origin']).trim().replace(/\.git$/, ''),
  commit: git(['rev-parse', 'HEAD']).trim(),
  commitDate: git(['log', '-1', '--format=%cI']).trim(),
  commitSubject: git(['log', '-1', '--format=%s']).trim(),
  baseline: 'csharp-baseline.json',
  baselineSha256: hash(readFileSync(resolve(packageRoot, 'csharp-baseline.json'))),
  overlay: patch ? { path: 'upstream/csharp-working-tree.patch', sha256: hash(patch),
    reason: 'Reviewed C# changes used by this port are not committed in the source checkout yet.' } : null,
};
writeFileSync(resolve(packageRoot, 'csharp-source.json'), JSON.stringify(provenance, null, 2) + '\n');
console.log(`Recorded ${provenance.commit}${patch ? ' plus reviewed source overlay' : ''}`);
