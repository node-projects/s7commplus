using System.Reflection;
using System.Security.Cryptography;
using S7CommPlusDriver;

internal static class LargeArrayParity
{
    internal static IEnumerable<object> Generate()
    {
        var names = "Null Bool USInt UInt UDInt ULInt SInt Int DInt LInt Byte Word DWord LWord Real LReal Timestamp Timespan RID AID WString S7String Variant Blob Struct PackedStruct".Split(' ');
        foreach (var name in names)
        foreach (var fixedWidth in new[] { false, true }) {
            foreach (var count in new uint[] { 3, 1000001, 0x80000000, uint.MaxValue }) {
                var packed = name == "PackedStruct";
                var flags = (byte)(packed ? 0 : fixedWidth ? 32 : 16);
                var sample = Sample(name, fixedWidth);
                using var header = new MemoryStream();
                if (packed) {
                    S7p.EncodeUInt32(header, 0x02000043); S7p.EncodeUInt64(header, 123);
                    if (fixedWidth) { S7p.EncodeUInt32(header, 1026); S7p.EncodeUInt32(header, 1); S7p.EncodeUInt32(header, count); }
                    else { S7p.EncodeUInt32Vlq(header, 2); S7p.EncodeUInt32Vlq(header, count); }
                } else if (fixedWidth) S7p.EncodeUInt32(header, count); else S7p.EncodeUInt32Vlq(header, count);
                // Overflow dimensions need no payload; null arrays have no per-element payload at all.
                var repeats = count <= 1000001 && name != "Null" ? (int)count : 0;
                var input = new byte[header.Length + (long)repeats * sample.Length];
                header.ToArray().CopyTo(input, 0);
                for (var i = 0; i < repeats; i++) sample.CopyTo(input, (int)header.Length + i * sample.Length);
                using var stream = new MemoryStream(input);
                var className = "Value" + (packed ? "Struct" : name + "Array");
                var type = typeof(PValue).Assembly.GetType("S7CommPlusDriver." + className);
                PValue output = null; Exception failure = null; string first = null, last = null;
                uint? length = null; int? serializedLength = null; string serializedHash = null;
                try {
                    output = (PValue)type.GetMethod("Deserialize", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic).Invoke(null, new object[] { stream, flags, fixedWidth });
                    if (output is ValueNullArray nulls) length = nulls.Count;
                    else {
                        var array = output is ValueStruct structure ? (Array)((ValueByteArray)structure.GetStructElement(0x02000043)).GetValue()
                            : (Array)type.GetMethod("GetValue", BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic).Invoke(output, null);
                        length = (uint)array.Length;
                        if (array.Length > 0) { first = Probe(array.GetValue(0)); last = Probe(array.GetValue(array.Length - 1)); }
                    }
                    using var serialized = new MemoryStream(); serializedLength = output.Serialize(serialized);
                    serializedHash = Convert.ToHexString(SHA256.HashData(serialized.ToArray())).ToLowerInvariant();
                } catch (TargetInvocationException error) { failure = error.InnerException; }
                catch (Exception error) { failure = error; }
                yield return new { kind = "largeArray", name, className, fixedWidth, flags, count, repeats,
                    headerHex = Convert.ToHexString(header.ToArray()).ToLowerInvariant(), sampleHex = Convert.ToHexString(sample).ToLowerInvariant(),
                    consumed = stream.Position, length, first, last, serializedLength, serializedHash,
                    errorType = failure?.GetType().Name, message = failure?.Message };
            }
        }
    }
    private static string Probe(object value) => value switch {
        ValueBlob blob => Convert.ToHexString(blob.GetValue()).ToLowerInvariant(),
        ValueStruct structure => structure.GetValue().ToString(),
        ValueS7String descriptor => descriptor.MaximumLength.ToString(),
        ValueVariant variant => variant.GetValue().ToString(),
        _ => Convert.ToString(value, System.Globalization.CultureInfo.InvariantCulture)
    };
    private static byte[] Sample(string name, bool fixedWidth)
    {
        using var body = new MemoryStream();
        switch (name) {
            case "Null": break;
            case "Bool": S7p.EncodeByte(body, 1); break;
            case "USInt": case "Byte": case "PackedStruct": S7p.EncodeByte(body, 165); break;
            case "SInt": S7p.EncodeByte(body, 253); break;
            case "UInt": case "Word": S7p.EncodeUInt16(body, 43981); break;
            case "Int": S7p.EncodeInt16(body, -123); break;
            case "UDInt": case "AID": if (fixedWidth) S7p.EncodeUInt32(body, 12345); else S7p.EncodeUInt32Vlq(body, 12345); break;
            case "DInt": if (fixedWidth) S7p.EncodeInt32(body, -123); else S7p.EncodeInt32Vlq(body, -123); break;
            case "ULInt": if (fixedWidth) S7p.EncodeUInt64(body, 12345); else S7p.EncodeUInt64Vlq(body, 12345); break;
            case "LInt": case "Timespan": if (fixedWidth) S7p.EncodeInt64(body, -123); else S7p.EncodeInt64Vlq(body, -123); break;
            case "DWord": case "RID": S7p.EncodeUInt32(body, 12345); break;
            case "LWord": case "Timestamp": S7p.EncodeUInt64(body, 12345); break;
            case "Real": S7p.EncodeUInt32(body, 0x3fa00000); break;
            case "LReal": S7p.EncodeUInt64(body, 0x3ff4000000000000); break;
            case "WString":
                if (fixedWidth) S7p.EncodeUInt32(body, 3); else S7p.EncodeUInt32Vlq(body, 3);
                S7p.EncodeWString(body, "測"); break;
            case "S7String": case "Variant": if (fixedWidth) S7p.EncodeUInt32(body, 42); else S7p.EncodeUInt32Vlq(body, 42); break;
            case "Struct": S7p.EncodeUInt32(body, 1); if (fixedWidth) S7p.EncodeUInt32(body, 0); else S7p.EncodeUInt32Vlq(body, 0); break;
            case "Blob":
                if (fixedWidth) { S7p.EncodeUInt32(body, 0); S7p.EncodeUInt32(body, 3); }
                else { S7p.EncodeUInt32Vlq(body, 0); S7p.EncodeUInt32Vlq(body, 3); }
                body.Write(new byte[] { 1, 2, 255 }); break;
            default: throw new Exception("Unknown large-array recipe");
        }
        return body.ToArray();
    }
}
