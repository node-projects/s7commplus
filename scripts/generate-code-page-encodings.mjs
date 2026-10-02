import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const oracle = JSON.parse(readFileSync(new URL('test/parity-vectors.json', root), 'utf8'));
const vectors = oracle.filter(v => v.kind === 'codePageTable');
if (vectors.length < 80 || !vectors.some(v => v.codePage === 1252)) throw Error('Regenerate the complete C# single-byte encoding oracle first');
const tables = {}, aliases = {};
for (const vector of vectors) {
  const bytes = Buffer.from(vector.encodeBase64, 'base64');
  if (bytes.length !== 65536 || vector.decodeUnits.length !== 256) throw Error(`Incomplete code page ${vector.codePage}`);
  const fallback = bytes[0xfffd], encode = {};
  for (let unit = 0; unit < bytes.length; unit++) if (bytes[unit] !== fallback) encode[unit] = bytes[unit];
  tables[vector.codePage] = { fallback, encode, decode: vector.decodeUnits };
  for (const alias of vector.aliases) {
    if (aliases[alias] !== undefined && aliases[alias] !== vector.codePage) throw Error(`Ambiguous encoding alias ${alias}`);
    aliases[alias] = vector.codePage;
  }
}
const unicodePages = { 1200: 'utf16le', 1201: 'utf16be', 12000: 'utf32le', 12001: 'utf32be', 65000: 'utf7', 65001: 'utf8' }, unicodeAliases = {};
const aliasVectors = oracle.filter(v => v.kind === 'encodingAlias');
if (!aliasVectors.length) throw Error('Regenerate the C# encoding-alias oracle first');
for (const vector of aliasVectors) {
  if (Object.hasOwn(unicodePages, vector.codePage)) unicodeAliases[vector.name] = unicodePages[vector.codePage];
  else {
    if (vector.codePage >= 57002 && vector.codePage <= 57011 && oracle.some(v => v.kind === 'isciiProfile' && v.codePage === vector.codePage)) continue;
    if ([50220, 50221, 50222].includes(vector.codePage) && oracle.some(v => v.kind === 'iso2022JpTable' && v.codePage === vector.codePage)) continue;
    if (vector.codePage === 50225 && oracle.some(v => v.kind === 'iso2022KrTable')) continue;
    if (vector.codePage === 52936 && oracle.some(v => v.kind === 'hzEncodingTable')) continue;
    if (vector.codePage === 54936 && oracle.some(v => v.kind === 'gb18030Table')) continue;
    if (oracle.some(v => v.kind === 'dbcsEncodingTable' && v.codePage === vector.codePage)) continue;
    if (!Object.hasOwn(tables, vector.codePage)) throw Error(`Missing alias target ${vector.codePage}`);
    aliases[vector.name] = vector.codePage;
  }
}
const output = '// Generated from the C# single-byte encodings, best-fit fallbacks and encoding-name tables.\n'
  + '// No runtime .NET dependency. Regenerate with scripts/generate-code-page-encodings.mjs.\n'
  + 'export interface SingleByteEncodingTable { readonly fallback: number; readonly encode: Readonly<Record<number, number>>; readonly decode: readonly number[]; }\n'
  + 'export const singleByteEncodingTables: Readonly<Record<number, SingleByteEncodingTable>> = ' + JSON.stringify(tables) + ';\n'
  + 'export const singleByteEncodingAliases: Readonly<Record<string, number>> = ' + JSON.stringify(aliases, null, 2) + ';\n'
  + "export const unicodeEncodingAliases: Readonly<Record<string, 'utf7' | 'utf8' | 'utf16le' | 'utf16be' | 'utf32le' | 'utf32be'>> = " + JSON.stringify(unicodeAliases, null, 2) + ';\n';
const path = new URL('src/internal/code-page-encoding-tables.ts', root);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) throw Error('Single-byte encoding mappings differ from C#; review encoding/runtime changes');
} else writeFileSync(path, output);
