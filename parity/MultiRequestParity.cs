using S7CommPlusDriver;

internal static class MultiRequestParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var count in new[] { 0, 1, 128 })
        foreach (var mode in new[] { "read", "symbolic", "raw", "object", "setup" })
        foreach (var integrity in new[] { false, true })
        {
            var addresses = Enumerable.Range(0, count).Select(i => new ItemAddress("8A0E0001.80.2") { SymbolCrc = (uint)i }).ToList();
            IS7pRequest request;
            if (mode == "read") request = new GetMultiVariablesRequest(2) { LinkId = 0x1234, AddressList = addresses };
            else {
                var write = new SetMultiVariablesRequest(2) {
                    InObjectId = mode == "object" ? 0xffffffff : 0,
                    UseRawAddressList = mode == "raw", AddressListVar = addresses,
                    AddressList = Enumerable.Range(0, count).Select(i => (uint)i + 128).ToList(),
                    ValueList = Enumerable.Range(0, count).Select(i => (PValue)new ValueDInt(-i)).ToList()
                };
                request = write;
            }
            request.SessionId = 0x12345678; request.SequenceNumber = 65535;
            request.IntegrityId = 128; request.WithIntegrityId = integrity;
            if (mode == "setup") {
                var version = new ValueStruct(42); version.AddStructElement(1, new ValueUDInt(7));
                ((SetMultiVariablesRequest)request).SetSessionSetupData(0x12345678, version);
            }
            using var stream = new MemoryStream();
            var length = request.Serialize(stream);
            yield return new { kind = "multiRequest", input = mode, count, integrity, length,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), diagnostic = request.ToString().Replace("\r\n", "\n") };
        }
    }
}
