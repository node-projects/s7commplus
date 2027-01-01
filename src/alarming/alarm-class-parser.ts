// Port of Alarming/S7CommPlusAlarmClassParser.cs. LGPL-3.0-or-later.
import { Ids } from '../constants.js';
import { ValueBlobSparseArray } from '../core/blob-values.js';
import type { PObject } from '../core/p-object.js';
import { isNullOrWhiteSpace } from '../internal/string-compatibility.js';
import { parseXml, type XmlElement } from '../internal/xml-tree.js';
import { S7Consts } from '../net/errors.js';
import { S7CommPlusAlarmClass } from './alarm-class.js';

function integer(text: string | undefined, max = 65535): number {
  if (!text || !/^[+-]?\d+$/.test(text.trim())) throw new Error('Invalid alarm class number.');
  const value = Number(text);
  if (value < 0 || value > max) throw new Error('Alarm class number out of range.');
  return value || 0;
}

function acknowledgement(text: string | undefined): boolean | null {
  if (text === undefined) return null;
  switch (text.trim().toLowerCase()) {
    case 'true': case '1': return true;
    case 'false': case '0': return false;
    default: throw new Error('Invalid alarm acknowledgement flag.');
  }
}

function readTexts(element: XmlElement, name: string, previous?: ReadonlyMap<number, string>): Map<number, string> {
  const texts = new Map<number, string>();
  const merge = (id: number, value: string) => {
    if (texts.has(id) && texts.get(id) !== value) throw new Error('Conflicting alarm class translations.');
    texts.set(id, value);
  };
  for (const child of element.children) {
    if (!child.uri && child.local === name) merge(integer(child.attributes.get('LCID')), child.text);
  }
  if (previous) for (const [id, value] of previous) merge(id, value);
  return texts;
}

function readXml(bytes: Buffer): XmlElement {
  const signature = bytes.subarray(0, 2).toString('hex');
  const encoding = signature === 'fffe' || signature === '3c00' ? 'utf-16le'
    : signature === 'feff' || signature === '003c' ? 'utf-16be' : 'utf-8';
  const xml = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  return parseXml(xml, { prohibitDtd: true, preserveWhitespace: false });
}

export class S7CommPlusAlarmClassParser {
  static parse(objects: Iterable<PObject> | null): { result: number; classes: S7CommPlusAlarmClass[] } {
    const definitions = new Map<number, S7CommPlusAlarmClass>(), pending = [...objects ?? []];
    try {
      while (pending.length) {
        const object = pending.pop()!;
        for (const child of object.getObjects()) pending.push(child);
        if (!object.attributes.has(Ids.Block_AlarmDescription)) continue;
        const value = object.getAttribute(Ids.Block_AlarmDescription);
        const blobs = value instanceof ValueBlobSparseArray ? value.getValue() : null;
        if (!blobs) throw new Error('Expected alarm description blobs.');
        // Sparse key one corresponds to OMS index zero. Other entries describe individual alarms.
        if (!blobs.has(1)) continue;
        const bytes = blobs.get(1)?.value;
        if (!bytes) throw new Error('Missing alarm class XML.');
        const root = readXml(bytes);
        if (root.uri || root.local !== 'AlarmClassList') throw new Error('Expected AlarmClassList.');
        for (const element of root.children) {
          if (element.uri || element.local !== 'AlarmClass') continue;
          const attrs = element.attributes, id = integer(attrs.get('Id')), name = attrs.get('Name');
          if (!name || isNullOrWhiteSpace(name)) throw new Error('Invalid alarm class name.');
          const priority = attrs.has('Prio') ? integer(attrs.get('Prio'), 2147483647) : null;
          const ack = acknowledgement(attrs.get('Ack')), previous = definitions.get(id);
          if (previous && (previous.name !== name ||
            (previous.priority !== null && priority !== null && previous.priority !== priority) ||
            (previous.acknowledgementRequired !== null && ack !== null && previous.acknowledgementRequired !== ack)))
            throw new Error('Conflicting alarm class definitions.');
          definitions.set(id, new S7CommPlusAlarmClass(id, name, priority ?? previous?.priority ?? null,
            ack ?? previous?.acknowledgementRequired ?? null, readTexts(element, 'DisplayName', previous?.displayNames),
            readTexts(element, 'ShortName', previous?.shortNames)));
        }
      }
      return { result: 0, classes: [...definitions.values()].sort((a, b) => a.id - b.id) };
    } catch {
      return { result: S7Consts.errIsoInvalidPDU, classes: [] };
    }
  }
}
