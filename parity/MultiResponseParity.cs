using S7CommPlusDriver;

internal static class MultiResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var read in new[] { false, true })
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var error in new ulong[] { 0, 128, ulong.MaxValue })
        foreach (var count in new[] { 0, 2 })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Response);
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, (ushort)(read ? Functioncode.GetMultiVariables : Functioncode.SetMultiVariables));
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, ushort.MaxValue); S7p.EncodeByte(stream, 0x34);
            S7p.EncodeUInt64Vlq(stream, error);
            if (read) {
                for (var i = 0; i < count; i++) {
                    S7p.EncodeUInt32Vlq(stream, (uint)(i + 128));
                    if (i == 0) new ValueDInt(int.MinValue).Serialize(stream);
                    else new ValueWString("Grüße世界").Serialize(stream);
                }
                S7p.EncodeByte(stream, 0);
            }
            for (var i = 0; i < count; i++) {
                S7p.EncodeUInt32Vlq(stream, (uint)(i + 1)); S7p.EncodeUInt64Vlq(stream, error);
            }
            S7p.EncodeByte(stream, 0); S7p.EncodeUInt32Vlq(stream, uint.MaxValue);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 8;
            IS7pResponse response = read ? new GetMultiVariablesResponse(version) : new SetMultiVariablesResponse(version);
            var reportedLength = response is GetMultiVariablesResponse get ? get.Deserialize(stream) : ((SetMultiVariablesResponse)response).Deserialize(stream);
            yield return new { kind = "multiResponse", input = response.GetType().Name, hex, reportedLength,
                consumed = stream.Position - 8, version, error = error.ToString(), count,
                diagnostic = response.ToString().Replace("\r\n", "\n") };
        }
    }
}
