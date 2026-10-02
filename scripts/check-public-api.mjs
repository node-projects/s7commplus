import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = ts.readConfigFile(root + 'tsconfig.json', ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root, undefined, root + 'tsconfig.json');
const program = ts.createProgram(parsed.fileNames, parsed.options);
const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCanonicalFileName: name => name, getCurrentDirectory: () => root, getNewLine: () => '\n'
}));
const checker = program.getTypeChecker();
const index = program.getSourceFile(root + 'src/index.ts');
const exports = new Map(checker.getExportsOfModule(checker.getSymbolAtLocation(index)).map(symbol =>
  [symbol.name, symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol]));
const oracleArgument = process.argv.indexOf('--oracle-file');
if (oracleArgument >= 0 && !process.argv[oracleArgument + 1]) throw new Error('--oracle-file requires a path');
const oracleFile = oracleArgument >= 0 ? resolve(process.argv[oracleArgument + 1]) : root + 'test/parity-vectors.json';
const contracts = JSON.parse(readFileSync(oracleFile, 'utf8')).filter(vector => vector.kind === 'publicApi');
if (!contracts.length) throw new Error('Generate the current C# public API oracle first.');
const adaptations = JSON.parse(readFileSync(root + 'public-api-adaptations.json', 'utf8'));
const used = new Set();
let members = 0, missing = 0, excluded = 0, events = 0, signatureGaps = 0;
const auditSignatures = process.argv.includes('--signatures');
const numericTypes = new Set(['Byte', 'SByte', 'Int16', 'UInt16', 'Int32', 'UInt32', 'Single', 'Double']);
function acceptsPrimitive(type, clrType) {
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return true;
  if (type.isUnion()) return type.types.some(part => acceptsPrimitive(part, clrType));
  if (clrType.endsWith('[]')) {
    const element = checker.getIndexTypeOfType(type, ts.IndexKind.Number);
    return !!element && acceptsPrimitive(element, clrType.slice(0, -2));
  }
  if (clrType.endsWith('&')) {
    const value = checker.getPropertyOfType(type, 'value');
    return !!value && acceptsPrimitive(checker.getTypeOfSymbolAtLocation(value, value.valueDeclaration ?? value.declarations[0]), clrType.slice(0, -1));
  }
  const simple = clrType.replace(/&$/, '').replace(/^System\./, '');
  if (numericTypes.has(simple)) return !!(type.flags & ts.TypeFlags.NumberLike);
  if (simple === 'Int64' || simple === 'UInt64') return !!(type.flags & ts.TypeFlags.BigIntLike);
  if (simple === 'Boolean') return !!(type.flags & ts.TypeFlags.BooleanLike);
  if (simple === 'String') return !!(type.flags & ts.TypeFlags.StringLike);
  // Nonprimitive parameters need a reviewed structural type mapping.
  return true;
}
function compareParameters(label, parameters, signatures, adaptation) {
  if (!parameters) throw new Error('Regenerate the C# API oracle to include signatures.');
  if (adaptation?.droppedParameters) {
    for (const name of adaptation.droppedParameters) {
      if (!parameters.some(parameter => parameter.name === name)) throw new Error(`Stale dropped parameter: ${label}.${name}`);
    }
    parameters = parameters.filter(parameter => !adaptation.droppedParameters.includes(parameter.name));
  }
  let acceptsOutputs = () => true;
  if (adaptation?.outReturn) {
    const outputs = parameters.filter(parameter => parameter.out);
    if (!outputs.length) throw new Error(`Stale out-return adaptation: ${label}`);
    acceptsOutputs = signature => {
      const returned = checker.getReturnTypeOfSignature(signature);
      const type = checker.getPromisedTypeOfPromise(returned) ?? returned;
      if (adaptation.outReturn === 'tuple') {
        if (!checker.isTupleType(type)) return false;
        const elements = checker.getTypeArguments(type);
        return elements.length === outputs.length && outputs.every((output, index) => acceptsPrimitive(elements[index], output.type.replace(/&$/, '')));
      }
      return outputs.length === 1 && type.isUnion() && type.types.some(part => part.flags & ts.TypeFlags.Null)
        && type.types.some(part => !(part.flags & ts.TypeFlags.Null) && acceptsPrimitive(part, outputs[0].type.replace(/&$/, '')));
    };
    parameters = parameters.filter(parameter => !parameter.out);
  }
  const minimum = parameters.filter(parameter => !parameter.optional && !parameter.paramArray).length;
  const maximum = parameters.some(parameter => parameter.paramArray) ? Infinity : parameters.length;
  const acceptsCount = signature => {
    const declaration = signature.getDeclaration();
    const rest = declaration?.parameters?.some(parameter => parameter.dotDotDotToken);
    return signature.minArgumentCount <= minimum && (rest || signature.parameters.length >= maximum);
  };
  const matches = signatures.some(acceptsCount);
  if (!matches) {
    console.error(`Signature needs review: ${label}(${parameters.map(parameter => `${parameter.out ? 'out ' : ''}${parameter.name}: ${parameter.type}${parameter.optional ? '?' : ''}`).join(', ')})`);
    signatureGaps++;
  }
  const inputs = parameters.filter(parameter => !parameter.out);
  const acceptsInputs = signature => inputs.every((parameter, index) => {
    const symbol = signature.parameters[index];
    if (!symbol) return false;
    const nativeType = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]);
    return acceptsPrimitive(nativeType, parameter.type);
  });
  const primitiveMatch = signatures.some(acceptsInputs);
  if (!primitiveMatch) {
    console.error(`Parameter types need review: ${label}(${inputs.map(parameter => `${parameter.name}: ${parameter.type}`).join(', ')}) -> ${signatures.map(signature => checker.signatureToString(signature)).join(' | ')}`);
    signatureGaps++;
  }
  // Count, input types and adapted CLR outputs must belong to one overload.
  const candidates = signatures.filter(signature => acceptsCount(signature) && acceptsInputs(signature));
  if (adaptation?.outReturn && !candidates.some(acceptsOutputs)) {
    console.error(`Out-return shape needs review: ${label}`); signatureGaps++;
  }
  if (matches && primitiveMatch && !candidates.length) {
    console.error(`Overload compatibility needs review: ${label}`); signatureGaps++;
  }
  return candidates.filter(acceptsOutputs);
}
function compareReturn(label, member, signatures, adaptation) {
  if (adaptation?.outReturn) return;
  const returnMatches = signatures.some(signature => {
    let type = checker.getReturnTypeOfSignature(signature);
    type = checker.getPromisedTypeOfPromise(type) ?? type;
    // S7p represents the returned count and CLR output together.
    if (label.startsWith('S7CommPlusDriver.S7p.Decode')) {
      const length = checker.getPropertyOfType(type, 'length');
      return !!length && acceptsPrimitive(checker.getTypeOfSymbolAtLocation(length, length.valueDeclaration ?? length.declarations[0]), member.returnType);
    }
    if (member.returnType === 'System.Void') {
      if (adaptation?.extraReturn === 'bytes') return !!checker.getIndexTypeOfType(type, ts.IndexKind.Number);
      return !!(type.flags & ts.TypeFlags.Void);
    }
    return acceptsPrimitive(type, member.returnType);
  });
  if (!returnMatches) {
    console.error(`Return type needs review: ${label} -> ${member.returnType}; native ${signatures.map(signature => checker.typeToString(checker.getReturnTypeOfSignature(signature))).join(' | ')}`);
    signatureGaps++;
  }
}
function camelCase(name) {
  const joined = name.replaceAll('_', '');
  return joined.replace(/^[A-Z]+(?=[A-Z][a-z]|[0-9]|$)/, value => value.toLowerCase())
    .replace(/^[A-Z]/, value => value.toLowerCase());
}
for (const contract of contracts) {
  if (auditSignatures && !Array.isArray(contract.constructors)) throw new Error('Regenerate the C# API oracle to include constructors.');
  if (adaptations.excludedTypes[contract.fullName]) {
    used.add(contract.fullName); excluded++; continue;
  }
  const adaptation = adaptations.types[contract.fullName];
  if (adaptation) used.add(contract.fullName);
  const name = adaptation?.name ?? contract.name.replaceAll('_', '');
  const symbol = exports.get(name);
  if (!symbol) { console.error(`Missing type: ${contract.fullName}`); missing++; continue; }
  const staticType = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]);
  const instanceType = symbol.flags & (ts.SymbolFlags.Class | ts.SymbolFlags.Interface)
    ? checker.getDeclaredTypeOfSymbol(symbol) : staticType;
  if (adaptation?.callable) {
    const delegateType = checker.getDeclaredTypeOfSymbol(symbol);
    const signatures = checker.getSignaturesOfType(delegateType, ts.SignatureKind.Call);
    if (!signatures.length) {
      console.error(`Missing callable delegate: ${contract.fullName}`); missing++;
    }
    if (auditSignatures) compareParameters(`${contract.fullName}.Invoke`, contract.members.find(member => member.name === 'Invoke')?.parameters, signatures);
    continue;
  }
  if (auditSignatures && contract.constructors?.length) {
    const constructors = checker.getSignaturesOfType(staticType, ts.SignatureKind.Construct);
    for (const constructor of contract.constructors) compareParameters(`${contract.fullName}.constructor`, constructor.parameters, constructors);
  }
  for (const member of contract.members) {
    members++;
    // CLR events use EventEmitter in the native port; event names and delivery
    // require separate behavior tests rather than ordinary property matching.
    if (member.category === 'Event') { events++; continue; }
    const key = `${contract.fullName}.${member.name}`;
    const memberAdaptation = adaptations.members[key];
    if (memberAdaptation) used.add(key);
    const expected = memberAdaptation?.name ?? (contract.category === 'enum' ? member.name : camelCase(member.name));
    const type = member.static ? staticType : instanceType;
    // Generated protocol constants keep their established wire-spec identifiers.
    const property = checker.getPropertyOfType(type, expected)
      ?? (member.static && member.category === 'Field' ? checker.getPropertyOfType(type, member.name) : undefined);
    const inaccessible = property?.declarations?.some(declaration =>
      ts.getCombinedModifierFlags(declaration) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
    const callable = property && checker.getSignaturesOfType(
      checker.getTypeOfSymbolAtLocation(property, property.valueDeclaration ?? property.declarations[0]), ts.SignatureKind.Call).length;
    if (!property || inaccessible || (member.category === 'Method' && !callable)) {
      console.error(`Missing member: ${contract.fullName}.${member.name} (${member.category}, ${member.static ? 'static' : 'instance'})`);
      missing++;
    }
    if (auditSignatures && property && member.category === 'Method') {
      const signatures = checker.getSignaturesOfType(checker.getTypeOfSymbolAtLocation(property, property.valueDeclaration ?? property.declarations[0]), ts.SignatureKind.Call);
      const candidates = compareParameters(key, member.parameters, signatures, memberAdaptation);
      compareReturn(key, member, candidates, memberAdaptation);
    }
  }
}
for (const [key, value] of [...Object.entries(adaptations.types), ...Object.entries(adaptations.members), ...Object.entries(adaptations.excludedTypes)]) {
  if (!used.has(key) || !(typeof value === 'string' ? value : value.reason)?.trim()) {
    console.error(`Stale or undocumented public API adaptation: ${key}`); missing++;
  }
}
console.log(`Compared ${contracts.length} public C# types and ${members} declared members; ${missing} unmatched declarations, ${excluded} documented backend exclusions, ${events} CLR events require separate behavior checks.`);
console.log('This inventory does not prove complex type compatibility or behavioral equivalence.');
if (auditSignatures) console.log(`Argument-count and primitive input/return audit: ${signatureGaps} signatures need review. Complex parameter and return types remain a separate audit.`);
process.exitCode = missing || signatureGaps ? 1 : 0;
