using S7CommPlusDriver;

internal static class GetVariableResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var mode in new[] { "direct", "prefix", "absent", "streamed", "set" })
        foreach (var code in new ulong[] { 0, 128, ulong.MaxValue })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Response);
            S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, (ushort)(mode == "set" ? Functioncode.SetVariable : mode == "streamed" ? Functioncode.GetVarSubStreamed : Functioncode.GetVariable)); S7p.EncodeUInt16(stream, 0);
            S7p.EncodeUInt16(stream, 65535); S7p.EncodeByte(stream, 0x34); S7p.EncodeUInt64Vlq(stream, code);
            if (mode != "direct" && mode != "set") S7p.EncodeByte(stream, 0xff);
            if (mode != "absent" && mode != "set") new ValueWString("Grüße測試", 0x80).Serialize(stream);
            S7p.EncodeUInt32Vlq(stream, 127);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 8;
            if (mode == "set") {
                var set = new SetVariableResponse(version);
                var length = set.Deserialize(stream);
                yield return new { kind = "getVariableResponse", input = mode, hex, reportedLength = length,
                    consumed = stream.Position - 8, version, code = code.ToString(), expected = (string)null,
                    diagnostic = set.ToString().Replace("\r\n", "\n") };
                continue;
            }
            if (mode == "streamed") {
                var streamed = new GetVarSubstreamedResponse(version);
                var length = streamed.Deserialize(stream);
                yield return new { kind = "getVariableResponse", input = mode, hex, reportedLength = length,
                    consumed = stream.Position - 8, version, code = code.ToString(),
                    expected = ((ValueWString)streamed.Value).GetValue(),
                    diagnostic = streamed.ToString().Replace("\r\n", "\n") };
                continue;
            }
            var response = new GetVariableResponse(version);
            var reportedLength = response.Deserialize(stream);
            yield return new { kind = "getVariableResponse", input = mode, hex, reportedLength,
                consumed = stream.Position - 8, version, code = code.ToString(),
                expected = response.Value is ValueWString text ? text.GetValue() : null,
                diagnostic = response.ToString().Replace("\r\n", "\n") };
        }
    }
}
