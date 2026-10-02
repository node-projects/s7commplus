using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DateAndTimeTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var bytes in new byte[][] {
            new byte[] { 0x90,1,1,0,0,0,0,0 }, new byte[] { 0x99,0x12,0x31,0x23,0x59,0x59,0x99,0x97 },
            new byte[] { 0,2,0x29,0x12,0x34,0x56,0x12,0x30 }, new byte[] { 0x89,0x12,0x31,0x23,0x59,0x59,0x99,0x90 },
            new byte[] { 0x89,0x12,0x31,0x23,0x59,0x59,0xff,0xf0 }, new byte[] { 0x90,1,1,0,0,0,0xff,0xf0 },
            new byte[] { 1,2,0x29,0,0,0,0,0 }, new byte[] { 0,0x13,1,0,0,0,0,0 },
            new byte[] { 0,1,1,0x24,0,0,0,0 }, new byte[] { 0,1,1,0,0x60,0,0,0 },
            new byte[] { 0,1,1,0,0,0x60,0,0 }, new byte[] { 0 }, new byte[] { } })
        {
            var tag = new PlcTagDateAndTime("Test", new ItemAddress(), 123); bool threw = false;
            try { tag.ProcessReadResult(new ValueUSIntArray(bytes), 0); } catch (Exception) { threw = true; }
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            yield return new { kind = "dateAndTimeTag", bytes = bytes.Select(b => (int)b).ToArray(), threw, ticks = tag.Value.Ticks.ToString(), quality = tag.Quality,
                diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
