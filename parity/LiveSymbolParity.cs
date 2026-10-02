using System.Reflection;
using System.Runtime.CompilerServices;
using S7CommPlusDriver;

internal static class LiveSymbolParity
{
    internal static IEnumerable<object> Generate()
    {
        var type = new PObject(1, 0, 0) { VarnameList = new PVarnameList { Names = new List<string> { "Scalar.Dot", "Array", "Bits", "Nested" } },
            VartypeList = new PVartypeList { Elements = new List<PVartypeListElement> {
                new() { LID = 1, Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT, OffsetInfoType = new POffsetInfoType_Std() },
                new() { LID = 2, Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT, OffsetInfoType = new POffsetInfoType_Array1Dim { ArrayLowerBounds = -2, ArrayElementCount = 4 } },
                new() { LID = 3, Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, OffsetInfoType = new POffsetInfoType_ArrayMDim {
                    ArrayElementCount = 10, MdimArrayElementCount = new uint[] { 5, 2, 0, 0, 0, 0 }, MdimArrayLowerBounds = new int[] { 5, -2, 0, 0, 0, 0 } } },
                new() { LID = 4, Softdatatype = 0, OffsetInfoType = new POffsetInfoType_Struct { RelationId = 2 } }
            } } };
        var nested = new PObject(2, 0, 0) { VarnameList = new PVarnameList { Names = new List<string> { "Value" } },
            VartypeList = new PVartypeList { Elements = new List<PVartypeListElement> { new() { LID = 7,
                Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT, OffsetInfoType = new POffsetInfoType_Std() } } } };
        foreach (var symbol in new[] { "\"DB.Dot\".\"Scalar.Dot\"", "\"DB.Dot\".Array", "\"DB.Dot\".Array[-2]", "\"DB.Dot\".Array[1]",
            "\"DB.Dot\".Array[2]", "\"DB.Dot\".Array[-3]", "\"DB.Dot\".Array[+1]", "\"DB.Dot\".Array[2147483648]",
            "\"DB.Dot\".Bits", "\"DB.Dot\".Bits[-1,9]", "\"DB.Dot\".Bits[ -1, 6 ]", "\"DB.Dot\".Bits[0,5]",
            "\"DB.Dot\".Bits[-2]", "\"DB.Dot\".Nested.Value", "\"DB.Dot\".Nested", "\"DB.Dot\".Absent", "\"DB.Dot", "\"Scalar.Dot\"" })
        {
            var session = (S7CommPlusProtocolSession)RuntimeHelpers.GetUninitializedObject(typeof(S7CommPlusProtocolSession));
            var types = new List<PObject> { type, nested };
            foreach (var area in new uint[] { 0x90030000, 0x90020000, 0x90010000, 0x90050000, 0x90060000 })
                types.Add(new PObject(area, 0, 0) { VarnameList = type.VarnameList, VartypeList = type.VartypeList });
            typeof(S7CommPlusProtocolSession).GetField("typeInfoList", BindingFlags.Instance | BindingFlags.NonPublic).SetValue(session, types);
            typeof(S7CommPlusProtocolSession).GetField("dbInfoList", BindingFlags.Instance | BindingFlags.NonPublic).SetValue(session,
                new List<S7CommPlusProtocolSession.DatablockInfo> { new() { db_name = "DB.Dot", db_number = 1, db_block_relid = 0x8a0e0001, db_block_ti_relid = 1 } });
            object result;
            try { var tag = session.getPlcTagBySymbol(symbol); result = new { className = tag?.GetType().Name, address = tag?.Address.GetAccessString(),
                crc = tag?.Address.SymbolCrc, elements = tag?.AggregateElements.Select(e => e.Address.GetAccessString()).ToArray(), error = (string)null }; }
            catch (Exception e) { result = new { error = e.GetType().Name }; }
            yield return new { kind = "liveSymbol", symbol, result };
        }
    }
}
