import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
let output = '// Generated from Core/SiemensOmsEnums.cs and Core/Ids.cs. LGPL-3.0-or-later.\n';
for (const filename of ['SiemensOmsEnums', 'Ids']) {
  const source = readFileSync(new URL(`src/S7CommPlusDriver/Core/${filename}.cs`, root), 'utf8');
  for (const [, name, body] of source.matchAll(/public enum (\w+)\s*\{([^}]+)\}/g)) {
    output += `export enum ${name} {\n`;
    for (const line of body.split('\n').map(line => line.trim()).filter(Boolean)) {
      if (!/^\w+ = (?:\d+|0x[\da-f]+),?$/i.test(line)) throw new Error(`Review unsupported enum member: ${name}.${line}`);
      output += `  ${line}\n`;
    }
    output += '}\n';
  }
}
output += `export class SiemensOmsEnumNames {
  static alarmMessageTypeName(value: number): string {
    return SiemensOmsAlarmMessageType[value] ?? \`Unknown(\${value})\`;
  }
}
`;
const target = new URL('src/core/siemens-oms-enums.ts', packageUrl);
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== output) throw new Error('Siemens OMS enums are stale');
} else writeFileSync(target, output);
