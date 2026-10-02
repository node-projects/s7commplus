import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
let output = '// Generated from Internal protocol/legacy constants. LGPL-3.0-or-later.\n';
for (const name of ['S7CommPlusProtocolConstants', 'LegacyOmsConstants']) {
  const source = readFileSync(new URL(`src/S7CommPlusDriver/Internal/${name}.cs`, root), 'utf8');
  const values = new Map();
  const entries = [...source.matchAll(/public const (\w+) (\w+) = ([^;]+);/g)];
  if (!entries.length || entries.length !== (source.match(/public const /g) ?? []).length) throw Error(`Review ${name} constants`);
  output += `export class ${name} {\n  private constructor() {}\n`;
  for (const [, type, member, expression] of entries) {
    let value;
    if (type === 'string') value = JSON.parse(expression);
    else value = expression.split('+').reduce((sum, term) => {
      const token = term.trim().replace(/^(0x[\da-f]+|\d+)[uUlL]+$/i, '$1');
      const number = values.get(token) ?? (/^(0x[\da-f]+|\d+)$/i.test(token) ? Number(token) : NaN);
      if (!Number.isSafeInteger(number)) throw Error(`Review ${name}.${member}: ${expression}`);
      return sum + number;
    }, 0);
    values.set(member, value);
    output += `  static readonly ${member[0].toLowerCase() + member.slice(1)} = ${JSON.stringify(value)};\n`;
  }
  output += '}\n\n';
  for (const [, enumName, body] of source.matchAll(/internal enum (\w+)(?:\s*:\s*\w+)?\s*\{([^}]+)\}/g)) {
    output += `export enum ${enumName} {\n`;
    for (const line of body.split(',').map(value => value.trim()).filter(Boolean)) {
      const match = /^(\w+)\s*=\s*(0x[\da-f]+|\d+)$/i.exec(line);
      if (!match) throw Error(`Review ${enumName}: ${line}`);
      output += `  ${match[1]} = ${Number(match[2])},\n`;
    }
    output += '}\n\n';
  }
}
const path = new URL('src/internal/protocol-constants.ts', packageUrl);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('Generated protocol constants are stale');
} else writeFileSync(path, output);
