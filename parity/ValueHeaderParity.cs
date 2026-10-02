using S7CommPlusDriver;

internal static class ValueHeaderParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        foreach (var reserved in fixedWidth ? new byte[] { 0, 0xa5 } : new byte[] { 0 })
        foreach (var flags in Enumerable.Range(0, 256))
        foreach (var datatype in new byte[] { 0x7f, 0xff, Datatype.Struct, Datatype.Bool, Datatype.USInt })
        {
            var header = fixedWidth ? new byte[] { reserved, (byte)flags, reserved, datatype } : new byte[] { (byte)flags, datatype };
            // Empty collection/scalar payloads keep every tested count bounded.
            foreach (var prefixLength in Enumerable.Range(0, header.Length + 1)) {
                var truncated = prefixLength < header.Length;
                var bytes = truncated ? header[..prefixLength] : header.Concat(new byte[16]).ToArray();
                using var input = new MemoryStream(bytes); string errorType = null, message = null, serialized = null;
                int? length = null;
                try { var value = PValue.Deserialize(input, fixedWidth); using var output = new MemoryStream();
                    length = value.Serialize(output); serialized = Convert.ToHexString(output.ToArray()).ToLowerInvariant(); }
                catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
                yield return new { kind = "valueHeader", fixedWidth, flags, datatype, reserved, truncated, prefixLength,
                    hex = Convert.ToHexString(bytes).ToLowerInvariant(), position = input.Position, length, serialized, errorType, message };
            }
        }
    }
}
