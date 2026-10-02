using System.Reflection;
using S7CommPlusDriver;

internal static class S7pFixedParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var (name, values) in new (string, object[])[] {
            ("EncodeByte", new object[] { (byte)0, byte.MaxValue }),
            ("EncodeUInt16", new object[] { (ushort)0, ushort.MaxValue }),
            ("EncodeInt16", new object[] { short.MinValue, (short)0, short.MaxValue }),
            ("EncodeUInt32", new object[] { 0u, uint.MaxValue }),
            ("EncodeInt32", new object[] { int.MinValue, 0, int.MaxValue }),
            ("EncodeUInt64", new object[] { 0ul, ulong.MaxValue }),
            ("EncodeInt64", new object[] { long.MinValue, 0L, long.MaxValue }),
            ("EncodeFloat", new object[] { -0.0f, 1.25f, float.MinValue, float.MaxValue, float.NaN, float.PositiveInfinity }),
            ("EncodeDouble", new object[] { -0.0, 1.25, double.MinValue, double.MaxValue, double.NaN, double.NegativeInfinity }),
            ("EncodeWString", new object[] { "", "Grüße 世界 😀" }) })
        foreach (var value in values)
        {
            using var stream = new MemoryStream();
            var count = (int)typeof(S7p).GetMethod(name)!.Invoke(null, new[] { stream, value })!;
            yield return new { kind = "s7pEncodeFixed", method = name, input = value.ToString(),
                inputBits = value is float single ? Convert.ToHexString(BitConverter.GetBytes(single)).ToLowerInvariant()
                    : value is double number ? Convert.ToHexString(BitConverter.GetBytes(number)).ToLowerInvariant() : null,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), length = count };
        }
        foreach (var size in Enumerable.Range(0, 6))
        {
            using var stream = new MemoryStream(new byte[] { 0x88, 3, 0x12, 0x34, 0xab }.Take(size).ToArray());
            var count = S7p.DecodeHeader(stream, out var version, out var length);
            yield return new { kind = "s7pHeader", hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(),
                length = count, version, payloadLength = length, position = stream.Position };
        }
        var methods = new[] { "DecodeByte", "DecodeUInt16", "DecodeUInt16LE", "DecodeInt16", "DecodeUInt32",
            "DecodeUInt32LE", "DecodeInt32LE", "DecodeInt32", "DecodeUInt64", "DecodeInt64", "DecodeFloat", "DecodeDouble" };
        foreach (var methodName in methods)
        foreach (var pattern in new byte[] { 0, 0x80, 0xff })
        foreach (var available in Enumerable.Range(0, 11))
        {
            var bytes = Enumerable.Repeat(pattern, available).ToArray();
            using var stream = new MemoryStream(bytes);
            var args = new object[] { stream, null };
            var count = (int)typeof(S7p).GetMethod(methodName)!.Invoke(null, args)!;
            var value = args[1];
            // Bits preserve NaN, signed zero and every float payload without JSON rounding.
            var normalized = value is float single ? Convert.ToHexString(BitConverter.GetBytes(single)).ToLowerInvariant()
                : value is double number ? Convert.ToHexString(BitConverter.GetBytes(number)).ToLowerInvariant() : value.ToString();
            yield return new { kind = "s7pFixed", method = methodName, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                length = count, value = normalized, position = stream.Position };
        }
        foreach (var methodName in new[] { "DecodeWString", "DecodeOctets" })
        foreach (var hex in new[] { "", "c3", "c3a9ff", "41424344" })
        foreach (var length in Enumerable.Range(0, 6))
        {
            using var stream = new MemoryStream(Convert.FromHexString(hex));
            var args = new object[] { stream, length, null };
            var count = (int)typeof(S7p).GetMethod(methodName)!.Invoke(null, args)!;
            var value = args[2] is byte[] octets ? Convert.ToHexString(octets).ToLowerInvariant() : args[2];
            yield return new { kind = "s7pBuffer", method = methodName, hex, requestedLength = length,
                length = count, value, position = stream.Position };
        }
    }
}
