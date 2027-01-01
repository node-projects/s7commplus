import { csharpUrl, packageUrl } from './csharp-paths.mjs';
// Generate repetitive primitive classes with the C# constructors, shapes and copy semantics.
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
const source = readFileSync(new URL('src/S7CommPlusDriver/Core/PValue.cs', root), 'utf8');
const names = 'Bool USInt UInt UDInt ULInt SInt Int DInt LInt Byte Word DWord LWord Real LReal RID AID WString'.split(' ');
let output = `// Generated from Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer } from '../binary.js';
import { Datatype } from '../constants.js';
import { encodeScalar, decodeScalar } from '../values.js';
import { PValue, valueDecoders } from './p-value.js';
import { S7p } from './s7p.js';
import { appendNumberPreservingNaN, copyNumberArray } from '../internal/number-array.js';
import { ensureClrArrayLength } from '../internal/clr-array.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { ClrDictionaryMap } from '../internal/clr-dictionary-map.js';
import { formatGeneral, formatGeneralSingle, invariantNumberCulture } from '../internal/number-format.js';
const formatGeneralDouble = (value: number): string => formatGeneral(value, invariantNumberCulture);
const diagnostic = (value: unknown): string => value === null ? '' : typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value);
`;
for (const name of names) {
  const type = name === 'Bool' ? 'boolean' : name === 'WString' ? 'string | null' : ['ULInt','LInt','LWord'].includes(name) ? 'bigint' : 'number';
  for (const shape of ['scalar', 'array', ...(['DInt','UDInt','WString'].includes(name) ? ['sparse'] : [])]) {
    const className = `Value${name}${shape === 'array' ? 'Array' : shape === 'sparse' ? 'SparseArray' : ''}`;
    const body = source.split(`class ${className} : PValue`)[1]?.split(/\n\s*internal (?:sealed )?class /)[0];
    if (!body || !body.includes(`Datatype.${name}`)) throw Error(`C# definition changed for ${className}`);
    const payloadType = shape === 'scalar' ? type : shape === 'array' ? `${type.includes(' | ') ? `(${type})` : type}[]` : `Map<number, ${type}>`;
    const defaultFlags = shape === 'scalar' ? 0 : shape === 'sparse' ? 64 : body.includes(': this(value, FLAGS_ADDRESSARRAY)') ? 32 : 16;
    const copyValue = name === 'Real' ? (shape === 'scalar' ? 'Number.isNaN(value) ? value : Math.fround(value)' : 'copyNumberArray(value, true)')
      : name === 'LReal' && shape === 'array' ? 'copyNumberArray(value)'
      : shape === 'scalar' ? 'value' : shape === 'array' ? (body.includes('Array.Copy') ? '[...value]' : 'value') : 'new ClrDictionaryMap(value)';
    const storage = ['Real', 'LReal'].includes(name) ? 'this.storedValue' : 'this.value';
    const nullable = shape !== 'scalar';
    const declaredType = payloadType + (nullable ? ' | null' : '');
    const copy = nullable ? `value === null ? null : ${copyValue}` : copyValue;
    const serialize = shape === 'scalar' ? `encodeScalar(this.type, this.value, buffer);` : shape === 'array'
      ? `buffer.vlq(this.value.length);\n    for (let i = 0; i < this.value.length; i++) encodeScalar(this.type, this.value[i], buffer);`
      : `for (const [key, value] of this.value) { buffer.vlq(key); encodeScalar(this.type, value, buffer); }\n    buffer.u8(0);`;
    const decode = shape === 'scalar' ? `const value = decodeScalar(Datatype.${name}, buffer, disableVlq, 0) as ${type};`
      : shape === 'array' ? `const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: ${payloadType} = [];
    for (let i = 0; i < size; i++) ${['Real', 'LReal'].includes(name) ? 'appendNumberPreservingNaN(value, ' : 'value.push('}decodeScalar(Datatype.${name}, buffer, disableVlq, 0) as ${type});`
      : `const value = new ClrDictionaryMap<number, ${type}>();
    for (let key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count(); key !== 0; key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count()) {
      const item = decodeScalar(Datatype.${name}, buffer, disableVlq, 0) as ${type};
      if (value.has(key)) throw Object.assign(new Error(\`An item with the same key has already been added. Key: \${key}\`), { name: 'ArgumentException' });
      value.set(key, item);
    }`;
    const format = name === 'Real' ? 'formatGeneralSingle' : name === 'LReal' ? 'formatGeneralDouble' : 'diagnostic';
    const diagnosticBody = shape === 'scalar' ? `return '<Value type="${name}">' + ${format}(this.value) + '</Value>';`
      : shape === 'array' ? `return '<Value type ="${name}Array" size="' + this.value.length + '">' + this.value.map(v => '<Value>' + ${format}(v) + '</Value>').join('') + '</Value>';`
      : `return '<Value type ="${name}SparseArray">' + [...this.value].map(([k, v]) => '<Value key="' + k + '">' + ${format}(v) + '</Value>').join('') + '</Value>';`;
    output += `
export class ${className} extends PValue {
  readonly type = Datatype.${name};${className === 'ValueBool' ? `
  private static readonly falseValue = Object.freeze(new ValueBool(false));
  private static readonly trueValue = Object.freeze(new ValueBool(true));` : ''}
  ${['Real', 'LReal'].includes(name) ? `private storedValue: ${declaredType};\n  get value(): ${declaredType} { return this.storedValue; }` : `value: ${declaredType};`}
  constructor(value: ${declaredType}, flags = ${defaultFlags}) {
    super(flags);
    this.${['Real', 'LReal'].includes(name) ? 'storedValue' : 'value'} = ${copy};
  }
  getValue(): ${declaredType} { return ${storage}; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    ${nullable ? `const values = requireClrReference(${storage});` : ''}
    ${nullable ? serialize.replaceAll('this.value', 'values') : serialize.replaceAll('this.value', storage)}
    return buffer.length - start;
  }
  toString(): string { ${nullable ? `const values = requireClrReference(${storage}); ` + diagnosticBody.replaceAll('this.value', 'values') : diagnosticBody.replaceAll('this.value', storage)} }
  static deserialize(buffer: Reader, flags: number | boolean = ${defaultFlags}, disableVlq = false): ${className} {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    ${decode}${className === 'ValueBool' ? `
    if (flags === 0) return value ? ValueBool.trueValue : ValueBool.falseValue;` : ''}
    return new ${className}(value, flags);
  }
}
valueDecoders.set(Datatype.${name} + ':${shape}', ${className}.deserialize);
`;
  }
}
const path = new URL('src/core/primitive-values.ts', packageUrl);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== output) throw Error('Primitive value classes are stale; run npm run generate');
} else writeFileSync(path, output);
