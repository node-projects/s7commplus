// Generated from Core/POffsetInfoType.cs by scripts/generate-offsets.mjs.
// Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, ProtocolError } from '../binary.js';
import { S7p, type S7pReference } from './s7p.js';
import { registerClrInterface } from '../internal/clr-interface.js';
import { readClrArrayElement } from '../internal/clr-array.js';
import { EOL } from 'node:os';
export const offsetInfoTypeRelationInterface = Symbol('IOffsetInfoType_Relation');
export const offsetInfoType1DimInterface = Symbol('IOffsetInfoType_1Dim');
export const offsetInfoTypeMDimInterface = Symbol('IOffsetInfoType_MDim');
export interface IOffsetInfoTypeRelation {
    readonly [offsetInfoTypeRelationInterface]: true;
    getRelationId(): number;
}
export interface IOffsetInfoType1Dim {
    readonly [offsetInfoType1DimInterface]: true;
    getArrayLowerBounds(): number;
    getArrayElementCount(): number;
}
export interface IOffsetInfoTypeMDim {
    readonly [offsetInfoTypeMDimInterface]: true;
    getArrayLowerBounds(): number;
    getArrayElementCount(): number;
    getMdimArrayLowerBounds(): number[];
    getMdimArrayElementCount(): number[];
}
export enum OffsetInfoType {
    FbArray = 0,
    StructElemStd = 1,
    StructElemString = 2,
    StructElemArray1Dim = 3,
    StructElemArrayMDim = 4,
    StructElemStruct = 5,
    StructElemStruct1Dim = 6,
    StructElemStructMDim = 7,
    Std = 8,
    String = 9,
    Array1Dim = 10,
    ArrayMDim = 11,
    Struct = 12,
    Struct1Dim = 13,
    StructMDim = 14,
    FbSfb = 15
}
export abstract class POffsetInfoType {
    static readonly OffsetInfoType = OffsetInfoType;
    optimizedAddress = 0;
    nonoptimizedAddress = 0;
    #structMemberArray = false;
    protected get isStructMemberArray(): boolean { return this.#structMemberArray; }
    maxStringLength(): number { return 0; }
    abstract hasRelation(): boolean;
    abstract is1Dim(): boolean;
    abstract isMDim(): boolean;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoType | null {
        const recordType = offsetInfoType;
        switch (recordType) {
            case OffsetInfoType.FbArray:
                return POffsetInfoTypeFbArray.deserialize(buffer, length);
            case OffsetInfoType.StructElemStd:
            case OffsetInfoType.Std:
                return POffsetInfoTypeStd.deserialize(buffer, offsetInfoType, length);
            case OffsetInfoType.StructElemString:
            case OffsetInfoType.String:
                return POffsetInfoTypeString.deserialize(buffer, length);
            case OffsetInfoType.StructElemArray1Dim:
            case OffsetInfoType.Array1Dim:
                const array1Dim = POffsetInfoTypeArray1Dim.deserialize(buffer, length);
                array1Dim.#structMemberArray = recordType === OffsetInfoType.StructElemArray1Dim;
                return array1Dim;
            case OffsetInfoType.StructElemArrayMDim:
            case OffsetInfoType.ArrayMDim:
                const arrayMDim = POffsetInfoTypeArrayMDim.deserialize(buffer, length);
                arrayMDim.#structMemberArray = recordType === OffsetInfoType.StructElemArrayMDim;
                return arrayMDim;
            case OffsetInfoType.StructElemStruct:
            case OffsetInfoType.Struct:
                return POffsetInfoTypeStruct.deserialize(buffer, length);
            case OffsetInfoType.StructElemStruct1Dim:
            case OffsetInfoType.Struct1Dim:
                return POffsetInfoTypeStruct1Dim.deserialize(buffer, length);
            case OffsetInfoType.StructElemStructMDim:
            case OffsetInfoType.StructMDim:
                return POffsetInfoTypeStructMDim.deserialize(buffer, length);
            case OffsetInfoType.FbSfb:
                return POffsetInfoTypeFbSfb.deserialize(buffer, length);
        }
        if (length)
            length.value = 0;
        return null;
    }
}
export class POffsetInfoTypeFbSfb extends POffsetInfoType implements IOffsetInfoTypeRelation {
    get [offsetInfoTypeRelationInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    relationId = 0;
    info4 = 0;
    info5 = 0;
    info6 = 0;
    info7 = 0;
    retainSectionOffset = 0;
    volatileSectionOffset = 0;
    hasRelation(): boolean { return true; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return false; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeFbSfb;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeFbSfb;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeFbSfb {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeFbSfb();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.relationId = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info4 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info5 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info6 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info7 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.retainSectionOffset = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.volatileSectionOffset = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getRelationId(): number { return this.relationId; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_FbSfb>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<RelationId>" + this.relationId.toString() + "</RelationId>" + EOL;
        s += "<Info4>" + this.info4.toString() + "</Info4>" + EOL;
        s += "<Info5>" + this.info5.toString() + "</Info5>" + EOL;
        s += "<Info6>" + this.info6.toString() + "</Info6>" + EOL;
        s += "<Info7>" + this.info7.toString() + "</Info7>" + EOL;
        s += "<RetainSectionOffset>" + this.retainSectionOffset.toString() + "</RetainSectionOffset>" + EOL;
        s += "<VolatileSectionOffset>" + this.volatileSectionOffset.toString() + "</VolatileSectionOffset>" + EOL;
        s += "</POffsetInfoType_FbSfb>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeFbSfb.prototype, offsetInfoTypeRelationInterface, ["getRelationId"]);
export class POffsetInfoTypeStructMDim extends POffsetInfoType implements IOffsetInfoTypeRelation, IOffsetInfoTypeMDim {
    get [offsetInfoTypeRelationInterface](): true { return true; }
    get [offsetInfoTypeMDimInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    arrayLowerBounds = 0;
    arrayElementCount = 0;
    mdimArrayLowerBounds: number[] = Array(6).fill(0);
    mdimArrayElementCount: number[] = Array(6).fill(0);
    nonoptimizedStructSize = 0;
    optimizedStructSize = 0;
    relationId = 0;
    structInfo4 = 0;
    structInfo5 = 0;
    structInfo6 = 0;
    structInfo7 = 0;
    hasRelation(): boolean { return true; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return true; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeStructMDim;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeStructMDim;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeStructMDim {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeStructMDim();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeInt32LE(buffer);
            oi.arrayLowerBounds = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.arrayElementCount = decoded.value;
            ret += decoded.length;
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeInt32LE(buffer);
                oi.mdimArrayLowerBounds[d] = decoded.value;
                ret += decoded.length;
            }
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeUInt32LE(buffer);
                oi.mdimArrayElementCount[d] = decoded.value;
                ret += decoded.length;
            }
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedStructSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedStructSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.relationId = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo4 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo5 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo6 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo7 = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getRelationId(): number { return this.relationId; }
    getArrayLowerBounds(): number { return this.arrayLowerBounds; }
    getArrayElementCount(): number { return this.arrayElementCount; }
    getMdimArrayLowerBounds(): number[] { return this.mdimArrayLowerBounds; }
    getMdimArrayElementCount(): number[] { return this.mdimArrayElementCount; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_StructMDim>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<ArrayLowerBounds>" + this.arrayLowerBounds.toString() + "</ArrayLowerBounds>" + EOL;
        s += "<ArrayElementCount>" + this.arrayElementCount.toString() + "</ArrayElementCount>" + EOL;
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayLowerBounds[" + d + "]>" + this.mdimArrayLowerBounds[d].toString() + "</MdimArrayLowerBounds[" + d + "]>" + EOL;
        }
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayElementCount[" + d + "]>" + this.mdimArrayElementCount[d].toString() + "</MdimArrayElementCount[" + d + "]>" + EOL;
        }
        s += "<OptimizedStructSize>" + this.optimizedStructSize.toString() + "</OptimizedStructSize>" + EOL;
        s += "<NonoptimizedStructSize>" + this.nonoptimizedStructSize.toString() + "</NonoptimizedStructSize>" + EOL;
        s += "<RelationId>" + this.relationId.toString() + "</RelationId>" + EOL;
        s += "<StructInfo4>" + this.structInfo4.toString() + "</StructInfo4>" + EOL;
        s += "<StructInfo5>" + this.structInfo5.toString() + "</StructInfo5>" + EOL;
        s += "<StructInfo6>" + this.structInfo6.toString() + "</StructInfo6>" + EOL;
        s += "<StructInfo7>" + this.structInfo7.toString() + "</StructInfo7>" + EOL;
        s += "</POffsetInfoType_StructMDim>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeStructMDim.prototype, offsetInfoTypeRelationInterface, ["getRelationId"]);
registerClrInterface(POffsetInfoTypeStructMDim.prototype, offsetInfoTypeMDimInterface, ["getArrayLowerBounds", "getArrayElementCount", "getMdimArrayLowerBounds", "getMdimArrayElementCount"]);
export class POffsetInfoTypeStruct1Dim extends POffsetInfoType implements IOffsetInfoTypeRelation, IOffsetInfoType1Dim {
    get [offsetInfoTypeRelationInterface](): true { return true; }
    get [offsetInfoType1DimInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    arrayLowerBounds = 0;
    arrayElementCount = 0;
    nonoptimizedStructSize = 0;
    optimizedStructSize = 0;
    relationId = 0;
    structInfo4 = 0;
    structInfo5 = 0;
    structInfo6 = 0;
    structInfo7 = 0;
    hasRelation(): boolean { return true; }
    is1Dim(): boolean { return true; }
    isMDim(): boolean { return false; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeStruct1Dim;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeStruct1Dim;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeStruct1Dim {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeStruct1Dim();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeInt32LE(buffer);
            oi.arrayLowerBounds = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.arrayElementCount = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedStructSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedStructSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.relationId = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo4 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo5 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo6 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo7 = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getRelationId(): number { return this.relationId; }
    getArrayLowerBounds(): number { return this.arrayLowerBounds; }
    getArrayElementCount(): number { return this.arrayElementCount; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_Struct1Dim>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<ArrayLowerBounds>" + this.arrayLowerBounds.toString() + "</ArrayLowerBounds>" + EOL;
        s += "<ArrayElementCount>" + this.arrayElementCount.toString() + "</ArrayElementCount>" + EOL;
        s += "<OptimizedStructSize>" + this.optimizedStructSize.toString() + "</OptimizedStructSize>" + EOL;
        s += "<NonoptimizedStructSize>" + this.nonoptimizedStructSize.toString() + "</NonoptimizedStructSize>" + EOL;
        s += "<RelationId>" + this.relationId.toString() + "</RelationId>" + EOL;
        s += "<StructInfo4>" + this.structInfo4.toString() + "</StructInfo4>" + EOL;
        s += "<StructInfo5>" + this.structInfo5.toString() + "</StructInfo5>" + EOL;
        s += "<StructInfo6>" + this.structInfo6.toString() + "</StructInfo6>" + EOL;
        s += "<StructInfo7>" + this.structInfo7.toString() + "</StructInfo7>" + EOL;
        s += "</POffsetInfoType_Struct1Dim>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeStruct1Dim.prototype, offsetInfoTypeRelationInterface, ["getRelationId"]);
registerClrInterface(POffsetInfoTypeStruct1Dim.prototype, offsetInfoType1DimInterface, ["getArrayLowerBounds", "getArrayElementCount"]);
export class POffsetInfoTypeStruct extends POffsetInfoType implements IOffsetInfoTypeRelation {
    get [offsetInfoTypeRelationInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    relationId = 0;
    structInfo4 = 0;
    structInfo5 = 0;
    structInfo6 = 0;
    structInfo7 = 0;
    hasRelation(): boolean { return true; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return false; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeStruct;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeStruct;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeStruct {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeStruct();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.relationId = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo4 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo5 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo6 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.structInfo7 = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getRelationId(): number { return this.relationId; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_Struct>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<RelationId>" + this.relationId.toString() + "</RelationId>" + EOL;
        s += "<StructInfo4>" + this.structInfo4.toString() + "</StructInfo4>" + EOL;
        s += "<StructInfo5>" + this.structInfo5.toString() + "</StructInfo5>" + EOL;
        s += "<StructInfo6>" + this.structInfo6.toString() + "</StructInfo6>" + EOL;
        s += "<StructInfo7>" + this.structInfo7.toString() + "</StructInfo7>" + EOL;
        s += "</POffsetInfoType_Struct>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeStruct.prototype, offsetInfoTypeRelationInterface, ["getRelationId"]);
export class POffsetInfoTypeArrayMDim extends POffsetInfoType implements IOffsetInfoTypeMDim {
    get [offsetInfoTypeMDimInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    arrayLowerBounds = 0;
    arrayElementCount = 0;
    mdimArrayLowerBounds: number[] = Array(6).fill(0);
    mdimArrayElementCount: number[] = Array(6).fill(0);
    hasRelation(): boolean { return false; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return true; }
    override maxStringLength(): number { return this.isStructMemberArray ? this.unspecifiedOffsetinfo2 : this.unspecifiedOffsetinfo1; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeArrayMDim;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeArrayMDim;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeArrayMDim {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeArrayMDim();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeInt32LE(buffer);
            oi.arrayLowerBounds = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.arrayElementCount = decoded.value;
            ret += decoded.length;
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeInt32LE(buffer);
                oi.mdimArrayLowerBounds[d] = decoded.value;
                ret += decoded.length;
            }
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeUInt32LE(buffer);
                oi.mdimArrayElementCount[d] = decoded.value;
                ret += decoded.length;
            }
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getArrayLowerBounds(): number { return this.arrayLowerBounds; }
    getArrayElementCount(): number { return this.arrayElementCount; }
    getMdimArrayLowerBounds(): number[] { return this.mdimArrayLowerBounds; }
    getMdimArrayElementCount(): number[] { return this.mdimArrayElementCount; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_ArrayMDim>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<ArrayLowerBounds>" + this.arrayLowerBounds.toString() + "</ArrayLowerBounds>" + EOL;
        s += "<ArrayElementCount>" + this.arrayElementCount.toString() + "</ArrayElementCount>" + EOL;
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayLowerBounds[" + d + "]>" + this.mdimArrayLowerBounds[d].toString() + "</MdimArrayLowerBounds[" + d + "]>" + EOL;
        }
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayElementCount[" + d + "]>" + this.mdimArrayElementCount[d].toString() + "</MdimArrayElementCount[" + d + "]>" + EOL;
        }
        s += "</POffsetInfoType_ArrayMDim>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeArrayMDim.prototype, offsetInfoTypeMDimInterface, ["getArrayLowerBounds", "getArrayElementCount", "getMdimArrayLowerBounds", "getMdimArrayElementCount"]);
export class POffsetInfoTypeArray1Dim extends POffsetInfoType implements IOffsetInfoType1Dim {
    get [offsetInfoType1DimInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    arrayLowerBounds = 0;
    arrayElementCount = 0;
    hasRelation(): boolean { return false; }
    is1Dim(): boolean { return true; }
    isMDim(): boolean { return false; }
    override maxStringLength(): number { return this.isStructMemberArray ? this.unspecifiedOffsetinfo2 : this.unspecifiedOffsetinfo1; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeArray1Dim;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeArray1Dim;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeArray1Dim {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeArray1Dim();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeInt32LE(buffer);
            oi.arrayLowerBounds = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.arrayElementCount = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getArrayLowerBounds(): number { return this.arrayLowerBounds; }
    getArrayElementCount(): number { return this.arrayElementCount; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_Array1Dim>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<ArrayLowerBounds>" + this.arrayLowerBounds.toString() + "</ArrayLowerBounds>" + EOL;
        s += "<ArrayElementCount>" + this.arrayElementCount.toString() + "</ArrayElementCount>" + EOL;
        s += "</POffsetInfoType_Array1Dim>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeArray1Dim.prototype, offsetInfoType1DimInterface, ["getArrayLowerBounds", "getArrayElementCount"]);
export class POffsetInfoTypeString extends POffsetInfoType {
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    hasRelation(): boolean { return false; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return false; }
    override maxStringLength(): number { return Math.min(this.unspecifiedOffsetinfo1, this.unspecifiedOffsetinfo2); }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeString;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeString;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeString {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeString();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_String>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "</POffsetInfoType_String>" + EOL;
        return s;
    }
}
export class POffsetInfoTypeStd extends POffsetInfoType {
    hasRelation(): boolean { return false; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return false; }
    static deserialize(buffer: Reader, offsetInfoType?: number, length?: S7pReference<number>): POffsetInfoTypeStd;
    static deserialize(buffer: Reader, length: S7pReference<number>, offsetInfoType: number): POffsetInfoTypeStd;
    static deserialize(buffer: Reader, typeOrLength: number | S7pReference<number> = OffsetInfoType.Std, lengthOrType?: S7pReference<number> | number): POffsetInfoTypeStd {
        const offsetInfoType = typeof typeOrLength === 'number' ? typeOrLength : typeof lengthOrType === 'number' ? lengthOrType : OffsetInfoType.Std;
        const length = typeof typeOrLength === 'number' ? (typeof lengthOrType === 'object' ? lengthOrType : undefined) : typeOrLength;
        let ret = 0;
        const oi = new POffsetInfoTypeStd();
        // The order of addresses is swapped between old Std (8) and new (1) offsetinfotype.
        let v: number;
        if (offsetInfoType == OffsetInfoType.Std) {
            {
                const decoded = S7p.decodeUInt16LE(buffer);
                v = decoded.value;
                ret += decoded.length;
            }
            oi.optimizedAddress = v;
            {
                const decoded = S7p.decodeUInt16LE(buffer);
                v = decoded.value;
                ret += decoded.length;
            }
            oi.nonoptimizedAddress = v;
        }
        else {
            {
                const decoded = S7p.decodeUInt16LE(buffer);
                v = decoded.value;
                ret += decoded.length;
            }
            oi.nonoptimizedAddress = v;
            {
                const decoded = S7p.decodeUInt16LE(buffer);
                v = decoded.value;
                ret += decoded.length;
            }
            oi.optimizedAddress = v;
        }
        if (length)
            length.value = ret;
        return oi;
    }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_Std>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "</POffsetInfoType_Std>" + EOL;
        return s;
    }
}
export class POffsetInfoTypeFbArray extends POffsetInfoType implements IOffsetInfoTypeRelation, IOffsetInfoTypeMDim {
    get [offsetInfoTypeRelationInterface](): true { return true; }
    get [offsetInfoTypeMDimInterface](): true { return true; }
    unspecifiedOffsetinfo1 = 0;
    unspecifiedOffsetinfo2 = 0;
    relationId = 0;
    info4 = 0;
    info5 = 0;
    info6 = 0;
    info7 = 0;
    retainSectionOffset = 0;
    volatileSectionOffset = 0;
    arrayElementCount = 0;
    classicSectionSize = 0;
    retainSectionSize = 0;
    volatileSectionSize = 0;
    mdimArrayLowerBounds: number[] = Array(6).fill(0);
    mdimArrayElementCount: number[] = Array(6).fill(0);
    hasRelation(): boolean { return true; }
    is1Dim(): boolean { return false; }
    isMDim(): boolean { return true; }
    static deserialize(buffer: Reader, length?: S7pReference<number>): POffsetInfoTypeFbArray;
    static deserialize(buffer: Reader, offsetInfoType: number, length?: S7pReference<number>): POffsetInfoTypeFbArray;
    static deserialize(buffer: Reader, lengthOrType?: S7pReference<number> | number, inheritedLength?: S7pReference<number>): POffsetInfoTypeFbArray {
        const length = typeof lengthOrType === 'number' ? inheritedLength : lengthOrType;
        let ret = 0;
        const oi = new POffsetInfoTypeFbArray();
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo1 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt16LE(buffer);
            oi.unspecifiedOffsetinfo2 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.optimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.nonoptimizedAddress = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.relationId = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info4 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info5 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info6 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.info7 = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.retainSectionOffset = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.volatileSectionOffset = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.arrayElementCount = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.classicSectionSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.retainSectionSize = decoded.value;
            ret += decoded.length;
        }
        {
            const decoded = S7p.decodeUInt32LE(buffer);
            oi.volatileSectionSize = decoded.value;
            ret += decoded.length;
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeInt32LE(buffer);
                oi.mdimArrayLowerBounds[d] = decoded.value;
                ret += decoded.length;
            }
        }
        for (let d = 0; d < 6; d++) {
            {
                const decoded = S7p.decodeUInt32LE(buffer);
                oi.mdimArrayElementCount[d] = decoded.value;
                ret += decoded.length;
            }
        }
        if (length)
            length.value = ret;
        return oi;
    }
    getRelationId(): number { return this.relationId; }
    getArrayLowerBounds(): number { return readClrArrayElement(this.mdimArrayLowerBounds, 0); }
    getArrayElementCount(): number { return this.arrayElementCount; }
    getMdimArrayLowerBounds(): number[] { return this.mdimArrayLowerBounds; }
    getMdimArrayElementCount(): number[] { return this.mdimArrayElementCount; }
    toString(): string {
        let s = "";
        s += "<POffsetInfoType_FbArray>" + EOL;
        s += "<UnspecifiedOffsetinfo1>" + this.unspecifiedOffsetinfo1.toString() + "</UnspecifiedOffsetinfo1>" + EOL;
        s += "<UnspecifiedOffsetinfo2>" + this.unspecifiedOffsetinfo2.toString() + "</UnspecifiedOffsetinfo2>" + EOL;
        s += "<OptimizedAddress>" + this.optimizedAddress.toString() + "</OptimizedAddress>" + EOL;
        s += "<NonoptimizedAddress>" + this.nonoptimizedAddress.toString() + "</NonoptimizedAddress>" + EOL;
        s += "<RelationId>" + this.relationId.toString() + "</RelationId>" + EOL;
        s += "<Info4>" + this.info4.toString() + "</Info4>" + EOL;
        s += "<Info5>" + this.info5.toString() + "</Info5>" + EOL;
        s += "<Info6>" + this.info6.toString() + "</Info6>" + EOL;
        s += "<Info7>" + this.info7.toString() + "</Info7>" + EOL;
        s += "<RetainSectionOffset>" + this.retainSectionOffset.toString() + "</RetainSectionOffset>" + EOL;
        s += "<VolatileSectionOffset>" + this.volatileSectionOffset.toString() + "</VolatileSectionOffset>" + EOL;
        s += "<ClassicSectionSize>" + this.classicSectionSize.toString() + "</ClassicSectionSize>" + EOL;
        s += "<RetainSectionSize>" + this.retainSectionSize.toString() + "</RetainSectionSize>" + EOL;
        s += "<VolatileSectionSize>" + this.volatileSectionSize.toString() + "</VolatileSectionSize>" + EOL;
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayLowerBounds[" + d + "]>" + this.mdimArrayLowerBounds[d].toString() + "</MdimArrayLowerBounds[" + d + "]>" + EOL;
        }
        for (let d = 0; d < 6; d++) {
            s += "<MdimArrayElementCount[" + d + "]>" + this.mdimArrayElementCount[d].toString() + "</MdimArrayElementCount[" + d + "]>" + EOL;
        }
        s += "</POffsetInfoType_FbArray>" + EOL;
        return s;
    }
}
registerClrInterface(POffsetInfoTypeFbArray.prototype, offsetInfoTypeRelationInterface, ["getRelationId"]);
registerClrInterface(POffsetInfoTypeFbArray.prototype, offsetInfoTypeMDimInterface, ["getArrayLowerBounds", "getArrayElementCount", "getMdimArrayLowerBounds", "getMdimArrayElementCount"]);
