import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const root = new URL('../', import.meta.url);
const vectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8')).filter(v => v.kind === 'xmlNameCharacters');
if (vectors.length !== 1) throw Error('Regenerate the C# XML name oracle first');
const flags = Buffer.from(vectors[0].flags, 'base64');
if (flags.length !== 65536 || flags.some(value => value > 3) || flags[65] !== 3 || flags[48] !== 2)
  throw Error('Unexpected C# XML name table layout');
const output = '// Generated from all UTF-16 XmlConvert.VerifyNCName character cases.\n'
  + '// No runtime .NET dependency. Regenerate with scripts/generate-xml-name-characters.mjs.\n'
  + "import { inflateSync } from 'node:zlib';\n"
  + "export const xmlNameCharacters = inflateSync(Buffer.from('" + deflateSync(flags).toString('base64') + "', 'base64'));\n";
const path = new URL('src/internal/xml-name-characters.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('XML name characters differ from C#; review the XML/runtime change');
} else writeFileSync(path, output);
