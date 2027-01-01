import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
const source = readFileSync(new URL('src/S7CommPlusDriver/ClientApi/PlcTag.cs', root), 'utf8');
const names = ['Bool', 'Byte', 'Word', 'Int', 'DWord', 'DInt', 'Real', 'LReal', 'ULInt', 'LInt', 'LWord', 'USInt', 'UInt', 'UDInt', 'SInt'];
const arrayNames = ['Bool', 'Byte', 'Word', 'Int', 'DWord', 'DInt', 'Real', 'USInt', 'UInt', 'UDInt', 'SInt'].map(n => n + 'Array');
let output = `// Generated from ClientApi/PlcTag.cs. LGPL-3.0-or-later.\nimport { PlcTag } from './plc-tag.js';\nimport { toSingle, retainSingleArray } from '../internal/number-array.js';\nimport { formatGeneral, formatGeneralSingle, invariantNumberCulture } from '../internal/number-format.js';\nimport { ${names.map(n => 'Value' + n).join(', ')} } from '../core/primitive-values.js';\n`;
for (const name of names) {
  const body = source.split(`public class PlcTag${name} : PlcTag`)[1]?.split('public class ')[0];
  const clr = body?.match(/private (\w+) m_Value;/)?.[1];
  if (!clr || !body.includes(`Value = ((Value${name})valueObj).GetValue();`) || !body.includes(`return new Value${name}(Value);`)) throw Error(`Review changed PlcTag${name} implementation`);
  const type = clr === 'bool' ? 'boolean' : ['ulong', 'long'].includes(clr) ? 'bigint' : 'number';
  const initial = type === 'boolean' ? 'false' : type === 'bigint' ? '0n' : '0';
  output += `\nexport class PlcTag${name} extends PlcTag {\n  protected override valueType = '${clr}';\n  private storedValue: ${type} = ${initial};\n  get value(): ${type} { return this.storedValue; }\n  set value(value: ${type}) { this.storedValue = ${name === 'Real' ? 'toSingle(value)' : 'value'}; }\n  processReadResult(valueObj: unknown, error: bigint): void {\n    this.lastReadError = error;\n    if (PlcTag.checkErrorAndType(error, valueObj, Value${name}) === 0) {\n      this.value = (valueObj as Value${name}).getValue(); this.quality = 0xc0;\n    } else this.quality = 0;\n  }\n  getWriteValue(): Value${name} { return new Value${name}(this.value); }\n  toString(): string { return PlcTag.resultString(this, ${type === 'boolean' ? "this.value ? 'True' : 'False'" : name === 'Real' ? 'formatGeneralSingle(this.value)' : name === 'LReal' ? 'formatGeneral(this.value, invariantNumberCulture)' : 'String(this.value)'}); }\n}\n`;
}
output += `\nimport { ${arrayNames.map(n => 'Value' + n).join(', ')} } from '../core/primitive-values.js';\n`;
for (const name of arrayNames) {
  const body = source.split(`public class PlcTag${name} : PlcTag`)[1]?.split('public class ')[0];
  const clr = body?.match(/private (\w+)\[\] m_Value;/)?.[1];
  if (!clr || !body.includes(`Value = ((Value${name})valueObj).GetValue();`) || !body.includes(`return new Value${name}(Value);`) || !body.includes(`m_Value = new ${clr}[1];`)) throw Error(`Review changed PlcTag${name} implementation`);
  const type = clr === 'bool' ? 'boolean' : 'number';
  output += `\nexport class PlcTag${name} extends PlcTag {\n  protected override valueType = '${clr}';\n  protected override valueIsArray = true;\n  private storedValue: ${type}[] | null = ${name === 'RealArray' ? 'retainSingleArray([0])' : `[${type === 'boolean' ? 'false' : '0'}]`};\n  get value(): ${type}[] | null { return this.storedValue; }\n  set value(value: ${type}[] | null) { this.storedValue = ${name === 'RealArray' ? 'retainSingleArray(value)' : 'value'}; }\n  processReadResult(valueObj: unknown, error: bigint): void {\n    this.lastReadError = error;\n    if (PlcTag.checkErrorAndType(error, valueObj, Value${name}) === 0) {\n      this.value = (valueObj as Value${name}).getValue(); this.quality = 0xc0;\n    } else this.quality = 0;\n  }\n  getWriteValue(): Value${name} { return new Value${name}(this.value); }\n  toString(): string { return PlcTag.resultString(this, new Value${name}(this.value).toString()); }\n}\n`;
}
const qc = readFileSync(new URL('src/S7CommPlusDriver/ClientApi/PlcTagQC.cs', root), 'utf8');
output += '\nexport const PlcTagQC = {\n';
for (const match of qc.matchAll(/public const short (\w+) = (0x[\da-fA-F]+);/g)) output += `  ${match[1]}: ${match[2]},\n`;
output += '} as const;\n';
const path = new URL('src/client-api/primitive-plc-tags.ts', packageUrl);
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== output) throw Error('Generated PLC tags are stale'); }
else writeFileSync(path, output);

// Keep the factory's switch and array choices directly aligned with C#.
const factorySource = readFileSync(new URL('src/S7CommPlusDriver/ClientApi/PlcTags.cs', root), 'utf8');
const factoryBody = factorySource.split('switch (softdatatype)')[1]?.split('default:')[0];
if (!factoryBody) throw Error('Review changed TagFactory implementation');
const factoryLines = factoryBody.replace(/var (w?stringMaxLength) = maxStringLength > 0 && maxStringLength <= (byte|ushort)\.MaxValue\s*\? \(\2\)maxStringLength\s*: \(\2\)254;/g,
  (_, name, type) => `const ${name} = Number.isInteger(maxStringLength) && maxStringLength > 0 && maxStringLength <= ${type === 'byte' ? 255 : 65535} ? maxStringLength : 254;`)
  .split('\n').map(line => line.trim()).filter(line => line && line !== '{' && line !== '}' && !line.startsWith('//'));
let cases = '';
for (const line of factoryLines) {
  if (/^case Softdatatype\.\w+:$/.test(line)) cases += '      ' + line + '\n';
  else if (line === 'if (Is1Dim)') cases += '      if (is1Dim)\n';
  else if (/^const w?stringMaxLength = /.test(line)) cases += '      ' + line + '\n';
  else if (/^return new PlcTag\w+\(name, address, softdatatype(?:, w?stringMaxLength)?\);$/.test(line)) cases += '        ' + line.replace('new PlcTag', 'new Tags.PlcTag') + '\n';
  else throw Error(`Review unsupported TagFactory statement: ${line}`);
}
const factoryOutput = `// Generated from ClientApi/PlcTags.cs. LGPL-3.0-or-later.\nimport { Softdatatype } from '../constants.js';\nimport { ItemAddress } from '../address.js';\nimport { PlcTag } from './plc-tag.js';\nimport * as Primitive from './primitive-plc-tags.js';\nimport * as Special from './special-plc-tags.js';\nimport * as Time from './time-plc-tags.js';\nimport * as DateTags from './date-plc-tags.js';\nimport * as Strings from './string-plc-tags.js';\nconst Tags = { ...Primitive, ...Special, ...Time, ...DateTags, ...Strings };\n\nexport class PlcTags {\n  static tagFactory(name: string, address: ItemAddress, softdatatype: number, is1Dim = false, maxStringLength = 0): PlcTag | null {\n    switch (softdatatype) {\n${cases}      default: return null;\n    }\n  }\n}\n`;
const factoryPath = new URL('src/client-api/plc-tags.ts', packageUrl);
const completeFactory = factoryOutput.replace("import { Softdatatype }", "import { PlcTagOperations } from './plc-tag-operations.js';\nimport { Softdatatype }")
  .replace('export class PlcTags {', 'export class PlcTags extends PlcTagOperations {');
if (process.argv.includes('--check')) { if (readFileSync(factoryPath, 'utf8') !== completeFactory) throw Error('Generated PLC tag factory is stale'); }
else writeFileSync(factoryPath, completeFactory);
