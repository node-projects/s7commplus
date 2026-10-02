import { ClrDictionaryMap } from './clr-dictionary-map.js';

/** Dictionary<K, struct> copies fields while retaining reference members. */
export class StructValueMap<K, V> extends ClrDictionaryMap<K, V> {
  constructor(copyValue: (value: V) => V, values?: Iterable<readonly [K, V]>) { super(values, copyValue); }
}
