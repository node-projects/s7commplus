using System.Reflection;
using S7CommPlusDriver;

internal static class IsoPacketParity
{
    private sealed class MemoryTransport(byte[] input) : IS7Transport
    {
        private MemoryStream stream = new(input);
        public void ResetInput(byte[] bytes) { stream.Dispose(); stream = new(bytes); }
        public byte[] Sent = [];
        public List<byte[]> SentPackets = [];
        public bool Connected { get; set; } = true;
        public int SendResult;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) { Sent = buffer[..size]; SentPackets.Add(Sent); return SendResult; }
        public int Receive(byte[] buffer, int start, int size) => stream.Read(buffer, start, size) == size ? 0 : S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() => stream.Dispose();
    }

    internal static IEnumerable<object> Generate()
    {
        var socketField = typeof(S7Client).GetField("Socket", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var receive = typeof(S7Client).GetMethod("RecvIsoPacket", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var pduField = typeof(S7Client).GetField("PDU", BindingFlags.Instance | BindingFlags.NonPublic)!;
        foreach (var size in new[] { 0, 1, 959, 960, 961, 1921, 5000 })
        {
            using var transport = new MemoryTransport([]); using var client = new S7Client(); socketField.SetValue(client, transport);
            var bytes = Enumerable.Range(0, size).Select(i => (byte)i).ToArray();
            client.WriteData(bytes, size);
            yield return new { kind = "s7ClientWriteData", size, result = client.LastError(), packets = transport.SentPackets.Select(packet => Convert.ToHexString(packet).ToLowerInvariant()).ToArray() };
        }
        foreach (var header in new[] { "ff00000a02f080", "03ff000a02f080", "0300000afff080", "0300000a020080", "0300000a02f000", "0000000a000000" })
        {
            var bytes = Convert.FromHexString(header + "314253");
            using var transport = new MemoryTransport(bytes); using var client = new S7Client(); socketField.SetValue(client, transport);
            var length = (int)receive.Invoke(client, null)!;
            var pdu = (byte[])pduField.GetValue(client)!;
            yield return new { kind = "s7ClientHeaderAcceptance", hex = Convert.ToHexString(bytes).ToLowerInvariant(), result = client.LastError(),
                payload = length > 0 ? Convert.ToHexString(pdu[7..length]).ToLowerInvariant() : null };
        }
        foreach (var parameter in Enumerable.Range(0, 15))
        foreach (var requested in new[] { -1, 239, 480, 961 })
        {
            using var client = new S7Client();
            var initial = 12345; var initialResult = client.GetParam(parameter, ref initial);
            var value = requested; var setResult = client.SetParam(parameter, ref value);
            var actual = 12345; var getResult = client.GetParam(parameter, ref actual);
            yield return new { kind = "s7ClientParameter", parameter, requested, initial, initialResult, setResult, getResult, actual, value,
                pdu = client.PduSizeRequested, negotiated = client.NegotiatedPduLength(), lastError = client.LastError(), secretNull = client.getOMSExporterSecret() == null };
        }
        foreach (var size in new[] { 0, 1, 960, 2041, 2042, 65536 })
        {
            using var transport = new MemoryTransport([]); using var client = new S7Client(); socketField.SetValue(client, transport);
            var bytes = Enumerable.Range(0, size).Select(i => (byte)i).ToArray();
            var method = typeof(S7Client).GetMethod("SendIsoPacket", BindingFlags.Instance | BindingFlags.NonPublic)!;
            var result = (int)method.Invoke(client, [bytes])!;
            yield return new { kind = "s7ClientSend", size, result, lastError = client.LastError(), hex = Convert.ToHexString(transport.Sent).ToLowerInvariant() };
        }
        foreach (var exponent in new[] { 0, 6, 7, 8, 10, 11, 30, 31, 255 })
        {
            byte[] packet = [3, 0, 0, 14, 9, 0xd0, 0, 0, 0, 1, 0, 0xc0, 1, (byte)exponent];
            using var transport = new MemoryTransport(packet); using var client = new S7Client(); socketField.SetValue(client, transport);
            byte[] remote = [1, 2, 3]; client.SetConnectionParams("localhost", 0x1234, remote); remote[0] = 255;
            var method = typeof(S7Client).GetMethod("ISOConnect", BindingFlags.Instance | BindingFlags.NonPublic)!;
            var result = (int)method.Invoke(client, null)!;
            yield return new { kind = "s7ClientIsoConnect", exponent, packetHex = Convert.ToHexString(packet).ToLowerInvariant(), result,
                negotiated = client.NegotiatedPduLength(), hex = Convert.ToHexString(transport.Sent).ToLowerInvariant() };
        }
        foreach (var prefixSize in Enumerable.Range(0, 10).Append(112))
        {
            var packet = new byte[] { 3, 0, 0, 10, 2, 0xf0, 0x80, 0x31, 0x42, 0x53 };
            var prefix = prefixSize == 112 ? Enumerable.Range(0, 16)
                .SelectMany(_ => new byte[] { 3, 0, 0, 7, 2, 0xf0, 0 }).ToArray() : packet[..prefixSize];
            using var transport = new MemoryTransport(prefix);
            using var client = new S7Client(); socketField.SetValue(client, transport);
            var firstLength = (int)receive.Invoke(client, null)!;
            var firstResult = client._LastError;
            transport.ResetInput(packet); client._LastError = 0; // ReceiveLoop starts each iteration this way.
            var secondLength = (int)receive.Invoke(client, null)!;
            var pdu = (byte[])pduField.GetValue(client)!;
            yield return new { kind = "isoReceiveTimeout", prefixSize, prefixHex = Convert.ToHexString(prefix).ToLowerInvariant(),
                nextHex = Convert.ToHexString(packet).ToLowerInvariant(), firstLength, firstResult,
                result = client._LastError, payload = Convert.ToHexString(pdu[7..secondLength]).ToLowerInvariant() };
        }
        foreach (var count in new[] { 0, 1, 16, 17 })
        foreach (var flag in new byte[] { 0, 0x80 })
        {
            var packet = new byte[] { 3, 0, 0, 9, 2, 0xf0, 0x80, 0x31, 0x42 };
            var bytes = Enumerable.Range(0, count).SelectMany(_ => new byte[] { 3, 0, 0, 7, 2, 0xf0, flag }).Concat(packet).ToArray();
            using var transport = new MemoryTransport(bytes);
            using var client = new S7Client(); socketField.SetValue(client, transport);
            var length = (int)receive.Invoke(client, null)!;
            var pdu = (byte[])pduField.GetValue(client)!;
            yield return new { kind = "isoPacket", mode = "empty", count, flag, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                result = client._LastError, payload = length > 0 ? Convert.ToHexString(pdu[7..length]).ToLowerInvariant() : null };
        }
        foreach (var size in new[] { 0, 6, 8, 2048, 2049, 65535 })
        {
            var bytes = new byte[Math.Max(size, 7)]; bytes[0] = 3; bytes[2] = (byte)(size >> 8); bytes[3] = (byte)size;
            bytes[4] = 2; bytes[5] = 0xf0; bytes[6] = 0x80;
            for (var index = 7; index < bytes.Length; index++) bytes[index] = (byte)index;
            using var transport = new MemoryTransport(bytes);
            using var client = new S7Client(); socketField.SetValue(client, transport);
            var length = (int)receive.Invoke(client, null)!;
            var pdu = (byte[])pduField.GetValue(client)!;
            yield return new { kind = "isoPacket", mode = "size", size, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                result = client._LastError, payload = length > 0 ? Convert.ToHexString(pdu[7..length]).ToLowerInvariant() : null };
        }
        using var sender = new S7Client(); using var destination = new MemoryTransport([]);
        socketField.SetValue(sender, destination);
        var sentResult = sender.SendEmptyDtData();
        yield return new { kind = "isoEmptySend", result = sentResult, hex = Convert.ToHexString(destination.Sent).ToLowerInvariant() };
        foreach (var connected in new[] { false, true })
        foreach (var sendResult in new[] { 0, S7Consts.errTCPSendTimeout, S7Consts.errTCPDataSend, S7Consts.errTCPConnectionReset, S7Consts.errTCPNotConnected })
        {
            using var transport = new MemoryTransport([]) { Connected = connected, SendResult = sendResult };
            using var client = new S7Client(() => transport);
            var result = client.SendEmptyDtData();
            yield return new { kind = "isoEmptySendFailure", connected, sendResult, result,
                lastError = client.LastError(), hex = Convert.ToHexString(transport.Sent).ToLowerInvariant() };
        }
    }
}
