import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const vectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8')).filter(v => v.kind === 'ordinalCaseMap');
if (vectors.length !== 1 || Object.keys(vectors[0].mapping).length < 1000) throw Error('Regenerate the C# ordinal-case oracle first');
const output = '// Generated from the actual C# OrdinalIgnoreCase comparer and invariant Rune casing.\n'
  + '// No runtime .NET dependency. Regenerate with scripts/generate-ordinal-case.mjs.\n'
  + 'export const ordinalCaseMap: Readonly<Record<number, number>> = ' + JSON.stringify(vectors[0].mapping, null, 2) + ';\n';
const path = new URL('src/internal/ordinal-case-map.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('Ordinal casing differs from C#; review Unicode/runtime changes');
} else writeFileSync(path, output);
