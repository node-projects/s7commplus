using S7CommPlusDriver;

internal static class MetadataDecodeParity
{
    internal static IEnumerable<object> Generate()
    {
        var captured = MetadataParity.Generate().ToArray();
        string Property(object value, string name) => (string)value.GetType().GetProperty(name)!.GetValue(value)!;
        var offsets = captured.Where(item => Property(item, "kind") == "offset")
            .GroupBy(item => Property(item, "input")).Select(group => group.First());
        foreach (var item in offsets)
        {
            var bytes = Convert.FromHexString(Property(item, "hex"));
            var type = int.Parse(Property(item, "input"));
            foreach (var length in Enumerable.Range(0, bytes.Length + 1))
            {
                using var input = new MemoryStream(bytes.Take(length).ToArray());
                var value = POffsetInfoType.Deserialize(input, type, out var consumed);
                yield return new { kind = "metadataDecode", shape = "offset", type, hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                    expected = MetadataParity.Offset(value), rejected = false, message = (string)null, consumed, position = input.Position };
            }
        }
        var elements = captured.Where(item => Property(item, "kind") == "vartypeElement").Where((_, index) => index % 16 == 0);
        foreach (var item in elements)
        {
            var bytes = Convert.FromHexString(Property(item, "hex"));
            foreach (var length in Enumerable.Range(0, bytes.Length + 1))
            {
                using var input = new MemoryStream(bytes.Take(length).ToArray());
                var value = new PVartypeListElement(); var consumed = value.Deserialize(input);
                yield return new { kind = "metadataDecode", shape = "element", type = 0, hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                    expected = MetadataParity.Element(value), rejected = false, message = (string)null, consumed, position = input.Position };
            }
        }
        var frames = new[]
        {
            ("names", "00060161000162000000"), // two names
            ("names", "0001020061000000"), // name crosses block end
            ("names", "000a016100"), // declared block exceeds stream
            ("names", "0003026100"),
            ("names", "00020161000200000000"), // multiple blocks
            ("types", "0004010203040000"),
            ("types", "00030102030000"), // first ID crosses block end
            ("types", "000501020304050000"),
            ("types", "0018010203040100000002000000038000040500060007000000"),
            ("types", "0000")
        };
        foreach (var (shape, hex) in frames)
        foreach (var prefix in new[] { 0, 2 })
        foreach (var length in Enumerable.Range(0, hex.Length / 2 + 1))
        {
            var bytes = new byte[prefix].Concat(Convert.FromHexString(hex).Take(length)).ToArray();
            using var input = new MemoryStream(bytes); input.Position = prefix;
            object expected = null; var rejected = false; string message = null; int? consumed = null;
            try
            {
                if (shape == "names") { var value = new PVarnameList(); consumed = value.Deserialize(input); expected = value.Names; }
                else { var value = new PVartypeList(); consumed = value.Deserialize(input); expected = new { firstId = value.FirstId, elements = value.Elements.Select(MetadataParity.Element).ToArray() }; }
            }
            catch (Exception error) { rejected = true; message = error.Message; }
            yield return new { kind = "metadataDecode", shape, type = 0, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                prefix, expected, rejected, message, consumed, position = input.Position };
        }
    }
}
