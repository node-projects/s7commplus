// Generated from ClientApi/PlcTags.cs. LGPL-3.0-or-later.
import { PlcTagOperations } from './plc-tag-operations.js';
import { Softdatatype } from '../constants.js';
import { ItemAddress } from '../address.js';
import { PlcTag } from './plc-tag.js';
import * as Primitive from './primitive-plc-tags.js';
import * as Special from './special-plc-tags.js';
import * as Time from './time-plc-tags.js';
import * as DateTags from './date-plc-tags.js';
import * as Strings from './string-plc-tags.js';
const Tags = { ...Primitive, ...Special, ...Time, ...DateTags, ...Strings };

export class PlcTags extends PlcTagOperations {
  static tagFactory(name: string, address: ItemAddress, softdatatype: number, is1Dim = false, maxStringLength = 0): PlcTag | null {
    switch (softdatatype) {
      case Softdatatype.S7COMMP_SOFTDATATYPE_BOOL:
      if (is1Dim)
        return new Tags.PlcTagBoolArray(name, address, softdatatype);
        return new Tags.PlcTagBool(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_BYTE:
      if (is1Dim)
        return new Tags.PlcTagByteArray(name, address, softdatatype);
        return new Tags.PlcTagByte(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_CHAR:
        return new Tags.PlcTagChar(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_WORD:
      if (is1Dim)
        return new Tags.PlcTagWordArray(name, address, softdatatype);
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_INT:
      if (is1Dim)
        return new Tags.PlcTagIntArray(name, address, softdatatype);
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DWORD:
      if (is1Dim)
        return new Tags.PlcTagDWordArray(name, address, softdatatype);
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DINT:
      if (is1Dim)
        return new Tags.PlcTagDIntArray(name, address, softdatatype);
        return new Tags.PlcTagDInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_REAL:
      if (is1Dim)
        return new Tags.PlcTagRealArray(name, address, softdatatype);
        return new Tags.PlcTagReal(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DATE:
        return new Tags.PlcTagDate(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_TIMEOFDAY:
        return new Tags.PlcTagTimeOfDay(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_TIME:
        return new Tags.PlcTagTime(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_S5TIME:
        return new Tags.PlcTagS5Time(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DATEANDTIME:
      if (is1Dim)
        return new Tags.PlcTagDateAndTimeArray(name, address, softdatatype);
        return new Tags.PlcTagDateAndTime(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_STRING:
      const stringMaxLength = Number.isInteger(maxStringLength) && maxStringLength > 0 && maxStringLength <= 255 ? maxStringLength : 254;
      if (is1Dim)
        return new Tags.PlcTagStringArray(name, address, softdatatype, stringMaxLength);
        return new Tags.PlcTagString(name, address, softdatatype, stringMaxLength);
      case Softdatatype.S7COMMP_SOFTDATATYPE_POINTER:
        return new Tags.PlcTagPointer(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_ANY:
        return new Tags.PlcTagAny(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_BLOCKFB:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_BLOCKFC:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT:
      case Softdatatype.S7COMMP_SOFTDATATYPE_BLOCKUDT:
        return new Tags.PlcTagStruct(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_COUNTER:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_TIMER:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL:
      if (is1Dim)
        return new Tags.PlcTagBoolArray(name, address, softdatatype);
        return new Tags.PlcTagBool(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LREAL:
        return new Tags.PlcTagLReal(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_ULINT:
        return new Tags.PlcTagULInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LINT:
        return new Tags.PlcTagLInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LWORD:
        return new Tags.PlcTagLWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_USINT:
      if (is1Dim)
        return new Tags.PlcTagUSIntArray(name, address, softdatatype);
        return new Tags.PlcTagUSInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_UINT:
      if (is1Dim)
        return new Tags.PlcTagUIntArray(name, address, softdatatype);
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_UDINT:
      if (is1Dim)
        return new Tags.PlcTagUDIntArray(name, address, softdatatype);
        return new Tags.PlcTagUDInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_SINT:
      if (is1Dim)
        return new Tags.PlcTagSIntArray(name, address, softdatatype);
        return new Tags.PlcTagSInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_WCHAR:
        return new Tags.PlcTagWChar(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_WSTRING:
      const wstringMaxLength = Number.isInteger(maxStringLength) && maxStringLength > 0 && maxStringLength <= 65535 ? maxStringLength : 254;
        return new Tags.PlcTagWString(name, address, softdatatype, wstringMaxLength);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LTIME:
        return new Tags.PlcTagLTime(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LTOD:
        return new Tags.PlcTagLTOD(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_LDT:
        return new Tags.PlcTagLDT(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DTL:
      if (is1Dim)
        return new Tags.PlcTagDTLArray(name, address, softdatatype);
        return new Tags.PlcTagDTL(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_REMOTE:
        return new Tags.PlcTagAny(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMIDENT:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTANY:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTATT:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMAID:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_AOMLINK:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_EVENTHWINT:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWANY:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIOSYSTEM:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDPMASTER:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDEVICE:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWDPSLAVE:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIO:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWMODULE:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWSUBMODULE:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWHSC:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWPWM:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWPTO:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWINTERFACE:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_HWIEPORT:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBANY:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBDELAY:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBTOD:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBCYCLIC:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBATT:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNANY:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNPRG:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNOUC:
        return new Tags.PlcTagWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_CONNRID:
        return new Tags.PlcTagDWord(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_PORT:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_RTM:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_PIP:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBPCYCLE:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBHWINT:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBDIAG:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBTIMEERROR:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_OBSTARTUP:
        return new Tags.PlcTagInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBANY:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBWWW:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      case Softdatatype.S7COMMP_SOFTDATATYPE_DBDYN:
        return new Tags.PlcTagUInt(name, address, softdatatype);
      default: return null;
    }
  }
}
