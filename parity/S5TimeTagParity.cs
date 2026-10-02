using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class S5TimeTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var digits in new[] { 0, 1, 9, 10, 15, 0x10, 0x99, 0xff, 0x100, 0x999, 0x99a, 0x9ff, 0xaaa, 0xfff })
        for (var flags = 0; flags < 16; flags++)
        {
            var raw = (ushort)((flags << 12) | digits);
            var tag = new PlcTagS5Time("Test", new ItemAddress(), 123) { TimeValue = 123, TimeBase = 2 };
            bool threw = false;
            try { tag.ProcessReadResult(new ValueWord(raw), 0); } catch (ArgumentOutOfRangeException) { threw = true; }
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            yield return new { kind = "s5TimeTag", raw, threw, timeValue = tag.TimeValue, timeBase = tag.TimeBase, quality = tag.Quality,
                diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
