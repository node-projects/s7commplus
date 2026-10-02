using S7CommPlusDriver;

internal static class DescriptorValueParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        foreach (var extra in new[] { 0, 128 })
        foreach (var datatype in new[] { Datatype.Null, Datatype.S7String, Datatype.Variant })
        foreach (var shape in new[] { 0, 16, 32, 64 })
        {
            if (shape == 64 && datatype != Datatype.Variant) continue;
            foreach (var sample in new uint[] { 0, 128, uint.MaxValue })
            {
                using var stream = new MemoryStream();
                byte flags = (byte)(shape | extra);
                if (fixedWidth) S7p.EncodeByte(stream, 0);
                S7p.EncodeByte(stream, flags);
                if (fixedWidth) S7p.EncodeByte(stream, 0);
                S7p.EncodeByte(stream, datatype);
                void Number(uint value) {
                    if (fixedWidth) S7p.EncodeUInt32(stream, value); else S7p.EncodeUInt32Vlq(stream, value);
                }
                if (datatype == Datatype.Null) { if (shape != 0) Number(sample); }
                else if (shape == 16 || shape == 32) { Number(2); Number(sample); Number(42); }
                else if (shape == 64) { Number(128); Number(sample); Number(255); Number(42); Number(0); }
                else Number(sample);
                var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
                stream.Position = 0;
                var value = PValue.Deserialize(stream, fixedWidth);
                if (stream.Position != stream.Length) throw new Exception("Descriptor oracle left trailing bytes");
                using var encoded = new MemoryStream();
                var length = value.Serialize(encoded);
                object expected = value switch {
                    ValueNull => null,
                    ValueNullArray a => a.Count,
                    ValueS7String s => s.MaximumLength,
                    ValueS7StringArray a => a.GetValue().Select(v => v.MaximumLength).ToArray(),
                    ValueVariant v => v.GetValue(),
                    ValueVariantArray a => a.GetValue().Select(v => v.GetValue()).ToArray(),
                    ValueVariantSparseArray a => a.GetValue().Select(v => new[] { v.Key, v.Value.GetValue() }).ToArray(),
                    _ => throw new Exception("Unexpected descriptor class")
                };
                yield return new { kind = "descriptorClass", input = value.GetType().Name, hex, fixedWidth, flags,
                    expected, encoded = Convert.ToHexString(encoded.ToArray()).ToLowerInvariant(), length };
            }
        }
    }
}
