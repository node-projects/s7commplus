using System.Security.Cryptography;
using System.Text;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DateTagBehaviorParity
{
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTag Create(string type, bool initial = true)
    {
        PlcTag tag = type == "Date" ? new PlcTagDate("Test", new ItemAddress(), 123) : new PlcTagDateAndTime("Test", new ItemAddress(), 123);
        if (initial) Set(tag, new DateTime(2001, 2, 3, 4, 5, 6).AddTicks(7890123));
        tag.Quality = 0x80; tag.LastReadError = 55; tag.LastWriteError = 77;
        return tag;
    }
    private static void Set(PlcTag tag, DateTime value) { if (tag is PlcTagDate date) date.Value = value; else ((PlcTagDateAndTime)tag).Value = value; }
    private static DateTime Value(PlcTag tag) => tag is PlcTagDate date ? date.Value : ((PlcTagDateAndTime)tag).Value;
    private static object Capture(PlcTag tag)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception writeError = null, diagnosticError = null; string diagnostic = null;
        try { length = tag.GetWriteValue().Serialize(buffer); } catch (Exception failure) { writeError = failure; }
        try { diagnostic = tag.ToString(); } catch (Exception failure) { diagnosticError = failure; }
        return new { ticks = Value(tag).Ticks.ToString(), quality = tag.Quality, lastReadError = tag.LastReadError.ToString(),
            lastWriteError = tag.LastWriteError.ToString(), length, encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(),
            writeError = Fault(writeError), diagnostic, diagnosticError = Fault(diagnosticError) };
    }
    internal static IEnumerable<object> GenerateSetters()
    {
        var inputs = new DateTime?[] { null, DateTime.MinValue, new DateTime(1990, 1, 1).AddTicks(-1), new DateTime(1990, 1, 1),
            new DateTime(1990, 1, 1).AddTicks(1), new DateTime(1990, 1, 1).AddTicks(9999), new DateTime(1990, 1, 1).AddTicks(10000),
            new DateTime(1990, 1, 1).AddHours(12), new DateTime(2000, 2, 29, 12, 34, 56).AddTicks(1234567),
            new DateTime(2090, 1, 1).AddTicks(-1), new DateTime(2090, 1, 1), new DateTime(2090, 1, 1).AddTicks(1),
            new DateTime(2100, 3, 1), new DateTime(2169, 6, 6).AddTicks(-1), new DateTime(2169, 6, 6),
            new DateTime(2169, 6, 6).AddTicks(1), DateTime.MaxValue };
        foreach (var type in new[] { "Date", "DateAndTime" }) foreach (var input in inputs) {
            var tag = Create(type, input != null); Exception error = null;
            try { if (input != null) Set(tag, input.Value); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dateTagSetterBehavior", type, ticks = input?.Ticks.ToString(), setterError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateDateReads()
    {
        foreach (var input in new[] { -2, -1, 0, 1, 365, 3652, 40178, 65534, 65535 })
        foreach (var flags in new byte[] { 0, 128 })
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create("Date"); Exception error = null;
            object value = input == -2 ? null : input == -1 ? new ValueWord(1) : new ValueUInt((ushort)input, flags);
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dateTagReadBehavior", input, flags, errorCode = errorCode.ToString(), readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateDateTimeReads()
    {
        var frames = new byte[][] {
            new byte[] { 0x90, 1, 1, 0, 0, 0, 0, 0 }, new byte[] { 0x99, 0x12, 0x31, 0x23, 0x59, 0x59, 0x99, 0x97 },
            new byte[] { 0, 2, 0x29, 0x12, 0x34, 0x56, 0x12, 0x30 }, new byte[] { 0x89, 0x12, 0x31, 0x23, 0x59, 0x59, 0xff, 0xf0 },
            new byte[] { 0, 0, 0, 0x24, 0x60, 0x60, 0, 0 }, new byte[] { 0, 1, 1, 0, 0, 0, 0, 0, 0xff }
        };
        var payloads = new List<(string mode, byte[] bytes)> { ("nullObject", null), ("wrongType", null), ("nullArray", null) };
        foreach (var frame in frames) foreach (var length in Enumerable.Range(0, frame.Length + 1)) payloads.Add(("bytes", frame.Take(length).ToArray()));
        // Vary each field through every byte value, using leap/non-leap/end-of-range calendars.
        foreach (var seed in new[] { frames[0], frames[2], frames[3] })
        for (var field = 0; field < 8; field++) for (var input = 0; input <= 255; input++) {
            var bytes = (byte[])seed.Clone(); bytes[field] = (byte)input; payloads.Add(("bytes", bytes));
        }
        foreach (var (mode, bytes) in payloads)
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create("DateAndTime"); Exception error = null;
            object value = mode == "nullObject" ? null : mode == "wrongType" ? new ValueByteArray(bytes) : new ValueUSIntArray(bytes);
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dateTimeReadBehavior", mode, bytes = bytes?.Select(value => (int)value).ToArray(),
                errorCode = errorCode.ToString(), readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateDateConstructors()
    {
        var times = new[] { (0, 0, 0), (23, 59, 59), (24, 0, 0), (0, 60, 0), (0, 0, 60), (-1, 0, 0), (0, -1, 0), (0, 0, -1), (24, 60, 60), (165, 165, 165) };
        foreach (var year in new[] { -1, 0, 1, 4, 100, 400, 1990, 2000, 2100, 9999, 10000, 65535 })
        foreach (var month in new[] { -1, 0, 1, 2, 4, 12, 13, 165 })
        foreach (var day in new[] { -1, 0, 1, 28, 29, 30, 31, 32, 165 })
        foreach (var (hour, minute, second) in times) {
            DateTime? value = null; Exception error = null;
            try { value = new DateTime(year, month, day, hour, minute, second); } catch (Exception failure) { error = failure; }
            yield return new { kind = "clrDateConstructor", year, month, day, hour, minute, second, ticks = value?.Ticks.ToString(), fault = Fault(error) };
        }
    }
    internal static IEnumerable<object> GenerateAllDateWords()
    {
        using var rows = new MemoryStream(); using var writer = new BinaryWriter(rows);
        using var diagnostics = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        for (var days = 0; days <= ushort.MaxValue; days++) {
            var tag = (PlcTagDate)Create("Date"); tag.ProcessReadResult(new ValueUInt((ushort)days), 0);
            using var output = new MemoryStream(); output.WriteByte(99); var length = tag.GetWriteValue().Serialize(output);
            if (length != 4 || output.Length != 5 || tag.LastReadError != 0 || tag.LastWriteError != 77) throw new Exception("Unexpected DATE state.");
            writer.Write(tag.Value.Ticks); writer.Write(tag.Quality); writer.Write(output.ToArray());
            var text = Encoding.UTF8.GetBytes(tag.ToString()); diagnostics.AppendData(BitConverter.GetBytes(text.Length)); diagnostics.AppendData(text);
        }
        yield return new { kind = "dateAllWords", rowCount = 65536, rowSize = 15, rows = Convert.ToBase64String(rows.ToArray()),
            diagnosticsSha256 = Convert.ToHexString(diagnostics.GetHashAndReset()).ToLowerInvariant() };
    }
}
