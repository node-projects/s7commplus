using System.Reflection;
using S7CommPlusDriver;

internal static class LegitimationChallengeParity
{
    private sealed class Transport(Action<byte[]> send) : IS7Transport
    {
        internal int Closes;
        internal int SendResult;
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) { send(buffer[..size]); return SendResult; }
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() { Closes++; return 0; }
        public void Dispose() { }
    }

    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var length in new[] { 0, 1, 15, 16, 20, 32 })
        {
            var session = new S7CommPlusProtocolSession();
            var challenge = Enumerable.Range(0, length).Select(i => (byte)(i * 7)).ToArray();
            typeof(S7CommPlusProtocolSession).GetField("m_SessionId", flags).SetValue(session, 42u);
            typeof(S7CommPlusProtocolSession).GetField("omsSecret", flags).SetValue(session, Enumerable.Range(0, 32).Select(i => (byte)i).ToArray());
            var requests = new List<string>();
            using var transport = new Transport(packet => {
                requests.Add(Convert.ToHexString(packet[11..^4]).ToLowerInvariant());
                var function = (ushort)((packet[14] << 8) | packet[15]);
                var sequence = (ushort)((packet[18] << 8) | packet[19]);
                using var body = new MemoryStream();
                S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, function); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, sequence);
                S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, 0);
                if (function == Functioncode.GetVarSubStreamed) {
                    S7p.EncodeByte(body, 0); new ValueUSIntArray(challenge).Serialize(body);
                }
                S7p.EncodeUInt32Vlq(body, 1);
                var response = body.ToArray();
                using var frame = new MemoryStream();
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0);
                session.DebugOnDataReceivedForTests(frame.ToArray());
            });
            using var client = new S7Client(() => transport);
            typeof(S7CommPlusProtocolSession).GetField("m_client", flags).SetValue(session, client);
            int? result = null; string errorType = null, message = null;
            try { result = (int)typeof(S7CommPlusProtocolSession).GetMethod("legitimateNew", flags).Invoke(session, new object[] { "password", "operator" }); }
            catch (TargetInvocationException error) { errorType = error.InnerException.GetType().Name; message = error.InnerException.Message; }
            var key = (byte[])typeof(S7CommPlusProtocolSession).GetField("omsSecret", flags).GetValue(session);
            yield return new { kind = "legitimationChallenge", length, result, errorType, message, requests,
                closes = transport.Closes, sessionId = (uint)typeof(S7CommPlusProtocolSession).GetField("m_SessionId", flags).GetValue(session), key = Convert.ToHexString(key).ToLowerInvariant() };
        }
    }

    internal static IEnumerable<object> GenerateCleanup()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var modern in new[] { false, true })
        foreach (var mode in modern ? new[] { "success", "denied", "challengeSendError", "responseSendError" }
            : new[] { "success", "denied", "challengeSendError", "responseSendError", "short" })
        {
            var session = new S7CommPlusProtocolSession();
            var sessionType = typeof(S7CommPlusProtocolSession);
            sessionType.GetField("m_SessionId", flags).SetValue(session, 42u);
            sessionType.GetField("m_SessionId2", flags).SetValue(session, 43u);
            sessionType.GetField("m_ServerSessionVersion", flags).SetValue(session, new ValueStruct(123));
            sessionType.GetField("omsSecret", flags).SetValue(session, Enumerable.Range(0, 32).Select(i => (byte)i).ToArray());
            var requests = new List<string>(); Transport transport = null;
            transport = new Transport(packet => {
                requests.Add(Convert.ToHexString(packet[11..^4]).ToLowerInvariant());
                var function = (ushort)((packet[14] << 8) | packet[15]);
                var sequence = (ushort)((packet[18] << 8) | packet[19]);
                if ((mode == "challengeSendError" && requests.Count == 1) || (mode == "responseSendError" && requests.Count == 2)) {
                    transport.SendResult = S7Consts.errTCPDataSend; return;
                }
                using var body = new MemoryStream();
                S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, function); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, sequence);
                S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, function == Functioncode.SetVariable && mode == "denied" ? 0x8000UL : 0UL);
                if (function == Functioncode.GetVarSubStreamed) {
                    S7p.EncodeByte(body, 0); new ValueUSIntArray(Enumerable.Range(0, mode == "short" ? 19 : 20).Select(i => (byte)(i * 7)).ToArray()).Serialize(body);
                }
                S7p.EncodeUInt32Vlq(body, 1); var response = body.ToArray();
                using var frame = new MemoryStream();
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0);
                session.DebugOnDataReceivedForTests(frame.ToArray());
            });
            using var client = new S7Client(() => transport);
            sessionType.GetField("m_client", flags).SetValue(session, client);
            var method = sessionType.GetMethod(modern ? "legitimateNew" : "legitimateLegacy", flags);
            var result = (int)method.Invoke(session, modern ? new object[] { "password", "operator" } : new object[] { "password" });
            var key = (byte[])sessionType.GetField("omsSecret", flags).GetValue(session);
            yield return new { kind = "legitimationCleanup", modern, mode, result, requests, closes = transport.Closes,
                sessionId = (uint)sessionType.GetField("m_SessionId", flags).GetValue(session),
                sessionId2 = (uint)sessionType.GetField("m_SessionId2", flags).GetValue(session),
                hasVersion = sessionType.GetField("m_ServerSessionVersion", flags).GetValue(session) != null,
                lastError = session.m_LastError, key = Convert.ToHexString(key).ToLowerInvariant() };
        }
    }

    internal static IEnumerable<object> GenerateMalformed()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var path in new[] { "firmware", "protection", "modern", "legacy" })
        foreach (var valueKind in path == "firmware" ? new[] { "number", "boolean", "other", "missing", "null" } : new[] { "number", "boolean", "other" })
        {
            PValue value = valueKind == "null" ? null : valueKind == "boolean" ? new ValueBool(true)
                : valueKind == "number" ? (path == "protection" ? new ValueInt(1) : new ValueUDInt(1))
                : path == "firmware" ? new ValueUSIntArray(new byte[] { 1 }) : new ValueWString("wrong");
            var session = new S7CommPlusProtocolSession(); var sessionType = typeof(S7CommPlusProtocolSession);
            sessionType.GetField("m_SessionId", flags).SetValue(session, 42u);
            sessionType.GetField("m_SessionId2", flags).SetValue(session, 43u);
            sessionType.GetField("omsSecret", flags).SetValue(session, Enumerable.Range(0, 32).Select(i => (byte)i).ToArray());
            var version = new ValueStruct(Ids.LID_SessionVersionStruct);
            if (valueKind != "missing") version.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, path == "firmware" ? value : new ValueWString("1;6ES7 510;V3.1"));
            sessionType.GetField("m_ServerSessionVersion", flags).SetValue(session, version);
            var requests = new List<string>();
            using var transport = new Transport(packet => {
                requests.Add(Convert.ToHexString(packet[11..^4]).ToLowerInvariant());
                var function = (ushort)((packet[14] << 8) | packet[15]); var sequence = (ushort)((packet[18] << 8) | packet[19]);
                using var body = new MemoryStream();
                S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, function); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, sequence);
                S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, 0); S7p.EncodeByte(body, 0); value.Serialize(body); S7p.EncodeUInt32Vlq(body, 1);
                var response = body.ToArray(); using var frame = new MemoryStream();
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0);
                session.DebugOnDataReceivedForTests(frame.ToArray());
            });
            using var client = new S7Client(() => transport); sessionType.GetField("m_client", flags).SetValue(session, client);
            string errorType = null, message = null; int? result = null;
            try {
                var method = sessionType.GetMethod(path is "firmware" or "protection" ? "legitimate" : path == "modern" ? "legitimateNew" : "legitimateLegacy", flags);
                var arguments = path is "firmware" or "protection" ? new object[] { version, "password", "operator", false }
                    : path == "modern" ? new object[] { "password", "operator" } : new object[] { "password" };
                result = (int)method.Invoke(session, arguments);
            } catch (TargetInvocationException error) { errorType = error.InnerException.GetType().Name; message = error.InnerException.Message; }
            yield return new { kind = "legitimationMalformed", path, valueKind, result, errorType, message, requests,
                closes = transport.Closes, sessionId = (uint)sessionType.GetField("m_SessionId", flags).GetValue(session),
                sessionId2 = (uint)sessionType.GetField("m_SessionId2", flags).GetValue(session), lastError = session.m_LastError,
                key = Convert.ToHexString((byte[])sessionType.GetField("omsSecret", flags).GetValue(session)).ToLowerInvariant() };
        }
    }
}
