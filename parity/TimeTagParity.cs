using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class TimeTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "Time", "LTime", "LTOD", "LDT", "TimeOfDay" })
        foreach (var text in name == "TimeOfDay" ? new[] { "0", "1", "999", "1000", "3723000", "3723001", "86399999", "86400000", "4294967295" }
            : name == "Time" ? new[] { "-2147483648", "-86400001", "-1", "0", "1", "1000", "90061001", "2147483647" }
            : name == "LTime" ? new[] { "-9223372036854775808", "-86400000000001", "-1", "0", "1", "1000000000", "90061000000001", "9223372036854775807" }
            : new[] { "0", "1", "1000000000", "86399999999999", "86400000000000", "18446744073709551615" })
        foreach (var mode in new[] { "good", "wrong", "error" })
        {
            var type = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name);
            var tag = (PlcTag)Activator.CreateInstance(type, "Test", new ItemAddress("52.1"), 123u);
            var property = type.GetProperty("Value"); var value = Convert.ChangeType(text, property.PropertyType);
            bool valid = true;
            try { property.SetValue(tag, value); } catch (System.Reflection.TargetInvocationException e) when (e.InnerException is ArgumentOutOfRangeException) { valid = false; }
            var hex = "";
            if (valid) {
                var protocol = tag.GetWriteValue(); using var stream = new MemoryStream(); protocol.Serialize(stream);
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
                tag.ProcessReadResult(mode == "good" ? protocol : mode == "wrong" ? new ValueWString("wrong") : null, mode == "error" ? 123UL : 0);
            }
            yield return new { kind = "timeTag", name, text, mode, valid, hex, quality = tag.Quality, diagnostic = tag.ToString() };
        }
    }
}
