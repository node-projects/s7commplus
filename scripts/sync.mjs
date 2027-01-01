import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve, relative } from 'node:path';
import { csharpRoot as root, packageRoot } from './csharp-paths.mjs';

const source = resolve(root, 'src/S7CommPlusDriver');
const groups = ['Datatype', 'Functioncode', 'Ids', 'ElementID', 'Opcode', 'ProtocolVersion', 'Softdatatype']
  .map(name => [name, `Core/${name}.cs`]);
groups.push(['AccessLevel', 'Legitimation/AccessLevel.cs'], ['LegitimationType', 'Legitimation/LegitimationType.cs']);
let generated = '// Generated from the C# source by npm run generate. Do not edit.\n';
for (const [group, path] of groups) {
  const code = readFileSync(resolve(source, path), 'utf8');
  const values = new Map();
  for (const [, name, expression] of code.matchAll(/public (?:const|static) \w+ (\w+)\s*=\s*([^;]+);/g)) {
    const literal = expression.trim().replace(/^(0x[0-9a-f]+|\d+)[uUlL]+$/i, '$1');
    const value = literal.split('+').reduce((sum, part) => sum + (values.get(part.trim()) ?? Number(part.trim())), 0);
    if (!Number.isSafeInteger(value)) throw new Error(`Unsupported constant ${group}.${name}: ${expression}`);
    values.set(name, value);
  }
  if (group === 'Softdatatype') {
    const initializer = /public static readonly Dictionary<uint, string> Types\s*=\s*new Dictionary<uint, string>\s*\{([\s\S]*?)\n\s*\};/.exec(code)?.[1];
    if (initializer === undefined) throw new Error('Unsupported Softdatatype.Types initializer');
    const entries = [], keys = new Set();
    const entryPattern = /\{\s*(\w+)\s*,\s*("(?:[^"\\]|\\.)*")\s*\}\s*,?/g;
    for (const [, constant, label] of initializer.matchAll(entryPattern)) {
      const key = values.get(constant);
      if (key === undefined || keys.has(key)) throw new Error(`Invalid Softdatatype.Types key: ${constant}`);
      keys.add(key); entries.push([key, JSON.parse(label)]);
    }
    if (!entries.length || initializer.replace(entryPattern, '').trim()) throw new Error('Unsupported Softdatatype.Types entry');
    const fields = JSON.stringify(Object.fromEntries(values), null, 2).slice(0, -2);
    generated += `export const ${group} = ${fields},
  hasAlignedArrayRows(softdatatype: number): boolean {
    return softdatatype === this.S7COMMP_SOFTDATATYPE_BOOL || softdatatype === this.S7COMMP_SOFTDATATYPE_BBOOL;
  },
  types: new Map<number, string>(${JSON.stringify(entries, null, 2)})
} as const;\n`;
  } else generated += `export const ${group} = ${JSON.stringify(Object.fromEntries(values), null, 2)} as const;\n`;
}
const constants = resolve(packageRoot, 'src/constants.ts');
if (process.argv.includes('--write-constants')) writeFileSync(constants, generated);
else if (readFileSync(constants, 'utf8').replace(/\r\n/g, '\n') !== generated) {
  throw new Error('C# constants changed. Run npm run generate and review the native port.');
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    ['bin', 'obj', 'runtimes'].includes(entry.name) ? [] : entry.isDirectory()
      ? walk(resolve(dir, entry.name)) : /\.(cs|csproj|props|targets)$/.test(entry.name) ? [resolve(dir, entry.name)] : []);
}
const hashes = Object.fromEntries(walk(source).sort().map(path => [
  relative(source, path).replaceAll('\\', '/'),
  createHash('sha256').update(readFileSync(path, 'utf8').replace(/\r\n/g, '\n')).digest('hex')
]));
// Baseline updates deliberately are not part of generation/build. They require a reviewed port change.
if (process.argv.includes('--record-reviewed-baseline')) {
  writeFileSync(resolve(packageRoot, 'csharp-baseline.json'), JSON.stringify(hashes, null, 2) + '\n');
} else if (!process.argv.includes('--write-constants')) {
  const previous = JSON.parse(readFileSync(resolve(packageRoot, 'csharp-baseline.json'), 'utf8'));
  const changed = [...new Set([...Object.keys(previous), ...Object.keys(hashes)])]
    .filter(key => previous[key] !== hashes[key]);
  if (changed.length) throw new Error(`C# source drift requires port review and parity tests:\n${changed.join('\n')}`);
}
