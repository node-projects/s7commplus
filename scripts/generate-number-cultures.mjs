import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const allVectors = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8'));
const vectors = allVectors.filter(v => v.kind === 'numberCulture');
if (vectors.length < 100) throw Error('Generate the C# oracle before generating number cultures');
const output = '// Generated from the C# NumberCultureParity oracle. No runtime .NET dependency.\n'
  + "import type { NumberCulture } from './number-format.js';\n"
  + 'export const numberCultures: Readonly<Record<number, NumberCulture>> = ' + JSON.stringify(Object.fromEntries(vectors.map(v => [v.id, v.culture])), null, 2) + ';\n';
const path = new URL('src/internal/number-cultures.ts', root);
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== output) throw Error('Number cultures differ from C#; review platform/culture changes'); }
else writeFileSync(path, output);
const models = new Map(allVectors.filter(v => v.kind === 'cpuCultureModel' && v.input?.length === 2 && v.input[0] === v.input[1] && v.output?.cultures.length === 1)
  .map(v => [v.input[0], v.output.cultures[0]]));
if (vectors.some(v => !models.has(v.id) || models.get(v.id).name !== v.name)) throw Error('Generate the C# CPU culture model oracle before generating culture LCIDs');
const namesOutput = '// Generated from the C# culture oracles. No runtime .NET dependency.\n'
  + 'export const cultureNames: Readonly<Record<number, string>> = ' + JSON.stringify(Object.fromEntries(vectors.map(v => [v.id, v.name])), null, 2) + ';\n'
  + 'export const cultureLcidAliases: Readonly<Record<number, number>> = ' + JSON.stringify(Object.fromEntries(vectors.filter(v => models.get(v.id).lcid !== v.id).map(v => [v.id, models.get(v.id).lcid])), null, 2) + ';\n';
const namesPath = new URL('src/internal/culture-names.ts', root);
if (process.argv.includes('--check')) { if (readFileSync(namesPath, 'utf8') !== namesOutput) throw Error('Culture names differ from C#'); }
else writeFileSync(namesPath, namesOutput);
