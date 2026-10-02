using S7CommPlusDriver;

internal static class CollectionDecodeParity
{
    internal static object Decode(string name, bool fixedWidth, byte flags, byte[] payload, string kind = "collectionDecode")
    {
        var datatype = (byte)typeof(Datatype).GetField(name)!.GetValue(null)!;
        var bytes = (fixedWidth ? new byte[] { 0, flags, 0, datatype } : new byte[] { flags, datatype }).Concat(payload).ToArray();
        using var input = new MemoryStream(bytes);
        string encoded = null; var rejected = false; string errorType = null, message = null;
        try { var value = PValue.Deserialize(input, fixedWidth); using var output = new MemoryStream(); value.Serialize(output);
            encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant(); }
        catch (Exception error) { rejected = true; errorType = error.GetType().Name; message = error.Message; }
        return new { kind, name, fixedWidth, flags, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
            encoded, rejected, position = input.Position, errorType, message };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in "Bool USInt UInt UDInt ULInt SInt Int DInt LInt Byte Word DWord LWord Real LReal RID AID WString Timestamp Timespan Null S7String Variant".Split(' '))
        foreach (var fixedWidth in new[] { false, true })
        {
            foreach (var count in new uint[] { 0, 1, 3 })
            foreach (var pattern in new byte[] { 0, 0x80, 0xff })
            foreach (var size in Enumerable.Range(0, 10))
            {
                using var payload = new MemoryStream();
                if (fixedWidth) S7p.EncodeUInt32(payload, count); else S7p.EncodeUInt32Vlq(payload, count);
                payload.Write(Enumerable.Repeat(pattern, size).ToArray());
                yield return Decode(name, fixedWidth, 0x10, payload.ToArray());
            }
            foreach (var size in Enumerable.Range(0, fixedWidth ? 4 : 1))
                yield return Decode(name, fixedWidth, 0x10, Enumerable.Repeat((byte)0x80, size).ToArray());
        }
        foreach (var name in new[] { "DInt", "UDInt", "WString", "Variant" })
        foreach (var fixedWidth in new[] { false, true })
        {
            foreach (var size in Enumerable.Range(0, fixedWidth ? 4 : 1))
                yield return Decode(name, fixedWidth, 0x40, Enumerable.Repeat((byte)0x80, size).ToArray());
            using var duplicate = new MemoryStream();
            for (var index = 0; index < 2; index++) {
                if (fixedWidth) S7p.EncodeUInt32(duplicate, 1); else S7p.EncodeUInt32Vlq(duplicate, 1);
                if (name == "WString") {
                    if (fixedWidth) S7p.EncodeUInt32(duplicate, 1); else S7p.EncodeUInt32Vlq(duplicate, 1);
                    S7p.EncodeWString(duplicate, index == 0 ? "A" : "B");
                } else if (fixedWidth) S7p.EncodeUInt32(duplicate, (uint)index);
                else S7p.EncodeUInt32Vlq(duplicate, (uint)index);
            }
            yield return Decode(name, fixedWidth, 0x40, duplicate.ToArray());
        }
        foreach (var name in new[] { "DInt", "UDInt", "WString", "Variant" })
        foreach (var fixedWidth in new[] { false, true })
        foreach (var pattern in new byte[] { 0, 0x80, 0xff })
        foreach (var size in Enumerable.Range(0, 10))
        {
            using var payload = new MemoryStream();
            if (fixedWidth) S7p.EncodeUInt32(payload, 1); else S7p.EncodeUInt32Vlq(payload, 1);
            payload.Write(Enumerable.Repeat(pattern, size).ToArray());
            yield return Decode(name, fixedWidth, 0x40, payload.ToArray());
        }
        foreach (var name in new[] { "DInt", "UDInt", "WString", "Variant" })
        foreach (var fixedWidth in new[] { false, true })
        foreach (var flags in new byte[] { 0x40, 0xc0 })
        foreach (var key in new uint[] { 1, 128, 0x80000000, uint.MaxValue })
        foreach (var duplicate in new[] { false, true }) {
            using var sample = new MemoryStream();
            if (name == "WString") {
                if (fixedWidth) S7p.EncodeUInt32(sample, 3); else S7p.EncodeUInt32Vlq(sample, 3);
                S7p.EncodeWString(sample, "測");
            } else if (name == "DInt") {
                if (fixedWidth) S7p.EncodeInt32(sample, -123); else S7p.EncodeInt32Vlq(sample, -123);
            } else if (fixedWidth) S7p.EncodeUInt32(sample, 128); else S7p.EncodeUInt32Vlq(sample, 128);
            var bytes = sample.ToArray();
            foreach (var secondLength in new[] { 0, bytes.Length - 1, bytes.Length }) {
                using var payload = new MemoryStream();
                void Number(uint n) { if (fixedWidth) S7p.EncodeUInt32(payload, n); else S7p.EncodeUInt32Vlq(payload, n); }
                Number(key); payload.Write(bytes);
                Number(duplicate ? key : key == uint.MaxValue ? key - 1 : key + 1);
                payload.Write(bytes.AsSpan(0, secondLength));
                if (secondLength == bytes.Length) Number(0);
                yield return Decode(name, fixedWidth, flags, payload.ToArray());
            }
        }
    }
}
