using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DtlArrayParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var count in new[] { 0, 1, 3 })
        foreach (var companion in new[] { false, true })
        foreach (var aggregate in new[] { false, true })
        {
            var tag = new PlcTagDTLArray("Test", new ItemAddress(), 123);
            tag.Value = Enumerable.Range(0, count).Select(i => new DateTime(2024, 2, 29, 12, 34, i)).ToArray();
            if (companion) {
                tag.ValueNanosecond = Enumerable.Range(0, count).Select(i => (uint)(123 + i)).ToArray();
                tag.DTLInterfaceTimestamps = Enumerable.Range(0, count).Select(i => (ulong)(42 + i)).ToArray();
            }
            var wire = tag.GetWriteValue();
            using var stream = new MemoryStream(); wire.Serialize(stream);
            if (aggregate) {
                var elements = new List<PlcTag>();
                foreach (var value in ((ValueStructArray)wire).GetValue()) {
                    var child = new PlcTagDTL("Element", new ItemAddress(), 123); child.ProcessReadResult(value, 0); elements.Add(child);
                }
                tag.SetAggregateElements(elements); tag.CompleteAggregateRead(0); tag.PrepareAggregateWrite();
            } else tag.ProcessReadResult(wire, 0);
            yield return new { kind = "dtlArray", count, companion, aggregate, ticks = tag.Value.Select(v => v.Ticks.ToString()).ToArray(),
                ns = tag.ValueNanosecond, timestamps = tag.DTLInterfaceTimestamps.Select(v => v.ToString()).ToArray(), quality = tag.Quality,
                diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
