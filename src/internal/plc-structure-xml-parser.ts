// Port of Internal/PlcStructureXmlParser.cs. LGPL-3.0-or-later.
import { createHash } from 'node:crypto';
import { DriverRegex } from './driver-regex.js';
import { parseXml, descendants, type XmlElement } from './xml-tree.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey } from './string-compatibility.js';
import { InvariantDateTimeParser } from './invariant-date-time-parser.js';
import { S7CommPlusProgrammingLanguage } from '../metadata-types.js';
import { S7CommPlusPlcStructureNode as Node, S7CommPlusPlcStructureNodeKind as Kind,
  S7CommPlusProgramChangeMarker, S7CommPlusPlcStructureSnapshot, type StructureDateTime } from '../plc-structure.js';
class TagTableInfo {
  constructor(readonly name: string, readonly lastModified: StructureDateTime | null) {}
}
export class PlcStructureXmlParser {
  static createSnapshot(xml: string | null, document?: XmlElement | null): S7CommPlusPlcStructureSnapshot {
    xml ??= '';
    const structure = document === undefined ? this.parse(xml) : this.parseDocument(document);
    return new S7CommPlusPlcStructureSnapshot(xml, this.createProgramChangeMarker(xml, structure), structure);
  }
  static parse(xml: string): readonly Node[] {
    return this.parseDocument(isNullOrWhiteSpace(xml) ? null : parseXml(xml, { preserveWhitespace: false }));
  }
  private static parseDocument(document: XmlElement | null): readonly Node[] {
    if (!document) return [];
    const entities = new Map<number, XmlElement>(), tagTables = new Map<string, TagTableInfo>();
    let target: XmlElement | undefined;
    for (const element of descendants(document)) {
      if (element.local === 'Entity') {
        if (!target && ordinalIgnoreCaseKey(this.readAttribute(element, 'Id') ?? '') === 'TARGET') target = element;
        const rid = this.readInteger(this.readAttribute(element, 'Rid'), true);
        if (rid !== null && !entities.has(rid)) entities.set(rid, element);
      }
      if (element.local === 'TagTable') {
        const name = this.readAttribute(element, 'Name');
        if (!isNullOrWhiteSpace(name) && !tagTables.has(ordinalIgnoreCaseKey(name!)))
          tagTables.set(ordinalIgnoreCaseKey(name!), new TagTableInfo(name!, this.readDateAttribute(element, 'LoadRelevantModifiedTime')));
      }
    }
    const unit = target?.children.find(element => element.local === 'GroupStructureV2')?.children.find(element => element.local === 'Unit');
    if (!unit) return [];
    const children = [['Program blocks', 'ProgramBlocks'], ['PLC tags', 'PlcTagTables'], ['PLC data types', 'PlcDataTypes']].map(([name, local]) =>
      this.parseSection(name, unit.children.find(element => element.local === local && element.uri === unit.uri), entities, tagTables));
    const name = this.readAttribute(unit, 'Name');
    return [new Node(Kind.Unit, isNullOrWhiteSpace(name) ? 'Default-Unit' : name!, null, null, null, null, null, null, children)];
  }
  private static parseSection(name: string, section: XmlElement | undefined, entities: Map<number, XmlElement>, tables: Map<string, TagTableInfo>): Node {
    return new Node(Kind.Folder, name, null, null, null, null, null, null,
      section?.children.filter(element => element.local === 'Group').map(group => this.parseGroup(group, entities, tables)) ?? []);
  }
  private static parseGroup(group: XmlElement, entities: Map<number, XmlElement>, tables: Map<string, TagTableInfo>): Node {
    const children: Node[] = [];
    for (const child of group.children) {
      if (child.local === 'Group') children.push(this.parseGroup(child, entities, tables));
      else if (child.local === 'OnlineId') children.push(this.parseOnlineId(child.text, entities, tables));
    }
    const name = this.readAttribute(group, 'Name');
    return new Node(Kind.Folder, isNullOrWhiteSpace(name) ? 'Folder' : name!, null, null, null, null, null, null, children);
  }
  private static parseOnlineId(onlineId: string, entities: Map<number, XmlElement>, tables: Map<string, TagTableInfo>): Node {
    const decoded = this.replaceEscapedChars(onlineId), rid = this.readInteger(decoded, true);
    const header = rid === null ? undefined : entities.get(rid)?.children.find(element => element.local === 'Header');
    if (header) {
      const number = this.readInteger(this.readAttribute(header, 'Number'), false);
      return new Node(Kind.Block, this.readAttribute(header, 'Name') ?? `Block ${number ?? 0}`, rid, number,
        this.normalizeBlockType(this.readAttribute(header, 'Type')), this.normalizeBlockLanguage(this.readAttribute(header, 'ProgrammingLanguage')),
        this.readAttribute(header, 'SubType'), this.readDateAttribute(header, 'LastModified'));
    }
    const table = tables.get(ordinalIgnoreCaseKey(decoded));
    return table ? new Node(Kind.Item, table.name, null, null, 'TagTable', null, null, table.lastModified) : new Node(Kind.Item, decoded);
  }
  private static createProgramChangeMarker(xml: string, structure: readonly Node[]): S7CommPlusProgramChangeMarker {
    const nodes = [...this.enumerateNodes(structure)]; let lastModified: StructureDateTime | null = null;
    for (const node of nodes) if (node.lastModified && (!lastModified || node.lastModified.ticks > lastModified.ticks)) lastModified = node.lastModified;
    return new S7CommPlusProgramChangeMarker(this.computeSha256Hex(xml), lastModified,
      nodes.filter(node => node.kind === Kind.Block).length, nodes.filter(node => ordinalIgnoreCaseKey(node.blockType ?? '') === 'TAGTABLE').length);
  }
  private static *enumerateNodes(nodes: readonly Node[]): Generator<Node> { for (const node of nodes) { yield node; yield* this.enumerateNodes(node.children); } }
  private static computeSha256Hex(value: string): string { return createHash('sha256').update(value, 'utf8').digest('hex').toUpperCase(); }
  private static replaceEscapedChars(text: string): string { return text.replace(DriverRegex.escapedXmlCharacter(), (_, hex: string) => String.fromCharCode(parseInt(hex, 16))); }
  private static readAttribute(element: XmlElement, name: string): string | null { return element.attributes.get(name) ?? null; }
  private static readInteger(value: string | null, unsigned: boolean): number | null {
    if (value === null || !/^[\t\n\v\f\r ]*[+-]?\d+[\t\n\v\f\r ]*$/.test(value)) return null;
    const number = Number(value); return number >= (unsigned ? 0 : -2147483648) && number <= (unsigned ? 4294967295 : 2147483647) ? number || 0 : null;
  }
  private static readDateAttribute(element: XmlElement, name: string): StructureDateTime | null {
    return InvariantDateTimeParser.tryParseRoundtrip(this.readAttribute(element, name));
  }
  private static normalizeBlockType(value: string | null): string | null {
    const numeric = this.readInteger(value, false);
    return numeric === null ? value : ({ 1: 'UDT', 2: 'Enum', 8: 'OB', 10: 'DB', 11: 'SDB', 12: 'FC', 13: 'SFC', 14: 'FB', 15: 'SFB', 16: 'CB', 17: 'MTH', 257: 'FBT', 258: 'SDT' } as Record<number, string>)[numeric] ?? value;
  }
  private static normalizeBlockLanguage(value: string | null): string | null {
    const numeric = this.readInteger(value, false); return numeric === null ? value : S7CommPlusProgrammingLanguage[numeric] ?? value;
  }
}
