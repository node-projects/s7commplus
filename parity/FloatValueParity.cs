using S7CommPlusDriver;

internal static class FloatValueParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "Real", "LReal" }) {
            var patterns = name == "Real"
                ? "00000000 80000000 00000001 007fffff 00800000 3fa00000 7f7fffff 7f800000 ff800000 7f800001 7fc00001 7fffffff ff800001 ffc12345"
                : "0000000000000000 8000000000000000 0000000000000001 000fffffffffffff 0010000000000000 3ff4000000000000 7fefffffffffffff 7ff0000000000000 fff0000000000000 7ff0000000000001 7ff8000000000001 7fffffffffffffff fff0000000000001 fff8123456789abc";
            foreach (var fixedWidth in new[] { false, true })
            foreach (var flags in new byte[] { 0, 128, 16, 144, 32, 160 })
            foreach (var hex in patterns.Split(' ')) {
                var bytes = Convert.FromHexString(hex);
                using var payload = new MemoryStream();
                if ((flags & 0x30) != 0) {
                    if (fixedWidth) S7p.EncodeUInt32(payload, 3); else S7p.EncodeUInt32Vlq(payload, 3);
                    payload.Write(bytes); payload.Write(new byte[bytes.Length]);
                }
                payload.Write(bytes);
                yield return CollectionDecodeParity.Decode(name, fixedWidth, flags, payload.ToArray(), "floatValueBits");
            }
        }
    }
}
