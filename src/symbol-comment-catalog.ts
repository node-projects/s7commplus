// Port of S7CommPlusSymbolCommentCatalog.cs. LGPL-3.0-or-later.
import type { VarInfo } from './client-api/browser.js';
import { ordinalIgnoreCaseKey } from './internal/string-compatibility.js';
import { requireClrArgument } from './internal/clr-reference.js';
export class S7CommPlusSymbolCommentCatalog {
  readonly name: string;
  private readonly commentsBySymbol: Map<string, ReadonlyMap<number, string>>;
  private readonly commentsByAccessSequence = new Map<string, ReadonlyMap<number, string>>();
  constructor(readonly relationId: number, name: string | null,
    commentsBySymbol: ReadonlyMap<string, ReadonlyMap<number, string>> | null,
    commentsByAccessSequence: ReadonlyMap<string, ReadonlyMap<number, string>> | null) {
    this.name = name ?? ''; this.commentsBySymbol = new Map(commentsBySymbol ?? []);
    for (const [key, comments] of commentsByAccessSequence ?? []) {
      const normalized = ordinalIgnoreCaseKey(requireClrArgument(key, 'key'));
      if (this.commentsByAccessSequence.has(normalized)) throw new Error('Duplicate access sequence');
      this.commentsByAccessSequence.set(normalized, comments);
    }
  }
  get count(): number { return this.commentsBySymbol.size + this.commentsByAccessSequence.size; }
  tryGetComments(variable: Pick<VarInfo, 'name' | 'accessSequence'>): ReadonlyMap<number, string> | null {
    requireClrArgument(variable, 'variable');
    if (variable.name) {
      const key = S7CommPlusSymbolCommentCatalog.removeArrayIndices(variable.name);
      if (this.commentsBySymbol.has(key)) return this.commentsBySymbol.get(key)!;
    }
    if (variable.accessSequence) return this.commentsByAccessSequence.get(ordinalIgnoreCaseKey(variable.accessSequence)) ?? null;
    return null;
  }
  private static removeArrayIndices(symbol: string): string {
    let normalized = '', bracketDepth = 0;
    for (const character of symbol) {
      if (character === '[') bracketDepth++;
      else if (character === ']' && bracketDepth > 0) bracketDepth--;
      else if (bracketDepth === 0) normalized += character;
    }
    return normalized;
  }
}
