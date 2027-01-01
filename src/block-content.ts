// Port of S7CommPlusClientBlockContent.cs. LGPL-3.0-or-later.
import { S7CommPlusBlockType, S7CommPlusProgrammingLanguage } from './metadata-types.js';
import { randomBytes } from 'node:crypto';
const positional = ['relationId', 'name', 'language', 'number', 'type', 'xmlLineComment', 'xmlComments', 'interfaceDescription',
  'blockBody', 'functionalObjectCode', 'functionalObjectDebugInfo', 'internalReferences', 'externalReferences',
  'functionalObjectCodeBytes', 'codeModifiedTimestampBytes', 'binaryArtifacts', 'onlineMetadata', 'networkComments', 'networkTitles'] as const;
const fields = [...positional, 'typeInformation', 'isFailsafeCompliant', 'engineeringVersion'] as const;
const referenceHashes = new WeakMap<object, number>();
const stringHashSeed = randomBytes(4).readInt32LE();
let nextReferenceHash = 1;
function valueHash(value: unknown): number {
  if (value == null) return 0;
  if (typeof value === 'number') return value | 0;
  if (typeof value === 'boolean') return Number(value);
  if (typeof value === 'string') {
    let hash = stringHashSeed;
    for (let index = 0; index < value.length; index++) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
    return hash;
  }
  const reference = value as object;
  let hash = referenceHashes.get(reference);
  if (hash === undefined) { hash = nextReferenceHash++; referenceHashes.set(reference, hash); }
  return hash;
}
export class S7CommPlusClientBlockContent {
  readonly typeInformation: string | null = null;
  readonly isFailsafeCompliant: boolean | null = null;
  readonly engineeringVersion: string | null = null;
  constructor(readonly relationId: number, readonly name: string | null, readonly language: S7CommPlusProgrammingLanguage,
    readonly number: number, readonly type: S7CommPlusBlockType, readonly xmlLineComment: string | null,
    readonly xmlComments: ReadonlyMap<number, string | null> | null, readonly interfaceDescription: string | null,
    readonly blockBody: readonly (string | null)[] | null, readonly functionalObjectCode: string | null, readonly functionalObjectDebugInfo: string | null,
    readonly internalReferences: readonly (string | null)[] | null, readonly externalReferences: readonly (string | null)[] | null,
    readonly functionalObjectCodeBytes: Buffer | null = null, readonly codeModifiedTimestampBytes: Buffer | null = null,
    readonly binaryArtifacts: ReadonlyMap<number, Buffer> | null = null, readonly onlineMetadata: ReadonlyMap<number, string | null> | null = null,
    readonly networkComments: ReadonlyMap<number, string | null> | null = null, readonly networkTitles: ReadonlyMap<number, string | null> | null = null) {}
  /** C# record copy/with: reference-valued properties are intentionally shared. */
  clone(changes: Partial<Pick<S7CommPlusClientBlockContent, typeof fields[number]>> = {}): S7CommPlusClientBlockContent {
    const values = positional.map(field => Object.hasOwn(changes, field) ? changes[field] : this[field]);
    return Object.assign(new S7CommPlusClientBlockContent(...values as ConstructorParameters<typeof S7CommPlusClientBlockContent>), {
      typeInformation: Object.hasOwn(changes, 'typeInformation') ? changes.typeInformation : this.typeInformation,
      isFailsafeCompliant: Object.hasOwn(changes, 'isFailsafeCompliant') ? changes.isFailsafeCompliant : this.isFailsafeCompliant,
      engineeringVersion: Object.hasOwn(changes, 'engineeringVersion') ? changes.engineeringVersion : this.engineeringVersion,
    });
  }
  deconstruct(): ConstructorParameters<typeof S7CommPlusClientBlockContent> {
    return positional.map(field => this[field]) as ConstructorParameters<typeof S7CommPlusClientBlockContent>;
  }
  equals(other: unknown): boolean {
    return other instanceof S7CommPlusClientBlockContent && other.constructor === this.constructor
      && fields.every(field => this[field] === other[field]);
  }
  getHashCode(): number {
    // Preserve the generated record's field-combination algorithm. Individual
    // string/type/reference hashes are process-local, as in the CLR.
    let hash = valueHash(this.constructor);
    for (const field of fields) hash = (Math.imul(hash, -1521134295) + valueHash(this[field])) | 0;
    return hash;
  }
  toString(): string {
    const describe = (field: typeof fields[number]): string => {
      const value = this[field];
      if (value == null) return '';
      if (typeof value === 'boolean') return value ? 'True' : 'False';
      if (field === 'language') return S7CommPlusProgrammingLanguage[value as number] ?? String(value);
      if (field === 'type') return S7CommPlusBlockType[value as number] ?? String(value);
      if (field === 'functionalObjectCodeBytes' || field === 'codeModifiedTimestampBytes') return 'System.Byte[]';
      if (field === 'blockBody' || field === 'internalReferences' || field === 'externalReferences') return 'System.Collections.Generic.List`1[System.String]';
      if (field === 'binaryArtifacts') return 'System.Collections.Generic.Dictionary`2[System.UInt32,System.Byte[]]';
      if (value instanceof Map) return 'System.Collections.Generic.Dictionary`2[System.UInt32,System.String]';
      return String(value);
    };
    return 'S7CommPlusClientBlockContent { ' + fields.map(field => field[0].toUpperCase() + field.slice(1) + ' = ' + describe(field)).join(', ') + ' }';
  }
}
