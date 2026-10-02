import { csharpUrl, packageUrl } from './csharp-paths.mjs';
// Keep the browser datatype switches mechanically aligned with the C# source.
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
const source = readFileSync(new URL('src/S7CommPlusDriver/ClientApi/Browser.cs', root), 'utf8');
const sizeBody = source.split('private uint GetSizeOfDatatype(')[1]?.split('private static bool IsOpaqueSystemDatatype')[0];
const supportedBody = source.split('private bool IsSoftdatatypeSupported(')[1]?.split('protected class Node')[0];
if (!sizeBody || !supportedBody) throw Error('C# browser method signatures changed; review generator');
let cases = [], sizes = [];
for (const line of sizeBody.split(/\r?\n/)) {
  const c = line.match(/case Softdatatype\.(\w+):/);
  if (c) cases.push(c[1]);
  const ret = line.match(/^\s*return (\d+);/);
  if (ret) { for (const name of cases) sizes.push(`  [Softdatatype.${name}, ${ret[1]}],`); cases = []; }
  // Strings have length-dependent sizes and are handled by the browser itself.
  if (line.includes('UnspecifiedOffsetinfo1 +')) cases = [];
}
const supported = [...supportedBody.matchAll(/case Softdatatype\.(\w+):/g)].map(m => `  Softdatatype.${m[1]},`);
if (sizes.length < 60 || supported.length < 60) throw Error('Unexpected C# browser datatype coverage');
const output = `// Generated from ClientApi/Browser.cs; LGPL-3.0-or-later.\nimport { Softdatatype } from '../constants.js';\nexport const browserDatatypeSizes = new Map<number, number>([\n${sizes.join('\n')}\n]);\nexport const browserSupportedDatatypes = new Set<number>([\n${supported.join('\n')}\n]);\n`;
const path = new URL('src/client-api/browser-tables.ts', packageUrl);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== output) throw Error('Browser datatype tables are stale; run npm run generate');
} else writeFileSync(path, output);
