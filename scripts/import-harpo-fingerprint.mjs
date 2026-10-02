// Run against HarpoS7 commit 19411a787fe32072af5eec8be26fbb9ed383abb3.
// This development-only importer preserves the upstream tables and mutation methods.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const root = process.argv[2];
if (!root || execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== '19411a787fe32072af5eec8be26fbb9ed383abb3') throw Error('Expected pinned HarpoS7 source checkout');
const read = name => readFileSync(join(root, 'HarpoS7/Fingerprint', name + '.cs'), 'utf8');
const header = '// Ported from HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.\n';
const constants = read('FingerprintConsts');
let output = header + 'export class FingerprintConsts {\n';
for (const name of ['FingerprintLength', 'NumberOfMutations', 'SmallContextLength', 'BigContextLengthDword']) {
  output += `  static readonly ${name[0].toLowerCase() + name.slice(1)} = ${constants.match(new RegExp(name + ' = (\\d+)'))[1]};\n`;
}
for (const name of ['BigContextInitialValue', 'XorMagic', 'Data1Collection', 'Data2Collection']) {
  let value = constants.match(new RegExp(name + ' = [^{]+(\\{[\\s\\S]*?\\});'))[1];
  value = value.replace(/new ushort\[\]/g, '').replace(/([0-9a-f])U\b/gi, '$1').replaceAll('{', '[').replaceAll('}', ']');
  output += `  static readonly ${name[0].toLowerCase() + name.slice(1)} = ${value};\n`;
}
output += '}\nexport class ContextMutator {\n  static mutate(dataArray: Uint32Array, mutationIndex: number): void {\n    const mutations = [' + Array.from({ length: 20 }, (_, i) => `this.mutate${i + 1}`).join(', ') + '];\n    if (!Number.isInteger(mutationIndex) || !mutations[mutationIndex]) throw new RangeError("Invalid mutation index");\n    mutations[mutationIndex](dataArray);\n  }\n';
const methods = [...read('ContextMutator').matchAll(/private static void Mutate(\d+)\(Span<uint> dataArray\)\s*\{([^}]+)\}/g)];
if (methods.length !== 20) throw Error('Unexpected mutation methods');
for (const [, number, body] of methods) {
  output += `  private static mutate${number}(dataArray: Uint32Array): void {${body.replace(/dataArray\[(\d+)\] \*= (0x[0-9a-f]+);/gi, 'dataArray[$1] = Math.imul(dataArray[$1], $2);')}  }\n`;
}
output += '}\n';
writeFileSync(new URL('../src/internal/legacy-fingerprint-tables.ts', import.meta.url), output);
const aes = readFileSync(join(root, 'HarpoS7/Aes/AesConsts.cs'), 'utf8');
const seed = readFileSync(join(root, 'HarpoS7/Seed/SeedConsts.cs'), 'utf8');
let seedTables = header + 'export class SeedConsts {\n';
for (const [, name, length, data] of seed.matchAll(/(\w+) \{ get; \} = new byte\[(\d+)\]\s*\{([^}]+)\}/g)) {
  if ([...data.matchAll(/0x[0-9a-f]+/gi)].length !== Number(length)) throw Error('Unexpected seed table length');
  seedTables += `  static readonly ${name[0].toLowerCase() + name.slice(1)} = Buffer.from([${data}]);\n`;
}
writeFileSync(new URL('../src/internal/legacy-seed-constants.ts', import.meta.url), seedTables + '}\n');
const lut = aes.match(/LutSeed = new byte\[512\]\s*\{([^}]+)\}/)[1];
const hash = aes.match(/hashSeed = stackalloc byte\[512\]\s*\{([^}]+)\}/)[1];
const bytes = text => [...text.matchAll(/0x[0-9a-f]+/gi)].map(m => Number(m[0]));
if (bytes(lut).length !== 512 || bytes(hash).length !== 512) throw Error('Unexpected AES table size');
const hashBytes = Buffer.from(bytes(hash));
writeFileSync(new URL('../src/internal/legacy-aes-tables.ts', import.meta.url), header +
  `export class AesConsts {\n  static readonly lutSeed = Buffer.from([${lut}]);\n  static readonly harpoHashSeed = [${Array.from({ length: 256 }, (_, i) => hashBytes.readUInt16LE(i * 2)).join(', ')}];\n}\n`);
