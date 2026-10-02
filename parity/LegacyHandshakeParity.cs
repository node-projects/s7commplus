using HarpoS7.Utilities.Auth;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
internal static class LegacyHandshakeParity
{
    internal static IEnumerable<object> GenerateBoundaries()
    {
        var cases = new List<(string fingerprint, string version, uint sessionId, string raw)>();
        foreach (uint sessionId in new uint[] { 0x256, 0x7000103d })
        foreach (var version in new[] {
            null, "", "\u0085", "\ufeff", "\u00a0", "\u2000", "1;CPU;V3.1", "ﬀ;CPU;V3.1",
            "ß;CPU;v3.1", "1;CPU;V 3 .1", "1;CPU;V\t+3\r.1", "1;CPU;V\u00a03.1",
            "1;CPU;V\ufeff3.1", "1;CPU;V\u00853.1", "1;CPU;V3\0.1", "1;CPU;V3 \0.1",
            "1;CPU;V3\0 .1", "1;CPU;V2147483648.1", "1;CPU;V000000000000003.1",
            "1;CPU;V-3.1", "1;CPU;V10.1", "1;CPU;V9.1", "1;CPU;V３.1", "1;V3.1;V2.1"
        }) cases.Add(("00:B07654AC9CAA4ACA", version, sessionId, ";V3.1"));
        foreach (var fingerprint in new[] { " 0:x", "+0:x", "-0:x", "0 :x", "\t0:x", "\u00a00:x", "\ufeff0:x", "\u00850:x", "01:x", "03:x", "99:x", "0", "", null })
            cases.Add((fingerprint, "1;CPU;V3.1", 0x7000103d, ""));
        foreach (var raw in new[] { ";V3.1", ";v3.1", ";V2.9", ";V3.", "" })
            cases.Add(("00:B07654AC9CAA4ACA", null, 0x7000103d, raw));
        foreach (var item in cases) {
            var response = new CreateObjectResponse(1) { ObjectIds = new List<uint> { item.sessionId }, ResponseObject = new PObject() };
            if (item.fingerprint != null) response.ResponseObject.AddAttribute(Ids.ObjectVariableTypeName, new ValueWString(item.fingerprint));
            response.ResponseObject.AddAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(Enumerable.Range(0, 20).Select(i => (byte)i).ToArray()));
            if (item.version != null) {
                var version = new ValueStruct(Ids.LID_SessionVersionStruct);
                version.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(item.version));
                response.ResponseObject.AddAttribute(Ids.ServerSessionVersion, version);
            }
            var pdu = System.Text.Encoding.ASCII.GetBytes(item.raw);
            bool parsed = LegacyChallengeHandshake.TryParse(pdu, response, out var handshake);
            yield return new { kind = "legacyHandshakeBoundary", item.fingerprint, item.version, item.sessionId,
                pdu = Convert.ToHexString(pdu).ToLowerInvariant(), parsed,
                frame = parsed ? (int?)handshake.AuthenticationFrameKind : null,
                parsedVersion = handshake?.ServerSessionVersion, family = parsed ? (int?)handshake.KeyFamily : null };
        }
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var family in new[] { EPublicKeyFamily.S71500, EPublicKeyFamily.S71200, EPublicKeyFamily.PlcSim })
        foreach (uint sessionId in new uint[] { 0x256, 0x7000103d })
        foreach (var version in new[] { "", "1;CPU;V2.9", "1;CPU;V3.1", "1;CPU;v9.0", "1;CPU;V10.0" })
        foreach (bool raw in new[] { false, true })
        {
            var fingerprint = $"{(int)family:D2}:B07654AC9CAA4ACA";
            var challenge = Enumerable.Range(0, 20).Select(i => (byte)(i * 7)).ToArray();
            var versionValue = new ValueStruct(Ids.LID_SessionVersionStruct);
            versionValue.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(version));
            var response = new CreateObjectResponse(1) { ObjectIds = new List<uint> { sessionId }, ResponseObject = new PObject() };
            byte[] pdu = Array.Empty<byte>();
            if (raw) {
                using var stream = new MemoryStream();
                stream.Write(System.Text.Encoding.ASCII.GetBytes(fingerprint));
                stream.WriteByte(ElementID.Attribute); S7p.EncodeUInt32Vlq(stream, Ids.ServerSessionChallenge);
                new ValueUSIntArray(challenge).Serialize(stream);
                stream.Write(System.Text.Encoding.ASCII.GetBytes(version)); pdu = stream.ToArray();
            } else {
                response.ResponseObject.AddAttribute(Ids.ObjectVariableTypeName, new ValueWString(fingerprint));
                response.ResponseObject.AddAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(challenge));
                response.ResponseObject.AddAttribute(Ids.ServerSessionVersion, versionValue);
            }
            bool parsed = LegacyChallengeHandshake.TryParse(pdu, response, out var handshake);
            if (!parsed) throw new Exception("Expected handshake fixture to parse");
            var publicId = Enumerable.Range(0, 8).Select(i => (byte)i).ToArray();
            var sessionKeyId = Enumerable.Range(0, 8).Select(i => (byte)(255 - i)).ToArray();
            var blob = Enumerable.Range(0, family == EPublicKeyFamily.PlcSim ? 216 : 180).Select(i => (byte)i).ToArray();
            foreach (var role in new[] { LegacyServerSessionRole.EngineeringSystem, LegacyServerSessionRole.Hmi }) {
                var request = LegacyChallengeHandshake.CreateAuthenticationRequest(family, sessionId, publicId, sessionKeyId, blob, versionValue, role, handshake.AuthenticationFrameKind);
                using var output = new MemoryStream(); request.Serialize(output);
                var renewal = LegacyChallengeHandshake.CreateSessionKeyRenewalRequest(family, sessionId, publicId, sessionKeyId, blob);
                using var renewalOutput = new MemoryStream(); renewal.Serialize(renewalOutput);
                yield return new { kind = "legacyHandshake", family = (int)family, sessionId, version, raw, role = (int)role, fingerprint,
                    pdu = Convert.ToHexString(pdu).ToLowerInvariant(), parsedVersion = handshake.ServerSessionVersion,
                    frame = (int)handshake.AuthenticationFrameKind, omsFamily = (int)handshake.OmsKeyFamily,
                    request = Convert.ToHexString(output.ToArray()).ToLowerInvariant(), renewal = Convert.ToHexString(renewalOutput.ToArray()).ToLowerInvariant() };
            }
        }
    }
}
