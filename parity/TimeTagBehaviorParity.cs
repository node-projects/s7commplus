using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class TimeTagBehaviorParity
{
    private static readonly string[] Types = { "Time", "LTime", "LTOD", "LDT", "TimeOfDay", "S5Time" };
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static PlcTag Create(string type, bool initial = true)
    {
        PlcTag tag = type switch {
            "Time" => new PlcTagTime("Test", new ItemAddress(), 123),
            "LTime" => new PlcTagLTime("Test", new ItemAddress(), 123),
            "LTOD" => new PlcTagLTOD("Test", new ItemAddress(), 123),
            "LDT" => new PlcTagLDT("Test", new ItemAddress(), 123),
            "TimeOfDay" => new PlcTagTimeOfDay("Test", new ItemAddress(), 123),
            _ => new PlcTagS5Time("Test", new ItemAddress(), 123)
        };
        if (initial) {
            if (tag is PlcTagS5Time s5) { s5.TimeValue = 123; s5.TimeBase = 2; }
            else Set(tag, "Value", "11");
        }
        tag.Quality = 0x80; tag.LastReadError = 55; tag.LastWriteError = 77;
        return tag;
    }
    private static void Set(PlcTag tag, string property, string value)
    {
        switch (tag) {
            case PlcTagTime time: time.Value = int.Parse(value, CultureInfo.InvariantCulture); break;
            case PlcTagLTime time: time.Value = long.Parse(value, CultureInfo.InvariantCulture); break;
            case PlcTagLTOD time: time.Value = ulong.Parse(value, CultureInfo.InvariantCulture); break;
            case PlcTagLDT time: time.Value = ulong.Parse(value, CultureInfo.InvariantCulture); break;
            case PlcTagTimeOfDay time: time.Value = uint.Parse(value, CultureInfo.InvariantCulture); break;
            case PlcTagS5Time time:
                if (property == "TimeBase") time.TimeBase = ushort.Parse(value, CultureInfo.InvariantCulture);
                else time.TimeValue = ushort.Parse(value, CultureInfo.InvariantCulture);
                break;
        }
    }
    private static string[] Inputs(string type, string property = "Value") => type switch {
        "Time" => new[] { "-2147483648", "-2147483647", "-86400001", "-86400000", "-3600001", "-60001", "-1001", "-1000", "-999", "-1", "0", "1", "9", "10", "99", "100", "999", "1000", "1001", "59999", "60000", "3600000", "90061001", "2147483646", "2147483647" },
        "LTime" => new[] { "-9223372036854775808", "-9223372036854775807", "-86400000000001", "-86400000000000", "-3600000000001", "-1000000001", "-1000000", "-1000", "-1", "0", "1", "999", "1000", "999999", "1000000", "999999999", "1000000000", "86400000000000", "90061000000001", "9223372036854775806", "9223372036854775807" },
        "LTOD" => new[] { "0", "1", "999", "1000", "999999", "1000000", "999999999", "1000000000", "1000000001", "3723000000000", "86399999999999", "86400000000000", "86400000000001", "18446744073709551614", "18446744073709551615" },
        "LDT" => new[] { "0", "1", "999", "1000", "999999", "1000000", "999999999", "1000000000", "1000000001", "86400000000000", "9223372036854775808", "18446744073709551614", "18446744073709551615" },
        "TimeOfDay" => new[] { "0", "1", "9", "10", "999", "1000", "1001", "3723000", "3723001", "86399999", "86400000", "86400001", "4294967294", "4294967295" },
        _ => property == "TimeBase" ? new[] { "0", "1", "2", "3", "4", "5", "65535" }
            : new[] { "0", "1", "9", "10", "99", "100", "998", "999", "1000", "1001", "65535" }
    };
    private static object Capture(PlcTag tag)
    {
        string value = tag switch {
            PlcTagTime time => time.Value.ToString(CultureInfo.InvariantCulture),
            PlcTagLTime time => time.Value.ToString(CultureInfo.InvariantCulture),
            PlcTagLTOD time => time.Value.ToString(CultureInfo.InvariantCulture),
            PlcTagLDT time => time.Value.ToString(CultureInfo.InvariantCulture),
            PlcTagTimeOfDay time => time.Value.ToString(CultureInfo.InvariantCulture), _ => null
        };
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception writeError = null, diagnosticError = null; string diagnostic = null;
        try { length = tag.GetWriteValue().Serialize(buffer); } catch (Exception failure) { writeError = failure; }
        try { diagnostic = tag.ToString(); } catch (Exception failure) { diagnosticError = failure; }
        return new { value, timeValue = (ushort?)(tag as PlcTagS5Time)?.TimeValue, timeBase = (ushort?)(tag as PlcTagS5Time)?.TimeBase,
            quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString(),
            length, encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(), writeError = Fault(writeError),
            diagnostic, diagnosticError = Fault(diagnosticError) };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var type in Types)
        foreach (var property in type == "S5Time" ? new[] { "TimeValue", "TimeBase" } : new[] { "Value" })
        foreach (var input in new string[] { null }.Concat(Inputs(type, property))) {
            var tag = Create(type, input != null); Exception error = null;
            try { if (input != null) Set(tag, property, input); } catch (Exception failure) { error = failure; }
            yield return new { kind = "timeTagSetterBehavior", type, property, input, setterError = Fault(error), state = Capture(tag) };
        }
    }
    private static PValue Protocol(string type, string input, byte flags) => type switch {
        "Time" => new ValueDInt(int.Parse(input, CultureInfo.InvariantCulture), flags),
        "LTime" => new ValueTimespan(long.Parse(input, CultureInfo.InvariantCulture), flags),
        "LTOD" => new ValueULInt(ulong.Parse(input, CultureInfo.InvariantCulture), flags),
        "LDT" => new ValueTimestamp(ulong.Parse(input, CultureInfo.InvariantCulture), flags),
        "TimeOfDay" => new ValueUDInt(uint.Parse(input, CultureInfo.InvariantCulture), flags),
        _ => new ValueWord(ushort.Parse(input, CultureInfo.InvariantCulture), flags)
    };
    internal static IEnumerable<object> GenerateReads()
    {
        foreach (var type in Types)
        foreach (var input in new[] { "nullObject", "wrongType" }.Concat(Inputs(type)))
        foreach (var flags in new byte[] { 0, 128 })
        foreach (var errorCode in new ulong[] { 0, 123, ulong.MaxValue }) {
            var tag = Create(type); Exception error = null;
            object value = input == "nullObject" ? null : input == "wrongType" ? new ValueWString("wrong") : Protocol(type, input, flags);
            try { tag.ProcessReadResult(value, errorCode); } catch (Exception failure) { error = failure; }
            yield return new { kind = "timeTagReadBehavior", type, input, flags, errorCode = errorCode.ToString(),
                readError = Fault(error), state = Capture(tag) };
        }
    }
    internal static IEnumerable<object> GenerateS5Words()
    {
        foreach (var initial in new[] { false, true }) {
            using var buffer = new MemoryStream(); using var rows = new BinaryWriter(buffer);
            using var diagnostics = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            var faults = new List<object> { null }; var faultIds = new Dictionary<string, byte>();
            for (var raw = 0; raw <= ushort.MaxValue; raw++) {
                var tag = (PlcTagS5Time)Create("S5Time", initial); Exception error = null;
                try { tag.ProcessReadResult(new ValueWord((ushort)raw), 0); } catch (Exception failure) { error = failure; }
                byte faultId = 0;
                if (error != null) {
                    var fault = Fault(error); var key = JsonSerializer.Serialize(fault);
                    if (!faultIds.TryGetValue(key, out faultId)) { faultId = (byte)faults.Count; faultIds.Add(key, faultId); faults.Add(fault); }
                }
                using var serialized = new MemoryStream(); serialized.WriteByte(99);
                var length = tag.GetWriteValue().Serialize(serialized); var bytes = serialized.ToArray();
                if (length != 4 || bytes.Length != 5 || tag.LastReadError != 0 || tag.LastWriteError != 77)
                    throw new Exception("Unexpected S5TIME write/error state.");
                rows.Write(tag.TimeValue); rows.Write(tag.TimeBase); rows.Write(tag.Quality); rows.Write(faultId); rows.Write(bytes);
                var text = Encoding.UTF8.GetBytes(tag.ToString()); diagnostics.AppendData(BitConverter.GetBytes(text.Length)); diagnostics.AppendData(text);
            }
            yield return new { kind = "s5TimeAllWords", initial, rowCount = 65536, rowSize = 12, faults,
                rows = Convert.ToBase64String(buffer.ToArray()), diagnosticsSha256 = Convert.ToHexString(diagnostics.GetHashAndReset()).ToLowerInvariant() };
        }
    }
}
