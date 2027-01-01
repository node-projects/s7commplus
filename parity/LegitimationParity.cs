using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Legitimation;
internal static class LegitimationParity
{
    internal static IEnumerable<object> Generate()
    {
        var build = typeof(S7CommPlusProtocolSession).GetMethod("buildLegitimationPayload", BindingFlags.NonPublic | BindingFlags.Static)!;
        foreach (string password in new[] { "", "password", "päss🔑", new string('x', 65) })
        foreach (string username in new[] { "", "operator", "操作员" })
        {
            var payload = (byte[])build.Invoke(null, new object[] { password, username })!;
            var exporter = Enumerable.Range(0, 32).Select(i => (byte)i).ToArray();
            var iv = Enumerable.Range(0, 16).Select(i => (byte)(i * 7)).ToArray();
            var key = LegitimationCrypto.sha256(exporter);
            var secondKey = LegitimationCrypto.sha256(key);
            byte[] Request(byte[] encrypted, ushort sequence, uint integrity)
            {
                var request = new SetVariableRequest(2) { SessionId = 42, InObjectId = 42, SequenceNumber = sequence,
                    IntegrityId = integrity, Address = Ids.Legitimate, Value = new ValueBlob(0, encrypted) };
                using var stream = new MemoryStream(); request.Serialize(stream); return stream.ToArray();
            }
            var encrypted = LegitimationCrypto.EncryptAesCbc(payload, key, iv);
            var secondEncrypted = LegitimationCrypto.EncryptAesCbc(payload, secondKey, iv);
            yield return new { kind = "legitimationPayload", password, username, payload = Convert.ToHexString(payload).ToLowerInvariant(),
                key = Convert.ToHexString(key).ToLowerInvariant(), encrypted = Convert.ToHexString(encrypted).ToLowerInvariant(),
                secondEncrypted = Convert.ToHexString(secondEncrypted).ToLowerInvariant(),
                request = Convert.ToHexString(Request(encrypted, 3, 1)).ToLowerInvariant(),
                secondRequest = Convert.ToHexString(Request(secondEncrypted, 6, 2)).ToLowerInvariant() };
        }
        var legitimate = typeof(S7CommPlusProtocolSession).GetMethod("legitimate", BindingFlags.NonPublic | BindingFlags.Instance)!;
        foreach (string version in new[] { "invalid", "1;6ES7 510;V2.8", "1;6ES7 214;V4.2", "1;6ES7 672;V21.8", "1;6ES7 910;V3.0", "1;6ES7 214;V4.9999999999" }) {
            var session = new S7CommPlusProtocolSession(); var server = new ValueStruct(Ids.LID_SessionVersionStruct);
            server.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(version));
            var result = (int)legitimate.Invoke(session, new object[] { server, "password", "", false })!;
            yield return new { kind = "legitimationFirmwareFailure", version, result };
        }
        foreach (bool allowOldFirmware in new[] { false, true })
        foreach (string version in new[] {
            "1;6ES7 510;V2.8", "1;6ES7 212-1BD30-0XB0 ;V2.2", "1;6ES7 672;V21.8",
            "1;6ES7 510;V2.9", "1;6ES7 510;V3.1", "1;6ES7 214;V4.3", "1;6ES7 214;V4.7",
            "1;6ES7 212-1HG50-0XB0;V1.0", "1;6ES7 672;V21.9", "1;6ES7 910;V3.1",
            "1;6ES7 510;v3.1\n", "1;6ES7 510;V3.1\n\n", "1;6ES7 510;V3.1\r", "1;6ES7 510;V3.1\u2028",
            "1;6ES7\u0085510;V3.1", "1;6ES7\ufeff510;V3.1", "1;6ES7 510\rABC;V3.1", "1;6ES7 510\u2028ABC;V3.1",
            "1;6ES7 2\u0663\u0664;V4.7", "1;6ES7 \u0662\u0663\u0664;V4.7", "1;6ES7 510;V\u0663.1", "1;6ES7 510;V3.\u0661",
            "1;6ES7 510;V3.2147483647", "1;6ES7 510;V3.2147483648", "1;6ES7 510;V3.0001",
            "1;6ES7 \uff15\uff11\uff10;V3.1", "1;6ES7 2\U0001d7dc\U0001d7dc;V4.7"
        }) {
            var session = new S7CommPlusProtocolSession();
            typeof(S7CommPlusProtocolSession).GetField("m_client", BindingFlags.NonPublic | BindingFlags.Instance)!.SetValue(session, new S7Client());
            var server = new ValueStruct(Ids.LID_SessionVersionStruct);
            server.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(version));
            // A supported firmware reaches the actual protection-level send, which
            // fails on this deliberately disconnected client without opening a socket.
            var result = (int)legitimate.Invoke(session, new object[] { server, "password", "", allowOldFirmware })!;
            yield return new { kind = "legitimationFirmwareClassification", version, allowOldFirmware, result,
                supported = result == S7Consts.errTCPNotConnected };
        }
    }
}
