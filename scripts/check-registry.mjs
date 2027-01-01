import { appendFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function alreadyPublished({ name, version }, integrity, request = fetch) {
  if (name !== 's7commplus' || !integrity) throw Error('Expected the verified s7commplus tarball');
  const response = await request(`https://registry.npmjs.org/s7commplus/${encodeURIComponent(version)}`);
  if (response.status === 404) return false;
  if (!response.ok) throw Error(`npm registry returned HTTP ${response.status}`);
  const existing = await response.json();
  if (existing.name !== name || existing.version !== version || existing.dist?.integrity !== integrity)
    throw Error(`npm already contains a different artifact for ${name}@${version}`);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const published = await alreadyPublished(manifest, process.env.INTEGRITY);
  appendFileSync(process.env.GITHUB_OUTPUT, `published=${published}\n`);
}
