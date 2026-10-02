import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const root = new URL('../', import.meta.url);
const vectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8')).filter(v => v.kind === 'gb18030Table');
if (vectors.length !== 1) throw Error('Regenerate the C# GB18030 oracle first');
const vector = vectors[0], table = {};
for (const [field, length] of Object.entries({ encode: 262144, pairs: 262144, lengths: 65536, fourBmp: 0x99fc * 2 })) {
  const bytes = Buffer.from(vector[field + 'Base64'], 'base64');
  if (bytes.length !== length) throw Error(`Incomplete GB18030 table: ${field}`);
  // Pair data also serves as an independent direct-decoder test oracle. Only
  // valid two-byte mappings are needed by the runtime algorithm.
  if (field === 'pairs') {
    const two = Buffer.alloc(65536 * 2), lengths = Buffer.from(vector.lengthsBase64, 'base64');
    for (let first = 0x81; first <= 0xfe; first++) for (let second = 0x40; second <= 0xfe; second++) {
      if (second === 0x7f) continue;
      const pair = (first << 8) | second;
      if (lengths[pair] !== 1) throw Error('Review GB18030 two-byte mapping');
      two.writeUInt16LE(bytes.readUInt32LE(pair * 4), pair * 2);
    }
    table.two = deflateSync(two, { level: 9 }).toString('base64');
  } else if (field !== 'lengths') table[field] = deflateSync(bytes, { level: 9 }).toString('base64');
}
const output = '// Generated from actual C# GB18030 mappings; no runtime .NET dependency.\n'
  + 'export const compressedGb18030Table: Readonly<Record<string, string>> = ' + JSON.stringify(table) + ';\n'
  + 'export const gb18030Aliases: readonly string[] = ' + JSON.stringify(vector.aliases) + ';\n';
const path = new URL('src/internal/gb18030-encoding-table.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('GB18030 mappings differ from C#; review encoding/runtime changes');
} else writeFileSync(path, output);
