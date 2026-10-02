using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class PlcTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "Bool", "Byte", "Word", "Int", "DWord", "DInt", "Real", "LReal", "ULInt", "LInt", "LWord", "USInt", "UInt", "UDInt", "SInt" })
        foreach (var mode in new[] { "good", "wrong", "error", "null" })
        {
            var type = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name);
            var tag = (PlcTag)Activator.CreateInstance(type, "Test", new ItemAddress("52.1"), 123u);
            var valueProperty = type.GetProperty("Value");
            var scalarType = valueProperty.PropertyType;
            var value = scalarType == typeof(bool) ? (object)true : Convert.ChangeType(scalarType == typeof(float) || scalarType == typeof(double) ? 1.25 : 42, scalarType);
            valueProperty.SetValue(tag, value);
            var protocolValue = tag.GetWriteValue();
            using var input = new MemoryStream(); protocolValue.Serialize(input);
            var hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant();
            bool threw = false;
            try { tag.ProcessReadResult(mode == "good" ? protocolValue : mode == "wrong" ? new ValueWString("wrong") : null, mode == "error" ? 123UL : 0); }
            catch (NullReferenceException) { threw = true; }
            tag.ProcessWriteResult(ulong.MaxValue);
            using var output = new MemoryStream(); tag.GetWriteValue().Serialize(output);
            yield return new { kind = "plcTag", name, mode, hex, threw, quality = tag.Quality,
                lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString(),
                diagnostic = tag.ToString(), encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
    }
}
