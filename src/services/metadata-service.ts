// Port of Services/S7CommPlusMetadataService.cs. LGPL-3.0-or-later.
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { emptyByteArray } from '../internal/empty-byte-array.js';
import { createHash } from 'node:crypto';
import { Writer } from '../binary.js';
import { Ids } from '../constants.js';
import { S7CommPlusSymbolCommentParser } from '../internal/symbol-comment-parser.js';
import type { S7CommPlusSymbolCommentCatalog } from '../symbol-comment-catalog.js';
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import type { PValue } from '../core/p-value.js';
import * as Values from '../core/primitive-values.js';
import { ValueTimespan, ValueTimestamp } from '../core/time-values.js';
import { ValueStruct } from '../core/struct-values.js';
import { ValueBlob, ValueBlobSparseArray } from '../core/blob-values.js';
import { BlobDecompressor } from '../core/blob-decompressor.js';
import { decodeText } from '../internal/text-encoding.js';
import { S7CommPlusCpuInfo, S7CommPlusVersion } from '../cpu-info.js';
import { S7CommPlusBlockInfo, S7CommPlusBlockType, S7CommPlusProgrammingLanguage, S7CommPlusBinaryArtifactType } from '../metadata-types.js';
import { S7CommPlusClientBlockContent } from '../block-content.js';
import { descendants, parseXml } from '../internal/xml-tree.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey, trimStartClr, tryParseInvariantUInt32 } from '../internal/string-compatibility.js';
import { PlcStructureXmlParser } from '../internal/plc-structure-xml-parser.js';
import { S7CommPlusCpuCultureInfo } from '../cpu-culture-info.js';
import { PObject } from '../core/p-object.js';
import { ExploreRequest } from '../core/explore-request.js';
import { S7Consts } from '../net/errors.js';
import { S7CommPlusCpuState, S7CommPlusCpuOperatingState, S7CommPlusCpuCycleTime, S7CommPlusCpuMemoryArea, S7CommPlusCpuMemoryUsage } from '../cpu-state.js';

export class S7CommPlusMetadataService {
  private readonly failsafeCompliance = new Map<number, boolean>();
  private readonly engineeringVersions = new Map<number, string>();
  private readonly blockClasses = new Map<number, number>();
  private readonly blockHeaders = new Map<number, PObject>();
  private structureFingerprint: Buffer | null = null;
  private structureHash: string | null = null;
  private static readonly stampAttributes = [Ids.Block_RuntimeModified, Ids.Block_CRC, Ids.Block_FunctionalSignature,
    Ids.FunctionalObject_ParameterModified, Ids.FunctionalObject_InterfaceSignature];
  static readonly blockContentAttributes = [Ids.ObjectVariableTypeName, Ids.Block_BlockLanguage, Ids.Block_RuntimeModified, Ids.Block_CRC,
    Ids.Block_FunctionalSignature, Ids.ASObjectES_Comment, Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription,
    Ids.Block_BodyDescription, Ids.FunctionalObject_Code, Ids.FunctionalObject_ParameterModified, Ids.FunctionalObject_InterfaceSignature,
    Ids.FunctionalObject_NetworkComments, Ids.FunctionalObject_NetworkTitles, Ids.FunctionalObject_DebugInfo,
    Ids.FunctionalObject_extRefData, Ids.FunctionalObject_intRefData] as const;
  tryGetBlockClass(relationId: number) { return this.blockClasses.get(relationId) ?? null; }
  getBlockHeader(relationId: number) { return this.blockHeaders.get(relationId) ?? null; }
  static blockChangeStamp(block: PObject): string | null {
    const number = (id: number) => this.tryGetUInt64(block.attributes.get(id) as PValue ?? null) ?? 0n;
    const db = block.classId === Ids.DB_Class_Rid || block.classId === Ids.TechnologyObjectDB_Class_Rid;
    if (number(Ids.Block_RuntimeModified) <= 0n || (!db && number(Ids.FunctionalObject_ParameterModified) <= 0n)) return null;
    // Keep raw timestamps. Converting to a Date would discard low-order bits.
    const bytes = new Writer();
    for (const id of this.stampAttributes) {
      const value = block.attributes.get(id) as PValue | undefined;
      if (value === undefined) bytes.u8(0);
      else { bytes.u8(1); value.serialize(bytes); }
    }
    return bytes.build().toString('base64');
  }
  async getSymbolComments(relationId: number): Promise<{ result: number; comments: S7CommPlusSymbolCommentCatalog | null }> {
    let name: string | null = '', lineCommentsXml = '', interfaceDescriptionXml = '';
    const request = new ExploreRequest(2);
    request.exploreId = relationId; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(Ids.ObjectVariableTypeName, Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, comments: null };
    for (const object of response!.objects!) for (const [id, attribute] of object.attributes) {
      if (id === Ids.ObjectVariableTypeName && attribute instanceof Values.ValueWString) name = attribute.getValue();
      else if (id === Ids.DataInterface_LineComments && attribute instanceof ValueBlobSparseArray) {
        lineCommentsXml = S7CommPlusMetadataService.decompressFirstSparseBlob(attribute);
      } else if (id === Ids.DataInterface_InterfaceDescription && attribute instanceof ValueBlob) {
        interfaceDescriptionXml = S7CommPlusMetadataService.decompressBlob(attribute);
      }
    }
    return { result: 0, comments: S7CommPlusSymbolCommentParser.parse(relationId, name, lineCommentsXml, interfaceDescriptionXml) };
  }
  private readonly requests: S7CommPlusProtocolRequests;
  constructor(private readonly session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  async getCpuCultureInfo(): Promise<{ result: number; cultureInfo: S7CommPlusCpuCultureInfo | null }> {
    const request = new ExploreRequest(2);
    request.exploreId = Ids.NativeObjects_theTextContainer_Rid; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 0; request.exploreParents = 1; request.addressList.push(Ids.TextContainer_LCIDs_Aid);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, cultureInfo: null };
    const textContainer = S7CommPlusMetadataService.findObject(response!.objects,
      object => requireClrReference(object).relationId === Ids.NativeObjects_theTextContainer_Rid || object.classId === Ids.TextContainer_Class_Rid);
    const value = textContainer === null ? null : requireClrReference(textContainer.attributes).get(Ids.TextContainer_LCIDs_Aid);
    if (value instanceof Values.ValueUIntArray) return { result: 0, cultureInfo: new S7CommPlusCpuCultureInfo(
      requireClrArgument(Values.ValueUIntArray.prototype.getValue.call(value), 'source')) };
    if (value instanceof Values.ValueUInt) return { result: 0, cultureInfo: new S7CommPlusCpuCultureInfo([Values.ValueUInt.prototype.getValue.call(value)]) };
    return { result: S7Consts.errIsoInvalidPDU, cultureInfo: null };
  }
  async getPlcStructureXml() {
    this.structureFingerprint = null;
    const { result, blob } = await this.readStructureBlob();
    return { result, plcStructure: result === 0 ? this.parseStructure(blob!) : PlcStructureXmlParser.createSnapshot('') };
  }
  async getPlcStructureHash() {
    const { result, blob } = await this.readStructureBlob();
    return { result, hash: result === 0 ? this.resolveStructureHash(blob!) : null };
  }
  resolveStructureHash(blob: Buffer) {
    // Always read the CPU. Identical compressed payloads need only one XML parse.
    const fingerprint = createHash('sha256').update(blob).digest();
    if (!this.structureFingerprint?.equals(fingerprint)) {
      this.structureHash = this.parseStructure(blob).programChangeMarker.structureHash;
      this.structureFingerprint = fingerprint;
    }
    return this.structureHash;
  }
  private async readStructureBlob() {
    const request = new ExploreRequest(2);
    request.exploreId = (Ids.Constants | 0xffff) >>> 0; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 1; request.exploreParents = 1; request.addressList.push(Ids.ConstantsGlobal_Symbolics);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, blob: null };
    const object = S7CommPlusMetadataService.findObject(response?.objects ?? null,
      obj => requireClrReference(requireClrReference(obj).attributes).get(Ids.ConstantsGlobal_Symbolics) instanceof ValueBlob);
    if (!object) return { result: S7Consts.errS7CommPlusMetadataUnavailable, blob: null };
    return { result: 0, blob: (object.getAttribute(Ids.ConstantsGlobal_Symbolics) as ValueBlob).getValue() };
  }
  private parseStructure(blob: Buffer) {
    const xml = new BlobDecompressor().decompress(blob, 0);
    const document = parseXml(xml, { preserveWhitespace: false });
    const snapshot = PlcStructureXmlParser.createSnapshot(xml, document);
    this.failsafeCompliance.clear();
    this.engineeringVersions.clear();
    for (const entity of descendants(document)) {
      if (entity.uri !== '' || entity.local !== 'Entity') continue;
      const id = tryParseInvariantUInt32(entity.attributes.get('Rid'));
      const header = entity.children.find(child => child.uri === '' && child.local === 'Header');
      if (id === null || !header) continue;
      const version = header.attributes.get('Compatibility');
      if (version) this.engineeringVersions.set(id, version);
      for (const item of descendants(entity)) {
        if (item.uri !== '' || item.local !== 'FailsafeFingerprint' || item.attributes.get('Id') !== 'FCompliant') continue;
        const value = item.attributes.get('Data')?.trim().toLowerCase();
        if (value === 'true' || value === 'false') this.failsafeCompliance.set(id, value === 'true');
        break;
      }
      if (header.attributes.get('Type') === 'UDT') {
        this.blockClasses.set(id, Ids.UDT_Class_Rid);
        const block = new PObject(id, Ids.UDT_Class_Rid, 0);
        block.attributes.set(Ids.ObjectVariableTypeName, new Values.ValueWString(header.attributes.get('Name') ?? null));
        block.attributes.set(Ids.Block_BlockLanguage, new Values.ValueUInt(0));
        this.blockHeaders.set(id, block);
      }
    }
    return snapshot;
  }
  async getBlockContent(relid: number): Promise<{ result: number; blockContent: S7CommPlusClientBlockContent | null }> {
    const request = new ExploreRequest(2);
    request.exploreId = relid; request.exploreRequestId = Ids.None; request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(...S7CommPlusMetadataService.blockContentAttributes);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, blockContent: null };
    return this.parseBlockContent(relid, response!.objects!);
  }
  parseBlockContent(relid: number, objects: Iterable<PObject>) {
    let xmlLineComment = '', interfaceDescription = '';
    let xmlComments: Map<number, string | null> | null = new Map();
    let blockBody: (string | null)[] = [], functionalObjectCode = '', functionalObjectDebugInfo = '';
    let internalReferences: (string | null)[] = [], externalReferences: (string | null)[] = [];
    let functionalObjectCodeBytes: Buffer = Buffer.alloc(0), codeModifiedTimestampBytes: Buffer = Buffer.alloc(0);
    const binaryArtifacts = new Map<number, Buffer>(), onlineMetadata = new Map<number, string>();
    let networkComments = new Map<number, string | null>(), networkTitles = new Map<number, string | null>();
    let blockName: string | null = null, lang = S7CommPlusProgrammingLanguage.Undef, blockType = S7CommPlusBlockType.Unknown;
    const cast = <T extends PValue>(value: unknown, type: abstract new (...args: any[]) => T): T => {
      requireClrReference(value);
      if (!(value instanceof type)) throw Object.assign(new TypeError(
        `Unable to cast object of type 'S7CommPlusDriver.${(value as object).constructor.name}' to type 'S7CommPlusDriver.${type.name}'.`),
        { name: 'InvalidCastException' });
      return value;
    };
    for (const obj of objects) {
      blockType = S7CommPlusMetadataService.getBlockTypeFromClassId(obj.classId);
      for (const [id, raw] of obj.attributes) {
        const value = raw as PValue;
        onlineMetadata.set(id, S7CommPlusMetadataService.describeValue(value));
        switch (id) {
          case Ids.ObjectVariableTypeName: blockName = cast(value, Values.ValueWString).getValue(); break;
          case Ids.Block_BlockLanguage: lang = cast(value, Values.ValueUInt).getValue(); break;
          case Ids.Block_RuntimeModified: {
            const timestamp = S7CommPlusMetadataService.tryGetUInt64(value);
            if (timestamp !== null) codeModifiedTimestampBytes = S7CommPlusMetadataService.toBigEndianBytes(timestamp);
            break;
          }
          case Ids.FunctionalObject_extRefData: case Ids.FunctionalObject_intRefData: {
            const sparse = requireClrReference(cast(value, ValueBlobSparseArray).getValue()), references: (string | null)[] = Array(sparse.size).fill(null);
            let i = 0;
            for (const entry of sparse.values()) if (entry.value !== null) references[i++] = new BlobDecompressor().decompress(entry.value, 4);
            if (id === Ids.FunctionalObject_extRefData) externalReferences = references; else internalReferences = references;
            break;
          }
          case Ids.ASObjectES_Comment: xmlComments = cast(value, Values.ValueWStringSparseArray).getValue(); break;
          case Ids.DataInterface_LineComments:
            for (const entry of requireClrReference(cast(value, ValueBlobSparseArray).getValue()).values()) {
              xmlLineComment = new BlobDecompressor().decompress(entry.value, 4); break;
            }
            break;
          case Ids.FunctionalObject_NetworkComments: networkComments = S7CommPlusMetadataService.readSparseStrings(value); break;
          case Ids.FunctionalObject_NetworkTitles: networkTitles = S7CommPlusMetadataService.readSparseStrings(value); break;
          case Ids.DataInterface_InterfaceDescription:
            interfaceDescription = new BlobDecompressor().decompress(cast(value, ValueBlob).getValue(), 4); break;
          case Ids.Block_BodyDescription: {
            const sparse = requireClrReference(cast(value, ValueBlobSparseArray).getValue());
            blockBody = Array([...sparse.keys()].filter(key => key < S7CommPlusBinaryArtifactType.PlcFamily).length).fill(null);
            let i = 0;
            for (const key of [...sparse.keys()].sort((a, b) => a - b)) {
              const data = sparse.get(key)!.value;
              if (key >= S7CommPlusBinaryArtifactType.PlcFamily) { if (data !== null) binaryArtifacts.set(key, data); continue; }
              if (data !== null) blockBody[i++] = new BlobDecompressor().decompress(data, 4);
            }
            break;
          }
          case Ids.FunctionalObject_DebugInfo: functionalObjectDebugInfo = S7CommPlusMetadataService.decompressFirstBlob(value); break;
          case Ids.FunctionalObject_Code:
            functionalObjectCodeBytes = S7CommPlusMetadataService.getFirstBlobBytes(value);
            functionalObjectCode = S7CommPlusMetadataService.tryDecompressFirstBlob(value); break;
        }
      }
    }
    return { result: 0, blockContent: new S7CommPlusClientBlockContent(relid, blockName, lang, relid & 65535, blockType,
      xmlLineComment, xmlComments, interfaceDescription, blockBody, functionalObjectCode, functionalObjectDebugInfo,
      internalReferences, externalReferences, functionalObjectCodeBytes, codeModifiedTimestampBytes, binaryArtifacts,
      onlineMetadata, networkComments, networkTitles).clone({
        isFailsafeCompliant: this.failsafeCompliance.get(relid) ?? null,
        engineeringVersion: this.engineeringVersions.get(relid) ?? null,
      }) };
  }
  private static readSparseStrings(value: PValue): Map<number, string | null> {
    const result = new Map<number, string | null>();
    if (value instanceof Values.ValueWStringSparseArray) {
      for (const [key, text] of requireClrReference(value.getValue())) result.set(this.tryReadTextRefId(text) ?? key, text);
    } else if (value instanceof ValueBlobSparseArray) {
      const decompressor = new BlobDecompressor();
      for (const [key, entry] of requireClrReference(value.getValue())) if (entry.value !== null) {
        const text = decompressor.decompress(entry.value, 4); result.set(this.tryReadTextRefId(text) ?? key, text);
      }
    }
    return result;
  }
  private static tryReadTextRefId(text: string | null): number | null {
    if (isNullOrWhiteSpace(text) || !trimStartClr(text!).startsWith('<')) return null;
    try {
      const root = parseXml(text!, { preserveWhitespace: false });
      const refId = root.allAttributes.find(attribute => ordinalIgnoreCaseKey(attribute.local) === 'REFID')?.value;
      return tryParseInvariantUInt32(refId);
    } catch { return null; }
  }
  private static decompressBlob(value: ValueBlob): string {
    const blob = value.getValue(); return blob == null || blob.length === 0 ? '' : new BlobDecompressor().decompress(blob, 4);
  }
  private static describeValue(value: PValue | null): string {
    if (value === null) return '';
    const numeric = this.tryGetUInt64(value); return numeric === null ? value.toString() : numeric.toString();
  }
  private static tryGetUInt64(value: PValue | null): bigint | null {
    if (value instanceof ValueTimestamp || value instanceof Values.ValueULInt || value instanceof Values.ValueUDInt ||
      value instanceof Values.ValueUInt || value instanceof Values.ValueUSInt || value instanceof Values.ValueLWord ||
      value instanceof Values.ValueDWord || value instanceof Values.ValueWord || value instanceof Values.ValueByte) return BigInt(value.getValue());
    return null;
  }
  private static toBigEndianBytes(value: bigint): Buffer {
    const result = Buffer.alloc(8); result.writeBigUInt64BE(BigInt.asUintN(64, value)); return result;
  }
  private static getFirstBlobBytes(value: PValue | null): Buffer {
    if (value instanceof ValueBlob) return value.getValue() ?? emptyByteArray;
    if (value instanceof ValueBlobSparseArray) {
      const sparse = requireClrReference(value.getValue());
      for (const key of [...sparse.keys()].sort((a, b) => a - b)) {
        const data = sparse.get(key)!.value;
        if (data !== null && data.length > 0) return data;
      }
    }
    return emptyByteArray;
  }
  private static tryDecompressFirstBlob(value: PValue | null): string {
    try { return this.decompressFirstBlob(value); }
    catch (error) {
      // C# suppresses invalid compressed data, but propagates invalid offsets.
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'Z_DATA_ERROR' || code === 'Z_NEED_DICT' || code === 'Z_BUF_ERROR') return '';
      throw error;
    }
  }
  private static decompressFirstBlob(value: PValue | null): string {
    const data = this.getFirstBlobBytes(value);
    return data.length === 0 ? '' : new BlobDecompressor().decompress(data, 4);
  }
  private static decompressFirstSparseBlob(value: ValueBlobSparseArray): string {
    const blobs = requireClrReference(value.getValue());
    for (const key of [...blobs.keys()].sort((a, b) => a - b)) {
      const data = blobs.get(key)!.value;
      if (data !== null) return new BlobDecompressor().decompress(data, 4);
    }
    return '';
  }
  async browseBlocks(stamps: Map<number, string> | null = null): Promise<{ result: number; exploreData: S7CommPlusBlockInfo[] }> {
    const exploreData: S7CommPlusBlockInfo[] = [];
    const request = new ExploreRequest(2);
    request.exploreId = Ids.NativeObjects_thePLCProgram_Rid; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(Ids.ObjectVariableTypeName, Ids.Block_BlockNumber, Ids.Block_BlockLanguage);
    if (stamps) request.addressList.push(...S7CommPlusMetadataService.stampAttributes);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, exploreData };
    const program = response!.objects!.find(object => object.classId === Ids.PLCProgram_Class_Rid);
    if (!program) throw new Error('PLC program object was not found');
    for (const object of program.getObjects()) {
      const id = object.classId;
      if (!(id === Ids.DB_Class_Rid || id === Ids.FB_Class_Rid || id === Ids.FC_Class_Rid || id === Ids.OB_Class_Rid ||
        id === Ids.TechnologyObjectDB_Class_Rid || id === Ids.UDT_Class_Rid || id === 2637 || (id >= 2639 && id <= 2658) || id === 8440)) continue;
      this.blockClasses.set(object.relationId, id);
      this.blockHeaders.set(object.relationId, object);
      const name = object.getAttribute(Ids.ObjectVariableTypeName), language = object.attributes.get(Ids.Block_BlockLanguage);
      if (!(name instanceof Values.ValueWString)) throw new TypeError('Invalid block metadata attribute type');
      const data = new S7CommPlusBlockInfo();
      data.relationId = object.relationId; data.name = name.getValue(); data.number = object.relationId & 65535;
      data.type = S7CommPlusMetadataService.getBlockTypeFromClassId(id); data.language = language instanceof Values.ValueUInt ? language.getValue() : 0;
      if (stamps) {
        const stamp = S7CommPlusMetadataService.blockChangeStamp(object);
        if (stamp !== null) stamps.set(object.relationId, stamp);
      }
      exploreData.push(data);
    }
    return { result: 0, exploreData };
  }
  static getBlockTypeFromClassId(classId: number): S7CommPlusBlockType {
    switch (classId) {
      case Ids.DB_Class_Rid: case Ids.TechnologyObjectDB_Class_Rid: return S7CommPlusBlockType.DB;
      case Ids.FB_Class_Rid: return S7CommPlusBlockType.FB;
      case Ids.FC_Class_Rid: return S7CommPlusBlockType.FC;
      case Ids.UDT_Class_Rid: return S7CommPlusBlockType.UDT;
      case Ids.OB_Class_Rid: return S7CommPlusBlockType.OB;
      default: return classId === 2637 || (classId >= 2639 && classId <= 2658) || classId === 8440 ? S7CommPlusBlockType.OB : S7CommPlusBlockType.Unknown;
    }
  }
  async runExploreRequest(relationId: number, attributes: number[] | null, exploreChildsRecursive = 1, exploreParents = 0) {
    const { result, response } = await this.requests.explore(relationId, attributes, exploreChildsRecursive, exploreParents);
    return { result, objects: result === 0 ? response!.objects! : null };
  }
  runGetVarSubstreamedRequest(objectId: number, address: number) { return this.requests.getVarSubstreamed(objectId, address); }
  async getCpuInfo(): Promise<{ result: number; cpuInfo: S7CommPlusCpuInfo | null }> {
    // Firmware 2.x can reset the socket on ASRoot or ReleaseMngmtRoot reads.
    let reply = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUProxy_Rid, 3753);
    if (reply.result !== 0) return { result: reply.result, cpuInfo: null };
    const data = reply.value instanceof ValueBlob ? reply.value.getValue() : null;
    if (!data || data.length < 51) return { result: S7Consts.errIsoInvalidPDU8, cpuInfo: null };
    const cpuInfo = new S7CommPlusCpuInfo();
    cpuInfo.cpuMlfb = decodeText(data.subarray(8, 27), 'ascii').replace(/[\0 ]+$/, '');
    cpuInfo.cpuSerial = decodeText(data.subarray(28, 44), 'ascii').replace(/[\0 ]+$/, '');
    cpuInfo.cpuFirmware = new S7CommPlusVersion(data[47], data[48], data[49], data[50]);
    reply = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUCommon_Rid, 233);
    if (reply.result === 0 && reply.value instanceof Values.ValueWString) cpuInfo.plcName = reply.value.getValue();
    else if (!this.session.isPlaintextSession) return { result: reply.result || S7Consts.errIsoInvalidPDU8, cpuInfo: null };
    if (!this.session.isPlaintextSession) {
      reply = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theASRoot_Rid, 2459);
      if (reply.result !== 0) return { result: reply.result, cpuInfo: null };
      const versions = reply.value instanceof Values.ValueUSIntArray ? reply.value.getValue() : null;
      if (!versions || versions.length < 8) return { result: S7Consts.errIsoInvalidPDU8, cpuInfo: null };
      cpuInfo.versionTia = new S7CommPlusVersion(versions[0], versions[1], versions[2], versions[3]);
      cpuInfo.version2 = new S7CommPlusVersion(versions[4], versions[5], versions[6], versions[7]);
      reply = await this.runGetVarSubstreamedRequest(Ids.ReleaseMngmtRoot_Rid, 8342);
      if (reply.result !== 0) return { result: reply.result, cpuInfo: null };
      cpuInfo.projectName = S7CommPlusMetadataService.getOptionalCpuProjectName(reply.value);
    }
    return { result: 0, cpuInfo };
  }
  static getOptionalCpuProjectName(value: PValue | null): string | null {
    if (!(value instanceof Values.ValueWStringArray)) return null;
    const versionsAndName = Values.ValueWStringArray.prototype.getValue.call(value);
    return versionsAndName != null && versionsAndName.length > 2 ? versionsAndName[2] : null;
  }
  private static findObject(objects: Iterable<PObject> | null, predicate: ((object: PObject) => boolean) | null): PObject | null {
    if (objects == null) return null;
    for (const object of objects) {
      if (requireClrReference(predicate)(object)) return object;
      const child = S7CommPlusMetadataService.findObject(PObject.prototype.getObjects.call(requireClrReference(object)), predicate);
      if (child !== null) return child;
    }
    return null;
  }
  async getCpuState(): Promise<{ result: number; cpuState: S7CommPlusCpuState | null }> {
    let reply = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUexecUnit_Rid, Ids.HWObject_DIS);
    const operatingStateValue = { value: null as PValue | null };
    let operatingState = reply.result === 0 && S7CommPlusMetadataService.tryGetStructElement(
      reply.value, Ids.AS_DIS_OperatingState, operatingStateValue)
      ? S7CommPlusMetadataService.tryGetInt32(operatingStateValue.value) : null;
    if (operatingState === null) {
      reply = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUCommon_Rid, Ids.CPUCommon_OperatingState);
      if (reply.result !== 0) return { result: reply.result, cpuState: null };
      operatingState = S7CommPlusMetadataService.tryGetInt32(reply.value);
      if (operatingState === null) return { result: S7Consts.errIsoInvalidPDU, cpuState: null };
    }
    const stateSwitch = await this.readOptionalCpuStateSwitch();
    return { result: 0, cpuState: new S7CommPlusCpuState(operatingState, S7CommPlusMetadataService.mapCpuOperatingState(operatingState),
      stateSwitch, S7CommPlusMetadataService.mapCpuStateSwitch(stateSwitch)) };
  }
  private async readOptionalCpuStateSwitch(): Promise<number | null> {
    const { result, value } = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUCommon_Rid, Ids.CPUCommon_StateSwitch2);
    return result !== 0 ? null : S7CommPlusMetadataService.tryGetInt32(value);
  }
  async getCpuCycleTime(): Promise<{ result: number; cycleTime: S7CommPlusCpuCycleTime | null }> {
    const configuredMinimum = await this.readOptionalCycleTime(Ids.CPUexecUnit_ConfiguredMinScanCycle);
    const configuredMaximum = await this.readOptionalCycleTime(Ids.CPUexecUnit_ConfiguredMaxScanCycle);
    const shortest = await this.readRequiredCycleTime(Ids.CPUexecUnit_ShortestScanCycle);
    if (shortest.result !== 0) return { result: shortest.result, cycleTime: null };
    const current = await this.readRequiredCycleTime(Ids.CPUexecUnit_CurrentScanCycle);
    if (current.result !== 0) return { result: current.result, cycleTime: null };
    const longest = await this.readRequiredCycleTime(Ids.CPUexecUnit_LongestScanCycle);
    if (longest.result !== 0) return { result: longest.result, cycleTime: null };
    return { result: 0, cycleTime: new S7CommPlusCpuCycleTime(configuredMinimum, configuredMaximum,
      shortest.milliseconds!, current.milliseconds!, longest.milliseconds!) };
  }
  async getCpuMemoryUsage(): Promise<{ result: number; memoryUsage: S7CommPlusCpuMemoryUsage | null }> {
    const areas: S7CommPlusCpuMemoryArea[] = [], firstError = { value: 0 };
    for (const [key, name, total, used] of [
      ['load', 'Load memory', Ids.CPUCommon_LoadMemoryTotal, Ids.CPUCommon_LoadMemoryUsed],
      ['work', 'Work memory', Ids.CPUCommon_WorkMemoryTotal, Ids.CPUCommon_WorkMemoryUsed],
      ['work-code', 'Work memory code', Ids.CPUCommon_WorkMemoryCodeTotal, Ids.CPUCommon_WorkMemoryCodeUsed],
      ['work-data', 'Work memory data', Ids.CPUCommon_WorkMemoryDataTotal, Ids.CPUCommon_WorkMemoryDataUsed],
      ['retain', 'Retain memory', Ids.CPUCommon_RetainMemoryTotal, Ids.CPUCommon_RetainMemoryUsed],
    ] as const) await this.readMemoryArea(areas, firstError, key, name, total, used);
    return areas.length === 0 ? { result: firstError.value || S7Consts.errIsoInvalidPDU, memoryUsage: null }
      : { result: 0, memoryUsage: new S7CommPlusCpuMemoryUsage(areas) };
  }
  private async readMemoryArea(areas: S7CommPlusCpuMemoryArea[] | null, firstError: { value: number }, key: string | null, name: string | null, totalAddress: number, usedAddress: number): Promise<void> {
    const total = await this.readOptionalMemorySize(totalAddress), used = await this.readOptionalMemorySize(usedAddress);
    if (total.result !== 0 || used.result !== 0 || total.bytes <= 0n) {
      if (firstError.value === 0) firstError.value = total.result !== 0 ? total.result : used.result;
      return;
    }
    const area = new S7CommPlusCpuMemoryArea(key, name, total.bytes, used.bytes);
    requireClrReference(areas).push(area);
  }
  private async readOptionalMemorySize(address: number): Promise<{ result: number; bytes: bigint }>;
  private async readOptionalMemorySize(address: number, bytes: { value: bigint }): Promise<number>;
  private async readOptionalMemorySize(address: number, bytes?: { value: bigint }): Promise<number | { result: number; bytes: bigint }> {
    const output = bytes ?? { value: 0n };
    output.value = 0n;
    const { result, value } = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUCommon_Rid, address & 65535);
    if (result !== 0) return bytes ? result : { result, bytes: output.value };
    const code = S7CommPlusMetadataService.tryGetInt64(value, output) ? 0 : S7Consts.errIsoInvalidPDU;
    return bytes ? code : { result: code, bytes: output.value };
  }
  private async readRequiredCycleTime(address: number): Promise<{ result: number; milliseconds: number }>;
  private async readRequiredCycleTime(address: number, milliseconds: { value: number }): Promise<number>;
  private async readRequiredCycleTime(address: number, milliseconds?: { value: number }): Promise<number | { result: number; milliseconds: number }> {
    const output = milliseconds ?? { value: 0 };
    output.value = 0;
    const { result, value } = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUexecUnit_Rid, address & 65535);
    if (result !== 0) return milliseconds ? result : { result, milliseconds: output.value };
    const code = S7CommPlusMetadataService.tryGetMilliseconds(value, output) ? 0 : S7Consts.errIsoInvalidPDU;
    return milliseconds ? code : { result: code, milliseconds: output.value };
  }
  private async readOptionalCycleTime(address: number): Promise<number | null> {
    const { result, value } = await this.runGetVarSubstreamedRequest(Ids.NativeObjects_theCPUexecUnit_Rid, address & 65535);
    if (result !== 0) return null;
    return S7CommPlusMetadataService.tryGetMilliseconds(value);
  }
  private static tryGetStructElement(value: PValue | null, elementId: number): PValue | null;
  private static tryGetStructElement(value: PValue | null, elementId: number, element: { value: PValue | null }): boolean;
  private static tryGetStructElement(value: PValue | null, elementId: number, element?: { value: PValue | null }): PValue | null | boolean {
    const output = element ?? { value: null };
    output.value = null;
    if (!(value instanceof ValueStruct)) return element ? false : null;
    try {
      output.value = ValueStruct.prototype.getStructElement.call(value, elementId >>> 0);
      return element ? true : output.value;
    }
    catch (error) {
      if (error instanceof Error && error.name === 'KeyNotFoundException') return element ? false : null;
      throw error;
    }
  }
  private static tryGetMilliseconds(value: PValue | null): number | null;
  private static tryGetMilliseconds(value: PValue | null, result: { value: number }): boolean;
  private static tryGetMilliseconds(value: PValue | null, result?: { value: number }): number | null | boolean {
    const output = result ?? { value: 0 };
    output.value = 0;
    const raw = this.tryGetDouble(value);
    if (raw === null) return result ? false : null;
    output.value = this.isFloatingPoint(value) ? raw : raw / 1000;
    return result ? true : output.value;
  }
  private static tryGetInt32(value: PValue | null): number | null;
  private static tryGetInt32(value: PValue | null, result: { value: number }): boolean;
  private static tryGetInt32(value: PValue | null, result?: { value: number }): number | null | boolean {
    const output = result ?? { value: 0 };
    output.value = 0;
    const raw = this.tryGetDouble(value);
    if (raw === null || raw < -2147483648 || raw > 2147483647) return result ? false : null;
    output.value = Number(this.convertInteger(raw, 32));
    return result ? true : output.value;
  }
  private static tryGetInt64(value: PValue | null): bigint | null;
  private static tryGetInt64(value: PValue | null, result: { value: bigint }): boolean;
  private static tryGetInt64(value: PValue | null, result?: { value: bigint }): bigint | null | boolean {
    const output = result ?? { value: 0n };
    output.value = 0n;
    const raw = this.tryGetDouble(value);
    if (raw === null || raw < -9223372036854775808 || raw > 9223372036854775807) return result ? false : null;
    output.value = this.convertInteger(raw, 64);
    return result ? true : output.value;
  }
  private static convertInteger(raw: number, bits: number): bigint {
    const overflow = (): never => {
      const error = new RangeError(bits === 32 ? 'Value was either too large or too small for an Int32.' : 'Arithmetic operation resulted in an overflow.');
      error.name = 'OverflowException'; throw error;
    };
    if (!Number.isFinite(raw)) return overflow();
    const floor = Math.floor(raw), fraction = raw - floor;
    const rounded = BigInt(fraction > 0.5 || (fraction === 0.5 && floor % 2 !== 0) ? floor + 1 : floor);
    if (rounded < -(1n << BigInt(bits - 1)) || rounded >= (1n << BigInt(bits - 1))) return overflow();
    return rounded;
  }
  private static tryGetDouble(value: PValue | null): number | null;
  private static tryGetDouble(value: PValue | null, result: { value: number }): boolean;
  private static tryGetDouble(value: PValue | null, result?: { value: number }): number | null | boolean {
    // C# binds these nonvirtual getters to the matched concrete class.
    let raw: number;
    if (value instanceof Values.ValueUSInt) raw = Number(Values.ValueUSInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueUInt) raw = Number(Values.ValueUInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueUDInt) raw = Number(Values.ValueUDInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueULInt) raw = Number(Values.ValueULInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueSInt) raw = Number(Values.ValueSInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueInt) raw = Number(Values.ValueInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueDInt) raw = Number(Values.ValueDInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueLInt) raw = Number(Values.ValueLInt.prototype.getValue.call(value));
    else if (value instanceof Values.ValueByte) raw = Number(Values.ValueByte.prototype.getValue.call(value));
    else if (value instanceof Values.ValueWord) raw = Number(Values.ValueWord.prototype.getValue.call(value));
    else if (value instanceof Values.ValueDWord) raw = Number(Values.ValueDWord.prototype.getValue.call(value));
    else if (value instanceof Values.ValueLWord) raw = Number(Values.ValueLWord.prototype.getValue.call(value));
    else if (value instanceof Values.ValueReal) raw = Number(Values.ValueReal.prototype.getValue.call(value));
    else if (value instanceof Values.ValueLReal) raw = Number(Values.ValueLReal.prototype.getValue.call(value));
    else if (value instanceof ValueTimespan) raw = Number(ValueTimespan.prototype.getValue.call(value)) / 1_000_000;
    else { if (result) result.value = 0; return result ? false : null; }
    if (result) { result.value = raw; return true; }
    return raw;
  }
  private static isFloatingPoint(value: PValue | null): boolean { return value instanceof Values.ValueReal || value instanceof Values.ValueLReal || value instanceof ValueTimespan; }
  private static mapCpuOperatingState(value: number): S7CommPlusCpuOperatingState {
    const state = S7CommPlusCpuOperatingState;
    switch (value) {
      case 0: return state.NotSupported;
      case 1: case 3: case 4: case 17: case 33: return state.Stop;
      case 5: case 8: case 9: case 18: case 20: case 37: case 40: return state.Run;
      case 6: case 35: case 38: return state.Startup;
      case 10: case 34: return state.Halt;
      case 13: return state.Defective;
      default: return state.Unknown;
    }
  }
  private static mapCpuStateSwitch(value: number | null): string | null { return value === 1 ? 'Stop' : value === 2 ? 'Run' : value === 3 ? 'MRes' : null; }
}
