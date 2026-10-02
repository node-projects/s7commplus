using System.Reflection;
using S7CommPlusDriver;

internal static class NotificationHeaderDispatchParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        byte[] Pdu(byte version, byte opcode, uint id) {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, opcode);
            S7p.EncodeUInt32(stream, id); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 1);
            S7p.EncodeByte(stream, 10); S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeByte(stream, 129); S7p.EncodeByte(stream, 0);
            S7p.EncodeUInt32(stream, 0); S7p.EncodeUInt16(stream, 1); S7p.EncodeByte(stream, 0x81); S7p.EncodeByte(stream, 0);
            return stream.ToArray();
        }
        foreach (var version in new byte[] { 0, 1, 2, 3, 0xfe, 0xff })
        foreach (var opcode in new byte[] { Opcode.Notification, Opcode.Response, 0x77 })
        {
            var session = new S7CommPlusProtocolSession(); session.DebugResetReceiveDispatcherForTests();
            var inputs = new[] { Pdu(version, opcode, 77), Pdu(2, Opcode.Notification, 42) };
            // Inject decoded channel items to isolate dispatch from SystemEvent wire handling.
            var channel = type.GetField("m_ReceivedPDUs", flags).GetValue(session);
            var writer = channel.GetType().GetProperty("Writer").GetValue(channel);
            var entryType = type.GetNestedType("ReceivedS7PlusPdu", BindingFlags.NonPublic);
            foreach (var bytes in inputs) {
                var entry = Activator.CreateInstance(entryType, new object[] { new MemoryStream(bytes), 0 });
                writer.GetType().GetMethod("TryWrite").Invoke(writer, new[] { entry });
            }
            object[] arguments = { 0u, 1000, null };
            var result = (int)type.GetMethod("WaitForNotification", flags).Invoke(session, arguments);
            var notification = (Notification)arguments[2];
            var rawResult = session.DebugReceiveNextS7plusPduForTests(1, out var raw);
            yield return new { kind = "notificationHeaderDispatch", version, opcode,
                inputs = inputs.Select(bytes => Convert.ToHexString(bytes).ToLowerInvariant()).ToArray(), result,
                id = notification?.SubscriptionObjectId, protocolVersion = notification?.ProtocolVersion,
                rawResult, rawHex = raw == null ? null : Convert.ToHexString(raw.ToArray()).ToLowerInvariant() };
        }
    }
}
