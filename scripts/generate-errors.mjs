import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
const constants = readFileSync(new URL('src/S7CommPlusDriver/Net/S7Consts.cs', root), 'utf8');
const entries = [...constants.matchAll(/public const int (err\w+) = (0x[\da-fA-F]+);/g)].map(m => [m[1], Number(m[2])]);
entries.push(...[...constants.matchAll(/public const Int32 (p_\w+) = (\d+);/g)].map(m => [m[1], Number(m[2])]));
if (entries.length < 60) throw Error('Review C# error constants');
const source = readFileSync(new URL('src/S7CommPlusDriver/Net/S7Client.cs', root), 'utf8');
const body = source.split('public static string ErrorText(int Error)')[1]?.split('public int LastError()')[0];
if (!body) throw Error('Review C# ErrorText');
const cases = [...body.matchAll(/case (0|S7Consts\.\w+): return ("[^"\r\n]*");/g)];
if (cases.length !== (body.match(/case /g) ?? []).length || !body.includes('Convert.ToString(Error, 16)')) throw Error('Review C# ErrorText switch');
const output = `// Generated from Net/S7Consts.cs and S7Client.ErrorText. LGPL-3.0-or-later.\nexport const S7Consts = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const;\n\nexport function errorText(error: number): string {\n  switch (error) {\n${cases.map(m => `    case ${m[1]}: return ${m[2]};`).join('\n')}\n    default: return 'CLI : Unknown error (0x' + (error >>> 0).toString(16) + ')';\n  }\n}\n`;
const path = new URL('src/net/errors.ts', packageUrl);
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== output) throw Error('Generated error constants/text are stale'); }
else writeFileSync(path, output);
