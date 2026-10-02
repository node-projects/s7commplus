using System.Reflection;
using S7CommPlusDriver;

internal static class ResourceWireParity
{
    private sealed class Transport(bool connected, Func<byte[], int> send) : IS7Transport
    {
        public bool Connected => connected;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) => send(buffer[..size]);
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var connected in new[] { false, true })
        foreach (var sessionId in new uint[] { 0, 1, uint.MaxValue })
        foreach (var limit in new[] { 20, 2, 0 })
        foreach (var mode in new[] { "normal", "partial", "wrongTypes", "missing", "returnValue", "negative", "firstEmpty", "freeEmpty", "maxSendError", "partialSendError", "freeSendError" }) {
            const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
            var session = new S7CommPlusProtocolSession(); var requests = new List<string>(); var replies = new List<string>();
            var snapshot = (S7CommPlusCommunicationResourceSnapshot)typeof(S7CommPlusProtocolSession).GetField("m_CommunicationResources", fields).GetValue(session);
            typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty("TagsPerReadRequestMax").SetValue(snapshot, limit);
            typeof(S7CommPlusProtocolSession).GetField("m_SessionId", fields).SetValue(session, sessionId);
            using var transport = new Transport(connected, packet => {
                var request = packet[11..^4]; requests.Add(Convert.ToHexString(request).ToLowerInvariant());
                using var input = new MemoryStream(request); input.Position = 7; S7p.DecodeUInt16(input, out var sequence); input.Position = 18;
                S7p.DecodeUInt32Vlq(input, out var count); S7p.DecodeUInt32Vlq(input, out _);
                var addresses = new List<(uint Subarea, uint Id)>();
                for (var i = 0; i < count; i++) {
                    S7p.DecodeUInt32Vlq(input, out _); S7p.DecodeUInt32Vlq(input, out _); S7p.DecodeUInt32Vlq(input, out var localCount);
                    S7p.DecodeUInt32Vlq(input, out var subarea); S7p.DecodeUInt32Vlq(input, out var id);
                    if (localCount != 2) throw new Exception("Unexpected resource address"); addresses.Add((subarea, id));
                }
                var max = addresses[0].Subarea == Ids.SystemLimits;
                if (mode == "maxSendError" && max || mode == "partialSendError" && max && requests.Count == 2 || mode == "freeSendError" && !max) {
                    replies.Add(null); return S7Consts.errTCPDataSend;
                }
                using var body = new MemoryStream(); S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, Functioncode.GetMultiVariables); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, sequence); S7p.EncodeByte(body, 0x34);
                S7p.EncodeUInt64Vlq(body, mode == "returnValue" ? 1u : 0u);
                for (var i = 0; i < count; i++) {
                    var (subarea, id) = addresses[i];
                    if (mode == "missing" || mode == "firstEmpty" && max || mode == "freeEmpty" && !max || mode == "partial" && id % 2 == 0) continue;
                    S7p.EncodeUInt32Vlq(body, (uint)i + 1);
                    var raw = id == 1000 ? 12 : id == 1001 ? 13 : max ? (int)id + 100 : (int)id + 10;
                    PValue value = mode == "wrongTypes" ? new ValueUDInt((uint)raw) : new ValueDInt(mode == "negative" ? -raw : raw); value.Serialize(body);
                }
                S7p.EncodeByte(body, 0);
                if (mode == "partial") for (var i = 0; i < count; i++) if (addresses[i].Id % 2 == 0) { S7p.EncodeUInt32Vlq(body, (uint)i + 1); S7p.EncodeUInt64Vlq(body, 77); }
                S7p.EncodeByte(body, 0); S7p.EncodeUInt32Vlq(body, (uint)sequence * 2);
                var response = body.ToArray(); replies.Add(Convert.ToHexString(response).ToLowerInvariant());
                using var frame = new MemoryStream(); S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0); session.DebugOnDataReceivedForTests(frame.ToArray());
                return 0;
            });
            using var client = new S7Client(() => transport); typeof(S7CommPlusProtocolSession).GetField("m_client", fields).SetValue(session, client);
            int? result = null; S7CommPlusCommunicationResourceSnapshot output = null; Exception failure = null;
            try { result = session.GetCommunicationResources(out output); } catch (Exception error) { failure = error; }
            yield return new { kind = "resourceWire", connected, sessionId, limit, mode, requests, replies, result,
                sameReference = ReferenceEquals(snapshot, output), output = Summary(output), diagnostic = output?.ToString().Replace("\r\n", "\n"),
                errorType = failure?.GetType().Name, message = failure?.Message };
        }
    }
    private static object Summary(S7CommPlusCommunicationResourceSnapshot s) => s == null ? null : new {
        tagsPerReadRequestMax = s.TagsPerReadRequestMax, tagsPerWriteRequestMax = s.TagsPerWriteRequestMax,
        plcAttributesMax = s.PlcAttributesMax, plcAttributesFree = s.PlcAttributesFree, plcSubscriptionsMax = s.PlcSubscriptionsMax,
        plcSubscriptionsFree = s.PlcSubscriptionsFree, subscriptionMemoryMax = s.SubscriptionMemoryMax, subscriptionMemoryFree = s.SubscriptionMemoryFree
    };
}
