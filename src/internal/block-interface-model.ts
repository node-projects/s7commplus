// Port of S7CommPlusSymbolCommentParser.BlockInterfaceModel. LGPL-3.0-or-later.
import { descendants, parseXml, type XmlElement } from './xml-tree.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey, tryParseInvariantInt32 } from './string-compatibility.js';
export function readCommentAttribute(element: XmlElement, name: string): string | null {
  return element.allAttributes.find(attribute => ordinalIgnoreCaseKey(attribute.local) === ordinalIgnoreCaseKey(name))?.value ?? null;
}
export class BlockInterfaceModel {
  private constructor(private readonly rootPart: XmlElement, private readonly subParts: readonly XmlElement[]) {}
  static tryCreate(interfaceDescriptionXml: string): BlockInterfaceModel | null {
    if (isNullOrWhiteSpace(interfaceDescriptionXml)) return null;
    const parts = [...descendants(parseXml(interfaceDescriptionXml, { preserveWhitespace: false }))].filter(element => element.local === 'Part'
      && ordinalIgnoreCaseKey(readCommentAttribute(element, 'Kind') ?? '') !== 'COMMENTS');
    const rootPartIndex = parts.findIndex(part => ordinalIgnoreCaseKey(readCommentAttribute(part, 'Kind') ?? '') === 'DBSOURCE');
    return rootPartIndex < 0 ? null : new BlockInterfaceModel(parts[rootPartIndex], parts.slice(rootPartIndex + 1));
  }
  tryResolveMemberPath(modelPath: string): string | null {
    let currentPart = this.rootPart; const names: string[] = [], identifiers = modelPath.split(':');
    for (let index = 0; index < identifiers.length; index++) {
      // XElement.Descendants excludes the current part itself.
      const member = [...descendants(currentPart)].slice(1).find(element => element.local === 'Member'
        && readCommentAttribute(element, 'ID') === identifiers[index]);
      const name = member ? readCommentAttribute(member, 'Name') : null;
      if (!name) return null; names.push(name);
      if (index + 1 < identifiers.length) {
        const text = readCommentAttribute(member!, 'SubPartIndex');
        const subPartIndex = tryParseInvariantInt32(text);
        if (subPartIndex === null || subPartIndex < 0 || subPartIndex >= this.subParts.length) return null;
        currentPart = this.subParts[subPartIndex];
      }
    }
    return names.length ? names.join('.') : null;
  }
}
