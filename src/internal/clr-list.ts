import { requireClrReference } from './clr-reference.js';

interface ListState { version: number; depth: number; getters: Map<number, () => unknown>; }
const states = new WeakMap<unknown[], ListState>();
const mutators = ['push', 'pop', 'shift', 'unshift', 'splice', 'reverse', 'sort', 'fill', 'copyWithin'] as const;

function instrumentIndexes(values: unknown[], state: ListState): void {
  for (const index of state.getters.keys()) if (index >= values.length) state.getters.delete(index);
  for (let i = 0; i < values.length; i++) {
    const descriptor = Object.getOwnPropertyDescriptor(values, i);
    if (!descriptor?.configurable || (state.getters.has(i) && descriptor.get === state.getters.get(i))) continue;
    // Existing accessors are native caller behavior; do not change their getter responsibility.
    if (!('value' in descriptor) || !descriptor.writable) continue;
    let value = descriptor.value;
    const get = () => value;
    state.getters.set(i, get);
    Object.defineProperty(values, i, { enumerable: descriptor.enumerable, configurable: true, get,
      set: replacement => { value = replacement; if (state.depth === 0) state.version++; },
    });
  }
}
/** Adopt mutable native arrays in place, retaining the C# List reference. */
function retainList<T>(values: T[]): ListState {
  let state = states.get(values);
  if (state) { instrumentIndexes(values, state); return state; }
  states.set(values, state = { version: 0, depth: 0, getters: new Map() });
  if (Object.isExtensible(values)) for (const name of mutators) {
    const method = Array.prototype[name] as (...args: unknown[]) => unknown;
    Object.defineProperty(values, name, { enumerable: false, configurable: true, writable: true,
      value: function(this: T[], ...args: unknown[]) {
        const current = retainList(this), length = this.length;
        current.depth++;
        try {
          const result = Reflect.apply(method, this, args);
          const changed = name === 'push' || name === 'unshift' ? args.length > 0
            : name === 'pop' || name === 'shift' ? length > 0
            : name === 'splice' ? length !== this.length || args.length > 2
              || (args.length > 0 && length > 0 && (args.length === 1 || Number(args[1]) > 0))
            : true;
          if (changed) current.version++;
          return result;
        } finally { current.depth--; instrumentIndexes(this, current); }
      },
    });
  }
  instrumentIndexes(values, state);
  return state;
}

/** Source foreach captures its List and checks its version at every MoveNext, including completion. */
export function iterateClrList<T>(values: T[] | null | undefined): IterableIterator<T> {
  const list = requireClrReference(values), state = retainList(list), version = state.version, length = list.length;
  let index = 0;
  return {
    [Symbol.iterator]() { return this; },
    next() {
      if (state.version !== version || list.length !== length) throw Object.assign(
        new Error('Collection was modified; enumeration operation may not execute.'), { name: 'InvalidOperationException' });
      if (index >= list.length) return { done: true, value: undefined };
      return { done: false, value: list[index++] };
    },
    // CLR Enumerator.Dispose does not check the version when a loop breaks.
    return() { index = list.length; return { done: true, value: undefined }; },
  };
}
