using System.Reflection;
using S7CommPlusDriver.Alarming;

internal static class AlarmPlaceholderParity
{
    internal static IEnumerable<object> Generate()
    {
        object Invoke(string name, params object[] args) => typeof(S7CommPlusAlarmTextFormatter).GetMethod(name, BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, args);
        foreach (var value in new[] { int.MinValue, -1, 0, 1, 127, 128, 255, 32768, 65535, 0x41420043, unchecked((int)0xa0ff7f20), int.MaxValue })
        foreach (var width in new[] { 0, 2, 8, 16, 40 })
        foreach (var pad in new[] { ' ', '0' }) {
            yield return new { kind = "alarmIntegerFormat", value, width, pad = pad.ToString(),
                binary = Invoke("FormatBinary", value, width), signed = Invoke("FormatDecimalSigned", value, width, pad),
                unsigned = Invoke("FormatDecimalUnsigned", unchecked((uint)value), width, pad), hex = Invoke("FormatHex", value, width),
                text = Invoke("FormatAsString", value, width, pad),
                signedElements = "BCDIORTWXY?".Select(element => new { element = element.ToString(), value = Invoke("MakeSigned", value, element) }).ToArray() };
        }
        foreach (var value in new[] { "", "0", "000000000000000000001", "2147483647", "2147483648", "-1", "+1", " 1", "١", "99999999999999999999999999" })
            yield return new { kind = "alarmOptionalInteger", value, result = Invoke("ParseOptionalInt", value) };
        var method = typeof(S7CommPlusAlarmTextFormatter).GetMethod("TryParsePlaceholder", BindingFlags.NonPublic | BindingFlags.Static);
        var texts = new List<string> { "", "@", "@@", "@١%d@", "@1%١d@", "@2147483648%d@", "@00000000000000001%d@", "@1%.f@", "@1%t#@", "@1%t#name", "@1%+d@", "@1%d", "@1Q%d@", "@1%999999999999999999999d@" };
        foreach (var type in new[] { "", "B", "C", "D", "I", "O", "R", "T", "W", "X", "Y", "Z" })
        foreach (var format in new[] { "b", "d", "f", "s", "u", "X", "x", "t#list", "g" })
        foreach (var width in new[] { "", "08", "12.3" }) texts.Add("prefix @10" + type + "%" + width + format + "@ suffix");
        foreach (var text in texts) {
            var start = Math.Max(0, text.IndexOf('@')); object[] args = { text, start, null };
            bool success = (bool)method.Invoke(null, args);
            object parsed = null;
            if (success) {
                var p = args[2]; var t = p.GetType(); object Get(string name) => t.GetProperty(name).GetValue(p);
                parsed = new { index = Get("Index"), elementType = Get("ElementType")?.ToString(), widthText = Get("WidthText"), precisionText = Get("PrecisionText"), format = Get("Format").ToString(), end = Get("End"), isTextList = Get("IsTextList"), textListName = Get("TextListName") };
            }
            yield return new { kind = "alarmPlaceholder", text, start, parsed };
        }
    }
}
