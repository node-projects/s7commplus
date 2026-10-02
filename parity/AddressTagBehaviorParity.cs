using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class AddressTagBehaviorParity
{
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTag Create(string type)
    {
        PlcTag tag = type == "Pointer" ? new PlcTagPointer("Test", new ItemAddress(), 123) : new PlcTagAny("Test", new ItemAddress(), 123);
        tag.Quality = 0x80; tag.LastReadError = 55;
        return tag;
    }
    private static byte[] Value(PlcTag tag) => tag is PlcTagPointer pointer ? pointer.Value : ((PlcTagAny)tag).Value;
    private static object Capture(PlcTag tag)
    {
        var bytes = Value(tag);
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; bool? writeRetainsValue = null; Exception writeError = null, diagnosticError = null;
        string diagnostic = null;
        try {
            var write = (ValueUSIntArray)tag.GetWriteValue(); writeRetainsValue = ReferenceEquals(write.GetValue(), bytes);
            length = write.Serialize(buffer);
        } catch (Exception failure) { writeError = failure; }
        try { diagnostic = tag.ToString(); } catch (Exception failure) { diagnosticError = failure; }
        return new { value = bytes?.Select(value => (int)value).ToArray(), quality = tag.Quality,
            lastReadError = tag.LastReadError.ToString(), length, writeRetainsValue,
            encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(), writeError = Fault(writeError),
            diagnostic, diagnosticError = Fault(diagnosticError) };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var type in new[] { "Pointer", "Any" })
        foreach (var length in Enumerable.Range(-2, 15))
        foreach (var seed in new[] { 0, 7, 128, 255 }) {
            var tag = Create(type);
            var input = length < 0 ? null : Enumerable.Range(0, length).Select(index => (byte)(seed + index * 31)).ToArray();
            if (length != -2) {
                if (tag is PlcTagPointer pointer) pointer.Value = input; else ((PlcTagAny)tag).Value = input;
            }
            if (input?.Length > 0) input[0] = 66;
            yield return new { kind = "addressTagBehavior", type, length, seed,
                sharesInput = ReferenceEquals(Value(tag), input), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateReads()
    {
        var inputs = new List<(string mode, byte[] bytes)> { ("nullObject", null), ("wrongType", null), ("nullArray", null) };
        foreach (var length in Enumerable.Range(0, 13)) foreach (var seed in new[] { 0, 7, 128, 255 })
            inputs.Add(("bytes", Enumerable.Range(0, length).Select(index => (byte)(seed + index * 31)).ToArray()));
        foreach (var type in new[] { "Pointer", "Any" })
        foreach (var (mode, bytes) in inputs)
        foreach (var flags in new byte[] { 16, 32, 160 })
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create(type);
            object value = mode == "nullObject" ? null : mode == "wrongType" ? new ValueByteArray(new byte[] { 65 }) : new ValueUSIntArray(bytes, flags);
            Exception error = null;
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            var protocol = value as ValueUSIntArray;
            bool? sharesProtocol = protocol != null ? ReferenceEquals(Value(tag), protocol.GetValue()) : null;
            if (protocol?.GetValue()?.Length > 0) protocol.GetValue()[0] = 66;
            yield return new { kind = "addressTagReadBehavior", type, mode, flags, bytes = bytes?.Select(value => (int)value).ToArray(),
                errorCode = errorCode.ToString(), sharesProtocol, readError = Fault(error), state = Capture(tag) };
        }
    }
}
