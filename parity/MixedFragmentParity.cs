using System.Reflection;
using HarpoS7.Integrity;
using S7CommPlusDriver;

internal static class MixedFragmentParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var first in new byte[] { 1, 2, 3 })
        foreach (var second in new byte[] { 1, 2, 3 })
        foreach (var third in new byte[] { 1, 2, 3 })
        foreach (var trailer in new byte[] { 1, 2, 3 })
        foreach (var legacy in new[] { false, true }) {
            var session = new S7CommPlusProtocolSession(); session.m_LastError = 123;
            var key = Enumerable.Repeat((byte)0x55, 24).ToArray();
            if (legacy) session.DebugEnableLegacyDigestForTests(key);
            session.m_LastError = 123;
            var packets = new List<byte[]>();
            var versions = new[] { first, second, third };
            for (var index = 0; index < versions.Length; index++) {
                var version = versions[index];
                var body = new byte[] { (byte)(index * 2 + 1), (byte)(index * 2 + 2) };
                if (legacy && version == 3) {
                    var digest = new byte[32]; HarpoPacketDigest.CalculateDigest(digest, body, key);
                    body = new byte[] { 32 }.Concat(digest).Concat(body).ToArray();
                }
                var packet = new byte[] { 0x72, version, 0, (byte)body.Length }.Concat(body).ToArray();
                if (index == 2) packet = packet.Concat(new byte[] { 0x72, trailer, 0, 0 }).ToArray();
                packets.Add(packet); session.DebugOnDataReceivedForTests(packet);
            }
            var reads = new List<object>();
            for (var i = 0; i < 2; i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = "mixedFragments", first, second, third, trailer, legacy,
                packets = packets.Select(packet => Convert.ToHexString(packet).ToLowerInvariant()), reads,
                lastError = session.m_LastError,
                fragmented = (bool)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedNeedMoreDataForCompletePDU", fields).GetValue(session) };
        }
    }
}
