using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class SpecialPlcTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "Pointer", "Any", "WChar" })
        foreach (var seed in new[] { 0, 7, 128, 255, 65535 })
        foreach (var mode in new[] { "good", "wrong", "error" })
        {
            var type = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name);
            var tag = (PlcTag)Activator.CreateInstance(type, "Test", new ItemAddress("52.1"), 123u);
            var property = type.GetProperty("Value");
            object value = name == "WChar" ? (object)(char)seed : Enumerable.Range(0, name == "Pointer" ? 6 : 10).Select(i => (byte)((seed + i * 31) & 255)).ToArray();
            property.SetValue(tag, value);
            var protocol = tag.GetWriteValue();
            using var stream = new MemoryStream(); protocol.Serialize(stream);
            tag.ProcessReadResult(mode == "good" ? protocol : mode == "wrong" ? new ValueWString("wrong") : null, mode == "error" ? 123UL : 0);
            yield return new { kind = "specialPlcTag", name, seed, mode, quality = tag.Quality, diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
