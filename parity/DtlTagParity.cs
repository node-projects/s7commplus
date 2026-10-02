using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class DtlTagParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var ns in new uint[] { 0, 1, 1000, 1000000, 999999999, 1000000000 })
        foreach (var mode in new[] { "good", "badDate", "wrongId", "wrongElement", "missing" })
        {
            var tag = new PlcTagDTL("Test", new ItemAddress(), 123);
            var structure = new ValueStruct(mode == "wrongId" ? 42u : 0x02000043u) { PackedStructInterfaceTimestamp = ulong.MaxValue };
            var bytes = new byte[] { 0x07, 0xe8, (byte)(mode == "badDate" ? 13 : 2), 29, 7, 12, 34, 56, (byte)(ns >> 24), (byte)(ns >> 16), (byte)(ns >> 8), (byte)ns };
            if (mode != "missing") structure.AddStructElement(0x02000043, mode == "wrongElement" ? new ValueUInt(1) : new ValueByteArray(bytes));
            bool threw = false; try { tag.ProcessReadResult(structure, 0); } catch (Exception) { threw = true; }
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            yield return new { kind = "dtlTag", ns, mode, threw, ticks = tag.Value.Ticks.ToString(), nanosecond = tag.ValueNanosecond,
                timestamp = tag.DTLInterfaceTimestamp.ToString(), quality = tag.Quality, diagnostic = tag.ToString(), hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
