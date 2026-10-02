using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DateTagParity
{
    internal static IEnumerable<object> Generate()
    {
        var lower = new DateTime(1990, 1, 1); var upper = new DateTime(2169, 6, 6);
        foreach (var input in new[] { lower.AddTicks(-1), lower, lower.AddTicks(1), lower.AddHours(12), new DateTime(2000, 2, 29), new DateTime(2100, 3, 1), upper.AddTicks(-1), upper, upper.AddTicks(1) })
        {
            var tag = new PlcTagDate("Test", new ItemAddress(), 123); bool valid = true;
            try { tag.Value = input; } catch (ArgumentOutOfRangeException) { valid = false; }
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            yield return new { kind = "dateTag", ticks = input.Ticks.ToString(), valid, stored = tag.Value.Ticks.ToString(), diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
        foreach (var days in new ushort[] { 0, 1, 365, 3652, 40178, 65534, 65535 })
        foreach (var mode in new[] { "good", "wrong", "error" })
        {
            var tag = new PlcTagDate("Test", new ItemAddress(), 123);
            tag.ProcessReadResult(mode == "good" ? new ValueUInt(days) : mode == "wrong" ? new ValueWord(days) : null, mode == "error" ? 123UL : 0);
            yield return new { kind = "dateTagRead", days, mode, stored = tag.Value.Ticks.ToString(), diagnostic = tag.ToString(), quality = tag.Quality };
        }
    }
}
