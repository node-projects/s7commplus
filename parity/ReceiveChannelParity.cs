using System.Reflection;
using S7CommPlusDriver;

internal static class ReceiveChannelParity
{
    private static void Enqueue(S7CommPlusProtocolSession session, byte[] pdu)
    {
        var packet = new byte[pdu.Length + 7];
        packet[0] = 0x72; packet[1] = pdu[0];
        packet[2] = (byte)((pdu.Length - 1) >> 8); packet[3] = (byte)(pdu.Length - 1);
        pdu.AsSpan(1).CopyTo(packet.AsSpan(4));
        packet[^4] = 0x72; packet[^3] = pdu[0];
        session.DebugOnDataReceivedForTests(packet);
    }
    internal static IEnumerable<object> Generate()
    {
        const uint primary = 0x8000002a, secondary = 0x8000002b;
        foreach (var scenario in new[] {
            (Name: "directWildcard", Secondary: secondary, ExpectedFirst: false, Reads: new uint[] { 0, primary, secondary }),
            (Name: "idleBeforeWait", Secondary: secondary, ExpectedFirst: false, Reads: new uint[] { 0, primary, secondary }),
            (Name: "directTargeted", Secondary: secondary, ExpectedFirst: false, Reads: new uint[] { primary, secondary, 0 }),
            (Name: "queuedDuringResponse", Secondary: secondary, ExpectedFirst: true, Reads: new uint[] { 0, 0, 0 }),
            (Name: "unmatchedWait", Secondary: secondary, ExpectedFirst: false, Reads: new uint[] { 44, 0, 0 }),
            (Name: "sameSubscriptionIds", Secondary: primary, ExpectedFirst: false, Reads: new uint[] { primary, primary, 0 })
        })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, Opcode.Notification);
            S7p.EncodeUInt32(stream, primary); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 1);
            S7p.EncodeByte(stream, 10); S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeByte(stream, 129); S7p.EncodeByte(stream, 0);
            S7p.EncodeUInt32(stream, scenario.Secondary); S7p.EncodeUInt16(stream, 1); S7p.EncodeByte(stream, 0x81); S7p.EncodeByte(stream, 0);
            var pdu = stream.ToArray(); Enqueue(session, pdu);
            if (scenario.ExpectedFirst)
            {
                var request = new GetVariableRequest(2) { SequenceNumber = 7 };
                Enqueue(session, new byte[] { 2, 0x32, 0, 0, (byte)(request.FunctionCode >> 8), (byte)request.FunctionCode, 0, 0, 0, 7, 0x34, 0 });
                var error = (int)typeof(S7CommPlusProtocolSession).GetMethod("WaitForExpectedResponse", BindingFlags.NonPublic | BindingFlags.Instance)!
                    .Invoke(session, new object[] { request, 10 })!;
                if (error != 0) throw new Exception($"Notification fixture response failed: {error}");
            }
            var reads = new List<object>();
            foreach (var subscriptionId in scenario.Reads)
            {
                object[] arguments = { subscriptionId, 10, null };
                var error = (int)typeof(S7CommPlusProtocolSession).GetMethod("WaitForNotification", BindingFlags.NonPublic | BindingFlags.Instance)!
                    .Invoke(session, arguments)!;
                var notification = (Notification)arguments[2];
                reads.Add(new { subscriptionId, error, primary = notification?.SubscriptionObjectId, secondary = notification?.P2SubscriptionObjectId });
            }
            yield return new { kind = "notificationDispatch", scenario = scenario.Name, expectedResponseFirst = scenario.ExpectedFirst,
                pdu = Convert.ToHexString(pdu).ToLowerInvariant(), reads };
        }
        var inputs = new[] { new byte[] { 2, 0x32, 1, 2, 3 }, new byte[] { 3, 0x32, 4, 5 } };
        foreach (var errorCode in new[] { 0, S7Consts.errTCPConnectionReset, S7Consts.errIsoInvalidPDU })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            foreach (var pdu in inputs) Enqueue(session, pdu);
            if (errorCode != 0) typeof(S7CommPlusProtocolSession).GetMethod("PublishReceiveError", BindingFlags.NonPublic | BindingFlags.Instance)!
                .Invoke(session, new object[] { errorCode });
            var reads = new List<object>();
            for (var index = 0; index < inputs.Length + 2; index++)
            {
                var error = session.DebugReceiveNextS7plusPduForTests(1, out var received);
                reads.Add(new { error, pdu = received == null ? null : Convert.ToHexString(received.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = "receiveChannel", inputs = inputs.Select(pdu => Convert.ToHexString(pdu).ToLowerInvariant()).ToArray(), errorCode, reads };
        }
        foreach (var matchVersion in new[] { 0, 1, 2, 3 })
        {
            var includeMatch = matchVersion != 0;
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            var request = new GetVariableRequest(2) { SequenceNumber = 7 };
            byte[] Response(ushort function, ushort sequence) => new byte[] { 2, 0x32, 0, 0,
                (byte)(function >> 8), (byte)function, 0, 0, (byte)(sequence >> 8), (byte)sequence, 0x34, 0 };
            var pdus = new List<byte[]> { Response(request.FunctionCode, 8), Response((ushort)(request.FunctionCode + 1), 7) };
            if (includeMatch) { var match = Response(request.FunctionCode, 7); match[0] = (byte)matchVersion; pdus.Add(match); }
            foreach (var pdu in pdus) Enqueue(session, pdu);
            var error = (int)typeof(S7CommPlusProtocolSession).GetMethod("WaitForExpectedResponse", BindingFlags.NonPublic | BindingFlags.Instance)!
                .Invoke(session, new object[] { request, 10 })!;
            var received = (System.IO.MemoryStream)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedPDU", BindingFlags.NonPublic | BindingFlags.Instance)!.GetValue(session);
            yield return new { kind = "expectedResponseDispatch", includeMatch, matchVersion, function = request.FunctionCode, sequence = request.SequenceNumber,
                inputs = pdus.Select(pdu => Convert.ToHexString(pdu).ToLowerInvariant()).ToArray(), error,
                received = received == null ? null : Convert.ToHexString(received.ToArray()).ToLowerInvariant() };
        }
        foreach (var scenario in new[] { "unknownOpcode", "shortResponse", "shortResponseOnly", "tenByteResponse" })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            var request = new GetVariableRequest(2) { SequenceNumber = 7 };
            var match = new byte[] { 2, 0x32, 0, 0, (byte)(request.FunctionCode >> 8), (byte)request.FunctionCode, 0, 0, 0, 7, 0x34, 0 };
            var pdus = new List<byte[]>();
            if (scenario == "unknownOpcode") pdus.Add(new byte[] { 2, 0x77 });
            if (scenario.StartsWith("shortResponse")) pdus.Add(new byte[] { 2, 0x32, 0, 0 });
            if (scenario != "shortResponseOnly") pdus.Add(scenario == "tenByteResponse" ? match[..10] : match);
            foreach (var pdu in pdus) Enqueue(session, pdu);
            var error = (int)typeof(S7CommPlusProtocolSession).GetMethod("WaitForExpectedResponse", BindingFlags.NonPublic | BindingFlags.Instance)!
                .Invoke(session, new object[] { request, 10 })!;
            var received = (MemoryStream)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedPDU", BindingFlags.NonPublic | BindingFlags.Instance)!.GetValue(session);
            yield return new { kind = "responsePeekDispatch", scenario, function = request.FunctionCode, sequence = request.SequenceNumber,
                inputs = pdus.Select(pdu => Convert.ToHexString(pdu).ToLowerInvariant()).ToArray(), error,
                received = received == null ? null : Convert.ToHexString(received.ToArray()).ToLowerInvariant() };
        }
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            var pdu = new byte[] { 2, Opcode.Response, 0, 0, 0, 1, 0, 0, 0, 7, 0x34, 0 };
            Enqueue(session, pdu);
            object[] arguments = { 42u, 10, null };
            var error = (int)typeof(S7CommPlusProtocolSession).GetMethod("WaitForNotification", BindingFlags.NonPublic | BindingFlags.Instance)!
                .Invoke(session, arguments)!;
            var rawError = session.DebugReceiveNextS7plusPduForTests(1, out _);
            yield return new { kind = "notificationResponseDiscard", pdu = Convert.ToHexString(pdu).ToLowerInvariant(), error, rawError };
        }
        foreach (var state in new[] { "keepAlive", "nonfatal", "fatal" })
        {
            using var body = new MemoryStream();
            foreach (var word in new uint[] { 0, 128, 0, 0 }) S7p.EncodeUInt32(body, word);
            if (state != "keepAlive")
            {
                foreach (var word in new uint[] { Datatype.Struct, 42, Ids.ReturnValue, Datatype.LInt }) S7p.EncodeUInt32(body, word);
                S7p.EncodeUInt64(body, state == "fatal" ? ulong.MaxValue : 0); S7p.EncodeUInt32(body, 0);
            }
            var payload = body.ToArray(); var packet = new byte[payload.Length + 4];
            packet[0] = 0x72; packet[1] = 0xfe; packet[2] = (byte)(payload.Length >> 8); packet[3] = (byte)payload.Length;
            payload.CopyTo(packet, 4);
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests(); session.DebugOnDataReceivedForTests(packet);
            var error = session.DebugReceiveNextS7plusPduForTests(1, out var received);
            yield return new { kind = "receiveSystemEvent", state, payload = Convert.ToHexString(payload).ToLowerInvariant(), error,
                received = received == null ? null : Convert.ToHexString(received.ToArray()).ToLowerInvariant() };
        }
    }
}
