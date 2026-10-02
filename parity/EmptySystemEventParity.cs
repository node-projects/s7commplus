using System.Reflection;
using S7CommPlusDriver;

internal static class EmptySystemEventParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var mode in new[] { "idle", "before", "between", "after" })
        foreach (var count in new[] { 1, 2, 17 }) {
            var session = new S7CommPlusProtocolSession(); session.m_LastError = 123;
            var packets = new List<byte[]>();
            var empty = new byte[] { 0x72, 0xfe, 0, 0 };
            var first = new byte[] { 0x72, version, 0, 2, 1, 2 };
            var last = new byte[] { 0x72, version, 0, 2, 3, 4, 0x72, version, 0, 0 };
            if (mode is "idle" or "before") for (var i = 0; i < count; i++) packets.Add(empty);
            if (mode != "idle") {
                packets.Add(first);
                if (mode == "between") for (var i = 0; i < count; i++) packets.Add(empty);
                packets.Add(last);
                if (mode == "after") for (var i = 0; i < count; i++) packets.Add(empty);
            }
            foreach (var packet in packets) session.DebugOnDataReceivedForTests(packet);
            var reads = new List<object>();
            for (var i = 0; i < 2; i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = "emptySystemEvent", version, mode, count,
                packets = packets.Select(packet => Convert.ToHexString(packet).ToLowerInvariant()),
                lastError = session.m_LastError, reads,
                fragmented = (bool)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedNeedMoreDataForCompletePDU", fields).GetValue(session) };
        }
    }
}
