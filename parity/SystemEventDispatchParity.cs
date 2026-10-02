using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class SystemEventDispatchParity
{
    internal static IEnumerable<object> GeneratePublic()
    {
        foreach (var autoReconnect in new[] { false, true }) {
            // The test fake treats every returned ISO error as socket loss. A
            // system event leaves the real protocol socket open, so throw the
            // same typed read exception to isolate the public client's policy.
            var session = new FakeS7CommPlusSession { ReadHandler = _ => throw S7CommPlusDriver.Internal.S7CommPlusErrorClassifier.CreateException("Read", "plc:102", S7Consts.errIsoInvalidPDU3) };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", AutoReconnect = autoReconnect }, () => session);
            int? errorCode = null; bool? transient = null;
            try { client.ReadAsync(new[] { new ItemAddress("8A0E0001.1") }).GetAwaiter().GetResult(); }
            catch (S7CommPlusException error) { errorCode = error.ErrorCode; transient = error.IsTransient; }
            yield return new { kind = "systemEventPublic", autoReconnect, errorCode, transient, connected = client.IsConnected,
                state = client.State.ToString(), connects = session.ConnectCount, disconnects = session.DisconnectCount };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var source in SystemEventParity.Generate())
        foreach (var mode in new[] { "raw", "notification", "expected" }) {
            var hex = (string)source.GetType().GetProperty("hex").GetValue(source);
            var bytes = Convert.FromHexString(hex); var packet = new byte[bytes.Length + 3];
            packet[0] = 0x72; packet[1] = 0xfe; packet[2] = (byte)((bytes.Length - 1) >> 8); packet[3] = (byte)(bytes.Length - 1);
            bytes.AsSpan(1).CopyTo(packet.AsSpan(4));
            var session = new S7CommPlusProtocolSession(); session.m_LastError = 123;
            type.GetField("m_SessionId", fields).SetValue(session, 42u); type.GetField("m_SessionId2", fields).SetValue(session, 43u);
            var key = new byte[32]; type.GetField("omsSecret", fields).SetValue(session, key);
            var legacyKey = Enumerable.Repeat((byte)0x55, 24).ToArray();
            type.GetField("m_LegacySessionKey", fields).SetValue(session, legacyKey); type.GetField("m_LegacyDigestActive", fields).SetValue(session, true);
            var original = new MemoryStream(new byte[] { 0xa5 }); type.GetField("m_ReceivedPDU", fields).SetValue(session, original);
            session.DebugOnDataReceivedForTests(packet);
            int result;
            if (mode == "raw") result = session.DebugReceiveNextS7plusPduForTests(10, out _);
            else result = (int)type.GetMethod(mode == "notification" ? "WaitForNotification" : "WaitForExpectedResponse", fields).Invoke(session,
                mode == "notification" ? new object[] { 42u, 10, null } : new object[] { new GetVariableRequest(2) { SequenceNumber = 7 }, 10 });
            var rawResult = session.DebugReceiveNextS7plusPduForTests(1, out _);
            yield return new { kind = "systemEventDispatch", mode, hex, result, rawResult, lastError = session.m_LastError,
                sessionId = (uint)type.GetField("m_SessionId", fields).GetValue(session), sessionId2 = session.SessionId2,
                keyRetained = ReferenceEquals(key, type.GetField("omsSecret", fields).GetValue(session)),
                legacyKeyRetained = ReferenceEquals(legacyKey, type.GetField("m_LegacySessionKey", fields).GetValue(session)),
                legacyDigestActive = (bool)type.GetField("m_LegacyDigestActive", fields).GetValue(session),
                pduRetained = ReferenceEquals(original, type.GetField("m_ReceivedPDU", fields).GetValue(session)) };
        }
    }
}
