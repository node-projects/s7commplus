using System.Reflection;
using S7CommPlusDriver;
using HarpoS7.Integrity;

internal static class ReceiveFaultParity
{
    private sealed class Transport(int code, byte[] packet = null) : IS7Transport
    {
        private int position;
        internal int BytesRead => position;
        public int Closes;
        public bool Connected => Closes == 0;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] bytes) => 0;
        public int Send(byte[] bytes, int size) => 0;
        public int Receive(byte[] bytes, int start, int size) {
            if (packet == null || position >= packet.Length) return code;
            Array.Copy(packet, position, bytes, start, size); position += size; return 0;
        }
        public int Close() { Closes++; return 0; }
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
        => GenerateCore(false);
    internal static IEnumerable<object> GenerateSystemEvents()
        => GenerateCore(true);
    internal static IEnumerable<object> GenerateInterleavedSystemEvents()
        => GenerateCore(true, true);
    internal static IEnumerable<object> GenerateHeaders()
        => GenerateCore(false, false, true);
    internal static IEnumerable<object> GenerateDigestFailures()
        => GenerateCore(false, false, false, true);
    private static byte[] DigestBody(byte[] data) {
        var digest = new byte[32]; HarpoPacketDigest.CalculateDigest(digest, data, Enumerable.Repeat((byte)0x55, 24).ToArray());
        return new byte[] { 32 }.Concat(digest).Concat(data).ToArray();
    }
    private static IEnumerable<string> DigestBodies() {
        var full = DigestBody(new byte[] { 1, 2 });
        for (var length = 1; length <= full.Length; length++) yield return Convert.ToHexString(full[..length]).ToLowerInvariant();
        foreach (var lengthByte in new byte[] { 0, 31, 32, 33, 255 }) {
            var mutated = (byte[])full.Clone(); mutated[0] = lengthByte;
            yield return Convert.ToHexString(mutated).ToLowerInvariant();
        }
        for (var index = 0; index <= 32; index++) {
            var mutated = (byte[])full.Clone(); if (index != 32) mutated[index + 1] ^= 1;
            yield return Convert.ToHexString(mutated).ToLowerInvariant();
        }
    }
    private static byte[] DigestFrame(byte[] body, bool complete) {
        var frame = new byte[] { 0x72, 3, 0, (byte)body.Length }.Concat(body).ToArray();
        return complete ? frame.Concat(new byte[] { 0x72, 3, 0, 0 }).ToArray() : frame;
    }
    private static IEnumerable<string> InvalidHeaders() {
        for (var value = 0; value < 256; value++) {
            if (value != 0x72) yield return Convert.ToHexString(new byte[] { (byte)value, 2, 0, 0 }).ToLowerInvariant();
            if (value is not (1 or 2 or 3 or 0xfe)) yield return Convert.ToHexString(new byte[] { 0x72, (byte)value, 0, 0 }).ToLowerInvariant();
        }
    }
    private static IEnumerable<string> EventPackets()
    {
        foreach (var source in SystemEventParity.Generate()) {
            var bytes = Convert.FromHexString((string)source.GetType().GetProperty("hex").GetValue(source));
            for (var size = 2; size <= bytes.Length; size++) yield return Convert.ToHexString(bytes[..size]).ToLowerInvariant();
        }
        var zero = SystemEventParity.Generate().First(source => (string)source.GetType().GetProperty("mode").GetValue(source) == "zero");
        var full = Convert.FromHexString((string)zero.GetType().GetProperty("hex").GetValue(zero));
        var unsupported = (byte[])full.Clone(); unsupported[32] = 0xff;
        yield return Convert.ToHexString(unsupported).ToLowerInvariant();
        yield return Convert.ToHexString(full[..^4].Concat(full[25..^4]).Concat(full[^4..]).ToArray()).ToLowerInvariant();
    }
    private static byte[] IsoPacket(byte[] frame) {
        var packet = new byte[frame.Length + 7]; packet[0] = 3; packet[2] = (byte)(packet.Length >> 8); packet[3] = (byte)packet.Length;
        packet[4] = 2; packet[5] = 0xf0; packet[6] = 0x80; frame.CopyTo(packet, 7); return packet;
    }
    private static IEnumerable<object> GenerateCore(bool systemEvents, bool interleaved = false, bool headers = false, bool digests = false)
    {
        const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var code in systemEvents || headers || digests ? new[] { S7Consts.errTCPConnectionReset } : new[] { S7Consts.errTCPConnectionReset, S7Consts.errTCPDataReceive, S7Consts.errTCPNotConnected,
            S7Consts.errIsoInvalidPDU, S7Consts.errS7CommPlusDigestMismatch, S7Consts.errS7CommPlusLegacyAuthentication })
        foreach (var eventHex in interleaved ? SystemEventParity.Generate().Select(source => (string)source.GetType().GetProperty("hex").GetValue(source)) : systemEvents ? EventPackets() : new string[] { null })
        foreach (var version in interleaved ? new byte[] { 1, 2, 3 } : new byte[] { 0 })
        foreach (var fragments in headers || digests ? new[] { 0, 1 } : interleaved ? new[] { 1, 2 } : new[] { 0 })
        foreach (var headerHex in headers ? InvalidHeaders() : new string[] { null })
        foreach (var following in headers || digests ? new[] { false, true } : new[] { false })
        foreach (var digestHex in digests ? DigestBodies() : new string[] { null })
        {
            var session = new S7CommPlusProtocolSession();
            type.GetField("m_SessionId", fields).SetValue(session, 42u);
            type.GetField("m_SessionId2", fields).SetValue(session, 43u);
            var key = new byte[32]; type.GetField("omsSecret", fields).SetValue(session, key);
            var legacyKey = Enumerable.Repeat((byte)0x55, 24).ToArray();
            type.GetField("m_LegacySessionKey", fields).SetValue(session, legacyKey);
            type.GetField("m_LegacyDigestActive", fields).SetValue(session, true);
            var original = new MemoryStream(new byte[] { 0xa5 }); type.GetField("m_ReceivedPDU", fields).SetValue(session, original);
            type.GetField("m_SequenceNumber", fields).SetValue(session, (ushort)7);
            type.GetField("m_IntegrityId", fields).SetValue(session, 8u);
            type.GetField("m_IntegrityId_Set", fields).SetValue(session, 9u);
            byte[] packet = null;
            if (systemEvents) {
                var bytes = Convert.FromHexString(eventHex); packet = new byte[bytes.Length + 10];
                packet[0] = 3; packet[2] = (byte)(packet.Length >> 8); packet[3] = (byte)packet.Length;
                packet[4] = 2; packet[5] = 0xf0; packet[6] = 0x80; packet[7] = 0x72; packet[8] = 0xfe;
                packet[9] = (byte)((bytes.Length - 1) >> 8); packet[10] = (byte)(bytes.Length - 1); bytes.AsSpan(1).CopyTo(packet.AsSpan(11));
                if (interleaved) {
                    var prefix = new List<byte>();
                    for (var i = 0; i < fragments; i++) {
                        var body = new byte[] { (byte)(i + 1), (byte)(i + 2) };
                        if (version == 3) {
                            var digest = new byte[32]; HarpoPacketDigest.CalculateDigest(digest, body, legacyKey);
                            body = new byte[] { 32 }.Concat(digest).Concat(body).ToArray();
                        }
                        prefix.AddRange(IsoPacket(new byte[] { 0x72, version, 0, (byte)body.Length }.Concat(body).ToArray()));
                    }
                    packet = prefix.Concat(packet).Concat(IsoPacket(new byte[] { 0x72, version, 0, 1, 4, 0x72, version, 0, 0 })).ToArray();
                }
            }
            if (headers) {
                var stream = new List<byte>();
                if (fragments != 0) stream.AddRange(IsoPacket(new byte[] { 0x72, 1, 0, 2, 1, 2 }));
                stream.AddRange(IsoPacket(Convert.FromHexString(headerHex)));
                if (following) stream.AddRange(IsoPacket(new byte[] { 0x72, 2, 0, 2, 3, 4, 0x72, 2, 0, 0 }));
                packet = stream.ToArray();
            }
            if (digests) {
                var stream = new List<byte>();
                if (fragments != 0) stream.AddRange(IsoPacket(DigestFrame(DigestBody(new byte[] { 1, 2 }), false)));
                stream.AddRange(IsoPacket(DigestFrame(Convert.FromHexString(digestHex), true)));
                if (following) stream.AddRange(IsoPacket(DigestFrame(DigestBody(new byte[] { 3, 4 }), true)));
                packet = stream.ToArray();
            }
            using var transport = new Transport(code, packet); using var client = new S7Client(() => transport);
            if (systemEvents || headers || digests) client.OnDataReceived = (S7Client._OnDataReceived)Delegate.CreateDelegate(typeof(S7Client._OnDataReceived), session, type.GetMethod("OnDataReceived", fields));
            type.GetField("m_client", fields).SetValue(session, client);
            client.OnReceiveError = (Action<int>)Delegate.CreateDelegate(typeof(Action<int>), session, type.GetMethod("PublishReceiveError", fields));
            typeof(S7Client).GetMethod("RunThread", fields).Invoke(client, null);
            var reads = new List<object>();
            for (var i = 0; i < (headers || digests ? 3 : 2); i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            yield return new { kind = digests ? "digestReceiveFault" : headers ? "headerReceiveFault" : interleaved ? "interleavedSystemEventReceiveFault" : systemEvents ? "systemEventReceiveFault" : "receiveFault", code, eventHex, headerHex, digestHex, following, version, fragments, bytesRead = transport.BytesRead,
                fragmented = (bool)type.GetField("m_ReceivedNeedMoreDataForCompletePDU", fields).GetValue(session),
                packetHex = packet == null ? null : Convert.ToHexString(packet).ToLowerInvariant(), clientDetail = client.LastErrorDetail,
                closes = transport.Closes, connected = client.Connected, clientLastError = client.LastError(),
                lastError = session.m_LastError, sessionId = (uint)type.GetField("m_SessionId", fields).GetValue(session), sessionId2 = session.SessionId2,
                sequence = (ushort)type.GetField("m_SequenceNumber", fields).GetValue(session),
                integrity = (uint)type.GetField("m_IntegrityId", fields).GetValue(session),
                integritySet = (uint)type.GetField("m_IntegrityId_Set", fields).GetValue(session),
                keyRetained = ReferenceEquals(key, type.GetField("omsSecret", fields).GetValue(session)),
                legacyKeyRetained = ReferenceEquals(legacyKey, type.GetField("m_LegacySessionKey", fields).GetValue(session)),
                legacyKeyHex = Convert.ToHexString(legacyKey).ToLowerInvariant(), legacyDigestActive = (bool)type.GetField("m_LegacyDigestActive", fields).GetValue(session),
                pduRetained = ReferenceEquals(original, type.GetField("m_ReceivedPDU", fields).GetValue(session)), reads };
        }
    }
}
