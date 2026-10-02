using S7CommPlusDriver;

internal static class StructValueParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var id in new uint[] { 0x02000000, 0x02000001, 0x02fffffe, 0x02ffffff, 0x90000000, 0x90000001, 0x9ffffffe, 0x9fffffff })
        foreach (var fixedWidth in new[] { false, true })
        foreach (var shape in new[] { 0, 16, 32 })
        foreach (var count2 in new[] { false, true })
        {
            using var input = new MemoryStream();
            void Count(uint value) { if (fixedWidth) S7p.EncodeUInt32(input, value); else S7p.EncodeUInt32Vlq(input, value); }
            void Header(byte flags, byte datatype) {
                if (fixedWidth) S7p.EncodeByte(input, 0);
                S7p.EncodeByte(input, flags);
                if (fixedWidth) S7p.EncodeByte(input, 0);
                S7p.EncodeByte(input, datatype);
            }
            Header((byte)(shape | 128), Datatype.Struct);
            if (shape != 0) Count(1);
            S7p.EncodeUInt32(input, id);
            if ((id > 0x02000000 && id < 0x02ffffff) || (id > 0x90000000 && id < 0x9fffffff)) {
                S7p.EncodeUInt64(input, ulong.MaxValue);
                Count(count2 ? 1027u : 2u);
                Count(count2 ? 1u : 3u);
                if (count2) Count(3);
                S7p.EncodeOctets(input, new byte[] {0, 128, 255});
            } else {
                Count(128); Header(0, Datatype.Struct); S7p.EncodeUInt32(input, 42);
                Count(1); Header(0, Datatype.UDInt); Count(uint.MaxValue); Count(0);
                Count(255); Header(0, Datatype.Null); Count(0);
            }
            var hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant();
            input.Position = 0;
            var value = PValue.Deserialize(input, fixedWidth);
            if (input.Position != input.Length) throw new Exception("Struct oracle left trailing bytes");
            using var output = new MemoryStream();
            var length = value.Serialize(output);
            var structValue = value is ValueStruct scalar ? scalar : ((ValueStructArray)value).GetValue()[0];
            yield return new { kind = "structClass", input = value.GetType().Name, hex, fixedWidth, length,
                encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant(),
                diagnostic = structValue.ToString().Replace("\r\n", "\n") };
        }
    }
}
