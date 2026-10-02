using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using System.Security.Cryptography;

internal static class WideStringBehaviorParity
{
    private static int[] Units(string value) => value?.Select(character => (int)character).ToArray();
    private static object Text(string value)
    {
        if (value == null || value.Length <= 1024) return Units(value);
        var bytes = new byte[value.Length * 2]; Buffer.BlockCopy(value.ToCharArray(), 0, bytes, 0, bytes.Length);
        return new { length = value.Length, sha256 = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant() };
    }
    private static object Bytes(byte[] value) => value.Length <= 4096 ? Convert.ToHexString(value).ToLowerInvariant()
        : new { length = value.Length, sha256 = Convert.ToHexString(SHA256.HashData(value)).ToLowerInvariant() };
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTagWString Create(ushort maximum, bool initial)
    {
        var tag = new PlcTagWString("Test", new ItemAddress(), 123, maximum);
        if (initial) tag.Value = maximum == 0 ? "" : "x";
        tag.Quality = 0x80; tag.LastReadError = 55;
        return tag;
    }
    private static object Capture(PlcTagWString tag)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception writeError = null;
        try { length = tag.GetWriteValue().Serialize(buffer); } catch (Exception failure) { writeError = failure; }
        return new { value = Text(tag.Value), quality = tag.Quality, lastReadError = tag.LastReadError.ToString(),
            length, encoded = Bytes(buffer.ToArray()), writeError = Fault(writeError), diagnostic = Text(tag.ToString()) };
    }
    private static readonly ushort[] Maximums = { 0, 1, 2, 4, 254, ushort.MaxValue };
    internal static IEnumerable<object> Generate()
    {
        foreach (var maximum in Maximums)
        foreach (var mode in new[] { "default", "null", "empty", "ascii", "unicode", "emoji", "bom", "high", "low", "highHigh", "lowHigh", "highAscii", "asciiLow", "pair", "atLimit", "tooLong" }) {
            var tag = Create(maximum, mode != "default");
            string input = mode switch {
                "null" => null, "ascii" => "A", "unicode" => "測", "emoji" => "😀", "bom" => "\ufeffA",
                "high" => "\ud800", "low" => "\udc00", "highHigh" => "\ud800\ud800", "lowHigh" => "\udc00\ud800",
                "highAscii" => "\ud800A", "asciiLow" => "A\udc00", "pair" => "\ud800\udc00",
                "atLimit" => new string('x', maximum), "tooLong" => new string('x', maximum + 1), _ => ""
            };
            Exception error = null;
            try { if (mode != "default") tag.Value = input; } catch (Exception failure) { error = failure; }
            yield return new { kind = "wideStringBehavior", maximum, mode, input = input?.Length > 1024 ? null : Units(input),
                inputRecipe = input?.Length > 1024 ? new { unit = 120, count = input.Length } : null,
                setterError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateReads()
    {
        var frames = new ushort[][] {
            new ushort[] { 254, 1, 65, 0, 0, 0 }, new ushort[] { 0, 0 }, new ushort[] { 0, 1, 65 },
            new ushort[] { 1, 2, 65, 66 }, new ushort[] { 4, 3, 0xd800, 65, 0xdc00 },
            new ushort[] { 254, 2, 0xd83d, 0xde00 }, new ushort[] { 65535, 65535, 65 },
            new ushort[] { 65535, 0 }, new ushort[] { 4, 1, 0xfeff }, new ushort[] { 0, 2, 0xfffe, 0 }
        };
        var payloads = new List<(string mode, ushort[] words)> { ("nullObject", null), ("wrongType", null),
            ("wrongArrayType", new ushort[] { 254, 1, 65 }), ("nullArray", null) };
        foreach (var frame in frames) foreach (var length in Enumerable.Range(0, frame.Length + 1))
            payloads.Add(("words", frame.Take(length).ToArray()));
        payloads.Add(("words", new ushort[] { 65535, 65535 }.Concat(Enumerable.Repeat((ushort)65, 65535)).ToArray()));
        foreach (var maximum in Maximums)
        foreach (var (mode, words) in payloads)
        foreach (var flags in new byte[] { 16, 32, 160 })
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create(maximum, true);
            object value = mode switch {
                "nullObject" => null, "wrongType" => new ValueUInt(65), "wrongArrayType" => new ValueWordArray(words),
                _ => new ValueUIntArray(words, flags)
            };
            Exception error = null;
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "wideStringReadBehavior", maximum, mode, flags, words = words?.Length > 1024 ? null : words?.Select(word => (int)word).ToArray(),
                wordRecipe = words?.Length > 1024 ? new { header = new[] { 65535, 65535 }, unit = 65, count = 65535 } : null,
                errorCode = errorCode.ToString(), readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateBlockCopies()
    {
        foreach (var sourceMode in new[] { "null", "empty", "one", "words" })
        foreach (var destinationLength in new[] { -1, 0, 1, 4 })
        foreach (var sourceOffset in new[] { -1, 0, 1, 3, 4, 5, 8 })
        foreach (var destinationOffset in new[] { -1, 0, 1, 4 })
        foreach (var count in new[] { -1, 0, 1, 2, 3, 4, 8 }) {
            ushort[] source = sourceMode switch { "null" => null, "empty" => Array.Empty<ushort>(), "one" => new ushort[] { 0x1234 }, _ => new ushort[] { 0x1234, 0xabcd, 0xfeff } };
            byte[] destination = destinationLength < 0 ? null : Enumerable.Repeat((byte)0x99, destinationLength).ToArray();
            Exception error = null;
            try { Buffer.BlockCopy(source, sourceOffset, destination, destinationOffset, count); } catch (Exception failure) { error = failure; }
            yield return new { kind = "clrUInt16BlockCopy", sourceMode, destinationLength, sourceOffset, destinationOffset, count,
                fault = Fault(error), destination = destination == null ? null : Convert.ToHexString(destination).ToLowerInvariant() };
        }
    }
}
