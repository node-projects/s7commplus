import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
const version = (process.argv[2] ?? '').replace(/^v/, '');
// npm and NuGet share one SemVer. Four-component assembly versions are deliberately rejected.
if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*))*)?$/.test(version)) {
  throw new Error('Release tag must be SemVer, e.g. v1.2.3 or 1.2.3-beta.1');
}
const root = new URL('../', import.meta.url);
for (const file of ['package.json', 'package-lock.json']) {
  const url = new URL(file, root), json = JSON.parse(readFileSync(url, 'utf8'));
  json.version = version;
  if (json.packages?.['']) json.packages[''].version = version;
  writeFileSync(url, JSON.stringify(json, null, 2) + '\n');
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\nnpm_tag=${version.includes('-') || process.env.RELEASE_PRERELEASE === 'true' ? 'next' : 'latest'}\n`);
console.log(version);
