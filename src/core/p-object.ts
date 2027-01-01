// Port of Core/PObject.cs and S7p.DecodeObject. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer, ProtocolError } from '../binary.js';
import { EOL } from 'node:os';
import { toProtocolValue } from './value-conversion.js';
import { ElementID } from '../constants.js';
import { encodeValue, type PValue } from '../values.js';
import { PValue as ProtocolValue } from './p-value.js';
import { PVartypeList, type PVartypeListElement } from './p-vartype-list.js';
import { PVarnameList } from './p-varname-list.js';
import { PTagDescription } from './p-tag-description.js';
import { defineClrDictionaryField, addClrDictionaryEntry, getClrDictionaryEntry } from '../internal/clr-dictionary-map.js';
import { requireClrReference } from '../internal/clr-reference.js';

/** Structural input accepted by the wire encoder as well as PObject instances. */
export interface PObjectData {
  relationId: number;
  classId: number;
  classFlags?: number;
  attributeId?: number;
  attributes: Map<number, PValue>;
  objects: PObjectData[] | Map<string, PObjectData>;
  relations?: Map<number, number>;
}

export class PObject implements PObjectData {
  /** C# decoder's reported count, which excludes attribute value payloads. */
  deserializeByteCount = 0;
  toString(): string {
    let text = '<Object>' + EOL + '<RelationId>' + this.relationId + '</RelationId>' + EOL
      + '<ClassId>' + this.classId + '</ClassId>' + EOL + '<AttributeId>' + this.attributeId + '</AttributeId>' + EOL;
    for (const [id, value] of requireClrReference(this.attributes))
      text += '<Attribute>' + EOL + '<ID>' + id + '</ID>' + EOL + toProtocolValue(requireClrReference(value)).toString() + '</Attribute>' + EOL;
    if (this.vartypeList) text += this.vartypeList.toString();
    if (this.varnameList) text += this.varnameList.toString();
    for (const object of requireClrReference(this.objects).values()) text += requireClrReference(object).toString();
    for (const [id, value] of requireClrReference(this.relations))
      text += '<Relation>' + EOL + '<ID>' + id + '</ID>' + EOL + value + '</Relation>' + EOL;
    return text + '</Object>' + EOL;
  }
  classFlags = 0;
  declare attributes: Map<number, PValue>;
  declare objects: Map<string, PObject>;
  declare relations: Map<number, number>;
  vartypeList: PVartypeList | null = null;
  varnameList: PVarnameList | null = null;

  constructor(public relationId = 0, public classId = 0, public attributeId = 0) {
    defineClrDictionaryField<number, PValue>(this, 'attributes');
    defineClrDictionaryField<string, PObject>(this, 'objects');
    defineClrDictionaryField<number, number>(this, 'relations');
  }

  addAttribute(attributeId: number, value: PValue): void {
    addClrDictionaryEntry(this.attributes, attributeId, value);
  }
  addTagDescription(name: string | null, element: PVartypeListElement): void {
    this.vartypeList ??= new PVartypeList();
    this.varnameList ??= new PVarnameList();
    (this.vartypeList.elements ??= []).push(element);
    (this.varnameList.names ??= []).push(name ?? '');
  }
  setDecodedAttribute(attributeId: number, value: PValue): void { requireClrReference(this.attributes).set(attributeId, value); }
  getAttribute(attributeId: number): PValue {
    return getClrDictionaryEntry(this.attributes, attributeId);
  }
  addRelation(relationId: number, value: number): void {
    addClrDictionaryEntry(this.relations, relationId, value);
  }
  setVartypeList(typeList: PVartypeList | null): void { this.vartypeList = typeList; }
  setVarnameList(nameList: PVarnameList | null): void { this.varnameList = nameList; }
  addObject(object: PObject): void {
    object = requireClrReference(object);
    // As in C#, class ID alone is not unique; include the relation ID in the key.
    const key = PObject.objectKey(object.classId, object.relationId);
    addClrDictionaryEntry(this.objects, key, object, `(${object.classId}, ${object.relationId})`);
  }
  getObjectByClassId(classId: number, relationId: number): PObject {
    const key = PObject.objectKey(classId, relationId);
    return getClrDictionaryEntry(this.objects, key, `(${classId}, ${relationId})`);
  }
  getObjectsByClassId(classId: number): PObject[] {
    const result: PObject[] = [];
    // C# compares the captured Tuple key, even after a child header is mutated.
    for (const [key, object] of requireClrReference(this.objects)) if (key.startsWith(`${classId}:`)) result.push(object);
    return result;
  }
  getObjects(): PObject[] { return [...requireClrReference(this.objects).values()]; }
  private static objectKey(classId: number, relationId: number): string { return `${classId}:${relationId}`; }

  serialize(buffer: Writer): number { return PObject.serializeData(this, buffer); }
  static serializeData(object: PObjectData, buffer: Writer): number {
    object = requireClrReference(object);
    const start = buffer.length;
    buffer.u8(ElementID.StartOfObject);
    buffer.u32(object.relationId);
    buffer.vlq(object.classId);
    buffer.vlq(object.classFlags ?? 0);
    buffer.vlq(object.attributeId ?? 0);
    for (const [id, value] of requireClrReference(object.attributes)) {
      buffer.u8(ElementID.Attribute).vlq(id);
      encodeValue(requireClrReference(value), buffer);
    }
    const objects = requireClrReference(object.objects);
    const children = objects instanceof Map ? objects.values() : objects;
    for (const child of children) PObject.serializeData(child, buffer);
    const relations = object instanceof PObject ? requireClrReference(object.relations) : object.relations ?? [];
    for (const [id, value] of relations) buffer.u8(ElementID.Relation).vlq(id).u32(value);
    buffer.u8(ElementID.TerminatingObject);
    return buffer.length - start;
  }

  static deserialize(buffer: Reader, depth = 0): PObject {
    const start = buffer.offset;
    let valueBytes = 0;
    if (buffer.u8() !== ElementID.StartOfObject) throw new ProtocolError('Invalid object');
    const object = new PObject();
    object.relationId = buffer.u32();
    object.classId = buffer.count();
    object.classFlags = buffer.count();
    object.attributeId = buffer.count();
    while (buffer.remaining > 0) {
      const elementId = buffer.u8();
      switch (elementId) {
        case ElementID.StartOfObject: {
          buffer.offset--;
          const childStart = buffer.offset;
          const child = PObject.deserialize(buffer, depth + 1);
          valueBytes += buffer.offset - childStart - child.deserializeByteCount;
          object.addObject(child);
          break;
        }
        case ElementID.TerminatingObject:
          object.deserializeByteCount = buffer.offset - start - valueBytes;
          return object;
        case ElementID.Attribute: {
          const id = buffer.count();
          const valueStart = buffer.offset;
          object.setDecodedAttribute(id, ProtocolValue.deserialize(buffer));
          valueBytes += buffer.offset - valueStart;
          break;
        }
        case ElementID.Relation: {
          const id = buffer.count();
          object.addRelation(id, buffer.u32());
          break;
        }
        case ElementID.StartOfTagDescription: {
          const tag = PTagDescription.deserialize(buffer);
          object.addTagDescription(tag.name, tag.element);
          break;
        }
        case ElementID.TerminatingTagDescription: break;
        case ElementID.VartypeList: {
          const typeList = new PVartypeList();
          typeList.deserialize(buffer);
          object.setVartypeList(typeList);
          break;
        }
        case ElementID.VarnameList: {
          const nameList = new PVarnameList();
          nameList.deserialize(buffer);
          object.setVarnameList(nameList);
          break;
        }
        default:
          throw new ProtocolError(`Unsupported object element 0x${elementId.toString(16)}`);
      }
    }
    throw new ProtocolError('Unterminated object');
  }
}
