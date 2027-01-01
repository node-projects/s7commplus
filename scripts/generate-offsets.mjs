import { csharpUrl, packageUrl } from './csharp-paths.mjs';
// Narrow source translator for Core/POffsetInfoType.cs, not a general C# transpiler.
// Keep its supported statements explicit: an unrecognized decoder must fail generation.
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('src/S7CommPlusDriver/Core/POffsetInfoType.cs', csharpUrl), 'utf8').replace(/\r\n/g, '\n');
const camel = name => name[0].toLowerCase() + name.slice(1);
const className = name => name.replaceAll('_', '');
function bodyAt(text, start) {
  const open = text.indexOf('{', start);
  let depth = 1, end = open + 1;
  for (; end < text.length && depth; end++) {
    if (text[end] === '{') depth++;
    else if (text[end] === '}') depth--;
  }
  if (depth) throw new Error('Unbalanced source block');
  return text.slice(open + 1, end - 1);
}
const enumMatch = /public enum OffsetInfoType/.exec(source);
if (!enumMatch) throw new Error('Missing offset info discriminator');
const enumBody = bodyAt(source, enumMatch.index).trim();
const dispatcherMatch = /public static POffsetInfoType Deserialize/.exec(source);
let dispatcher = bodyAt(source, dispatcherMatch.index)
  .replace('var recordType = (OffsetInfoType)offsetinfotype;', 'const recordType = offsetInfoType;')
  .replaceAll('var array', 'const array')
  .replaceAll('.IsStructMemberArray = recordType == ', '.#structMemberArray = recordType === ')
  .replace(/switch \(\(OffsetInfoType\)offsetinfotype\)/, 'switch (offsetInfoType)')
  .replace(/POffsetInfoType_(\w+)\.Deserialize\(buffer, out length, offsetinfotype\)/g, 'POffsetInfoType$1.deserialize(buffer, offsetInfoType, length)')
  .replace(/POffsetInfoType_(\w+)\.Deserialize\(buffer, out length\)/g, 'POffsetInfoType$1.deserialize(buffer, length)')
  .replace(/length = 0;\s*return null;/, 'if (length) length.value = 0;\n return null;');
let result = `// Generated from Core/POffsetInfoType.cs by scripts/generate-offsets.mjs.\n// Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.\nimport { Reader, ProtocolError } from '../binary.js';\nimport { S7p, type S7pReference } from './s7p.js';\nimport { registerClrInterface } from '../internal/clr-interface.js';\nimport { readClrArrayElement } from '../internal/clr-array.js';\nimport { EOL } from 'node:os';\n\n`;
// C#'s one/multidimensional interfaces are distinct nominal identities. Runtime
// markers preserve dispatch independently of the Is1Dim/IsMDim virtual methods.
result += `export const offsetInfoTypeRelationInterface = Symbol('IOffsetInfoType_Relation');\nexport const offsetInfoType1DimInterface = Symbol('IOffsetInfoType_1Dim');\nexport const offsetInfoTypeMDimInterface = Symbol('IOffsetInfoType_MDim');\nexport interface IOffsetInfoTypeRelation { readonly [offsetInfoTypeRelationInterface]: true; getRelationId(): number }\nexport interface IOffsetInfoType1Dim { readonly [offsetInfoType1DimInterface]: true; getArrayLowerBounds(): number; getArrayElementCount(): number }\nexport interface IOffsetInfoTypeMDim { readonly [offsetInfoTypeMDimInterface]: true; getArrayLowerBounds(): number; getArrayElementCount(): number; getMdimArrayLowerBounds(): number[]; getMdimArrayElementCount(): number[] }\n\n`;
result += `export enum OffsetInfoType {\n${enumBody}\n}\n\nexport abstract class POffsetInfoType {\n  static readonly OffsetInfoType = OffsetInfoType;\n  optimizedAddress = 0;\n  nonoptimizedAddress = 0;\n  abstract hasRelation(): boolean;\n  abstract is1Dim(): boolean;\n  abstract isMDim(): boolean;\n  static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoType | null {${dispatcher}\n  }\n}\n`;
result = result.replace('  abstract hasRelation()', '  #structMemberArray = false;\n  protected get isStructMemberArray(): boolean { return this.#structMemberArray; }\n  maxStringLength(): number { return 0; }\n  abstract hasRelation()');
const classes = [...source.matchAll(/public class (POffsetInfoType_\w+)\s*:\s*([^\{]+)/g)];
if (classes.length !== 9) throw new Error(`Expected nine offset classes, found ${classes.length}`);
for (const match of classes) {
  const originalName = match[1], name = className(originalName), body = bodyAt(source, match.index);
  const interfaces = match[2].trim().split(',').slice(1).map(x => className(x.trim()));
  result += `\nexport class ${name} extends POffsetInfoType${interfaces.length ? ' implements ' + interfaces.join(', ') : ''} {\n`;
  for (const [interfaceName, marker] of [['IOffsetInfoTypeRelation', 'offsetInfoTypeRelationInterface'], ['IOffsetInfoType1Dim', 'offsetInfoType1DimInterface'], ['IOffsetInfoTypeMDim', 'offsetInfoTypeMDimInterface']]) {
    if (interfaces.includes(interfaceName)) result += `  get [${marker}](): true { return true; }\n`;
  }
  const fields = [...body.matchAll(/public (?:U?Int\d+)(\[\])? (\w+)(?: = new \w+\[(\d+)\])?;/g)];
  for (const [, array, field, count] of fields) result += `  ${camel(field)}${array ? ': number[]' : ''} = ${array ? `Array(${count}).fill(0)` : '0'};\n`;
  for (const [, method, literal] of body.matchAll(/public override bool (\w+)\(\) \{ return (true|false); \}/g)) result += `  ${camel(method)}(): boolean { return ${literal}; }\n`;
  const capacity = /public override int MaxStringLength\(\)/.exec(body);
  if (capacity) {
    const expression = bodyAt(body, capacity.index).trim().replace('Math.Min', 'Math.min')
      .replace(/IsStructMemberArray|UnspecifiedOffsetinfo[12]/g, member => 'this.' + camel(member));
    result += `  override maxStringLength(): number { ${expression} }\n`;
  }
  const deserialize = /public static \w+ Deserialize/.exec(body);
  let decoder = bodyAt(body, deserialize.index)
    .replace(/int ret = 0;/, 'let ret = 0;')
    .replace(new RegExp(`${originalName} oi = new ${originalName}\\(\\);`), `const oi = new ${name}();`)
    .replace(/ret \+= S7p\.Decode(UInt16LE|UInt32LE|Int32LE)\(buffer, out (oi\.)?(\w+)(\[d\])?\);/g, (_, type, prefix, field, index) =>
      `{ const decoded = S7p.decode${type}(buffer); ${prefix ?? ''}${prefix ? camel(field) : field}${index ?? ''} = decoded.value; ret += decoded.length; }`)
    .replace(/for \(int d/g, 'for (let d')
    .replace(/ushort v;/, 'let v: number;')
    .replace(/\(OffsetInfoType\)offsetinfotype/g, 'offsetInfoType')
    .replace(/oi\.(OptimizedAddress|NonoptimizedAddress)/g, (_, field) => `oi.${camel(field)}`)
    .replace(/length = ret;/, 'if (length) length.value = ret;');
  if (/\b(?:out|ushort)\b|S7p\.Decode/.test(decoder.replace(/\/\/[^\n]*/g, ''))) throw new Error(`Untranslated decoder statement in ${name}`);
  if (name.endsWith('Std')) {
    // Retain existing native argument order and expose C#'s out-parameter order.
    result += `  static deserialize(buffer: Reader, offsetInfoType?: number, length?: S7pReference<number>): ${name};\n`;
    result += `  static deserialize(buffer: Reader, length: S7pReference<number>, offsetInfoType: number): ${name};\n`;
    result += `  static deserialize(buffer: Reader, typeOrLength: number | S7pReference<number> = OffsetInfoType.Std, lengthOrType?: S7pReference<number> | number): ${name} {\n`;
    result += `    const offsetInfoType = typeof typeOrLength === 'number' ? typeOrLength : typeof lengthOrType === 'number' ? lengthOrType : OffsetInfoType.Std;\n`;
    result += `    const length = typeof typeOrLength === 'number' ? (typeof lengthOrType === 'object' ? lengthOrType : undefined) : typeOrLength;\n${decoder}\n  }\n`;
  } else {
    // Static inheritance also permits the base dispatcher's signature.
    result += `  static deserialize(buffer: Reader, length?: S7pReference<number>): ${name};\n`;
    result += `  static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): ${name};\n`;
    result += `  static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): ${name} {\n`;
    result += `    const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;\n${decoder}\n  }\n`;
  }
  for (const getter of body.matchAll(/public (?:uint|U?Int\d+)(\[\])? (Get\w+)\(\)\s*\{\s*return (\w+)(\[0\])?;\s*\}/g)) {
    const expression = getter[4] ? `readClrArrayElement(this.${camel(getter[3])}, 0)` : `this.${camel(getter[3])}`;
    result += `  ${camel(getter[2])}(): number${getter[1] ?? ''} { return ${expression}; }\n`;
  }
  const diagnostic = /public override string ToString\(\)/.exec(body);
  if (diagnostic) {
    const members = new Set(['OptimizedAddress', 'NonoptimizedAddress', ...fields.map(field => field[2])]);
    const diagnosticBody = bodyAt(body, diagnostic.index)
      .replace(/string s =/g, 'let s =').replace(/for \(int d/g, 'for (let d')
      .replace(/Environment.NewLine/g, 'EOL').replace(/\.ToString\(\)/g, '.toString()')
      .replace(/"(?:\\.|[^"\\])*"|\b[A-Za-z_]\w*\b/g, token => members.has(token) ? `this.${camel(token)}` : token);
    result += `  toString(): string {${diagnosticBody}\n  }\n`;
  }
  result += '}\n';
  for (const [interfaceName, marker, methods] of [
    ['IOffsetInfoTypeRelation', 'offsetInfoTypeRelationInterface', ['getRelationId']],
    ['IOffsetInfoType1Dim', 'offsetInfoType1DimInterface', ['getArrayLowerBounds', 'getArrayElementCount']],
    ['IOffsetInfoTypeMDim', 'offsetInfoTypeMDimInterface', ['getArrayLowerBounds', 'getArrayElementCount', 'getMdimArrayLowerBounds', 'getMdimArrayElementCount']],
  ]) {
    if (interfaces.includes(interfaceName)) result += `registerClrInterface(${name}.prototype, ${marker}, ${JSON.stringify(methods)});\n`;
  }
}
// Format the translated syntax, keeping control flow and expression order intact.
const syntax = ts.createSourceFile('p-offset-info-type.ts', result, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
if (syntax.parseDiagnostics.length) throw new Error('Translated offset source is not valid TypeScript');
result = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(syntax);
const path = new URL('../src/core/p-offset-info-type.ts', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replace(/\r\n/g, '\n') !== result) throw new Error('Offset-info port is stale. Run npm run generate.');
} else writeFileSync(path, result);
