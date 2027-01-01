using S7CommPlusDriver;

internal static class TlsInitializationResponseParity
{
    internal static byte[] Response(string phase, bool nonzero, string metadata = "valid")
    {
        using var stream = new MemoryStream();
        var function = phase == "ssl" ? Functioncode.InitSsl : phase == "create" ? Functioncode.CreateObject : Functioncode.SetMultiVariables;
        S7p.EncodeByte(stream, phase == "setup" ? (byte)2 : (byte)1); S7p.EncodeByte(stream, Opcode.Response);
        S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, (ushort)function); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeUInt16(stream, 1); S7p.EncodeByte(stream, phase == "create" ? (byte)0x36 : (byte)0x34); S7p.EncodeUInt64Vlq(stream, nonzero ? 3ul : 0ul);
        if (phase == "create") {
            var ids = metadata == "empty" ? Array.Empty<uint>() : metadata == "single" ? new uint[] { 42 } : new uint[] { metadata == "zero" ? 0u : 42u, 43 };
            S7p.EncodeByte(stream, (byte)ids.Length); foreach (var id in ids) S7p.EncodeUInt32Vlq(stream, id);
            var obj = new PObject(42, Ids.ClassServerSession, 0);
            var version = new ValueStruct(314); version.AddStructElement(319, new ValueWString("1;model;V2.9"));
            if (metadata != "missingVersion") obj.AddAttribute(Ids.ServerSessionVersion, metadata == "wrongVersion" ? new ValueDInt(5) : version);
            obj.Serialize(stream); S7p.EncodeUInt32(stream, 0);
        } else if (phase == "setup") { S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeUInt32Vlq(stream, 1); }
        return stream.ToArray();
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "valid", "zero", "empty", "single", "missingVersion", "wrongVersion" }) {
            var bytes = Response("create", false, mode); uint sessionId = 0, sessionId2 = 0; string category = null, setupHex = null;
            using var input = new MemoryStream(bytes);
            var created = CreateObjectResponse.DeserializeFromPdu(input);
            try {
                sessionId = created.ObjectIds[0]; sessionId2 = created.ObjectIds[1];
                var version = (ValueStruct)created.ResponseObject.GetAttribute(Ids.ServerSessionVersion);
                var setup = new SetMultiVariablesRequest(ProtocolVersion.V2); setup.SetSessionSetupData(sessionId, version);
                using var output = new MemoryStream(); setup.Serialize(output); setupHex = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
            } catch (ArgumentOutOfRangeException) { category = "index"; }
            catch (KeyNotFoundException) { category = "attribute"; }
            catch (InvalidCastException) { category = "cast"; }
            yield return new { kind = "tlsInitializationMetadata", mode, createHex = Convert.ToHexString(bytes).ToLowerInvariant(),
                sslHex = Convert.ToHexString(Response("ssl", false)).ToLowerInvariant(), setupResponseHex = Convert.ToHexString(Response("setup", false)).ToLowerInvariant(),
                sessionId, sessionId2, category, setupHex };
        }
        foreach (var phase in new[] { "ssl", "create", "setup" })
        foreach (var mode in new[] { "valid", "nonzero", "opcode", "function" })
        {
            var responses = new Dictionary<string, string>();
            foreach (var stage in new[] { "ssl", "create", "setup" }) {
                var bytes = Response(stage, stage == phase && mode == "nonzero");
                if (stage == phase && mode == "opcode") bytes[1] = Opcode.Request;
                if (stage == phase && mode == "function") { bytes[4] = 0; bytes[5] = 0; }
                responses[stage] = Convert.ToHexString(bytes).ToLowerInvariant();
            }
            using var input = new MemoryStream(Convert.FromHexString(responses[phase]));
            var valid = phase == "ssl" ? InitSslResponse.DeserializeFromPdu(input) != null
                : phase == "create" ? CreateObjectResponse.DeserializeFromPdu(input) != null
                : SetMultiVariablesResponse.DeserializeFromPdu(input) != null;
            // These are the exact null-response branches in C# ConnectTls.
            var result = valid ? 0 : phase == "ssl" ? S7Consts.errInitSslResponse
                : phase == "create" ? S7Consts.errIsoInvalidPDU6 : S7Consts.errIsoInvalidPDU7;
            yield return new { kind = "tlsInitializationResponse", phase, mode, responses, result };
        }
    }
}
