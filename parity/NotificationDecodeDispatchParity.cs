using System.Reflection;
using S7CommPlusDriver;

internal static class NotificationDecodeDispatchParity
{
    private sealed class Transport : IS7Transport
    {
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] bytes) => 0;
        public int Send(byte[] bytes, int size) => 0;
        public int Receive(byte[] bytes, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var source in NotificationMalformedParity.Generate())
        foreach (var mode in new[] { "notification", "expected", "sendWait" }) {
            var hex = (string)source.GetType().GetProperty("hex").GetValue(source);
            var session = new S7CommPlusProtocolSession(); session.m_LastError = 123;
            using var transport = new Transport(); using var client = new S7Client(() => transport);
            type.GetField("m_client", fields).SetValue(session, client);
            type.GetField("m_SessionId", fields).SetValue(session, 42u);
            type.GetField("m_SessionId2", fields).SetValue(session, 43u);
            var key = new byte[32]; type.GetField("omsSecret", fields).SetValue(session, key);
            var original = new MemoryStream(new byte[] { 0xa5 }); type.GetField("m_ReceivedPDU", fields).SetValue(session, original);
            var channel = type.GetField("m_ReceivedPDUs", fields).GetValue(session);
            var writer = channel.GetType().GetProperty("Writer").GetValue(channel);
            var entryType = type.GetNestedType("ReceivedS7PlusPdu", BindingFlags.NonPublic);
            var pdu = new MemoryStream(Convert.FromHexString(hex));
            var entry = Activator.CreateInstance(entryType, new object[] { pdu, 0 });
            writer.GetType().GetMethod("TryWrite").Invoke(writer, new[] { entry });
            int? result = null; string errorType = null, message = null;
            var request = new GetVariableRequest(2) { SequenceNumber = 7 };
            var method = mode == "notification" ? "WaitForNotification" : mode == "expected" ? "WaitForExpectedResponse" : "SendS7plusFunctionObjectAndWait";
            try { result = (int)type.GetMethod(method, fields).Invoke(session,
                mode == "notification" ? new object[] { 42u, 1000, null } : new object[] { request, 1000 }); }
            catch (TargetInvocationException failure) { errorType = failure.InnerException.GetType().Name; message = failure.InnerException.Message; }
            var rawResult = session.DebugReceiveNextS7plusPduForTests(1, out var raw);
            yield return new { kind = "notificationDecodeDispatch", mode, hex, result, errorType, message, lastError = session.m_LastError,
                sequence = (ushort)type.GetField("m_SequenceNumber", fields).GetValue(session),
                integrity = (uint)type.GetField("m_IntegrityId", fields).GetValue(session),
                sessionId = (uint)type.GetField("m_SessionId", fields).GetValue(session), sessionId2 = session.SessionId2,
                keyRetained = ReferenceEquals(key, type.GetField("omsSecret", fields).GetValue(session)),
                pduRetained = ReferenceEquals(original, type.GetField("m_ReceivedPDU", fields).GetValue(session)), rawResult };
        }
    }
}
