import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function verifyReleaseArtifact(records, directory, expectedPackage) {
  // npm 12 keys pack output by package name. Earlier CLIs return an array.
  if (records && typeof records === 'object' && !Array.isArray(records)
      && Object.keys(records).length === 1 && Object.hasOwn(records, expectedPackage.name))
    records = [records[expectedPackage.name]];
  if (!Array.isArray(records) || records.length !== 1) throw new Error('Release must contain exactly one npm tarball.');
  const artifact = records[0];
  if (artifact.name !== expectedPackage.name || artifact.version !== expectedPackage.version)
    throw new Error('Packed npm name/version does not match the release package.');
  if (typeof artifact.filename !== 'string' || artifact.filename !== basename(artifact.filename)
    || /[\\/\r\n]/.test(artifact.filename) || !artifact.filename.endsWith('.tgz'))
    throw new Error('Invalid npm tarball filename.');
  const bytes = readFileSync(resolve(directory, artifact.filename));
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  const shasum = createHash('sha1').update(bytes).digest('hex');
  if (integrity !== artifact.integrity || shasum !== artifact.shasum)
    throw new Error('npm tarball does not match the pack checksums.');
  return { filename: artifact.filename, integrity, shasum, files: artifact.files };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const metadataPath = resolve(process.argv[2] ?? 'npm-pack.json');
  const artifact = verifyReleaseArtifact(JSON.parse(readFileSync(metadataPath, 'utf8')), process.cwd(),
    JSON.parse(readFileSync('package.json', 'utf8')));
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `tarball=${resolve(process.cwd(), artifact.filename).replaceAll('\\', '/')}\nintegrity=${artifact.integrity}\n`);
  console.log(`Verified ${artifact.filename}: ${artifact.integrity}`);
}
