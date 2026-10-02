using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class StringTagBehaviorParity
{
    private static readonly string[] Encodings = { null, "", "utf8", " ISO-8859-1", "iso-8859-1", "us-ascii", "utf-8", "utf-16", "utf-32", "utf-7", "windows-1252", "euc-jp", "gb18030", "hz-gb-2312", "iso-2022-jp", "x-iscii-de", "unknown" };
    private static int[] Units(string text) => text?.Select(character => (int)character).ToArray();
    private static object Fault(Exception error) => error == null ? null : new { type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTag Create(string type, byte maximum, string encoding, bool initial = true)
    {
        PlcTag tag = type == "scalar" ? new PlcTagString("Test", new ItemAddress(), 123, maximum) : new PlcTagStringArray("Test", new ItemAddress(), 123, maximum);
        if (tag is PlcTagString scalar) { if (initial) scalar.Value = maximum == 0 ? "" : "x"; scalar.SetStringEncoding(encoding); }
        else { var array = (PlcTagStringArray)tag; if (initial) array.Value = new[] { maximum == 0 ? "" : "x" }; array.SetStringEncoding(encoding); }
        tag.Quality = 0x80; tag.LastReadError = 55;
        return tag;
    }
    internal static IEnumerable<object> Generate() => Generate(Encodings.Where(name => name != "utf-7"));
    internal static IEnumerable<object> Generate(IEnumerable<string> encodings)
    {
        foreach (var type in new[] { "scalar", "array" })
        foreach (var maximum in new byte[] { 0, 1, 4, 8, 255 })
        foreach (var encoding in encodings)
        foreach (var mode in type == "scalar" ? new[] { "default", "null", "empty", "ascii", "unicode", "tooLong", "surrogate" }
            : new[] { "default", "null", "empty", "nullFirst", "nullLast", "emptyEntries", "unicode", "tooLongFirst", "nullBeforeTooLong", "tooLongBeforeNull", "mutationNull", "mutationTooLong", "surrogate" }) {
            var tag = Create(type, maximum, encoding, mode != "default");
            var longText = new string('x', maximum + 1);
            string input = mode switch { "null" => null, "empty" => "", "ascii" => "a", "unicode" => "Grüße😀", "tooLong" => longText, "surrogate" => "\ud800", _ => "" };
            string[] inputs = mode switch {
                "null" => null, "empty" => Array.Empty<string>(), "nullFirst" => new[] { null, "a" }, "nullLast" => new[] { "a", null },
                "emptyEntries" => new[] { "", "" }, "unicode" => new[] { "Grüße😀", "a" }, "tooLongFirst" => new[] { longText, "a" },
                "nullBeforeTooLong" => new[] { null, longText }, "tooLongBeforeNull" => new[] { longText, null }, "surrogate" => new[] { "\ud800" },
                _ => new[] { maximum == 0 ? "" : "a" }
            };
            var original = inputs?.Select(Units).ToArray(); Exception error = null;
            try {
                if (mode != "default") { if (tag is PlcTagString scalar) scalar.Value = input; else ((PlcTagStringArray)tag).Value = inputs; }
                if (mode == "mutationNull") inputs[0] = null;
                if (mode == "mutationTooLong") inputs[0] = longText;
            } catch (Exception failure) { error = failure; }
            bool? sameInput = tag is PlcTagStringArray array ? ReferenceEquals(array.Value, inputs) : null;
            yield return new { kind = "stringTagBehavior", type, maximum, encoding, mode,
                input = Units(input), inputs = original, sameInput, setterError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateReads() => GenerateReads(Encodings.Where(name => name != "utf-7"));
    internal static IEnumerable<object> GenerateReads(IEnumerable<string> encodings)
    {
        var frames = new byte[][] { new byte[] { 4, 1, 65, 0, 0, 0 }, new byte[] { 0, 0, 0, 1, 66 }, new byte[] { 1, 2, 65, 66 },
            new byte[] { 255, 0 }, new byte[] { 4, 5, 65, 66, 67, 68, 69 }, new byte[] { 4, 3, 0xef, 0xbf, 0xbd }, new byte[] { 4, 2, 0xed, 0xa0 } };
        var payloads = new List<(string mode, byte[] bytes)> { ("nullObject", null), ("wrongType", null), ("nullArray", null) };
        foreach (var frame in frames) foreach (var length in Enumerable.Range(0, frame.Length + 1)) payloads.Add(("bytes", frame.Take(length).ToArray()));
        foreach (var type in new[] { "scalar", "array" })
        foreach (var maximum in new byte[] { 0, 4, 255 })
        foreach (var encoding in encodings)
        foreach (var (mode, bytes) in payloads)
        foreach (var errorCode in new ulong[] { 0, 123 }) {
            var tag = Create(type, maximum, encoding);
            object value = mode == "nullObject" ? null : mode == "wrongType" ? new ValueUSInt(1) : new ValueUSIntArray(bytes);
            Exception error = null;
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "stringTagReadBehavior", type, maximum, encoding, mode, bytes = bytes?.Select(b => (int)b).ToArray(),
                errorCode = errorCode.ToString(), readError = Fault(error), state = Capture(tag) };
        }
    }
    private static object Capture(PlcTag tag)
    {
        var scalar = tag as PlcTagString; var array = tag as PlcTagStringArray;
        object value = scalar != null ? Units(scalar.Value) : array.Value?.Select(Units).ToArray();
        Exception writeError = null, diagnosticError = null; string diagnostic = null; int? length = null;
        using var stream = new MemoryStream(); stream.WriteByte(99);
        try { length = tag.GetWriteValue().Serialize(stream); } catch (Exception error) { writeError = error; }
        try { diagnostic = tag.ToString(); } catch (Exception error) { diagnosticError = error; }
        return new { value, quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), length,
            encoded = BitConverter.ToString(stream.ToArray()).Replace("-", "").ToLowerInvariant(), writeError = Fault(writeError),
            diagnostic = Units(diagnostic), diagnosticError = Fault(diagnosticError) };
    }
}
