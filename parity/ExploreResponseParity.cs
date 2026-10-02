using S7CommPlusDriver;

internal static class ExploreResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var integrity in new[] { false, true })
        foreach (var count in new[] { 0, 1, 3 })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Response);
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, Functioncode.Explore); S7p.EncodeUInt16(stream, 0);
            S7p.EncodeUInt16(stream, 65535); S7p.EncodeByte(stream, 0x34); S7p.EncodeUInt64Vlq(stream, 128);
            S7p.EncodeUInt32(stream, 0x8a0e0001);
            if (integrity) S7p.EncodeUInt32Vlq(stream, uint.MaxValue);
            for (var i = 0; i < count; i++) {
                var obj = new PObject((uint)i + 1, 42, 7);
                obj.AddAttribute(128, new ValueWString("測試"));
                var child = new PObject((uint)i + 100, 43, 8);
                child.AddAttribute(129, new ValueDInt(-128)); obj.AddObject(child);
                obj.Serialize(stream);
            }
            S7p.EncodeByte(stream, 0);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 8;
            var response = new ExploreResponse(version) { WithIntegrityId = integrity };
            var reportedLength = response.Deserialize(stream);
            yield return new { kind = "exploreResponse", hex, version, integrity, count, reportedLength,
                consumed = stream.Position - 8, diagnostic = response.ToString().Replace("\r\n", "\n") };
        }
    }
}
