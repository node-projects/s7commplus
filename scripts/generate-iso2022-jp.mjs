import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const root = new URL('../', import.meta.url);
const vectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8')).filter(v => v.kind === 'iso2022JpTable');
if (vectors.length !== 3 || ![50220, 50221, 50222].every(cp => vectors.some(v => v.codePage === cp))) throw Error('Regenerate all three C# ISO-2022-JP profiles');
const tables = {}, aliases = {};
for (const vector of vectors) {
  const table = {};
  for (const [field, length] of Object.entries({ encode: 131072, ascii: 512, half: 512, two: 131072 })) {
    const bytes = Buffer.from(vector[field + 'Base64'], 'base64');
    if (bytes.length !== length) throw Error(`Incomplete ISO-2022-JP table: ${vector.codePage}:${field}`);
    table[field] = deflateSync(bytes, { level: 9 }).toString('base64');
  }
  tables[vector.codePage] = table;
  for (const alias of vector.aliases) aliases[alias] = vector.codePage;
}
const output = '// Generated from actual C# ISO-2022-JP encoders/decoders.\n'
  + 'export const compressedIso2022JpTables: Readonly<Record<number, Readonly<Record<string, string>>>> = ' + JSON.stringify(tables) + ';\n'
  + 'export const iso2022JpAliases: Readonly<Record<string, number>> = ' + JSON.stringify(aliases) + ';\n'
  + 'export const halfToFullWidthKana: readonly number[] = ' + JSON.stringify(Array.from({ length: 63 }, (_, i) =>
    Buffer.from(vectors.find(v => v.codePage === 50220).encodeBase64, 'base64').readUInt16LE((0xff61 + i) * 2))) + ';\n';
const path = new URL('src/internal/iso2022-jp-tables.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('ISO-2022-JP mappings differ from C#; review encoding/runtime changes');
} else writeFileSync(path, output);
