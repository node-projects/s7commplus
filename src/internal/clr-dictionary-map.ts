import { requireClrReference } from './clr-reference.js';

interface DictionaryState<K, V> {
  slots: { key: K; active: boolean }[];
  indexes: Map<K, number>;
  free: number[];
  version: number;
  copyValue: (value: V) => V;
}

/** Public C# dictionary fields retain assignments, including null until dereferenced. */
export function retainClrDictionary<K, V>(values: Map<K, V>): Map<K, V> {
  return values == null ? values : ClrDictionaryMap.adopt(values);
}

/** Keep the C# public-field shape while adopting reassigned native dictionaries. */
export function defineClrDictionaryField<K, V>(owner: object, name: string, initial: Map<K, V> = new ClrDictionaryMap()): void {
  let value = retainClrDictionary(initial);
  Object.defineProperty(owner, name, {
    enumerable: true, configurable: true,
    get: () => value,
    set: (replacement: Map<K, V>) => { value = retainClrDictionary(replacement); },
  });
}

/** Dictionary.Add validates duplicates after the caller has evaluated its value. */
export function addClrDictionaryEntry<K, V>(values: Map<K, V>, key: K, value: V, keyText = String(key)): void {
  const dictionary = requireClrReference(values);
  if (dictionary.has(key)) throw Object.assign(new Error(`An item with the same key has already been added. Key: ${keyText}`), { name: 'ArgumentException' });
  dictionary.set(key, value);
}

/** Dictionary indexer distinguishes an absent key from a retained null value. */
export function getClrDictionaryEntry<K, V>(values: Map<K, V>, key: K, keyText = String(key)): V {
  const dictionary = requireClrReference(values);
  if (!dictionary.has(key)) throw Object.assign(new Error(`The given key '${keyText}' was not present in the dictionary.`), { name: 'KeyNotFoundException' });
  return dictionary.get(key)!;
}
const states = new WeakMap<Map<unknown, unknown>, DictionaryState<unknown, unknown>>();
const identity = <T>(value: T): T => value;

/** Modern CLR Dictionary ordering and enumerator versions with JavaScript Map lookup conventions. */
export class ClrDictionaryMap<K, V> extends Map<K, V> {
  constructor(values?: Iterable<readonly [K, V]>, copyValue: (value: V) => V = identity) {
    super();
    states.set(this, { slots: [], indexes: new Map(), free: [], version: 0, copyValue } as DictionaryState<unknown, unknown>);
    if (values) for (const [key, value] of values) this.set(key, value);
  }
  /** Retain a caller's dictionary reference when the C# constructor retains it. */
  static adopt<K, V>(values: Map<K, V>): ClrDictionaryMap<K, V> {
    if (values instanceof ClrDictionaryMap) return values;
    const entries = [...Map.prototype.entries.call(values)] as [K, V][];
    const state: DictionaryState<K, V> = { slots: [], indexes: new Map(), free: [], version: 0, copyValue: identity };
    for (const [key] of entries) { state.indexes.set(key, state.slots.length); state.slots.push({ key, active: true }); }
    states.set(values, state as DictionaryState<unknown, unknown>);
    Object.setPrototypeOf(values, ClrDictionaryMap.prototype);
    return values as ClrDictionaryMap<K, V>;
  }
  private get state(): DictionaryState<K, V> { return states.get(this)! as DictionaryState<K, V>; }
  override set(key: K, value: V): this {
    const state = this.state, stored = state.copyValue(value);
    if (!super.has(key)) {
      const index = state.free.length ? state.free.pop()! : state.slots.length;
      state.slots[index] = { key, active: true }; state.indexes.set(key, index); state.version++;
    }
    super.set(key, stored); return this;
  }
  override get(key: K): V | undefined { return super.has(key) ? this.state.copyValue(super.get(key)!) : undefined; }
  override delete(key: K): boolean {
    if (!super.has(key)) return false;
    const state = this.state, index = state.indexes.get(key)!;
    state.slots[index].active = false; state.free.push(index); state.indexes.delete(key);
    return super.delete(key);
  }
  override clear(): void {
    super.clear(); const state = this.state; state.slots = []; state.free = []; state.indexes.clear();
  }
  private iterator<T>(project: (key: K, value: V) => T): MapIterator<T> {
    const state = this.state, version = state.version; let index = 0;
    return {
      next: () => {
        if (version !== state.version) throw Object.assign(new Error('Collection was modified; enumeration operation may not execute.'), { name: 'InvalidOperationException' });
        while (index < state.slots.length) {
          const slot = state.slots[index++];
          if (slot.active) return { done: false, value: project(slot.key, super.get(slot.key)!) };
        }
        return { done: true, value: undefined };
      },
      [Symbol.iterator]() { return this; },
      [Symbol.toStringTag]: 'Map Iterator',
    } as MapIterator<T>;
  }
  override entries(): MapIterator<[K, V]> { return this.iterator((key, value) => [key, this.state.copyValue(value)]); }
  override values(): MapIterator<V> { return this.iterator((_key, value) => this.state.copyValue(value)); }
  override keys(): MapIterator<K> { return this.iterator(key => key); }
  override [Symbol.iterator](): MapIterator<[K, V]> { return this.entries(); }
  override forEach(callback: (value: V, key: K, map: Map<K, V>) => void, thisArg?: unknown): void {
    for (const [key, value] of this) callback.call(thisArg, value, key, this);
  }
}
