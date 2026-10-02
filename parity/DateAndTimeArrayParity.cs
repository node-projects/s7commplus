using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DateAndTimeArrayParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var count in new[] { 0, 1, 2, 5 })
        foreach (var truncate in new[] { false, true })
        {
            var tag = new PlcTagDateAndTimeArray("Test", new ItemAddress(), 123);
            tag.Value = Enumerable.Range(0, count).Select(i => new DateTime(2024, 2, 29, 12, 34, 56, 123 + 111 * i)).ToArray();
            var input = (ValueUSIntArray)tag.GetWriteValue();
            var bytes = input.GetValue();
            if (truncate && bytes.Length > 0) bytes = bytes.Take(bytes.Length - 1).ToArray();
            bool threw = false;
            try { tag.ProcessReadResult(new ValueUSIntArray(bytes), 0); } catch (Exception) { threw = true; }
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            yield return new { kind = "dateAndTimeArray", count, truncate, threw, bytes = bytes.Select(b => (int)b).ToArray(),
                ticks = tag.Value.Select(d => d.Ticks.ToString()).ToArray(), quality = tag.Quality, diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
