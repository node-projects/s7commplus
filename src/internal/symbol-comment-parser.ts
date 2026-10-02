// Port of S7CommPlusSymbolCommentParser. LGPL-3.0-or-later.
import { S7CommPlusSymbolCommentCatalog } from '../symbol-comment-catalog.js';
import { BlockInterfaceModel, readCommentAttribute } from './block-interface-model.js';
import { cultureNames } from './culture-names.js';
import { descendants, parseXml, type XmlElement } from './xml-tree.js';
import { isNullOrWhiteSpace, tryParseInvariantInt32, tryParseInvariantUInt32 } from './string-compatibility.js';
const languageIds = new Map<string, number>();
for (const [id, name] of Object.entries(cultureNames)) if (!languageIds.has(name.toLowerCase())) languageIds.set(name.toLowerCase(), Number(id));
export class S7CommPlusSymbolCommentParser {
  static parse(relationId: number, name: string | null, lineCommentsXml: string, interfaceDescriptionXml: string): S7CommPlusSymbolCommentCatalog {
    const symbols = new Map<string, ReadonlyMap<number, string>>(), addresses = new Map<string, ReadonlyMap<number, string>>();
    if (isNullOrWhiteSpace(lineCommentsXml)) return new S7CommPlusSymbolCommentCatalog(relationId, name, symbols, addresses);
    const document = parseXml(lineCommentsXml, { preserveWhitespace: false }), model = BlockInterfaceModel.tryCreate(interfaceDescriptionXml);
    for (const comment of descendants(document)) {
      if (comment.local !== 'Comment') continue;
      const localized = this.readLocalizedComments(comment); if (!localized.size) continue;
      const path = readCommentAttribute(comment, 'Path');
      const member = !isNullOrWhiteSpace(path) && model ? model.tryResolveMemberPath(path!) : null;
      if (member !== null) { symbols.set(name ? name + '.' + member : member, localized); continue; }
      const reference = this.tryParseUInt32(readCommentAttribute(comment, 'RefID'));
      if (reference !== null) addresses.set(`${relationId.toString(16).toUpperCase()}.${reference.toString(16).toUpperCase()}`, localized);
    }
    return new S7CommPlusSymbolCommentCatalog(relationId, name, symbols, addresses);
  }
  private static readLocalizedComments(comment: XmlElement): ReadonlyMap<number, string> {
    const result = new Map<number, string>();
    for (const entry of [...descendants(comment)].slice(1)) {
      if (entry.local !== 'DictEntry') continue;
      const language = readCommentAttribute(entry, 'Language') ?? readCommentAttribute(entry, 'Lanuage');
      const id = this.tryGetLanguageId(language);
      if (id !== null && !isNullOrWhiteSpace(entry.text)) result.set(id, entry.text);
    }
    return result;
  }
  private static tryGetLanguageId(language: string | null): number | null {
    const id = tryParseInvariantInt32(language);
    if (id !== null) return id;
    if (!language) return 127;
    const known = languageIds.get(language.toLowerCase()); if (known !== undefined) return known;
    // Valid custom cultures have the .NET custom-unspecified LCID. Platform-specific
    // aliases and permissive culture-name parsing remain part of the globalization audit.
    try { new Intl.Locale(language); return 4096; } catch { return null; }
  }
  private static tryParseUInt32(value: string | null): number | null {
    if (value === null) return null;
    return /^0x/i.test(value) ? tryParseInvariantUInt32(value.slice(2), true) : tryParseInvariantUInt32(value);
  }
}
