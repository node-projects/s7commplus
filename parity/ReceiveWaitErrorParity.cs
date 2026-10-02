using System.Reflection;
using S7CommPlusDriver;

internal static class ReceiveWaitErrorParity
{
    private sealed class Transport(Action send) : IS7Transport
    {
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) { send(); return 0; }
        public int Send(byte[] buffer, int size) => Send(buffer);
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }
    private static void Enqueue(S7CommPlusProtocolSession session, byte[] pdu)
    {
        var frame = new byte[pdu.Length + 7];
        frame[0] = 0x72; frame[1] = pdu[0]; frame[2] = (byte)((pdu.Length - 1) >> 8); frame[3] = (byte)(pdu.Length - 1);
        pdu.AsSpan(1).CopyTo(frame.AsSpan(4)); frame[^4] = 0x72; frame[^3] = pdu[0];
        session.DebugOnDataReceivedForTests(frame);
    }
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var mode in new[] { "expected", "notification", "sendWait", "send" })
        foreach (var errorCode in new[] { S7Consts.errTCPReceiveTimeout, S7Consts.errCliJobTimeout,
            S7Consts.errTCPConnectionReset, S7Consts.errIsoInvalidPDU })
        foreach (var order in new[] { "errorOnly", "errorThenMatch", "matchThenError" })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            type.GetField("m_SessionId", flags).SetValue(session, 42u);
            type.GetField("m_SessionId2", flags).SetValue(session, 43u);
            var key = new byte[32]; type.GetField("omsSecret", flags).SetValue(session, key);
            var original = new MemoryStream(new byte[] { 0xa5 }); type.GetField("m_ReceivedPDU", flags).SetValue(session, original);
            var request = new GetVariableRequest(2) { SequenceNumber = mode is "sendWait" or "send" ? (ushort)1 : (ushort)7 };
            byte[] match;
            if (mode == "notification") {
                using var stream = new MemoryStream();
                S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, Opcode.Notification);
                S7p.EncodeUInt32(stream, 42); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 1);
                S7p.EncodeByte(stream, 10); S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeByte(stream, 129); S7p.EncodeByte(stream, 0);
                S7p.EncodeUInt32(stream, 0); S7p.EncodeUInt16(stream, 1); S7p.EncodeByte(stream, 0x81); S7p.EncodeByte(stream, 0);
                match = stream.ToArray();
            } else match = new byte[] { 2, Opcode.Response, 0, 0, (byte)(request.FunctionCode >> 8), (byte)request.FunctionCode,
                0, 0, 0, (byte)request.SequenceNumber, 0x34, 0 };
            void Publish() {
                if (order == "matchThenError") Enqueue(session, match);
                type.GetMethod("PublishReceiveError", flags).Invoke(session, new object[] { errorCode });
                if (order == "errorThenMatch") Enqueue(session, match);
            }
            using var transport = new Transport(Publish); using var client = new S7Client(() => transport);
            type.GetField("m_client", flags).SetValue(session, client);
            if (mode is not ("sendWait" or "send")) Publish();
            object[] arguments = mode == "notification" ? new object[] { 42u, 10, null }
                : mode == "send" ? new object[] { request } : new object[] { request, 10 };
            var method = type.GetMethod(mode == "notification" ? "WaitForNotification"
                : mode == "sendWait" ? "SendS7plusFunctionObjectAndWait"
                : mode == "send" ? "SendS7plusFunctionObjectSerialized" : "WaitForExpectedResponse", flags);
            var result = (int)method.Invoke(session, arguments);
            var pdu = (MemoryStream)type.GetField("m_ReceivedPDU", flags).GetValue(session);
            var reads = new List<object>();
            for (var i = 0; i < 2; i++) {
                var rawResult = session.DebugReceiveNextS7plusPduForTests(1, out var raw);
                reads.Add(new { result = rawResult, hex = raw == null ? null : Convert.ToHexString(raw.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = "receiveWaitError", mode, errorCode, order, result, lastError = session.m_LastError,
                function = request.FunctionCode, sequence = request.SequenceNumber, match = Convert.ToHexString(match).ToLowerInvariant(),
                notificationId = mode == "notification" ? ((Notification)arguments[2])?.SubscriptionObjectId : null,
                pduHex = Convert.ToHexString(pdu.ToArray()).ToLowerInvariant(), pduRetained = ReferenceEquals(pdu, original),
                sessionId = (uint)type.GetField("m_SessionId", flags).GetValue(session), sessionId2 = session.SessionId2,
                keyRetained = ReferenceEquals(key, type.GetField("omsSecret", flags).GetValue(session)), reads };
        }
    }
}
