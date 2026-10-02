using System.Reflection;
using System.Text;
using S7CommPlusDriver;

internal static class MetadataParity
{
    private static Dictionary<string, object> Fields(object value) => value.GetType()
        .GetFields(BindingFlags.Public | BindingFlags.Instance)
        .ToDictionary(field => char.ToLowerInvariant(field.Name[0]) + field.Name.Substring(1), field => field.GetValue(value));

    internal static object Offset(POffsetInfoType value) => new
    {
        type = value.GetType().Name.Replace("_", ""),
        fields = Fields(value),
        hasRelation = value.HasRelation(),
        is1Dim = value.Is1Dim(),
        isMDim = value.IsMDim(),
        relationId = value is IOffsetInfoType_Relation relation ? (uint?)relation.GetRelationId() : null,
        lowerBound = value is IOffsetInfoType_1Dim one ? (int?)one.GetArrayLowerBounds()
            : value is IOffsetInfoType_MDim multi ? multi.GetArrayLowerBounds() : null,
        elementCount = value is IOffsetInfoType_1Dim oneCount ? (uint?)oneCount.GetArrayElementCount()
            : value is IOffsetInfoType_MDim multiCount ? multiCount.GetArrayElementCount() : null,
        diagnostic = value.ToString().Replace("\r\n", "\n")
    };

    internal static object Element(PVartypeListElement element) => new
    {
        lid = element.LID,
        symbolCrc = element.SymbolCrc,
        softdatatype = element.Softdatatype,
        attributeFlags = element.AttributeFlags,
        bitoffsetinfoFlags = element.BitoffsetinfoFlags,
        offsetInfoType = Offset(element.OffsetInfoType),
        section = element.GetAttributeSection(),
        bitoffset = element.GetAttributeBitoffset(),
        hmiVisible = element.GetAttributeFlagHmiVisible(),
        hmiAccessible = element.GetAttributeFlagHmiAccessible(),
        optimizedAccess = element.GetAttributeFlagOptimizedAccess(),
        hmiReadonly = element.GetAttributeFlagHmiReadonly(),
        retain = element.GetBitoffsetinfoFlagRetain(),
        classic = element.GetBitoffsetinfoFlagClassic(),
        nonoptimizedBitoffset = element.GetBitoffsetinfoNonoptimizedBitoffset(),
        optimizedBitoffset = element.GetBitoffsetinfoOptimizedBitoffset()
    };

    internal static IEnumerable<object> Generate()
    {
        var random = new Random(20260929);
        var elements = new List<byte[]>();
        foreach (var type in new[] { int.MinValue, -1, 16, int.MaxValue })
        {
            using var input = new MemoryStream(new byte[] { 1, 2, 3, 4 });
            var result = POffsetInfoType.Deserialize(input, type, out var length);
            yield return new { kind = "unknownOffset", type, hex = "01020304", result, length, position = input.Position };
        }
        for (var type = 0; type < 16; type++)
        {
            for (var sample = 0; sample < 16; sample++)
            {
                var source = new byte[128];
                random.NextBytes(source);
                using var input = new MemoryStream(source);
                var offset = POffsetInfoType.Deserialize(input, type, out var length);
                if (length != input.Position) throw new InvalidOperationException("C# offset consumption mismatch");
                var bytes = source.Take(length).ToArray();
                yield return new { kind = "offset", input = type.ToString(), hex = Convert.ToHexString(bytes).ToLowerInvariant(), expected = Offset(offset) };

                using var elementBytes = new MemoryStream();
                using var writer = new BinaryWriter(elementBytes, Encoding.UTF8, true);
                writer.Write((uint)(type * 16 + sample + 1));
                writer.Write(0xfedcba98u);
                writer.Write((byte)sample);
                S7p.EncodeUInt16(elementBytes, (ushort)((type << 12) | (sample * 251 & 0xfff)));
                writer.Write((byte)(sample * 17));
                writer.Write(bytes);
                elementBytes.Position = 0;
                var element = new PVartypeListElement();
                element.Deserialize(elementBytes);
                yield return new { kind = "vartypeElement", input = "", hex = Convert.ToHexString(elementBytes.ToArray()).ToLowerInvariant(), expected = Element(element) };
                if (sample == 0) elements.Add(elementBytes.ToArray());
            }
        }

        // Real block encoding: FirstId occurs only in the initial block, with later
        // blocks continuing the same list. Put these lists inside nested objects too.
        using var typeBytes = new MemoryStream();
        S7p.EncodeUInt16(typeBytes, (ushort)(4 + elements.Take(8).Sum(element => element.Length)));
        using (var writer = new BinaryWriter(typeBytes, Encoding.UTF8, true)) writer.Write(0x12345678u);
        foreach (var bytes in elements.Take(8)) typeBytes.Write(bytes, 0, bytes.Length);
        S7p.EncodeUInt16(typeBytes, (ushort)elements.Skip(8).Sum(element => element.Length));
        foreach (var bytes in elements.Skip(8)) typeBytes.Write(bytes, 0, bytes.Length);
        S7p.EncodeUInt16(typeBytes, 0);
        typeBytes.Position = 0;
        var types = new PVartypeList();
        types.Deserialize(typeBytes);
        yield return new { kind = "vartypeList", input = "", hex = Convert.ToHexString(typeBytes.ToArray()).ToLowerInvariant(), expected = new { firstId = types.FirstId, elements = types.Elements.Select(Element).ToArray() } };

        using var nameBytes = new MemoryStream();
        foreach (var block in new[] { new[] { "Counter", "Grüße", "世界" }, new[] { "", "😀", "Array member" } })
        {
            using var body = new MemoryStream();
            foreach (var name in block)
            {
                var bytes = Encoding.UTF8.GetBytes(name);
                body.WriteByte((byte)bytes.Length);
                body.Write(bytes, 0, bytes.Length);
                body.WriteByte(0);
            }
            S7p.EncodeUInt16(nameBytes, (ushort)body.Length);
            body.Position = 0;
            body.CopyTo(nameBytes);
        }
        S7p.EncodeUInt16(nameBytes, 0);
        nameBytes.Position = 0;
        var names = new PVarnameList();
        names.Deserialize(nameBytes);
        yield return new { kind = "varnameList", input = "", hex = Convert.ToHexString(nameBytes.ToArray()).ToLowerInvariant(), expected = names.Names };

        using var objectBytes = new MemoryStream();
        S7p.EncodeByte(objectBytes, ElementID.StartOfObject);
        S7p.EncodeUInt32(objectBytes, 537);
        S7p.EncodeUInt32Vlq(objectBytes, 534);
        S7p.EncodeUInt32Vlq(objectBytes, 0);
        S7p.EncodeUInt32Vlq(objectBytes, 0);
        S7p.EncodeByte(objectBytes, ElementID.StartOfObject);
        S7p.EncodeUInt32(objectBytes, 0x90010000);
        S7p.EncodeUInt32Vlq(objectBytes, 511);
        S7p.EncodeUInt32Vlq(objectBytes, 0);
        S7p.EncodeUInt32Vlq(objectBytes, 0);
        S7p.EncodeByte(objectBytes, ElementID.VartypeList);
        objectBytes.Write(typeBytes.ToArray());
        S7p.EncodeByte(objectBytes, ElementID.VarnameList);
        objectBytes.Write(nameBytes.ToArray());
        S7p.EncodeByte(objectBytes, ElementID.TerminatingObject);
        S7p.EncodeByte(objectBytes, ElementID.TerminatingObject);
        objectBytes.Position = 0;
        PObject root = null;
        S7p.DecodeObject(objectBytes, ref root, AsList: true);
        var child = root.GetObjectByClassId(511, 0x90010000);
        yield return new { kind = "metadataObject", input = "", hex = Convert.ToHexString(objectBytes.ToArray()).ToLowerInvariant(), expected = new { rootId = root.RelationId, childId = child.RelationId, names = child.VarnameList.Names, firstId = child.VartypeList.FirstId, elements = child.VartypeList.Elements.Select(Element).ToArray() } };
    }
}
