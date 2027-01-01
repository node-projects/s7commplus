using S7CommPlusDriver;

internal static class StructDecodeParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        {
            byte[] Count(uint value)
            {
                using var output = new MemoryStream();
                if (fixedWidth) S7p.EncodeUInt32(output, value);
                else S7p.EncodeUInt32Vlq(output, value);
                return output.ToArray();
            }
            byte[] Id(uint value) { using var output = new MemoryStream(); S7p.EncodeUInt32(output, value); return output.ToArray(); }
            byte[] Join(params byte[][] parts) => parts.SelectMany(part => part).ToArray();
            byte[] Header(byte flags, byte datatype) => fixedWidth ? new byte[] { 0, flags, 0, datatype } : new byte[] { flags, datatype };
            var plain = Join(Id(42), Count(7), Header(0, Datatype.USInt), new byte[] { 0x33 }, Count(0));
            byte[] Packed(uint id, uint flags) => Join(Id(id), new byte[8], Count(flags), Count(3),
                (flags & 1024) != 0 ? Count(2) : Array.Empty<byte>(), new byte[] { 0x11, 0x22, 0x33 });
            var frames = new[]
            {
                ("plain", (byte)0, plain),
                ("empty", (byte)0, Join(Id(0), Count(0))),
                ("nested", (byte)0, Join(Id(42), Count(1), Header(0, Datatype.Struct), plain, Count(0))),
                ("duplicate", (byte)0, Join(Id(42), Count(7), Header(0, Datatype.USInt), new byte[] { 1 }, Count(7), Header(0, Datatype.USInt), new byte[] { 2 }, Count(0))),
                ("packedHigh", (byte)0, Packed(0x90000001, 2)),
                ("packedLow", (byte)0, Packed(0x02000001, 1026)),
                ("packedDtlArray", (byte)0x10, Join(Id(0x02000043), new byte[8], Count(1027), Count(12), Count(24),
                    Enumerable.Range(0, 24).Select(i => (byte)i).ToArray())),
                ("array", (byte)0x10, Join(Count(2), plain, Packed(0x90000001, 2))),
                ("addressArray", (byte)0x20, Join(Count(1), plain)),
                ("emptyArray", (byte)0x10, Count(0))
            };
            foreach (var (name, flags, payload) in frames)
            foreach (var length in Enumerable.Range(0, payload.Length + 1))
            {
                var bytes = Join(Header(flags, Datatype.Struct), payload.Take(length).ToArray());
                using var input = new MemoryStream(bytes);
                string encoded = null; string[] diagnostics = null; var rejected = false;
                string errorType = null, message = null;
                try
                {
                    var value = PValue.Deserialize(input, fixedWidth);
                    var structs = value is ValueStructArray array ? array.GetValue() : new[] { (ValueStruct)value };
                    diagnostics = structs.Select(item => item.ToString().Replace("\r\n", "\n")).ToArray();
                    using var output = new MemoryStream(); value.Serialize(output);
                    encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
                }
                catch (Exception error) { rejected = true; errorType = error.GetType().Name; message = error.Message; }
                yield return new { kind = "structDecode", name, fixedWidth, flags, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    encoded, diagnostics, rejected, errorType, message, position = input.Position };
            }
        }
    }
}
