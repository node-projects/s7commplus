using S7CommPlusDriver;

internal static class BlobValueParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        foreach (var shape in new[] { 0, 16, 32, 64 })
        foreach (var extra in new[] { 0, 128 })
        foreach (var root in new uint[] { 0, 1, 128, uint.MaxValue })
        foreach (var size in new[] { 0, 5 })
        {
            using var input = new MemoryStream();
            byte flags = (byte)(shape | extra);
            if (fixedWidth) S7p.EncodeByte(input, 0);
            S7p.EncodeByte(input, flags);
            if (fixedWidth) S7p.EncodeByte(input, 0);
            S7p.EncodeByte(input, Datatype.Blob);
            void Number(uint value) {
                if (fixedWidth) S7p.EncodeUInt32(input, value); else S7p.EncodeUInt32Vlq(input, value);
            }
            if (shape == 16 || shape == 32) Number(1);
            if (shape == 64) Number(128);
            Number(root);
            if (root > 1 && shape != 64) {
                S7p.EncodeUInt64(input, 0x1234);
                S7p.EncodeByte(input, (byte)(size == 0 ? 2 : 3));
            }
            Number((uint)size);
            for (var i = 0; i < size; i++) S7p.EncodeByte(input, (byte)(i * 51));
            if (shape == 64) Number(0);
            var hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant();
            input.Position = 0;
            var value = PValue.Deserialize(input, fixedWidth);
            if (input.Position != input.Length) throw new Exception("Blob oracle left trailing bytes");
            using var output = new MemoryStream();
            var length = value.Serialize(output);
            yield return new { kind = "blobClass", input = value.GetType().Name, hex, fixedWidth, flags,
                diagnostic = value.ToString(), length, encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
    }
}
