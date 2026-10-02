using S7CommPlusDriver;

internal static class ItemAddressParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var input in new[] { "", " ", ".", "50", "50.", "50.1.", "50.1..", "50..1", ".50.1", "0x50.1", "50.+1", "50.-1", "50. 1", "50.1\n", "50.100000000", "100000000.1", "00000000000050.0000000000001", "ffffffff.FFFFFFFF", "8a0dffff.0", "8a0e0000.1", "4f.1", "50.1", "51.1", "52.1", "53.1", "54.1", "55.1", "50.a.B.c.D.e.f.123.456.789.abc.def" })
        {
            ItemAddress address = null;
            try { address = new ItemAddress(input); } catch (ArgumentException) { }
            if (address == null) yield return new { kind = "itemAddressParse", input, valid = false };
            else {
                using var stream = new MemoryStream(); var length = address.Serialize(stream);
                yield return new { kind = "itemAddressParse", input, valid = true, area = address.AccessArea, subArea = address.AccessSubArea,
                    ids = address.CopyLocalIds(), access = address.GetAccessString(), length, hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(),
                    diagnostic = address.ToString().Replace("\r\n", "\n") };
            }
        }
        foreach (var count in new[] { 0, 1, 4, 5, 8, 9, 17 })
        foreach (var materialize in new[] { false, true })
        {
            var address = new ItemAddress(0x52, 128) { SymbolCrc = uint.MaxValue };
            for (var i = 0; i < count; i++) address.AddLocalId((uint)(i * 127));
            if (materialize) { address.LID.Add(uint.MaxValue); if (count > 0) address.LID[0] = 42; }
            address.AddLocalId(12345);
            address.SetAccessAreaToDatablock(0xffff1234);
            using var stream = new MemoryStream(); var length = address.Serialize(stream);
            yield return new { kind = "itemAddressStorage", count, materialize, ids = address.CopyLocalIds(), fields = address.GetNumberOfFields(),
                access = address.GetAccessString(), length, hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), diagnostic = address.ToString().Replace("\r\n", "\n") };
        }
    }
}
