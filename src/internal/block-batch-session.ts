// Port of S7CommPlusProtocolSession.BlockBatch.cs and the DB metadata session methods. LGPL-3.0-or-later.
import { ItemAddress } from '../address.js';
import { EOL } from 'node:os';
import { Ids } from '../constants.js';
import { PObject } from '../core/p-object.js';
import { ValueRID } from '../core/primitive-values.js';
import { S7CommPlusBlockType } from '../metadata-types.js';
import { S7CommPlusMetadataService } from '../services/metadata-service.js';
import type { S7CommPlusClientBlockContent } from '../block-content.js';
import type { S7CommPlusProtocolSession } from './native-protocol-session.js';

type Session = Pick<S7CommPlusProtocolSession, 'metadata' | 'readValues' | 'getTypeInfoByRelId'>;
const missingBlockAttribute = 0xa0278800004effe0n;

export interface IS7CommPlusBlockBatchSession {
  getBlockContents(relationIds: readonly number[], sourceOnly: boolean, callMetadataOnly: boolean):
    Promise<{ result: number; contents: S7CommPlusClientBlockContent[] }>;
}

export function serializeBlockTypeInformation(information: PObject | null): string | null {
  const members = information?.vartypeList?.elements, names = information?.varnameList?.names;
  if (!information || !members || !names) return null;
  const wrap = (tag: string, text: string | null) => text == null ? '<' + tag + ' />' : '<' + tag + '>' + text + '</' + tag + '>';
  const types = members.map(member => wrap('Element', wrap('VartypeListElement',
    wrap('LID', String(member.lid)) + wrap('AttributeFlags', String(member.attributeFlags))
    + wrap('BitoffsetinfoFlags', String(member.bitoffsetinfoFlags))))).join('');
  const variables = names.map(name => wrap('Name', name == null ? null : name.replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\r\n?|\n/g, EOL))).join('');
  return wrap('Object', wrap('RelationId', String(information.relationId))
    + wrap('VartypeList', types || null) + wrap('VarnameList', variables || null));
}

async function addTypeInformation(session: Session, contents: S7CommPlusClientBlockContent[], single: boolean) {
  // Local ID 1 identifies the actual DB type, which may differ from its source UDT.
  const dbs = contents.map((content, index) => ({ content, index })).filter(item => item.content.type === S7CommPlusBlockType.DB);
  const addresses = dbs.map(({ content }) => {
    const address = new ItemAddress(content.relationId, Ids.DB_ValueActual);
    address.addLocalId(1);
    return address;
  });
  const { result, values, errors } = await session.readValues(addresses);
  if (result !== 0 || (single && errors.length !== 1)) return result;
  for (const [index, item] of dbs.entries()) {
    const id = values[index];
    if (errors[index] === 0n && id instanceof ValueRID) {
      const typeInformation = serializeBlockTypeInformation(await session.getTypeInfoByRelId(id.getValue()));
      contents[item.index] = item.content.clone({ typeInformation });
    }
  }
  return 0;
}

export async function getBlockContent(session: Session, id: number) {
  const reply = await session.metadata.getBlockContent(id);
  if (reply.result !== 0 || reply.blockContent?.type !== S7CommPlusBlockType.DB) return reply;
  const contents = [reply.blockContent];
  const result = await addTypeInformation(session, contents, true);
  return { result, blockContent: contents[0] };
}

function isDb(classId: number | null) {
  return classId === Ids.DB_Class_Rid || classId === Ids.TechnologyObjectDB_Class_Rid;
}

function sourceAttributes(metadata: S7CommPlusMetadataService, id: number, sourceOnly: boolean, callMetadataOnly: boolean): readonly number[] {
  if (!sourceOnly || !metadata.getBlockHeader(id)) return S7CommPlusMetadataService.blockContentAttributes;
  const classId = metadata.tryGetBlockClass(id);
  if (callMetadataOnly) return [
    ...(isDb(classId) ? [Ids.DataInterface_InterfaceDescription] : []),
    Ids.Block_BodyDescription, Ids.FunctionalObject_intRefData, Ids.FunctionalObject_extRefData,
  ];
  if (isDb(classId) || classId === Ids.UDT_Class_Rid)
    return [Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription];
  return [Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription, Ids.Block_BodyDescription,
    Ids.FunctionalObject_intRefData, Ids.FunctionalObject_extRefData, Ids.FunctionalObject_NetworkComments,
    Ids.FunctionalObject_NetworkTitles, Ids.FunctionalObject_DebugInfo];
}

export async function getBlockContents(session: Session, ids: readonly number[], sourceOnly: boolean, callMetadataOnly: boolean) {
  const contents: S7CommPlusClientBlockContent[] = [];
  const { metadata } = session;
  if (ids.some(id => metadata.tryGetBlockClass(id) === null)) {
    const { result } = await metadata.browseBlocks();
    if (result !== 0) return { result, contents };
  }
  const requested = ids.map(id => sourceAttributes(metadata, id, sourceOnly, callMetadataOnly));
  const addresses = ids.flatMap((id, index) => requested[index].map(attribute => new ItemAddress(id, attribute)));
  const { result, values, errors } = await session.readValues(addresses);
  if (result !== 0) return { result, contents };
  let offset = 0;
  for (const [index, id] of ids.entries()) {
    const attributes = requested[index], start = offset;
    offset += attributes.length;
    const classId = metadata.tryGetBlockClass(id);
    if (classId !== null && !errors.slice(start, offset).some(error => error !== 0n && error !== missingBlockAttribute)) {
      const object = new PObject(id, classId, 0);
      if (sourceOnly) {
        const header = metadata.getBlockHeader(id);
        if (header) for (const [key, value] of header.attributes) object.attributes.set(key, value);
      }
      for (const [i, attribute] of attributes.entries()) {
        const value = values[start + i];
        if (errors[start + i] === 0n && value != null) object.attributes.set(attribute, value);
      }
      if (object.attributes.has(Ids.ObjectVariableTypeName)
        && ((callMetadataOnly && !isDb(classId)) || object.attributes.has(Ids.DataInterface_InterfaceDescription))) {
        contents.push(metadata.parseBlockContent(id, [object]).blockContent);
        continue;
      }
    }
    const fallback = await metadata.getBlockContent(id);
    if (fallback.result !== 0) return { result: fallback.result, contents };
    contents.push(fallback.blockContent!);
  }
  return { result: callMetadataOnly ? 0 : await addTypeInformation(session, contents, false), contents };
}
