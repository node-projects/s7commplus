using S7CommPlusDriver;

internal static class DbMembersParity
{
    private static PVartypeListElement Field(uint type, POffsetInfoType offset, ushort attributes = 0x8AC0, byte flags = 0)
        => new PVartypeListElement { Softdatatype = type, OffsetInfoType = offset, AttributeFlags = attributes, BitoffsetinfoFlags = flags };

    public static IEnumerable<object> Generate()
    {
        const uint db = 0x8A0E000C, rootId = 0x93000009;
        var root = new PObject(rootId, 0, 0);
        root.AddTagDescription("Flags", Field(1, new POffsetInfoType_ArrayMDim {
            NonoptimizedAddress = 3, MdimArrayLowerBounds = new[] { 3, 1 },
            MdimArrayElementCount = new uint[] { 3, 2 }, ArrayElementCount = 6 }, 0, 8));
        root.AddTagDescription("Bits", Field(1, new POffsetInfoType_Std { NonoptimizedAddress = 5 }, 0, 0x58));
        root.AddTagDescription("Bytes", Field(2, new POffsetInfoType_Array1Dim {
            NonoptimizedAddress = 10, ArrayLowerBounds = -2, ArrayElementCount = 2 }, 0, 8));
        root.AddTagDescription("E2", Field(40, new POffsetInfoType_Std { OptimizedAddress = 9 }, 0x8090, 0x10));
        root.AddTagDescription("Code", Field(52, new POffsetInfoType_Std { OptimizedAddress = 44, NonoptimizedAddress = 24 }));
        root.AddTagDescription("Step.1", Field(17, new POffsetInfoType_Struct1Dim {
            OptimizedAddress = 16, ArrayLowerBounds = -1, ArrayElementCount = 3, OptimizedStructSize = 4, RelationId = 2 }));
        root.AddTagDescription("Instance", Field(17, new POffsetInfoType_FbSfb {
            RelationId = 2, VolatileSectionOffset = 264, RetainSectionOffset = 8 }, 0xFAC0));
        root.AddTagDescription("Duplicate", Field(2, new POffsetInfoType_Std()));
        root.AddTagDescription("duplicate", Field(2, new POffsetInfoType_Std()));
        root.AddTagDescription("Overflow", Field(2, new POffsetInfoType_Std { OptimizedAddress = uint.MaxValue }));
        var leaf = new PObject(2, 0, 0);
        leaf.AddTagDescription("X", Field(1, new POffsetInfoType_Std { OptimizedAddress = 1 }, 0x1EA2, 1));
        leaf.AddTagDescription("Y", Field(40, new POffsetInfoType_Std { OptimizedAddress = 9 }, 0x8A90, 0xB0));
        var fields = S7CommPlusProtocolSession.IndexDbFields(root);
        var nested = S7CommPlusProtocolSession.IndexDbFields(leaf);
        foreach (var path in new[] { "Flags[1, 5]", "Flags[2, 3]", "Bits", "Bytes[-1]", "e2", "Code", "\"Step.1\"[1].X",
            "Instance.X", "Instance.Y", "Duplicate", "Overflow", "Bytes", "Bytes[-3]", "Bytes[0]", "Bytes[1,1]",
            "Bytes[-1].", "Bytes[-1", "\"Bytes[-1]", "Unknown", "Instance.", "Step.1[0].Y" }) {
            var member = S7CommPlusProtocolSession.ResolveDbMember(db, rootId, path, id => id == rootId ? fields : id == 2 ? nested : null);
            yield return new { kind = "dbMember", path, member };
        }
    }
}
