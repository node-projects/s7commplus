using S7CommPlusDriver;

internal static class CreateObjectResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var count in new[] { 0, 2, 255 })
        foreach (var nested in new[] { false, true })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Response);
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, Functioncode.CreateObject); S7p.EncodeUInt16(stream, 0);
            S7p.EncodeUInt16(stream, 65535); S7p.EncodeByte(stream, 0x34); S7p.EncodeUInt64Vlq(stream, 128);
            S7p.EncodeByte(stream, (byte)count);
            for (var i = 0; i < count; i++) S7p.EncodeUInt32Vlq(stream, uint.MaxValue - (uint)i);
            var obj = new PObject(42, 43, 44); obj.AddAttribute(128, new ValueWString("測試"));
            if (nested) {
                var child = new PObject(45, 46, 47); child.AddAttribute(129, new ValueDInt(-128)); obj.AddObject(child);
            }
            obj.Serialize(stream); S7p.EncodeUInt32(stream, 0);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 8; var response = new CreateObjectResponse(version);
            var reportedLength = response.Deserialize(stream);
            var consumed = stream.Position - 8;
            var bytes = stream.ToArray();
            var truncated = new List<object>();
            for (var size = 0; size < bytes.Length - 3; size++) {
                using var partial = new MemoryStream(bytes.Take(size).ToArray());
                var rejected = false;
                try { CreateObjectResponse.DeserializeFromPdu(partial); } catch { rejected = true; }
                truncated.Add(new { rejected, position = partial.Position });
            }
            yield return new { kind = "createObjectResponse", version, count, nested, hex, reportedLength,
                consumed, truncated, diagnostic = response.ToString().Replace("\r\n", "\n") };
        }
    }
}
