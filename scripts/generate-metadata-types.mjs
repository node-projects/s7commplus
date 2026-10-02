import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const source = readFileSync(new URL('src/S7CommPlusDriver/S7CommPlusMetadataTypes.cs', csharpUrl), 'utf8');
let output = '// Generated from S7CommPlusMetadataTypes.cs. LGPL-3.0-or-later.\n';
for (const name of ['S7CommPlusBlockType', 'S7CommPlusProgrammingLanguage', 'S7CommPlusBinaryArtifactType']) {
  const body = source.match(new RegExp(`enum ${name}(?: : \\w+)?\\s*\\{([^}]+)\\}`))?.[1];
  if (!body) throw new Error(`Missing ${name}`);
  output += `export enum ${name} {\n`;
  for (const line of body.split('\n').map(l => l.trim()).filter(Boolean)) {
    if (!/^\w+(?: = \d+u?)?,?$/.test(line)) throw new Error(`Review metadata enum: ${line}`);
    output += '  ' + line.replace(/(\d)u/g, '$1') + '\n';
  }
  output += '}\n';
}
output += `export class S7CommPlusBlockInfo {\n  name: string | null = null;\n  number = 0;\n  type = S7CommPlusBlockType.Unknown;\n  language = S7CommPlusProgrammingLanguage.Undef;\n  relationId = 0;\n  typeInfoRelationId = 0;\n}\n`;
const target = new URL('../src/metadata-types.ts', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== output) throw new Error('Metadata types are stale');
} else writeFileSync(target, output);
