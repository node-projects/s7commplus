using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class WStringTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var max in new ushort[] { 0, 1, 4, 254 })
        foreach (var text in new[] { "", "A", "Grüße", "測試", "😀", "\ufeffA" })
        {
            var tag = new PlcTagWString("Test", new ItemAddress("52.1"), 123, max);
            bool valid = true; try { tag.Value = text; } catch (ArgumentOutOfRangeException) { valid = false; }
            var hex = "";
            if (valid) { using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream); hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); tag.ProcessReadResult(tag.GetWriteValue(), 0); }
            yield return new { kind = "wstringTag", max, text, valid, hex, value = tag.Value, quality = tag.Quality, diagnostic = tag.ToString() };
        }
        foreach (var words in new ushort[][] { new ushort[] { }, new ushort[] { 254 }, new ushort[] { 254, 2, 65 }, new ushort[] { 254, 1, 0xd800 }, new ushort[] { 254, 1, 0xdc00 }, new ushort[] { 0, 1, 65 }, new ushort[] { 254, 2, 0xd83d, 0xde00 } })
        {
            var tag = new PlcTagWString("Test", new ItemAddress(), 123); bool threw = false;
            try { tag.ProcessReadResult(new ValueUIntArray(words), 0); } catch (Exception) { threw = true; }
            yield return new { kind = "wstringTagRead", words, threw, value = tag.Value, quality = tag.Quality };
        }
    }
}
