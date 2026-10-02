using S7CommPlusDriver;

internal static class ExploreRequestParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var count in new[] { 0, 1, 128 })
        foreach (var filter in new[] { false, true })
        foreach (var integrity in new[] { false, true })
        {
            var request = new ExploreRequest(version) { SessionId = uint.MaxValue, SequenceNumber = 65535,
                ExploreId = 0x8a0e0001, ExploreRequestId = 128, ExploreChildsRecursive = 1, ExploreParents = 1,
                IntegrityId = uint.MaxValue, WithIntegrityId = integrity,
                AddressList = Enumerable.Range(0, count).Select(i => (uint)(i + 127)).ToList() };
            if (filter) { request.FilterData = new ValueStruct(42); request.FilterData.AddStructElement(1, new ValueDInt(-128)); }
            using var stream = new MemoryStream(); var length = request.Serialize(stream);
            yield return new { kind = "exploreRequest", version, count, filter, integrity, length,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), diagnostic = request.ToString().Replace("\r\n", "\n") };
        }
    }
}
