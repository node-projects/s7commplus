using System.Globalization;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmAssociatedValueParity
{
    internal static IEnumerable<object> Generate()
    {
        var payloads = new (uint type, string hex)[] {
            (Ids.TI_BOOL, "ff"), (Ids.TI_BYTE, "ff"), (Ids.TI_CHAR, "e4"), (Ids.TI_WORD, "ffff"), (Ids.TI_INT, "8000"),
            (Ids.TI_DWORD, "ffffffff"), (Ids.TI_DINT, "80000000"), (Ids.TI_REAL, "3fc00000"), (Ids.TI_LREAL, "4004000000000000"),
            (Ids.TI_USINT, "ff"), (Ids.TI_UINT, "ffff"), (Ids.TI_UDINT, "ffffffff"), (Ids.TI_SINT, "80"), (Ids.TI_WCHAR, "d800"),
            (Ids.TI_STRING_START + 8, "08034772fc"), (Ids.TI_WSTRING_START + 8, "000800026e2cd800"), (0, "")
        };
        foreach (var payload in payloads)
        foreach (var position in new[] { 0, 1, 10, 11 }) {
            var blobs = Enumerable.Range(0, 12).Select(i => new ValueBlob(i == position ? payload.type : 0, i == position ? Convert.FromHexString(payload.hex) : Array.Empty<byte>())).ToArray();
            var values = S7CommPlusAlarmAssociatedValues.FromValueBlob(new ValueBlobArray(blobs));
            yield return new { kind = "alarmAssociatedBlobs", type = payload.type, payload.hex, position,
                slots = Enumerable.Range(1, 10).Select(i => { var v = values.GetValue(i); return v == null ? null : new { type = v.TypeInfo, textUnits = v.GetString().Select(c => (int)c).ToArray(), signed = Read(() => v.GetSignedInteger()), real = v.GetReal().ToString("R", CultureInfo.InvariantCulture) }; }).ToArray(),
                diagnosticUnits = values.ToString().Replace("\r\n", "\n").Select(c => (int)c).ToArray() };
        }
        foreach (var position in new[] { -1, 0, 1, 2, 3, 8, 9 })
        foreach (var element in "BYCWIXDRO?") {
            var bytes = Convert.FromHexString("ffffffff3fc00000");
            var values = S7CommPlusAlarmAssociatedValues.FromValueBlob(new ValueBlobArray(new[] { new ValueBlob(0, Array.Empty<byte>()), new ValueBlob(0, bytes) }));
            var integerOk = values.TryGetPackedStandardInteger(position, element, out var integer);
            var realOk = values.TryGetPackedStandardReal(position, element, out var real);
            yield return new { kind = "alarmPacked", position, element = element.ToString(), integerOk, integer, realOk, real = real.ToString("R", CultureInfo.InvariantCulture) };
        }
        var types = new uint[] { Ids.TI_BOOL, Ids.TI_BYTE, Ids.TI_USINT, Ids.TI_SINT, Ids.TI_WORD, Ids.TI_UINT, Ids.TI_INT, Ids.TI_DWORD, Ids.TI_UDINT, Ids.TI_DINT, Ids.TI_REAL, Ids.TI_LREAL, Ids.TI_CHAR, Ids.TI_WCHAR, Ids.TI_STRING, Ids.TI_WSTRING, 0u };
        foreach (var type in types)
        foreach (var integer in new[] { long.MinValue, -4294967297L, -129, -1, 0, 127, 255, 65535, 4294967295, long.MaxValue })
        {
            var value = new S7CommPlusAlarmAssociatedValue(type); value.SetInt(integer); value.SetBool(integer > 0); value.SetReal(2.5); value.SetString("Grüße");
            yield return Vector(value, integer, integer > 0, 2.5);
        }
        foreach (var real in new[] { double.NaN, double.PositiveInfinity, double.NegativeInfinity, -9223372036854775808d, 9223372036854775808d, 18446744073709551616d, -2.5, -1.5, -0.5, 0, 0.5, 1.5, 2.5, 3.5, 255.9 }) {
            var value = new S7CommPlusAlarmAssociatedValue(Ids.TI_LREAL); value.SetReal(real); value.SetString("Grüße");
            yield return Vector(value, 0, false, real);
        }
    }
    private static string Read(Func<object> getter) { try { return Convert.ToString(getter(), CultureInfo.InvariantCulture); } catch (OverflowException) { return "overflow"; } }
    private static object Vector(S7CommPlusAlarmAssociatedValue value, long integer, bool boolean, double real) => new {
        kind = "alarmAssociatedValue", type = value.TypeInfo, integer = integer.ToString(), boolean, real = real.ToString("R", CultureInfo.InvariantCulture),
        value.IsString, value.IsReal, text = value.GetString(), signed = Read(() => value.GetSignedInteger()), unsigned = Read(() => value.GetUnsignedInteger()),
        diagnostic = value.ToString(), elements = "BYCWIXDRO?".Select(element => new { element = element.ToString(), integer = Read(() => value.GetIntegerByElementType(element)), real = Read(() => value.GetRealByElementType(element)) }).ToArray()
    };
}
