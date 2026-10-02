import { requireClrReference } from './clr-reference.js';

/** Declared CLR property type; array depth matters even when JavaScript arrays look alike. */
export interface ClrPropertyType { name: string; arrayDepth: number; }
const typeNames: Readonly<Record<string, string>> = {
  bool: 'System.Boolean', byte: 'System.Byte', sbyte: 'System.SByte', short: 'System.Int16', ushort: 'System.UInt16',
  int: 'System.Int32', uint: 'System.UInt32', long: 'System.Int64', ulong: 'System.UInt64', float: 'System.Single',
  double: 'System.Double', char: 'System.Char', string: 'System.String', DateTime: 'System.DateTime',
};
const widening: Readonly<Record<string, readonly string[]>> = {
  sbyte: ['short', 'int', 'long', 'float', 'double'], byte: ['char', 'short', 'ushort', 'int', 'uint', 'long', 'ulong', 'float', 'double'],
  short: ['int', 'long', 'float', 'double'], ushort: ['char', 'int', 'uint', 'long', 'ulong', 'float', 'double'],
  int: ['long', 'float', 'double'], uint: ['long', 'ulong', 'float', 'double'], long: ['float', 'double'],
  ulong: ['float', 'double'], char: ['ushort', 'int', 'uint', 'long', 'ulong', 'float', 'double'], float: ['double'],
};
export function sameClrPropertyType(left: ClrPropertyType, right: ClrPropertyType): boolean {
  return left.name === right.name && left.arrayDepth === right.arrayDepth;
}
export function clrRuntimeTypeName(value: object): string {
  const constructor = value.constructor;
  return constructor.name.startsWith('PlcTag') ? 'S7CommPlusDriver.ClientApi.' + constructor.name : constructor.name;
}
export function clrDefaultValue(type: ClrPropertyType): unknown {
  if (type.arrayDepth > 0 || type.name === 'string') return null;
  if (type.name === 'bool') return false;
  if (type.name === 'char') return '\0';
  if (['long', 'ulong', 'DateTime'].includes(type.name)) return 0n;
  return 0;
}
function typeName(type: ClrPropertyType): string { return (typeNames[type.name] ?? type.name) + '[]'.repeat(type.arrayDepth); }
function invoke<T>(action: () => T): T {
  try { return action(); } catch (cause) {
    throw Object.assign(new Error('Exception has been thrown by the target of an invocation.', { cause }), { name: 'TargetInvocationException' });
  }
}
function bindValue(value: unknown, source: ClrPropertyType, destination: ClrPropertyType): unknown {
  if (value === null || value === undefined) return clrDefaultValue(destination);
  if (sameClrPropertyType(source, destination)) return value;
  if (source.arrayDepth === 0 && destination.arrayDepth === 0 && widening[source.name]?.includes(destination.name)) {
    const numeric = source.name === 'char' ? (value as string).charCodeAt(0) : value as number | bigint;
    if (destination.name === 'char') return String.fromCharCode(Number(numeric));
    if (destination.name === 'long' || destination.name === 'ulong') return BigInt(numeric);
    // CLR Single -> Double performs a floating conversion and quiets signaling NaNs.
    if (source.name === 'float' && destination.name === 'double' && Number.isNaN(numeric)) return Number(numeric) + 0;
    return destination.name === 'float' ? Math.fround(Number(numeric)) : Number(numeric);
  }
  throw Object.assign(new TypeError(`Object of type '${typeName(source)}' cannot be converted to type '${typeName(destination)}'.`), { name: 'ArgumentException' });
}

export class ClrProperty {
  constructor(readonly type: ClrPropertyType, private owner: object, private descriptor: PropertyDescriptor) {}
  private validateTarget(target: object | null | undefined): object {
    if (target === null || target === undefined) throw Object.assign(new Error('Non-static method requires a target.'), { name: 'TargetException' });
    if (!this.owner.isPrototypeOf(target)) throw Object.assign(new Error('Object does not match target type.'), { name: 'TargetException' });
    return target;
  }
  getValue(target: object | null | undefined): unknown {
    const instance = this.validateTarget(target);
    if (!this.descriptor.get) throw Object.assign(new Error('Property get method was not found.'), { name: 'ArgumentException' });
    return invoke(() => this.descriptor.get!.call(instance));
  }
  setValue(target: object | null | undefined, value: unknown, source: ClrPropertyType): void {
    if (!this.descriptor.set) throw Object.assign(new Error('Property set method not found.'), { name: 'ArgumentException' });
    const instance = this.validateTarget(target), bound = bindValue(value, source, this.type);
    invoke(() => this.descriptor.set!.call(instance, bound));
  }
}

/** Native counterpart of GetProperty("Value", Instance | Public), retaining the declaring prototype. */
export function getClrValueProperty(target: object | null | undefined): ClrProperty | null {
  const instance = requireClrReference(target) as { valueType: string; valueIsArray: boolean };
  for (let owner = Object.getPrototypeOf(instance); owner !== null; owner = Object.getPrototypeOf(owner)) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, 'value');
    if (descriptor) return new ClrProperty({ name: instance.valueType, arrayDepth: instance.valueIsArray ? 1 : 0 }, owner, descriptor);
  }
  return null;
}
