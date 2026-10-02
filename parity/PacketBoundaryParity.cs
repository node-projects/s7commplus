using System.Reflection;
using HarpoS7.Integrity;
using S7CommPlusDriver;

internal static class PacketBoundaryParity
{
    private static byte[] Frame(byte version, bool legacy, byte[] data, bool complete)
    {
        if (legacy && version == 3) {
            var digest = new byte[32]; HarpoPacketDigest.CalculateDigest(digest, data, Enumerable.Repeat((byte)0x55, 24).ToArray());
            data = new byte[] { 32 }.Concat(digest).Concat(data).ToArray();
        }
        var frame = new byte[] { 0x72, version, 0, (byte)data.Length }.Concat(data).ToArray();
        return complete ? frame.Concat(new byte[] { 0x72, version, 0, 0 }).ToArray() : frame;
    }
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var legacy in new[] { false, true })
        foreach (var seed in new[] { false, true })
        foreach (var recovery in new[] { false, true })
        foreach (var mode in new[] { "inline", "separate", "joined", "extra0", "extra1", "extra2", "extra3", "extra4", "trailerMarker", "trailerVersion", "trailerLength", "declaredOver", "declaredUnder", "short0", "short1", "short2", "short3", "zero" }) {
            var session = new S7CommPlusProtocolSession();
            if (legacy) session.DebugEnableLegacyDigestForTests(Enumerable.Repeat((byte)0x55, 24).ToArray());
            session.m_LastError = 123;
            var packets = new List<byte[]>();
            var first = Frame(version, legacy, new byte[] { 1, 2 }, false);
            var full = Frame(version, legacy, new byte[] { 1, 2 }, true);
            if (seed) packets.Add((byte[])first.Clone());
            switch (mode) {
                case "inline": packets.Add(full); break;
                case "separate": packets.Add(first); packets.Add(new byte[] { 0x72, version, 0, 0 }); break;
                case "joined": packets.Add(first.Concat(Frame(version, legacy, new byte[] { 3, 4 }, true)).ToArray()); break;
                case "trailerMarker": full[^4] = 0; packets.Add(full); break;
                case "trailerVersion": full[^3] = 255; packets.Add(full); break;
                case "trailerLength": full[^1] = 1; packets.Add(full); break;
                case "declaredOver": first[3]++; packets.Add(first); break;
                case "declaredUnder": first[3]--; packets.Add(first); break;
                case "zero": packets.Add(new byte[] { 0x72, version, 0, 0 }); break;
                default:
                    if (mode.StartsWith("short")) packets.Add(new byte[] { 0x72, version, 0, 0 }[..int.Parse(mode[5..])]);
                    else packets.Add(first.Concat(Enumerable.Repeat((byte)0xa5, int.Parse(mode[5..]))).ToArray());
                    break;
            }
            if (recovery) packets.Add(Frame(version, legacy, new byte[] { 3, 4 }, true));
            string errorType = null, message = null;
            foreach (var packet in packets) {
                try { session.DebugOnDataReceivedForTests(packet); }
                catch (Exception error) { errorType = error.GetType().Name; message = error.Message; break; }
            }
            var reads = new List<object>();
            for (var i = 0; i < 3; i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = "packetBoundary", version, legacy, seed, recovery, mode, errorType, message,
                packets = packets.Select(packet => Convert.ToHexString(packet).ToLowerInvariant()), reads, lastError = session.m_LastError,
                fragmented = (bool)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedNeedMoreDataForCompletePDU", fields).GetValue(session) };
        }
    }
}
