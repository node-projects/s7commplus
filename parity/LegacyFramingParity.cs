using S7CommPlusDriver;
using System.Security.Cryptography;
internal static class LegacyFramingParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (int parts in new[] { 1, 2, 3 })
        foreach (int mutation in new[] { 0, 1, 2, 3 })
        {
            var key = Enumerable.Range(0, 24).Select(i => (byte)(i + 1)).ToArray();
            var body = new byte[] { 0x32, 1, 2, 3, 4, 5 };
            var packets = new List<byte[]>();
            var session = new S7CommPlusProtocolSession();
            session.DebugResetReceiveDispatcherForTests(); session.DebugEnableLegacyDigestForTests(key);
            for (int i = 0; i < parts; i++) {
                int start = i * body.Length / parts, end = (i + 1) * body.Length / parts;
                var packet = new byte[37 + end - start + (i == parts - 1 ? 4 : 0)];
                packet[0] = 0x72; packet[1] = 3; packet[3] = (byte)(33 + end - start); packet[4] = 32;
                HMACSHA256.HashData(key, body.AsSpan(0, end)).CopyTo(packet, 5);
                body.AsSpan(start, end - start).CopyTo(packet.AsSpan(37));
                if (i == parts - 1) { packet[^4] = 0x72; packet[^3] = 3; }
                if (mutation == 1 && i == 0) packet[5] ^= 1;
                if (mutation == 2 && i > 0) packet[5] ^= 1;
                if (mutation == 3 && i == 0) packet[4] = 31;
                packets.Add(packet);
                session.DebugOnDataReceivedForTests(packet);
            }
            int error = session.DebugReceiveNextS7plusPduForTests(100, out var received);
            yield return new { kind = "legacyFraming", parts, mutation, key = Convert.ToHexString(key).ToLowerInvariant(),
                packets = packets.Select(p => Convert.ToHexString(p).ToLowerInvariant()).ToArray(), error,
                received = received == null ? null : Convert.ToHexString(received.ToArray()).ToLowerInvariant() };
        }
    }
}
