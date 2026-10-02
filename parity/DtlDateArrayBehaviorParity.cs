using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DtlDateArrayBehaviorParity
{
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static DateTime Seed => new DateTime(2001, 2, 3, 4, 5, 6).AddTicks(7890123);
    private static void Mark(PlcTag tag) { tag.Quality = 0x80; tag.LastReadError = 55; tag.LastWriteError = 77; }
    private static PlcTagDTL Scalar(bool initial = true)
    {
        var tag = new PlcTagDTL("Test", new ItemAddress(), 123);
        if (initial) { tag.Value = Seed; tag.ValueNanosecond = 123456789; tag.DTLInterfaceTimestamp = 42; }
        Mark(tag); return tag;
    }
    private static object State(PlcTag tag) => tag is PlcTagDTL scalar
        ? new { ticks = scalar.Value.Ticks.ToString(), ns = scalar.ValueNanosecond, timestamp = scalar.DTLInterfaceTimestamp.ToString(),
            quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString() }
        : tag is PlcTagDTLArray dtl
            ? new { ticks = dtl.Value.Select(v => v.Ticks.ToString()).ToArray(), ns = dtl.ValueNanosecond.ToArray(),
                timestamps = dtl.DTLInterfaceTimestamps.Select(v => v.ToString()).ToArray(), quality = tag.Quality,
                lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString() }
            : new { ticks = ((PlcTagDateAndTimeArray)tag).Value.Select(v => v.Ticks.ToString()).ToArray(), quality = tag.Quality,
                lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString() };
    private static object Capture(PlcTag tag)
    {
        var before = State(tag);
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception writeError = null, diagnosticError = null; string diagnostic = null;
        try { length = tag.GetWriteValue().Serialize(buffer); } catch (Exception failure) { writeError = failure; }
        try { diagnostic = tag.ToString(); } catch (Exception failure) { diagnosticError = failure; }
        return new { before, after = State(tag), length, encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(),
            writeError = Fault(writeError), diagnostic, diagnosticError = Fault(diagnosticError) };
    }
    private static readonly byte[] ValidDtl = { 0x07, 0xe8, 2, 29, 7, 12, 34, 56, 0x07, 0x5b, 0xcd, 0x15 };
    private static object DtlValue(string mode, byte[] bytes, ulong timestamp, byte flags)
    {
        if (mode == "nullObject") return null;
        if (mode == "wrongType") return new ValueByteArray(bytes, flags);
        var value = new ValueStruct(mode == "wrongId" ? 42u : 0x02000043u, flags) { PackedStructInterfaceTimestamp = timestamp };
        if (mode != "missing") value.AddStructElement(0x02000043, mode == "nullElement" ? null
            : mode == "wrongElement" ? new ValueUSIntArray(bytes) : new ValueByteArray(bytes));
        return value;
    }
    internal static IEnumerable<object> GenerateScalarSetters()
    {
        var ticks = new DateTime?[] { null, DateTime.MinValue, new DateTime(1970,1,1).AddTicks(-1), new DateTime(1970,1,1),
            new DateTime(1970,1,1).AddTicks(1), Seed, new DateTime(2262,4,11,23,47,16).AddTicks(-1),
            new DateTime(2262,4,11,23,47,16), new DateTime(2262,4,11,23,47,16).AddTicks(1), DateTime.MaxValue };
        foreach (var input in ticks) foreach (var ns in new uint[] { 0, 1, 999, 1000, 1000000, 999999999, 1000000000, uint.MaxValue }) {
            var tag = Scalar(input != null); Exception valueError = null, nsError = null;
            try { if (input != null) tag.Value = input.Value; } catch (Exception failure) { valueError = failure; }
            try { if (input != null) tag.ValueNanosecond = ns; } catch (Exception failure) { nsError = failure; }
            yield return new { kind = "dtlSetterBehavior", ticks = input?.Ticks.ToString(), ns,
                valueError = Fault(valueError), nsError = Fault(nsError), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateScalarReads()
    {
        var payloads = new List<(string mode, byte[] bytes)>();
        foreach (var mode in new[] { "nullObject", "wrongType", "wrongId", "missing", "nullElement", "wrongElement", "nullArray" })
            payloads.Add((mode, mode == "nullArray" ? null : ValidDtl));
        var frames = new List<byte[]> { ValidDtl, new byte[] { 0x07,0xb2,1,1,0,0,0,0,0,0,0,0 },
            new byte[] { 0x08,0xd6,4,11,0,23,47,16,0x3b,0x9a,0xc9,0xff },
            new byte[] { 0x07,0xe8,0,0,0,24,60,60,0x3b,0x9a,0xca,0 }, ValidDtl.Concat(new byte[] { 255 }).ToArray() };
        foreach (var frame in frames) for (var length = 0; length <= frame.Length; length++) payloads.Add(("bytes", frame.Take(length).ToArray()));
        for (var field = 0; field < 12; field++) for (var input = 0; input <= 255; input++) {
            var bytes = (byte[])ValidDtl.Clone(); bytes[field] = (byte)input; payloads.Add(("bytes", bytes));
        }
        foreach (var (mode, bytes) in payloads) foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Scalar(); Exception error = null;
            try { tag.ProcessReadResult(DtlValue(mode, bytes, ulong.MaxValue, 128), errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dtlReadBehavior", mode, bytes = bytes?.Select(v => (int)v).ToArray(),
                timestamp = ulong.MaxValue.ToString(), flags = 128, errorCode = errorCode.ToString(), readError = Fault(error), state = Capture(tag) };
        }
    }
    private static PlcTag ArrayTag(string type, bool initial = true)
    {
        PlcTag tag = type == "DTLArray" ? new PlcTagDTLArray("Test", new ItemAddress(), 123) : new PlcTagDateAndTimeArray("Test", new ItemAddress(), 123);
        if (initial) {
            if (tag is PlcTagDTLArray dtl) { dtl.Value = new[] { Seed }; dtl.ValueNanosecond = new uint[] { 123456789 }; dtl.DTLInterfaceTimestamps = new ulong[] { 42 }; }
            else ((PlcTagDateAndTimeArray)tag).Value = new[] { Seed };
        }
        Mark(tag); return tag;
    }
    internal static IEnumerable<object> GenerateArrayAssignments()
    {
        var inputs = new DateTime[][] { null, Array.Empty<DateTime>(), new[] { Seed }, new[] { new DateTime(1990,1,1), Seed },
            new[] { DateTime.MinValue }, new[] { new DateTime(1990,1,1).AddTicks(-1) }, new[] { new DateTime(2090,1,1) },
            new[] { Seed, new DateTime(2090,1,1) }, new[] { DateTime.MaxValue } };
        foreach (var type in new[] { "DateAndTimeArray", "DTLArray" }) foreach (var input in inputs) foreach (var mutate in new[] { false, true }) {
            var tag = ArrayTag(type); Exception error = null; var caller = input?.ToArray(); bool shares = false;
            try {
                if (tag is PlcTagDTLArray dtl) { dtl.Value = caller; shares = ReferenceEquals(dtl.Value, caller); }
                else { var date = (PlcTagDateAndTimeArray)tag; date.Value = caller; shares = ReferenceEquals(date.Value, caller); }
            } catch (Exception failure) { error = failure; }
            if (mutate && caller?.Length > 0) caller[0] = DateTime.MinValue.AddTicks(1);
            yield return new { kind = "dateArrayAssignmentBehavior", type, ticks = input?.Select(v => v.Ticks.ToString()).ToArray(), mutate,
                shares, assignmentError = Fault(error), state = Capture(tag) };
        }
        foreach (var property in new[] { "Value", "ValueNanosecond", "DTLInterfaceTimestamps" }) {
            var tag = (PlcTagDTLArray)ArrayTag("DTLArray"); Exception error = null;
            try {
                if (property == "Value") tag.Value = null;
                else if (property == "ValueNanosecond") tag.ValueNanosecond = null;
                else tag.DTLInterfaceTimestamps = null;
            } catch (Exception failure) { error = failure; }
            yield return new { kind = "dtlArrayNullSetterBehavior", property, error = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateDateArrayReads()
    {
        var valid = new byte[] { 0,2,0x29,0x12,0x34,0x56,0x12,0x30 };
        var overflow = new byte[] { 0x89,0x12,0x31,0x23,0x59,0x59,0xff,0xf0 };
        var invalid = new byte[] { 0,2,0x30,0x24,0x60,0x60,0,0 };
        var frames = new List<byte[]> { valid, overflow, invalid, valid.Concat(valid).ToArray(), valid.Concat(overflow).ToArray(),
            overflow.Concat(new byte[] { 0 }).ToArray(), overflow.Concat(invalid).ToArray(), valid.Concat(invalid).ToArray() };
        var payloads = new List<(string mode, byte[] bytes)> { ("nullObject", null), ("wrongType", null), ("nullArray", null) };
        foreach (var frame in frames) for (var length = 0; length <= frame.Length; length++) payloads.Add(("bytes", frame.Take(length).ToArray()));
        for (var field = 0; field < 8; field++) for (var input = 0; input <= 255; input++) {
            var bytes = valid.Concat(valid).ToArray(); bytes[8 + field] = (byte)input; payloads.Add(("bytes", bytes));
        }
        foreach (var (mode, bytes) in payloads) foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = ArrayTag("DateAndTimeArray"); Exception error = null;
            var previous = ((PlcTagDateAndTimeArray)tag).Value;
            object input = mode == "nullObject" ? null : mode == "wrongType" ? new ValueByteArray(bytes) : new ValueUSIntArray(bytes);
            try { tag.ProcessReadResult(input, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dateArrayReadBehavior", mode, bytes = bytes?.Select(v => (int)v).ToArray(), errorCode = errorCode.ToString(),
                retains = ReferenceEquals(previous, ((PlcTagDateAndTimeArray)tag).Value), readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateDtlArrayReads()
    {
        foreach (var mode in new[] { "nullObject", "wrongType", "nullArray", "empty", "good", "wrongId", "wrongElement", "missing", "nullElement", "nullArrayElement", "nullBytes", "short", "badNs", "badDate" })
        foreach (var position in new[] { 0, 1, 2 }) foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = (PlcTagDTLArray)ArrayTag("DTLArray"); Exception error = null;
            var previous = tag.Value; var ns = tag.ValueNanosecond; var timestamps = tag.DTLInterfaceTimestamps;
            var frames = new List<ValueStruct>();
            for (var index = 0; index < 3; index++) {
                var bytes = (byte[])ValidDtl.Clone(); var entryMode = "bytes";
                if (index == position) {
                    if (mode == "nullArrayElement") { frames.Add(null); continue; }
                    if (mode == "nullBytes") bytes = null;
                    else if (mode == "short") bytes = bytes.Take(11).ToArray();
                    else if (mode == "badNs") { bytes[8] = 255; }
                    else if (mode == "badDate") { bytes[2] = 0; }
                    else if (new[] { "wrongId", "wrongElement", "missing", "nullElement" }.Contains(mode)) entryMode = mode;
                }
                frames.Add((ValueStruct)DtlValue(entryMode, bytes, (ulong)(100 + index), 128));
            }
            object input = mode == "nullObject" ? null : mode == "wrongType" ? new ValueUSIntArray(null)
                : new ValueStructArray(mode == "nullArray" ? null : mode == "empty" ? Array.Empty<ValueStruct>() : frames.ToArray());
            try { tag.ProcessReadResult(input, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "dtlArrayReadBehavior", mode, position, errorCode = errorCode.ToString(),
                retains = new[] { ReferenceEquals(previous, tag.Value), ReferenceEquals(ns, tag.ValueNanosecond), ReferenceEquals(timestamps, tag.DTLInterfaceTimestamps) },
                readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateCompanionWrites()
    {
        foreach (var count in new[] { 0, 1, 3 }) foreach (var nsCount in new[] { 0, 1, 2, 3 }) foreach (var stampCount in new[] { 0, 1, 2, 3 })
        foreach (var mode in new[] { "valid", "badDate", "badNs" }) {
            var tag = (PlcTagDTLArray)ArrayTag("DTLArray", false);
            var dates = Enumerable.Repeat(Seed, count).ToArray(); if (count > 0 && mode == "badDate") dates[count - 1] = DateTime.MinValue;
            var nanos = Enumerable.Repeat(123456789u, nsCount).ToArray(); if (nsCount > 0 && mode == "badNs") nanos[nsCount - 1] = uint.MaxValue;
            var stamps = Enumerable.Range(0, stampCount).Select(v => v == 0 ? ulong.MaxValue : (ulong)v).ToArray();
            tag.Value = dates; tag.ValueNanosecond = nanos; tag.DTLInterfaceTimestamps = stamps;
            var state = Capture(tag);
            yield return new { kind = "dtlCompanionWriteBehavior", count, nsCount, stampCount, mode, state,
                shares = new[] { ReferenceEquals(dates, tag.Value), ReferenceEquals(nanos, tag.ValueNanosecond), ReferenceEquals(stamps, tag.DTLInterfaceTimestamps) } };
        }
    }
}
