import { csharpUrl, packageUrl } from './csharp-paths.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const root = csharpUrl;
function method(source, signature) {
  const begin = source.indexOf('{', source.indexOf(signature));
  if (begin < 0 || !source.includes(signature)) throw Error('C# request signature changed: ' + signature);
  let depth = 1, end = begin + 1;
  while (depth && end < source.length) { if (source[end] === '{') depth++; if (source[end] === '}') depth--; end++; }
  return source.slice(begin + 1, end - 1).trim();
}
const camel = name => name[0].toLowerCase() + name.slice(1);
let output = `// Generated from C# Core request classes. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Writer } from '../binary.js';
import { Opcode, Functioncode, Datatype, Ids } from '../constants.js';
import { ValueRID, ValueAID } from './primitive-values.js';
import { qualifier } from '../protocol.js';
import type { PValue } from './p-value.js';
import type { IS7pSerialize } from './serialize.js';
export interface IS7pRequest extends IS7pSerialize {
  sessionId: number; protocolVersion: number; readonly functionCode: number;
  sequenceNumber: number; integrityId: number; withIntegrityId: boolean;
  serialize(buffer: Writer): number;
}
`;
for (const [filename, name, fn, extras] of [
  ['InitSslRequest', 'InitSslRequest', 'InitSsl', []],
  ['DeleteObjectRequest', 'DeleteObjectRequest', 'DeleteObject', ['DeleteObjectId']],
  ['GetVariableRequest', 'GetVariableRequest', 'GetVariable', ['InObjectId', 'Address']],
  ['GetVarSubstreamedRequest', 'GetVarSubstreamedRequest', 'GetVarSubStreamed', ['InObjectId', 'Address', 'UseOldFirmwareV2IntegrityFraming']],
  ['SetVariableRequest', 'SetVariableRequest', 'SetVariable', ['InObjectId', 'Address', 'Value']],
]) {
  const source = readFileSync(new URL(`src/S7CommPlusDriver/Core/${filename}.cs`, root), 'utf8');
  const fields = ['SessionId', 'ProtocolVersion', 'FunctionCode', 'SequenceNumber', 'IntegrityId', 'WithIntegrityId', 'TransportFlags', ...extras];
  let serialize = method(source, 'public int Serialize(Stream buffer)');
  if (name === 'GetVarSubstreamedRequest') {
    const qualifier = method(source, 'private int EncodeOldFirmwareObjectQualifierAndIntegrity(Stream buffer)')
      .replace('int ret = 0;', '').replace('return ret;', '').trim()
      .replace(/ret \+= new (ValueRID|ValueAID)\(0\)\.Serialize\(buffer\);/g, 'new $1(0).serialize(buffer);')
      .replace(' : 0u', ' : 0');
    serialize = serialize.replace('ret += EncodeOldFirmwareObjectQualifierAndIntegrity(buffer);',
      qualifier.replace(/\n(?= +\S)/g, '\n    '));
  }
  serialize = serialize.replace('int ret = 0;', 'const start = buffer.length;')
    .replaceAll('S7CommPlusProtocolConstants.ValueAddressArrayFlag', '0x20')
    .replaceAll('S7CommPlusProtocolConstants.GetVarSubstreamedRequestUnknown1', '0x0001')
    .replaceAll('S7CommPlusDriver.ProtocolVersion.V3', '3')
    .replaceAll('S7CommPlusDriver.ProtocolVersion.V2', '2')
    .replaceAll('ret += Value.Serialize(buffer);', 'Value.serialize(buffer);')
    .replaceAll('ret += S7p.EncodeObjectQualifier(buffer);', 'qualifier(buffer);')
    .replace(/ret \+= S7p.Encode(Byte|UInt16|UInt32Vlq|UInt32)\(buffer, ([^;]+)\);/g,
      (_, kind, value) => `buffer.${({ Byte: 'u8', UInt16: 'u16', UInt32: 'u32', UInt32Vlq: 'vlq' })[kind]}(${value});`)
    .replaceAll('return ret;', 'return buffer.length - start;');
  for (const field of fields) serialize = serialize.replace(new RegExp(`\\b${field}\\b`, 'g'), 'this.' + camel(field));
  if (/\bS7p\.|\bret\b/.test(serialize)) throw Error('Untranslated serializer: ' + name);
  const diagnostic = method(source, 'public override string ToString()')
    .replace('string s = "";', 'let s = "";').replaceAll('Environment.NewLine', 'EOL')
    .replace(/(\w+)\.ToString\(\)/g, (_, field) => {
      if (!fields.includes(field)) throw Error('Unrecognized diagnostic field ' + field);
      return `String(this.${camel(field)})`;
    });
  output += `
export class ${name} implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = ${name !== 'InitSslRequest'};
  ${name.startsWith('GetVar') || name === 'SetVariableRequest' ? '' : 'private '}transportFlags = ${name === 'InitSslRequest' ? '0x30' : '0x34'};
  readonly functionCode = Functioncode.${fn};
  ${extras.map(f => f === 'Value' ? 'value!: PValue;' : camel(f) + (f === 'UseOldFirmwareV2IntegrityFraming' ? ' = false;' : ' = 0;')).join('\n  ')}
  constructor(public protocolVersion: number${name === 'InitSslRequest' ? ', seqNum: number, sessionId: number' : ''}) {
    ${name === 'InitSslRequest' ? 'this.sequenceNumber = seqNum; this.sessionId = sessionId;' : ''}
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { ${serialize} }
  toString(): string { ${diagnostic} }
}
`;
}
const path = new URL('src/core/basic-requests.ts', packageUrl);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== output.replaceAll('\r\n', '\n')) throw Error('Basic request classes are stale');
} else writeFileSync(path, output);
