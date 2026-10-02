using S7CommPlusDriver;

internal static class SessionResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var kind in new[] { "initSslResponse", "deleteObjectResponse" })
        foreach (var integrity in new[] { false, true })
        foreach (var error in new[] { "none", "empty", "attribute", "nested" })
        {
            if (kind == "initSslResponse" && integrity) continue;
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Response);
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, (ushort)(kind == "initSslResponse" ? Functioncode.InitSsl : Functioncode.DeleteObject)); S7p.EncodeUInt16(stream, 0);
            S7p.EncodeUInt16(stream, 65535); S7p.EncodeByte(stream, 0x34);
            S7p.EncodeUInt64Vlq(stream, error == "none" ? 0UL : 0x4000000000000080UL);
            if (kind == "deleteObjectResponse") S7p.EncodeUInt32(stream, uint.MaxValue);
            if (error != "none") {
                if (error == "attribute") {
                    S7p.EncodeByte(stream, ElementID.Attribute); S7p.EncodeUInt32Vlq(stream, 128);
                    new ValueWString("測試").Serialize(stream);
                } else if (error == "nested") {
                    var obj = new PObject(42, 43, 44); obj.AddAttribute(128, new ValueWString("測試"));
                    var child = new PObject(45, 46, 47); child.AddAttribute(129, new ValueDInt(-128)); obj.AddObject(child);
                    obj.Serialize(stream);
                }
                S7p.EncodeByte(stream, 0);
            }
            if (integrity) S7p.EncodeUInt32Vlq(stream, uint.MaxValue);
            S7p.EncodeByte(stream, 0xaa);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 8;
            IS7pResponse response = kind == "initSslResponse" ? new InitSslResponse(version) : new DeleteObjectResponse(version, integrity);
            var reportedLength = response is InitSslResponse ssl ? ssl.Deserialize(stream) : ((DeleteObjectResponse)response).Deserialize(stream);
            var consumed = stream.Position - 8;
            var bytes = stream.ToArray();
            var truncated = new List<object>();
            for (var size = 0; size < bytes.Length - 1; size++) {
                using var partial = new MemoryStream(bytes.Take(size).ToArray());
                var rejected = false;
                try {
                    if (kind == "initSslResponse") InitSslResponse.DeserializeFromPdu(partial);
                    else DeleteObjectResponse.DeserializeFromPdu(partial, integrity);
                } catch { rejected = true; }
                truncated.Add(new { rejected, position = partial.Position });
            }
            yield return new { kind, version, integrity, error, hex, reportedLength,
                consumed, truncated, diagnostic = response.ToString().Replace("\r\n", "\n") };
        }
    }
}
