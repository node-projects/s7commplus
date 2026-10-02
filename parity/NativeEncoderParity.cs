using S7CommPlusDriver;

internal static class NativeEncoderParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flags in new byte[] { 0, 0x10, 0x20, 0x40, 0x80, 0xff })
        foreach (var type in new[] { "ValueBool", "ValueUDInt", "ValueWString", "ValueByteArray" })
        {
            PValue value = type switch { "ValueBool" => new ValueBool(true, flags), "ValueUDInt" => new ValueUDInt(128, flags),
                "ValueWString" => new ValueWString("hello", flags), _ => new ValueByteArray(new byte[] { 128, 255 }, flags) };
            using var output = new MemoryStream(); output.WriteByte(0xa5); var written = value.Serialize(output);
            yield return new { kind = "nativeEncoder", type, flags, written, bytes = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
    }
}
