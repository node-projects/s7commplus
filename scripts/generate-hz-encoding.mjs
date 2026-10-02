import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const root = new URL('../', import.meta.url);
const vectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8')).filter(v => v.kind === 'hzEncodingTable');
if (vectors.length !== 1) throw Error('Regenerate the C# HZ oracle first');
const vector = vectors[0], table = {};
for (const [field, length] of Object.entries({ encode: 131072, ascii: 512, two: 131072 })) {
  const bytes = Buffer.from(vector[field + 'Base64'], 'base64');
  if (bytes.length !== length) throw Error(`Incomplete HZ table: ${field}`);
  table[field] = deflateSync(bytes, { level: 9 }).toString('base64');
}
const output = '// Generated from actual C# HZ encoder/decoder mappings; no runtime .NET dependency.\n'
  + 'export const compressedHzTable: Readonly<Record<string, string>> = ' + JSON.stringify(table) + ';\n'
  + 'export const hzAliases: readonly string[] = ' + JSON.stringify(vector.aliases) + ';\n';
const path = new URL('src/internal/hz-encoding-table.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('HZ mappings differ from C#; review encoding/runtime changes');
} else writeFileSync(path, output);
