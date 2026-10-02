using System.Reflection;
using S7CommPlusDriver;

internal static class ProtocolSendFailureParity
{
    private sealed class Transport : IS7Transport
    {
        internal Func<byte[], int> OnSend;
        internal int Closes;
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) => OnSend(buffer[..size]);
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() { Closes++; return 0; }
        public void Dispose() { }
    }

    internal static IEnumerable<object> Generate()
        => GenerateCore(false);
    internal static IEnumerable<object> GenerateCombined()
        => GenerateCore(true);
    internal static IEnumerable<object> GenerateSystemEvents()
        => GenerateCore(true, true);
    private static IEnumerable<object> GenerateCore(bool combined, bool systemEvent = false)
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var wait in new[] { false, true })
        foreach (var sendError in systemEvent ? new[] { 0, S7Consts.errTCPSendTimeout, S7Consts.errTCPDataSend } : combined ? new[] { S7Consts.errTCPSendTimeout, S7Consts.errTCPDataSend, S7Consts.errTCPConnectionReset }
            : new[] { 0, S7Consts.errTCPSendTimeout, S7Consts.errTCPDataSend,
            S7Consts.errTCPConnectionReset, S7Consts.errTCPNotConnected, S7Consts.errTCPUnreachableHost })
        foreach (var failAt in new[] { 1, 2 })
        foreach (var receiveError in combined && !systemEvent ? new[] { S7Consts.errTCPReceiveTimeout, S7Consts.errCliJobTimeout, S7Consts.errIsoInvalidPDU } : new[] { 0 })
        foreach (var publishAt in combined ? new[] { 1, 2 } : new[] { 0 })
        foreach (var eventHex in systemEvent ? SystemEventParity.Generate().Select(source => (string)source.GetType().GetProperty("hex").GetValue(source)) : new string[] { null })
        {
            var session = new S7CommPlusProtocolSession();
            type.GetField("m_SessionId", flags).SetValue(session, 42u);
            type.GetField("m_SessionId2", flags).SetValue(session, 43u);
            var secret = Enumerable.Range(0, 32).Select(i => (byte)i).ToArray();
            type.GetField("omsSecret", flags).SetValue(session, secret);
            var initialPdu = new MemoryStream(new byte[] { 0xa5 });
            type.GetField("m_ReceivedPDU", flags).SetValue(session, initialPdu);
            var attempts = new List<object>();
            using var transport = new Transport();
            using var client = new S7Client(() => transport);
            type.GetField("m_client", flags).SetValue(session, client);
            for (var attempt = 0; attempt < 2; attempt++)
            {
                session.m_LastError = 123;
                var packets = new List<string>();
                var request = new SetVariableRequest(2) {
                    InObjectId = 77, Address = 128,
                    Value = new ValueByteArray(Enumerable.Range(0, 1000).Select(i => (byte)i).ToArray())
                };
                transport.OnSend = packet => {
                    packets.Add(Convert.ToHexString(packet).ToLowerInvariant());
                    if (attempt == 0 && packets.Count == publishAt) {
                        if (systemEvent) {
                            var bytes = Convert.FromHexString(eventHex); var frame = new byte[bytes.Length + 3];
                            frame[0] = 0x72; frame[1] = 0xfe; frame[2] = (byte)((bytes.Length - 1) >> 8); frame[3] = (byte)(bytes.Length - 1);
                            bytes.AsSpan(1).CopyTo(frame.AsSpan(4)); session.DebugOnDataReceivedForTests(frame);
                        } else type.GetMethod("PublishReceiveError", flags).Invoke(session, new object[] { receiveError });
                    }
                    if (attempt == 0 && packets.Count == failAt && sendError != 0) return sendError;
                    if (wait && packet[^4] == 0x72 && packet[^3] == 2 && packet[^2] == 0 && packet[^1] == 0) {
                        using var body = new MemoryStream();
                        S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                        S7p.EncodeUInt16(body, request.FunctionCode); S7p.EncodeUInt16(body, 0);
                        S7p.EncodeUInt16(body, request.SequenceNumber); S7p.EncodeByte(body, 0x34);
                        S7p.EncodeUInt64Vlq(body, 0); S7p.EncodeUInt32Vlq(body, request.IntegrityId);
                        var response = body.ToArray();
                        using var frame = new MemoryStream();
                        S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2);
                        S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                        S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0);
                        session.DebugOnDataReceivedForTests(frame.ToArray());
                    }
                    return 0;
                };
                var method = type.GetMethod(wait ? "SendS7plusFunctionObjectAndWait" : "SendS7plusFunctionObjectSerialized", flags);
                var result = (int)method.Invoke(session, wait ? new object[] { request, 1000 } : new object[] { request });
                var pdu = (MemoryStream)type.GetField("m_ReceivedPDU", flags).GetValue(session);
                attempts.Add(new { result, lastError = session.m_LastError, clientLastError = client._LastError,
                    packets, closes = transport.Closes, request.SequenceNumber, request.IntegrityId,
                    sessionId = (uint)type.GetField("m_SessionId", flags).GetValue(session), sessionId2 = session.SessionId2,
                    keyRetained = ReferenceEquals(secret, type.GetField("omsSecret", flags).GetValue(session)),
                    pduHex = Convert.ToHexString(pdu.ToArray()).ToLowerInvariant(), pduPosition = pdu.Position,
                    pduRetained = ReferenceEquals(pdu, initialPdu) });
            }
            var reads = new List<object>();
            if (combined) for (var i = 0; i < 2; i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = systemEvent ? "protocolSendSystemEvent" : combined ? "protocolSendReceiveFailure" : "protocolSendFailure", wait, sendError, failAt,
                receiveError, publishAt, eventHex, attempts, reads };
        }
    }
}
