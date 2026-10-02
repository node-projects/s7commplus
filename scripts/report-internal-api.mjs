// Diagnostic inventory. Missing matches require a reviewed port or explicit
// adaptation; this report is not a behavioral-equivalence gate.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = ts.readConfigFile(root + 'tsconfig.json', ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root, undefined, root + 'tsconfig.json');
const program = ts.createProgram(parsed.fileNames, parsed.options);
const checker = program.getTypeChecker();
const symbols = new Map();
for (const source of program.getSourceFiles().filter(source => !source.isDeclarationFile)) {
  for (const statement of source.statements) {
    const declarations = ts.isVariableStatement(statement) ? statement.declarationList.declarations : [statement];
    for (const declaration of declarations) {
      if (!declaration.name || !ts.isIdentifier(declaration.name)) continue;
      const symbol = checker.getSymbolAtLocation(declaration.name);
      if (symbol && (!symbols.has(symbol.name) || symbol.flags & ts.SymbolFlags.Class)) symbols.set(symbol.name, symbol);
    }
  }
}
const adaptations = JSON.parse(readFileSync(root + 'internal-api-adaptations.json', 'utf8'));
const oracleArgument = process.argv.indexOf('--oracle-file');
if (oracleArgument >= 0 && !process.argv[oracleArgument + 1]) throw new Error('--oracle-file requires a path');
const oracleFile = oracleArgument >= 0 ? resolve(process.argv[oracleArgument + 1]) : root + 'test/parity-vectors.json';
const contracts = JSON.parse(readFileSync(oracleFile, 'utf8'))
  .filter(vector => vector.kind === 'internalApi' && !vector.fullName.includes('<'));
if (!contracts.length) throw new Error('Regenerate the C# oracle to inventory internal classes.');
let missing = 0, missingMembers = 0, excluded = 0, fixtureAdaptations = 0, signatureGaps = 0;
const auditSignatures = process.argv.includes('--signatures');
const used = new Set();
function camelCase(name) {
  return name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()).replaceAll('_', '').replace(/^[A-Z]+(?=[A-Z][a-z]|[0-9]|$)/, value => value.toLowerCase())
    .replace(/^[A-Z]/, value => value.toLowerCase());
}
const numberTypes = new Set(['Byte', 'SByte', 'Int16', 'UInt16', 'Int32', 'UInt32', 'Single', 'Double']);
function acceptsPrimitive(type, clrType) {
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return true;
  if (type.isUnion()) return type.types.some(part => acceptsPrimitive(part, clrType));
  if (clrType.endsWith('[]')) {
    const element = checker.getIndexTypeOfType(type, ts.IndexKind.Number);
    return !!element && acceptsPrimitive(element, clrType.slice(0, -2));
  }
  if (clrType.endsWith('&')) {
    if (!/^System\.(?:Byte|SByte|U?Int\d+|Single|Double|Boolean|String)&$/.test(clrType)) return true;
    const value = checker.getPropertyOfType(type, 'value');
    return !!value && acceptsPrimitive(checker.getTypeOfSymbolAtLocation(value, value.valueDeclaration ?? value.declarations[0]), clrType.slice(0, -1));
  }
  const simple = clrType.replace(/^System\./, '');
  if (numberTypes.has(simple)) return !!(type.flags & ts.TypeFlags.NumberLike);
  if (simple === 'Int64' || simple === 'UInt64') return !!(type.flags & ts.TypeFlags.BigIntLike);
  if (simple === 'Boolean') return !!(type.flags & ts.TypeFlags.BooleanLike);
  if (simple === 'String') return !!(type.flags & ts.TypeFlags.StringLike);
  return true;
}
function logicalReturns(type) {
  if (type.isUnion()) return type.types.flatMap(logicalReturns);
  const promised = checker.getPromisedTypeOfPromise(type);
  return promised ? logicalReturns(promised) : [type];
}
function checkSignature(label, parameters, signatures, returnType, adaptation) {
  for (const name of Object.keys(adaptation?.outputs ?? {})) {
    if (!parameters.some(parameter => parameter.out && parameter.name === name)) throw new Error(`Stale internal output mapping: ${label}.${name}`);
  }
  const inputs = parameters.filter(parameter => !parameter.out);
  const minimum = inputs.filter(parameter => !parameter.optional && !parameter.paramArray).length;
  const maximum = inputs.some(parameter => parameter.paramArray) ? Infinity : inputs.length;
  const acceptsCount = signature => signature.minArgumentCount <= minimum
    && (signature.getDeclaration()?.parameters?.some(parameter => parameter.dotDotDotToken) || signature.parameters.length >= maximum);
  const matches = signatures.some(acceptsCount);
  if (!matches) { console.log(`Internal argument counts need review: ${label}(${inputs.map(parameter => parameter.name).join(', ')}) -> ${signatures.map(signature => checker.signatureToString(signature)).join(' | ')}`); signatureGaps++; }
  const acceptsInputs = signature => inputs.every((parameter, index) => {
    const symbol = signature.parameters[index];
    return symbol && acceptsPrimitive(checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]), parameter.type);
  });
  const inputMatches = signatures.some(acceptsInputs);
  if (!inputMatches) { console.log(`Internal input types need review: ${label} -> ${signatures.map(signature => checker.signatureToString(signature)).join(' | ')}`); signatureGaps++; }
  // Input shape and returned outputs must come from the same native overload.
  const candidates = signatures.filter(signature => acceptsCount(signature) && acceptsInputs(signature));
  for (const output of parameters.filter(parameter => parameter.out)) {
    const name = adaptation?.outputs?.[output.name] ?? camelCase(output.name);
    const outputMatches = candidates.some(signature => {
      const returned = checker.getReturnTypeOfSignature(signature);
      const type = checker.getPromisedTypeOfPromise(returned) ?? returned;
      if (adaptation?.outReturn === 'nullable') return type.isUnion() && type.types.some(part => part.flags & ts.TypeFlags.Null)
        && type.types.some(part => !(part.flags & ts.TypeFlags.Null) && acceptsPrimitive(part, output.type.slice(0, -1)));
      const property = checker.getPropertyOfType(type, name);
      return !!property && acceptsPrimitive(checker.getTypeOfSymbolAtLocation(property, property.valueDeclaration ?? property.declarations[0]), output.type.replace(/&$/, ''));
    });
    if (!outputMatches) { console.log(`Internal output needs review: ${label}.${output.name} -> ${signatures.map(signature => checker.typeToString(checker.getReturnTypeOfSignature(signature))).join(' | ')}`); signatureGaps++; }
  }
  if (returnType && !adaptation?.outReturn) {
    const returnedMatches = candidates.some(signature => {
      const returned = checker.getReturnTypeOfSignature(signature);
      let type = checker.getPromisedTypeOfPromise(returned) ?? returned;
      if (parameters.some(parameter => parameter.out) || adaptation?.wrappedResult || label.startsWith('S7CommPlusDriver.S7p.Decode')) {
        const result = checker.getPropertyOfType(type, adaptation?.returnField ?? (label.startsWith('S7CommPlusDriver.S7p.Decode') ? 'length' : 'result'));
        if (result) type = checker.getTypeOfSymbolAtLocation(result, result.valueDeclaration ?? result.declarations[0]);
      }
      if (adaptation?.returnAsException) return returnType === 'System.Int32' && logicalReturns(type).every(part => part.flags & ts.TypeFlags.Void);
      if (adaptation?.extraReturn === 'status') return returnType === 'System.Void' && logicalReturns(type).every(part => acceptsPrimitive(part, 'System.Int32'));
      return returnType === 'System.Void' ? logicalReturns(type).every(part => part.flags & ts.TypeFlags.Void) : acceptsPrimitive(type, returnType);
    });
    if (!returnedMatches) { console.log(`Internal return type needs review: ${label} -> ${returnType}; native ${signatures.map(signature => checker.typeToString(checker.getReturnTypeOfSignature(signature))).join(' | ')}`); signatureGaps++; }
  }
}
for (const contract of contracts) {
  if (adaptations.excludedTypes[contract.fullName]) { used.add(contract.fullName); excluded++; continue; }
  if (adaptations.types[contract.fullName]) used.add(contract.fullName);
  const name = adaptations.types[contract.fullName]?.name ?? contract.name.replaceAll('_', '');
  const symbol = symbols.get(name);
  if (!symbol) { console.log(`Unmapped internal type: ${contract.fullName} (${contract.members.length} declared checked members)`); missing++; continue; }
  const staticType = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]);
  const instanceType = symbol.flags & (ts.SymbolFlags.Class | ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias)
    ? checker.getDeclaredTypeOfSymbol(symbol) : staticType;
  if (auditSignatures) for (const constructor of contract.constructors) checkSignature(`${contract.fullName}.constructor`, constructor.parameters,
    checker.getSignaturesOfType(staticType, ts.SignatureKind.Construct));
  for (const member of contract.members) {
    if (member.category === 'Event') continue;
    const key = `${contract.fullName}.${member.name}`;
    if (adaptations.excludedMembers?.[key]) { used.add(key); fixtureAdaptations++; continue; }
    const adaptation = adaptations.members?.[key];
    if (adaptation) used.add(key);
    const expected = adaptation?.name ?? (contract.category === 'enum' ? member.name : camelCase(member.name));
    const type = member.static ? staticType : instanceType;
    const property = checker.getPropertyOfType(type, expected)
      ?? (member.static && member.category === 'Field' ? checker.getPropertyOfType(type, member.name) : undefined);
    if (!property) { console.log(`Unmapped internal member: ${contract.fullName}.${member.name}`); missingMembers++; }
    else if (auditSignatures && member.category === 'Method') checkSignature(key, member.parameters,
      checker.getSignaturesOfType(checker.getTypeOfSymbolAtLocation(property, property.valueDeclaration ?? property.declarations[0]), ts.SignatureKind.Call), member.returnType, adaptation);
  }
}
for (const [key, value] of [...Object.entries(adaptations.types), ...Object.entries(adaptations.members ?? {}), ...Object.entries(adaptations.excludedMembers ?? {}), ...Object.entries(adaptations.excludedTypes)]) {
  if (!used.has(key) || !(typeof value === 'string' ? value : value.reason)?.trim()) throw new Error(`Stale or undocumented internal adaptation: ${key}`);
}
console.log(`Inventoried ${contracts.length} internal C# types; ${missing} types and ${missingMembers} members require a native declaration or documented adaptation; ${excluded} TLS exclusions and ${fixtureAdaptations} C# test-hook adaptations.`);
if (auditSignatures) console.log(`Internal argument/primitive-type/output check: ${signatureGaps} differences need review. Complex types and behavior remain a separate audit.`);
process.exitCode = missing || missingMembers || signatureGaps ? 1 : 0;
