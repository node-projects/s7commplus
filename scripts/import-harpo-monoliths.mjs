// Development-only import from the exact HarpoS7 version used by the C# driver.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const root = process.argv[2];
if (!root || execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== '19411a787fe32072af5eec8be26fbb9ed383abb3') throw Error('Expected pinned HarpoS7 checkout');
const header = '// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.\n';
const out = new URL('../src/internal/legacy-monoliths/', import.meta.url);
mkdirSync(out, { recursive: true });
let imports = '', classes = '';
for (const [name, number, count, localsLength, srcLength, dstLength] of [['Nine', 9, 11, 831, 197, 6], ['Ten', 10, 3, 301, 18, 192]]) {
  let calls = '';
  for (let part = 1; part <= count; part++) {
    const source = readFileSync(join(root, `HarpoS7.Family0/Monoliths/${name}/Part${part}.cs`), 'utf8');
    let body = source.match(/public static void Execute\([^)]*\)\s*\{([\s\S]*)\}\s*\}/)[1];
    body = body.replace(/var (src|dst) = MemoryMarshal.Cast<byte, uint>\((source|destination)\);/g, '').replace(/\/\/[^\n]*/g, '');
    // All expressions are uint bitwise logic, shifts, or exact doubling.
    const syntax = body.replace(/\b(?:locals|src|dst)\b/g, '').replace(/0x[0-9a-f]+|\d+/gi, '').replace(/[\s\[\]()=;~&|^<>*]/g, '');
    if (syntax || [...body.matchAll(/\*\s*(\S+)/g)].some(m => !/^2\b/.test(m[1]))) throw Error(`Unsupported expression in ${name}/${part}: ${syntax}`);
    body = body.replace(/>>/g, '>>>');
    const className = `${name}Part${part}`;
    writeFileSync(new URL(`${name.toLowerCase()}-part${part}.ts`, out), header + `export class ${className} {\n  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {${body}  }\n}\n`);
    imports += `import { ${className} } from './${name.toLowerCase()}-part${part}.js';\n`;
    calls += `    ${className}.execute(src, dst, locals);\n`;
  }
  classes += `export class Monolith${number} {\n  static execute(destination: Uint8Array, source: Uint8Array): void {\n    if (source.length < ${srcLength * 4} || destination.length < ${dstLength * 4}) throw new RangeError('Monolith${number} buffer too short');\n    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);\n    const src = Uint32Array.from({ length: ${srcLength} }, (_, i) => sourceView.getUint32(i * 4, true));\n    const dst = new Uint32Array(${dstLength}), locals = new Uint32Array(${localsLength});\n${calls}    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);\n    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);\n  }\n}\n`;
}
for (const [number, srcLength, dstLength] of [[1, 18, 18], [2, 18, 5], [3, 42, 36], [4, 36, 18], [5, 54, 12], [6, 54, 36], [7, 24, 36], [8, 18, 15], [11, 30, 5]]) {
  const source = readFileSync(join(root, `HarpoS7.Family0/Monoliths/Monolith${number}.cs`), 'utf8');
  let body = source.match(/public static (?:void|uint) Execute\([^)]*\)\s*\{([\s\S]*)\}\s*\}/)[1];
  if (number === 1) body = body.replace(/if \(source.Length < MonolithBufferSizes.GetSourceBufferSize\(1\)\)\s*\{[\s\S]*?\n\s*\}/, '').replace(/return uVar99;/, '');
  body = body.replace(/\bsrcDwords\b/g, 'src').replace(/\bdstDwords\b/g, 'dst').replace(/BufferLengthException.ThrowIfBufferTooSmall\([\s\S]*?;/g, '')
    .replace(/var (src|dst) = MemoryMarshal.Cast<byte, uint>\((source|destination)\);/g, '')
    .replace(/\/\/[^\n]*/g, '').replace(/uint uVar\d+;/g, '');
  const localsLength = Math.max(...[...body.matchAll(/uVar(\d+)/g)].map(m => Number(m[1]))) + 1;
  body = body.replace(/uVar(\d+)/g, 'locals[$1]');
  const syntax = body.replace(/\b(?:locals|src|dst)\b/g, '').replace(/0x[0-9a-f]+|\d+/gi, '').replace(/[\s\[\]()=;~&|^<>*]/g, '');
  if (syntax || [...body.matchAll(/\*\s*(\S+)/g)].some(m => !/^2\b/.test(m[1]))) throw Error(`Unsupported expression in Monolith${number}: ${syntax.slice(0, 100)}`);
  body = body.replace(/>>/g, '>>>');
  const statements = body.split(';').map(s => s.trim()).filter(Boolean);
  let calls = '';
  for (let start = 0; start < statements.length; start += 100) {
    const part = start / 100 + 1, className = `Monolith${number}Part${part}`;
    writeFileSync(new URL(`monolith${number}-part${part}.ts`, out), header + `export class ${className} {\n  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {\n${statements.slice(start, start + 100).join(';\n')};\n  }\n}\n`);
    imports += `import { ${className} } from './monolith${number}-part${part}.js';\n`;
    calls += `    ${className}.execute(src, dst, locals);\n`;
  }
  classes += `export class Monolith${number} {\n  static execute(destination: Uint8Array, source: Uint8Array): void {\n    if (source.length < ${srcLength * 4} || destination.length < ${dstLength * 4}) throw new RangeError('Monolith${number} buffer too short');\n    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);\n    const src = Uint32Array.from({ length: ${srcLength} }, (_, i) => sourceView.getUint32(i * 4, true));\n    const dst = new Uint32Array(${dstLength}), locals = new Uint32Array(${localsLength});\n${calls}    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);\n    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);\n  }\n}\n`;
  if (number === 1) {
    classes = classes.replace('class Monolith1 {\n  static execute(destination: Uint8Array, source: Uint8Array): void', 'class Monolith1 {\n  static execute(destination: Uint8Array, source: Uint8Array): number');
    classes = classes.slice(0, -6) + '    return locals[99];\n  }\n  static loop(destination: Uint8Array, source: Uint8Array): void {\n    let execResult = this.execute(destination, source);\n    while (execResult === 0) {\n      source.set(destination.subarray(0, 72));\n      execResult = this.execute(destination, source);\n    }\n  }\n}\n';
  }
  if (number >= 3 && number <= 7) {
    const inputSizes = [...source.matchAll(/public const int WithCopyIn\dSize = (0x[0-9a-f]+);/gi)].map(m => Number(m[1]));
    const outputSizes = number === 4 ? [72] : [...source.matchAll(/public const int WithCopyOut\dSize = (0x[0-9a-f]+);/gi)].map(m => Number(m[1]));
    const inputs = inputSizes.map((_, i) => `source${i + 1}`), outputs = outputSizes.map((_, i) => `destination${i + 1}`);
    let method = `  static withCopy(${[...outputs, ...inputs].map(n => `${n}: Uint8Array`).join(', ')}): void {\n`;
    for (const [i, size] of inputSizes.entries()) method += `    if (${inputs[i]}.length < ${size}) throw new RangeError('Source buffer too short');\n`;
    for (const [i, size] of outputSizes.entries()) method += `    if (${outputs[i]}.length < ${size}) throw new RangeError('Destination buffer too short');\n`;
    method += `    const monolithSrc = Buffer.alloc(${srcLength * 4}), monolithDst = Buffer.alloc(${dstLength * 4});\n`;
    let offset = 0;
    for (const [i, size] of inputSizes.entries()) { method += `    monolithSrc.set(${inputs[i]}.subarray(0, ${size}), ${offset});\n`; offset += size; }
    method += '    this.execute(monolithDst, monolithSrc);\n'; offset = 0;
    for (const [i, size] of outputSizes.entries()) { method += `    ${outputs[i]}.set(monolithDst.subarray(${offset}, ${offset + size}));\n`; offset += size; }
    classes = classes.slice(0, -2) + method + '  }\n}\n';
  }
}
writeFileSync(new URL('index.ts', out), header + imports + classes);
let tables = header;
for (const name of ['Transform1Data', 'SharedData']) {
  const source = readFileSync(join(root, `HarpoS7.Family0/Data/${name}.cs`), 'utf8');
  const values = source.match(/new uint\[\d+\]\s*\{([^}]+)\}/)[1];
  tables += `export class ${name} { static readonly data = new Uint32Array([${values}]); }\n`;
}
writeFileSync(new URL('data.ts', out), tables);
const transform12 = readFileSync(join(root, 'HarpoS7.Family0/Data/Transform12Data.cs'), 'utf8');
const bigIntData = transform12.match(/new byte\[\]\s*\{([^}]+)\}/)[1];
const metadata = readFileSync(join(root, 'HarpoS7.Family0/Data/Blobs/Transform12Metadata.bin'));
writeFileSync(new URL('transform12-data.ts', out), header +
  `export class Transform12Data { static readonly bigIntData = Buffer.from([${bigIntData}]); }\n` +
  `export class BlobReader { static readonly transform12Metadata = Buffer.from('${metadata.toString('base64')}', 'base64'); }\n`);
const t7Data = readFileSync(join(root, 'HarpoS7.Family0/Data/Transform7Data.cs'), 'utf8');
let t7Tables = header + 'export class Transform7Data {\n';
for (const [name, type] of [['Data', 'Buffer'], ['Indexes', 'Int32Array'], ['Counts', 'Int32Array']]) {
  const values = t7Data.match(new RegExp(name + ' \\{ get; \\} = new (?:byte|int)\\[\\d+\\]\\s*\\{([^}]+)\\}'))[1];
  t7Tables += `  static readonly ${name.toLowerCase()} = ${type === 'Buffer' ? 'Buffer.from' : 'new Int32Array'}([${values}]);\n`;
}
writeFileSync(new URL('transform7-data.ts', out), t7Tables + '}\n');
let t7 = readFileSync(join(root, 'HarpoS7.Family0/Transforms/Transform7.cs'), 'utf8').match(/public static void Execute\([^)]*\)\s*\{([\s\S]*)\}\s*\}/)[1];
t7 = t7.replace(/\/\/[^\n]*/g, '')
  .replace(/var (\w+) = MemoryMarshal.Cast<byte, uint>\((\w+)\);/g, 'const $1 = new DataView($2.buffer, $2.byteOffset, $2.byteLength);')
  .replace(/Span<byte> workBuffer = stackalloc byte\[600 \* sizeof\(uint\)\];/, 'const workBuffer = Buffer.alloc(2400);')
  .replace(/workBuffer.Clear\(\);/, '')
  .replace(/Span<byte> ctx = stackalloc byte\[Transform12.ContextSize\];/, 'const ctx = Buffer.alloc(Transform12.contextSize);')
  .replace('prng1Dwords[..0x5].CopyTo(workBufferDwords[0xC..]);', 'workBuffer.set(prng1.subarray(0, 20), 48);')
  .replace('sourceDwords[..5].CopyTo(workBufferDwords);', 'workBuffer.set(source.subarray(0, 20));')
  .replace('sourceDwords.Slice(5, 0x5).CopyTo(workBufferDwords[0x12..]);', 'workBuffer.set(source.subarray(20, 40), 72);')
  .replace(/workBufferDwords\[(0x[0-9a-f]+)\] \|= 4;/gi, 'workBufferDwords.setUint32($1 * 4, workBufferDwords.getUint32($1 * 4, true) | 4, true);')
  .replace(/var data = Transform7Data.Data.Span;/, 'const data = Transform7Data.data;')
  .replace(/workBuffer\[\.\.\(6 \* sizeof\(uint\)\)\]/g, 'workBuffer.subarray(0, 24)')
  .replace(/(workBuffer|ctx|data)\[(0x[0-9a-f]+)\.\.\]/gi, '$1.subarray($2)')
  .replace(/\bvar\b/g, 'let').replace(/for \(uint /g, 'for (let ')
  .replace(/\(int\)|\(byte\)/g, '').replace(/0xFFFFFFFFU/g, '0xffffffff')
  .replace(/prng2Dwords\[prng2Index\]/g, 'prng2Dwords.getUint32(prng2Index * 4, true)')
  .replace('workBufferDwords[((i - 0xA0 >> 5) + 0xC)]', 'workBufferDwords.getUint32(((i - 0xA0 >> 5) + 0xC) * 4, true)')
  .replace(/Transform7Data.Indexes.Span/g, 'Transform7Data.indexes').replace(/Transform7Data.Counts.Span/g, 'Transform7Data.counts')
  .replace(/\.WithCopy/g, '.withCopy').replace(/\.Execute/g, '.execute').replace(/\.PrepareFinalize/g, '.prepareFinalize').replace(/\.RotateRight30/g, '.rotateRight30')
  .replace(/>>/g, '>>>');
if (/MemoryMarshal|Span|sizeof|stackalloc|CopyTo|\buint\b|\bvar\b/.test(t7)) throw Error('Unconverted Transform7 syntax');
writeFileSync(new URL('../legacy-transform7.ts', out), header +
  "import { Monolith3, Monolith4, Monolith5, Monolith6, Monolith7 } from './legacy-monoliths/index.js';\nimport { Transform7Data } from './legacy-monoliths/transform7-data.js';\nimport { BigIntAddition, BigIntOperations } from './legacy-bigint.js';\nimport { Transform12 } from './legacy-family0-transforms.js';\n" +
  `export class Transform7 {\n  static readonly destinationSize = 72;\n  static execute(destination: Uint8Array, prng1: Uint8Array, prng2: Uint8Array, source: Uint8Array): void {\n    if (destination.length < 72 || prng1.length < 20 || prng2.length < 20 || source.length < 40) throw new RangeError('Seed transform buffer too short');\n${t7}  }\n}\n`);
