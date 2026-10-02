import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), oracle = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8'));
const tables = oracle.filter(v => v.kind === 'isciiTables'), profiles = oracle.filter(v => v.kind === 'isciiProfile');
if (tables.length !== 1 || profiles.length !== 10) throw Error('Regenerate the full C# ISCII oracle');
const table = tables[0], aliases = {}, fallbacks = {}, secondBytes = Buffer.from(table.secondIndicByte, 'base64');
if (table.unicodeToIndicChar.length !== 1135 || table.indicMapping.length !== table.scriptCount * 192 || table.indicMappingIndex.length !== 12 || secondBytes.length !== 4) throw Error('Review ISCII table dimensions');
for (const profile of profiles) {
  for (const alias of profile.aliases) aliases[alias] = profile.codePage;
  fallbacks[profile.codePage] = { encoderHex: profile.encoderFallbackHex, decoderUnits: profile.decoderFallbackUnits };
}
const output = '// Generated from actual C# ISCII runtime tables and default fallbacks.\n'
  + 'export const unicodeToIndicChar: readonly number[] = ' + JSON.stringify(table.unicodeToIndicChar) + ';\n'
  + 'export const secondIndicByte: readonly number[] = ' + JSON.stringify([...secondBytes]) + ';\n'
  + 'export const indicMappingIndex: readonly number[] = ' + JSON.stringify(table.indicMappingIndex) + ';\n'
  + 'export const indicMapping: readonly number[] = ' + JSON.stringify(table.indicMapping) + ';\n'
  + 'export const isciiAliases: Readonly<Record<string, number>> = ' + JSON.stringify(aliases) + ';\n'
  + 'export const isciiFallbacks: Readonly<Record<number, { readonly encoderHex: string; readonly decoderUnits: readonly number[] }>> = ' + JSON.stringify(fallbacks) + ';\n';
const path = new URL('src/internal/iscii-encoding-tables.ts', root);
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== output) throw Error('ISCII tables differ from C#; review encoding/runtime changes'); }
else writeFileSync(path, output);
