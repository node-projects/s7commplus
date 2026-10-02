// Declared CLR interface slots are independent of a subclass hiding a method.
const implementations = new WeakMap<object, Map<symbol, Map<PropertyKey, Function>>>();

export function registerClrInterface(prototype: object, marker: symbol, nonVirtualMethods: readonly string[]): void {
  let interfaces = implementations.get(prototype);
  if (!interfaces) implementations.set(prototype, interfaces = new Map());
  const methods = new Map<PropertyKey, Function>();
  for (const name of nonVirtualMethods) {
    const method = Reflect.get(prototype, name);
    if (typeof method !== 'function') throw new Error(`Missing native interface method: ${name}`);
    methods.set(name, method);
  }
  interfaces.set(marker, methods);
}

/** Keep generated nonvirtual slots; a newly declared marker reimplements the interface. */
export function bindClrInterface<T>(instance: object, marker: symbol): T {
  let owner: object | null = instance;
  while (owner !== null && !Object.hasOwn(owner, marker)) owner = Object.getPrototypeOf(owner);
  const slots = owner === null ? undefined : implementations.get(owner)?.get(marker);
  return new Proxy(instance, {
    get(target, property) {
      const value = slots?.get(property) ?? Reflect.get(target, property, target);
      // Binding also keeps private-field receivers intact for native implementations.
      return typeof value === 'function' ? value.bind(target) : value;
    },
  }) as T;
}
