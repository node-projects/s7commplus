using System.Reflection;
using S7CommPlusDriver;

internal static class BrowserParity
{
    private static Dictionary<string, object> Fields(object value) => value.GetType()
        .GetFields(BindingFlags.Public | BindingFlags.Instance)
        .ToDictionary(f => char.ToLowerInvariant(f.Name[0]) + f.Name.Substring(1), f => f.GetValue(value));

    private static PObject Container(uint id, params (string name, uint datatype, POffsetInfoType offset)[] members)
    {
        var result = new PObject(id, 0, 0) { VartypeList = new PVartypeList { Elements = new List<PVartypeListElement>() },
            VarnameList = new PVarnameList { Names = new List<string>() } };
        result.AddAttribute(Ids.TI_TComSize, new ValueUDInt(20));
        uint lid = 1;
        foreach (var member in members)
        {
            result.VarnameList.Names.Add(member.name);
            result.VartypeList.Elements.Add(new PVartypeListElement {
                LID = lid++, Softdatatype = member.datatype, OffsetInfoType = member.offset,
                AttributeFlags = 0x0a83, BitoffsetinfoFlags = 0x59
            });
        }
        return result;
    }
    private static object Snapshot(PObject o) => new {
        relationId = o.RelationId, size = ((ValueUDInt)o.GetAttribute(Ids.TI_TComSize)).GetValue(),
        names = o.VarnameList.Names,
        elements = o.VartypeList.Elements.Select(e => new {
            lid = e.LID, softdatatype = e.Softdatatype, attributeFlags = e.AttributeFlags,
            bitoffsetinfoFlags = e.BitoffsetinfoFlags,
            offsetType = e.OffsetInfoType.GetType().Name.Replace("_", ""), offset = Fields(e.OffsetInfoType)
        })
    };
    private static object Run(string name, List<PObject> objects, bool expand)
    {
        var browser = new Browser(expand);
        browser.SetTypeInfoContainerObjects(objects);
        browser.AddBlockNode(eNodeType.Root, "DB測試", 0x8a0e0001, 1);
        browser.BuildTree(); browser.BuildFlatList();
        return new { kind = "browser", input = name, expand, objects = objects.Select(Snapshot),
            expected = browser.GetVarInfoList().Select(info => new {
                info.Name, info.AccessSequence, info.SymbolCrc, info.Softdatatype, info.OptAddress,
                info.OptBitoffset, info.NonOptAddress, info.NonOptBitoffset, info.HmiVisible,
                info.HmiAccessible, info.ArrayElementCount, info.MaxStringLength,
                ArrayDimensions = info.ArrayDimensions.Select(d => new { d.LowerBound, d.ElementCount, d.UpperBound }),
                info.ContainsIndexedArray,
                SymbolCrcPath = info.SymbolCrcPath.Select(p => new { p.MemberName, p.Softdatatype,
                    p.IsArray, p.ElementSoftdatatype, p.LowerBound })
            }) };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var field in typeof(Softdatatype).GetFields(BindingFlags.Public | BindingFlags.Static))
        {
            if (!field.IsLiteral || field.FieldType != typeof(uint)) continue;
            var datatype = (uint)field.GetValue(null);
            foreach (var expand in new[] { false, true })
            {
                yield return Run(field.Name, new List<PObject> { Container(1,
                    ("Scalar", datatype, new POffsetInfoType_Std { OptimizedAddress = 4, NonoptimizedAddress = 8 }),
                    ("Array", datatype, new POffsetInfoType_Array1Dim { ArrayLowerBounds = -2, ArrayElementCount = 4,
                        OptimizedAddress = 20, NonoptimizedAddress = 40, UnspecifiedOffsetinfo1 = 11 }),
                    ("Multi", datatype, new POffsetInfoType_ArrayMDim { ArrayLowerBounds = -3, ArrayElementCount = 6,
                        MdimArrayLowerBounds = new[] { -3, 10, 0, 0, 0, 0 }, MdimArrayElementCount = new uint[] {3,2,0,0,0,0},
                        OptimizedAddress = 60, NonoptimizedAddress = 80, UnspecifiedOffsetinfo1 = 7 })) }, expand);
            }
        }
        foreach (var expand in new[] { false, true })
        for (var flags = 0; flags < 4; flags++)
        {
            var root = Container(1,
                ("Struct", Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, new POffsetInfoType_Struct { RelationId = 2, OptimizedAddress = 10, NonoptimizedAddress = 30 }),
                ("StructArray", Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, new POffsetInfoType_Struct1Dim { RelationId = 2,
                    ArrayLowerBounds = -5, ArrayElementCount = 2, OptimizedAddress = 100, NonoptimizedAddress = 200 }),
                ("StructMulti", Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, new POffsetInfoType_StructMDim { RelationId = 2,
                    ArrayElementCount = 4, MdimArrayElementCount = new uint[] {2,2,0,0,0,0},
                    MdimArrayLowerBounds = new[] {-1,5,0,0,0,0}, OptimizedAddress = 300, NonoptimizedAddress = 500 }),
                ("DTLs", Softdatatype.S7COMMP_SOFTDATATYPE_DTL, new POffsetInfoType_Struct1Dim { RelationId = 2,
                    ArrayElementCount = 2, OptimizedAddress = 1000, NonoptimizedAddress = 2000 }));
            foreach (var element in root.VartypeList.Elements)
                element.AttributeFlags = (ushort)((flags & 1) * 0x800 + ((flags >> 1) & 1) * 0x200);
            var child = Container(2,
                ("Bool", Softdatatype.S7COMMP_SOFTDATATYPE_BOOL, new POffsetInfoType_Std { OptimizedAddress = 1, NonoptimizedAddress = 2 }),
                ("Bytes", Softdatatype.S7COMMP_SOFTDATATYPE_BYTE, new POffsetInfoType_Array1Dim { ArrayElementCount = 2,
                    ArrayLowerBounds = 7, OptimizedAddress = 4, NonoptimizedAddress = 8 }));
            yield return Run("structured-" + flags, new List<PObject> { root, child }, expand);
        }
        yield return Run("empty", new List<PObject> { Container(1) }, false);
        var storage = Container(3,
            ("Volatile", Softdatatype.S7COMMP_SOFTDATATYPE_DINT, new POffsetInfoType_Std { OptimizedAddress = 1 }),
            ("Retained", Softdatatype.S7COMMP_SOFTDATATYPE_DINT, new POffsetInfoType_Std { OptimizedAddress = 2 }));
        storage.VartypeList.Elements[1].BitoffsetinfoFlags |= 0x80;
        yield return Run("nested-fb-sections", new List<PObject> {
            Container(1, ("Outer", Softdatatype.S7COMMP_SOFTDATATYPE_BLOCKFB, new POffsetInfoType_FbSfb {
                RelationId = 2, RetainSectionOffset = 100, VolatileSectionOffset = 200 })),
            Container(2, ("Inner", Softdatatype.S7COMMP_SOFTDATATYPE_BLOCKFB, new POffsetInfoType_FbSfb {
                RelationId = 3, RetainSectionOffset = 10, VolatileSectionOffset = 20 })), storage
        }, false);
        foreach (var depth in new[] { 0, 1, 16, 64, 65, 128, 512 })
        foreach (var arrays in new[] { false, true })
        foreach (var expand in new[] { false, true }) {
            var objects = new List<PObject>();
            for (var level = 0; level <= depth; level++) {
                POffsetInfoType offset = level == depth ? new POffsetInfoType_Std { OptimizedAddress = 1, NonoptimizedAddress = 2 }
                    : arrays && level % 3 == 0 ? new POffsetInfoType_Struct1Dim { RelationId = (uint)level + 2, ArrayElementCount = 1,
                        ArrayLowerBounds = -2, OptimizedAddress = 1, NonoptimizedAddress = 2 }
                    : new POffsetInfoType_Struct { RelationId = (uint)level + 2, OptimizedAddress = 1, NonoptimizedAddress = 2 };
                var container = Container((uint)level + 1, (level == depth ? "Value" : "Member", level == depth ? Softdatatype.S7COMMP_SOFTDATATYPE_DINT : Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, offset));
                if (level % 7 == 6) container.VartypeList.Elements[0].AttributeFlags = 0;
                objects.Add(container);
            }
            yield return Run($"deep-relations-{depth}-arrays-{arrays}", objects, expand);
        }
    }
}
