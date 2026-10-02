using System.Reflection;
using S7CommPlusDriver;

internal static class NotificationSendErrorParity
{
    private sealed class Transport(Func<int> send) : IS7Transport
    {
        internal int Closes;
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => send();
        public int Send(byte[] buffer, int size) => Send(buffer);
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() { Closes++; return 0; }
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
        => GenerateCore(false);
    internal static IEnumerable<object> GenerateData()
        => GenerateCore(true);
    private static IEnumerable<object> GenerateCore(bool data)
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var wait in new[] { false, true })
        foreach (var sendError in new[] { 0, S7Consts.errTCPDataSend })
        foreach (var receiveError in data ? new[] { 0 } : new[] { S7Consts.errTCPConnectionReset, S7Consts.errIsoInvalidPDU })
        foreach (var notificationObjectId in data ? new uint[] { 42, 43 } : new uint[] { 0 })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            type.GetField("m_SessionId", flags).SetValue(session, 42u);
            type.GetField("m_SessionId2", flags).SetValue(session, 43u);
            var key = new byte[32]; type.GetField("omsSecret", flags).SetValue(session, key);
            var original = new MemoryStream(new byte[] { 0xa5 }); type.GetField("m_ReceivedPDU", flags).SetValue(session, original);
            var notificationResults = new List<object>();
            byte[] notificationPdu = null;
            if (data) {
                using var stream = new MemoryStream();
                S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, Opcode.Notification);
                S7p.EncodeUInt32(stream, notificationObjectId); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 1);
                S7p.EncodeByte(stream, 10); S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeByte(stream, 129); S7p.EncodeByte(stream, 0);
                S7p.EncodeUInt32(stream, 0); S7p.EncodeUInt16(stream, 1); S7p.EncodeByte(stream, 0x81); S7p.EncodeByte(stream, 0);
                notificationPdu = stream.ToArray();
            }
            using var transport = new Transport(() => {
                if (data) {
                    var frame = new byte[notificationPdu.Length + 7];
                    frame[0] = 0x72; frame[1] = 2; frame[2] = (byte)((notificationPdu.Length - 1) >> 8); frame[3] = (byte)(notificationPdu.Length - 1);
                    notificationPdu.AsSpan(1).CopyTo(frame.AsSpan(4)); frame[^4] = 0x72; frame[^3] = 2;
                    session.DebugOnDataReceivedForTests(frame);
                } else type.GetMethod("PublishReceiveError", flags).Invoke(session, new object[] { receiveError });
                // The send's request lock does not prevent notification dispatch from consuming the error.
                foreach (var id in new uint[] { 42, 43 }) {
                    object[] arguments = { id, id == 42 && !data ? 1000 : 10, null };
                    var result = (int)type.GetMethod("WaitForNotification", flags).Invoke(session, arguments);
                    notificationResults.Add(new { id, result, notificationId = ((Notification)arguments[2])?.SubscriptionObjectId });
                }
                return sendError;
            });
            using var client = new S7Client(() => transport); type.GetField("m_client", flags).SetValue(session, client);
            var request = new GetVariableRequest(2);
            var method = type.GetMethod(wait ? "SendS7plusFunctionObjectAndWait" : "SendS7plusFunctionObjectSerialized", flags);
            var sent = (int)method.Invoke(session, wait ? new object[] { request, 10 } : new object[] { request });
            var pdu = (MemoryStream)type.GetField("m_ReceivedPDU", flags).GetValue(session);
            var rawResult = session.DebugReceiveNextS7plusPduForTests(1, out var raw);
            yield return new { kind = data ? "notificationDuringSendData" : "notificationDuringSendError", wait, sendError, receiveError,
                notificationPdu = notificationPdu == null ? null : Convert.ToHexString(notificationPdu).ToLowerInvariant(),
                result = sent, lastError = session.m_LastError, clientLastError = client._LastError, notificationResults,
                closes = transport.Closes, request.SequenceNumber, request.IntegrityId,
                sessionId = (uint)type.GetField("m_SessionId", flags).GetValue(session), sessionId2 = session.SessionId2,
                keyRetained = ReferenceEquals(key, type.GetField("omsSecret", flags).GetValue(session)),
                pduHex = Convert.ToHexString(pdu.ToArray()).ToLowerInvariant(), pduRetained = ReferenceEquals(pdu, original),
                rawResult, rawHex = raw == null ? null : Convert.ToHexString(raw.ToArray()).ToLowerInvariant() };
        }
    }
}
