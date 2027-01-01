// Port of S7CommPlusTextLists.cs. LGPL-3.0-or-later.
export enum S7CommPlusTextListScope { LanguageIndependent, LanguageSpecific }
export enum S7CommPlusTextListType { Unknown, User, System }

export class S7CommPlusTextListEntry {
  readonly text: string;
  constructor(readonly from: number, readonly to: number, text: string | null) {
    this.text = text ?? ''; Object.freeze(this);
  }
  get isRange(): boolean { return this.from !== this.to; }
}

export class S7CommPlusTextList {
  readonly entries: readonly S7CommPlusTextListEntry[];
  readonly textListType: S7CommPlusTextListType;
  readonly #useBinarySearch: boolean;
  constructor(listId: number, languageId: number, scope: S7CommPlusTextListScope, entries: Iterable<S7CommPlusTextListEntry> | null);
  constructor(listId: number, languageId: number, scope: S7CommPlusTextListScope, type: S7CommPlusTextListType, entries: Iterable<S7CommPlusTextListEntry> | null);
  constructor(readonly listId: number, readonly languageId: number, readonly scope: S7CommPlusTextListScope,
    typeOrEntries: S7CommPlusTextListType | Iterable<S7CommPlusTextListEntry> | null, entries?: Iterable<S7CommPlusTextListEntry> | null) {
    this.textListType = typeof typeOrEntries === 'number' ? typeOrEntries : S7CommPlusTextListType.Unknown;
    this.entries = Object.freeze([...(typeof typeOrEntries === 'number' ? entries ?? [] : typeOrEntries ?? [])]);
    this.#useBinarySearch = this.entries.length >= 16 && this.entries.every((entry, index) =>
      !entry.isRange && (index === 0 || this.entries[index - 1].from < entry.from));
  }
  /** Null indicates no match; an empty string is a successful resolution. */
  tryResolve(value: bigint): string | null {
    if (value < -2147483648n || value > 2147483647n) return null;
    const intValue = Number(value);
    if (this.#useBinarySearch) {
      let low = 0, high = this.entries.length - 1;
      while (low <= high) {
        const middle = low + Math.floor((high - low) / 2);
        const entry = this.entries[middle];
        if (entry.from === intValue) return entry.text;
        if (entry.from < intValue) low = middle + 1;
        else high = middle - 1;
      }
      return null;
    }
    for (const entry of this.entries) if (!entry.isRange && entry.from === intValue) return entry.text;
    for (const entry of this.entries) if (entry.from <= intValue && entry.isRange && entry.to >= intValue) return entry.text;
    return null;
  }
}

export class S7CommPlusTextListCatalog {
  static readonly empty = new S7CommPlusTextListCatalog([], []);
  readonly languageIds: readonly number[];
  readonly textLists: readonly S7CommPlusTextList[];
  private readonly listsByLanguageAndId = new Map<bigint, S7CommPlusTextList>();
  private readonly listIdsByName = new Map<string, number>([
    ['SYSTEM_Global_ProDiag_SupervisionCategories', 0x8200],
    ['SYSTEM_Global_ProDiag_SupervisionSubCategories1', 0x8201],
    ['SYSTEM_Global_ProDiag_SupervisionSubCategories2', 0x8202],
    ['SYSTEM_Global_ProDiag_SupervisionTypes', 0x8203],
  ]);
  /** Engineering names supplied by the caller take precedence over the system aliases. */
  constructor(languageIds: Iterable<number> | null, textLists: Iterable<S7CommPlusTextList> | null,
    listIdsByName: Iterable<readonly [string, number]> | null = null) {
    for (const [name, id] of listIdsByName ?? []) this.listIdsByName.set(name, id);
    this.languageIds = Object.freeze([...new Set(languageIds ?? [])]);
    this.textLists = Object.freeze([...(textLists ?? [])]);
    for (const list of this.textLists) {
      const key = S7CommPlusTextListCatalog.createTextListKey(list.languageId, list.listId);
      if (!this.listsByLanguageAndId.has(key)) this.listsByLanguageAndId.set(key, list);
    }
  }
  resolveText(textListName: string | null, value: bigint, languageId: number): string | null {
    return this.tryResolve(textListName, value, languageId);
  }
  tryResolve(nameOrId: string | number | null, value: bigint, languageId: number): string | null {
    if (typeof nameOrId === 'number') return this.tryResolveInLanguage(nameOrId, value, languageId)
      ?? (languageId !== 0 ? this.tryResolveInLanguage(nameOrId, value, 0) : null);
    if (nameOrId !== null) {
      const namedId = this.listIdsByName.get(nameOrId);
      if (namedId !== undefined) return this.tryResolve(namedId, value, languageId);
    }
    const parsed = S7CommPlusTextListCatalog.tryParseTextListId(nameOrId);
    if (parsed === null) return null;
    return this.tryResolve(parsed.listId, value, languageId)
      ?? (parsed.hasLegacySuffix && parsed.listId > 0 ? this.tryResolve(parsed.listId - 1, value, languageId) : null);
  }
  private tryResolveInLanguage(listId: number, value: bigint, languageId: number): string | null {
    return this.listsByLanguageAndId.get(S7CommPlusTextListCatalog.createTextListKey(languageId, listId))?.tryResolve(value) ?? null;
  }
  private static createTextListKey(languageId: number, listId: number): bigint {
    return BigInt(languageId >>> 0) << 32n | BigInt(listId >>> 0);
  }
  private static tryParseTextListId(name: string | null): { listId: number; hasLegacySuffix: boolean } | null {
    if (!name) return null;
    let position = 0, listId = 0;
    // C# tests Unicode decimal digits but subtracts ASCII '0', including for non-ASCII digits.
    while (position < name.length && /^\p{Decimal_Number}$/u.test(name[position])) {
      const digit = name.charCodeAt(position) - 48;
      if (listId > Math.trunc((2147483647 - digit) / 10)) return null;
      listId = listId * 10 + digit; position++;
    }
    return position === 0 ? null : { listId, hasLegacySuffix: position + 1 === name.length && /[Ww]/.test(name[position]) };
  }
}
