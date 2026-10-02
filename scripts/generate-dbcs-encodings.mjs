import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const root = new URL('../', import.meta.url);
const oracle = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8'));
const vectors = oracle.filter(v => v.kind === 'dbcsEncodingTable');
if (vectors.length !== 23 || ![10003, 10008, 50227, 51936, 51949].every(codePage => vectors.some(v => v.codePage === codePage)))
  throw Error('Review changed C# DBCS/EUC-JP inventory, including profiles omitted from enumeration');
const tables = {}, aliases = {};
for (const vector of vectors) {
  const table = {};
  for (const [field, length] of Object.entries({ encode: 131072, single: 512, leads: 256, pairs: 262144, flags: 65536 })) {
    const bytes = Buffer.from(vector[field + 'Base64'], 'base64');
    if (bytes.length !== length) throw Error(`Incomplete DBCS table ${vector.codePage}:${field}`);
    table[field] = deflateSync(bytes, { level: 9 }).toString('base64');
  }
  tables[vector.codePage] = table;
  for (const alias of vector.aliases) aliases[alias] = vector.codePage;
}
const output = '// Generated from actual C# DBCS encoders and incremental decoders.\n'
  + '// Runtime tables are compressed; no .NET or third-party runtime dependency.\n'
  + 'export const compressedDbcsTables: Readonly<Record<number, Readonly<Record<string, string>>>> = ' + JSON.stringify(tables) + ';\n'
  + 'export const dbcsEncodingAliases: Readonly<Record<string, number>> = ' + JSON.stringify(aliases, null, 2) + ';\n';
const path = new URL('src/internal/dbcs-encoding-tables.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('DBCS tables differ from C#; review encoding/runtime changes');
} else writeFileSync(path, output);
