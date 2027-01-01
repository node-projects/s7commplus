// Port of Internal/S7CommPlusSymbolPath.cs. LGPL-3.0-or-later.
export class S7CommPlusSymbolPath {
  /** Keep quoted identifiers intact, including dots in block or member names. */
  static split(symbolPath: string | null): string[] {
    const segments: string[] = [];
    if (!symbolPath) return segments;
    for (let i = 0; i < symbolPath.length;) {
      const quoted = symbolPath[i] === '"';
      const end = quoted ? symbolPath.indexOf('"', i + 1) : symbolPath.indexOf('.', i);
      if (end < 0) {
        segments.push(symbolPath.slice(i));
        break;
      }
      segments.push(symbolPath.slice(i, quoted ? end + 1 : end));
      i = end + 1;
      if (quoted && symbolPath[i] === '.') i++;
    }
    return segments;
  }

  static unquote(segment: string): string {
    return segment.length >= 2 && segment.startsWith('"') && segment.endsWith('"') ? segment.slice(1, -1) : segment;
  }

  static quoteIfContainsDot(name: string): string {
    return name.includes('.') ? '"' + name + '"' : name;
  }

  static normalize(symbolPath: string | null): string {
    return S7CommPlusSymbolPath.split(symbolPath).map(S7CommPlusSymbolPath.unquote).join('.');
  }
}
