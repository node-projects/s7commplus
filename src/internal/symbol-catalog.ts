// Bulk symbol resolution helpers from S7CommPlusClient.cs. LGPL-3.0-or-later.
import type { VarInfo } from '../client-api/browser.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import { S7CommPlusProtocolSymbols } from './protocol-symbols.js';
import { isNullOrWhiteSpace } from './string-compatibility.js';
import { requireClrArgument, requireClrReference } from './clr-reference.js';
import { ClrDictionaryMap, addClrDictionaryEntry } from './clr-dictionary-map.js';
export class SymbolCatalog {
  static normalizeRequestedSymbols(symbols: Iterable<string | null> | null): Set<string> {
    requireClrArgument(symbols, 'symbols');
    const result = new Set<string>();
    for (const symbol of symbols!) {
      if (isNullOrWhiteSpace(symbol)) throw Object.assign(new TypeError("Symbol collection cannot contain null, empty, or whitespace-only entries. (Parameter 'symbols')"),
        { name: 'ArgumentException', paramName: 'symbols' });
      result.add(symbol!);
    }
    return result;
  }
  static createSymbolCatalog(variables: Iterable<VarInfo | null> | null): Map<string, VarInfo> {
    const catalog = new ClrDictionaryMap<string, VarInfo>();
    for (const variable of requireClrReference(variables)) if (variable != null && !isNullOrWhiteSpace(variable.name) && !catalog.has(variable.name!)) addClrDictionaryEntry(catalog, variable.name!, variable);
    return catalog;
  }
  static resolveTagsBySymbols(catalog: ReadonlyMap<string, VarInfo | null> | null, symbols: Iterable<string | null> | null): Map<string, PlcTag> {
    const tags = new ClrDictionaryMap<string, PlcTag>();
    for (const symbol of requireClrReference(symbols)) {
      const lookup = requireClrReference(catalog), key = requireClrArgument(symbol, 'key');
      if (lookup.has(key)) {
        const tag = S7CommPlusProtocolSymbols.createResolvedPlcTag(lookup.get(key)!);
        if (tag !== null) addClrDictionaryEntry(tags, key, tag);
      } else {
        const tag = this.tryResolveAggregateArrayElement(lookup, key);
        if (tag !== null) addClrDictionaryEntry(tags, key, tag);
      }
    }
    return tags;
  }
  static tryResolveAggregateArrayElement(catalog: ReadonlyMap<string, VarInfo | null> | null, symbol: string | null): PlcTag | null {
    symbol = requireClrReference(symbol);
    const start = symbol.lastIndexOf('[');
    if (start <= 0 || symbol[symbol.length - 1] !== ']') return null;
    const lookup = requireClrReference(catalog), aggregateSymbol = symbol.slice(0, start);
    return lookup.has(aggregateSymbol) ? S7CommPlusProtocolSymbols.tryCreateResolvedPrimitiveArrayElement(lookup.get(aggregateSymbol)!, symbol, symbol.slice(start + 1, -1)).tag : null;
  }
}
