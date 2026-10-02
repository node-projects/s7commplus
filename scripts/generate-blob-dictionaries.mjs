import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const source = readFileSync(new URL('src/S7CommPlusDriver/Core/BlobDecompressor.cs', csharpUrl), 'utf8');
let output = '// Generated from Core/BlobDecompressor.cs. Copyright Thomas Wiens. LGPL-3.0-or-later.\nexport const blobDictionaries = new Map<number, Buffer>([\n';
let count = 0;
for (const match of source.matchAll(/private const uint DICTID_(\w+) = (0x[\da-f]+);/gi)) {
  const body = source.match(new RegExp(`byte\\[\\] dict_${match[1]} = new byte\\[\\]\\s*\\{([^}]+)\\}`))?.[1];
  if (!body) throw new Error(`Missing dictionary ${match[1]}`);
  const bytes = [...body.matchAll(/0x([\da-f]{2})/gi)].map(m => m[1]).join('');
  if (!bytes || body.replace(/0x[\da-f]{2}|[\s,]/gi, '')) throw new Error('Unexpected dictionary syntax');
  output += `  [${match[2]}, Buffer.from('${bytes}', 'hex')], // ${match[1]}\n`; count++;
}
if (count !== 19) throw new Error(`Review dictionary count ${count}`);
output += ']);\n';
const target = new URL('../src/core/blob-dictionaries.ts', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== output) throw new Error('Blob dictionaries are stale');
} else writeFileSync(target, output);
