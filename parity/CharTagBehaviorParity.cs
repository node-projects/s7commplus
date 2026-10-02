using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class CharTagBehaviorParity
{
    private static readonly string[] Encodings = { null, "", "utf8", " ISO-8859-1", "ISO-8859-1", "iso-8859-1", "us-ascii", "utf-8", "utf-16", "utf-16be", "utf-32", "utf-32be", "utf-7", "windows-1252", "euc-jp", "shift_jis", "gb18030", "hz-gb-2312", "iso-2022-jp", "iso-2022-kr", "x-iscii-de", "unknown" };
    private static int[] Units(string value) => value?.Select(character => (int)character).ToArray();
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTagChar Create(string encoding, bool initial)
    {
        var tag = new PlcTagChar("Test", new ItemAddress(), 123);
        if (initial) tag.Value = 'A';
        tag.SetCharEncoding(encoding); tag.Quality = 0x80; tag.LastReadError = 55;
        return tag;
    }
    private static object Capture(PlcTagChar tag)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception writeError = null;
        try { length = tag.GetWriteValue().Serialize(buffer); } catch (Exception failure) { writeError = failure; }
        return new { value = (int)tag.Value, quality = tag.Quality, lastReadError = tag.LastReadError.ToString(),
            length, encoded = BitConverter.ToString(buffer.ToArray()).Replace("-", "").ToLowerInvariant(),
            writeError = Fault(writeError), diagnostic = Units(tag.ToString()) };
    }
    internal static IEnumerable<object> Generate() => Generate(Encodings.Where(name => name != "utf-7"));
    internal static IEnumerable<object> Generate(IEnumerable<string> encodings)
    {
        var inputs = Enumerable.Range(0, 256).Concat(new[] { 0x20ac, 0xd800, 0xdc00, 0xffff, 0x3000, 0x4e2d, 0x65e5, 0xff76, 0x1100, 0xd7a3, 0x0939, 0x094d, 0xfeff });
        foreach (var encoding in encodings)
        foreach (var input in new[] { -1 }.Concat(inputs)) {
            var tag = Create(encoding, input != -1); Exception error = null;
            try { if (input != -1) tag.Value = (char)input; } catch (Exception failure) { error = failure; }
            yield return new { kind = "charTagBehavior", encoding, input, setterError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateReads() => GenerateReads(Encodings.Where(name => name != "utf-7"));
    internal static IEnumerable<object> GenerateReads(IEnumerable<string> encodings)
    {
        foreach (var encoding in encodings)
        foreach (var input in Enumerable.Range(-2, 258))
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create(encoding, true);
            object value = input == -2 ? null : input == -1 ? new ValueByte(65) : new ValueUSInt((byte)input);
            Exception error = null;
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "charTagReadBehavior", encoding, input, errorCode = errorCode.ToString(),
                readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateEncodingChanges() => GenerateEncodingChanges(Encodings.Where(name => name != "utf-7"));
    internal static IEnumerable<object> GenerateEncodingChanges(IEnumerable<string> encodings)
    {
        foreach (var encoding in encodings)
        foreach (var sourceEncoding in new[] { "ISO-8859-1", "windows-1252", "shift_jis", "x-iscii-de" })
        foreach (var input in new[] { 0, 14, 15, 27, 32, 43, 65, 127, 128, 173, 233, 255, 0x20ac, 0xff76, 0x0939 }) {
            var tag = Create(sourceEncoding, true); Exception setterError = null, encodingError = null;
            try { tag.Value = (char)input; } catch (Exception failure) { setterError = failure; }
            try { tag.SetCharEncoding(encoding); } catch (Exception failure) { encodingError = failure; }
            yield return new { kind = "charTagEncodingChange", sourceEncoding, encoding, input,
                setterError = Fault(setterError), encodingError = Fault(encodingError), state = Capture(tag) };
        }
    }
}
