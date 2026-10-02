using S7CommPlusDriver;

internal static class LegacyInitializationResponseParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "valid", "nonzero", "invalid", "truncated" }) {
            var bytes = TlsInitializationResponseParity.Response("setup", mode == "nonzero");
            if (mode == "invalid") { bytes[4] = 0; bytes[5] = 0; }
            if (mode == "truncated") bytes = bytes[..^2];
            string category = null, errorType = null, message = null;
            using var input = new MemoryStream(bytes);
            try { var response = SetMultiVariablesResponse.DeserializeFromPdu(input); category = response == null || response.ReturnValue != 0 ? "authentication" : "success"; }
            catch (InvalidDataException error) { category = "unexpected"; errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "legacyAuthenticationResponse", mode, responseHex = Convert.ToHexString(bytes).ToLowerInvariant(), category, errorType, message };
        }
        foreach (var mode in new[] { "valid", "zero", "single", "empty", "opcode", "function", "nonzero" }) {
            var bytes = TlsInitializationResponseParity.Response("create", mode == "nonzero", mode);
            if (mode == "opcode") bytes[1] = Opcode.Request;
            if (mode == "function") { bytes[4] = 0; bytes[5] = 0; }
            using var input = new MemoryStream(bytes);
            var created = CreateObjectResponse.DeserializeFromPdu(input);
            var invalid = created == null || created.ObjectIds == null || created.ObjectIds.Count == 0;
            var sessionId = invalid ? 0u : created.ObjectIds[0];
            var sessionId2 = invalid || created.ObjectIds.Count < 2 ? 0u : created.ObjectIds[1];
            var challenge = !invalid && S7CommPlusDriver.Internal.LegacyChallengeHandshake.TryParse(bytes, created, out _);
            yield return new { kind = "legacyInitializationResponse", mode, responseHex = Convert.ToHexString(bytes).ToLowerInvariant(), sessionId, sessionId2,
                result = invalid ? S7Consts.errIsoInvalidPDU6 : challenge ? 0 : S7Consts.errS7CommPlusLegacyAuthentication };
        }
    }
}
