using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using HarpoS7.Seed;
using S7CommPlusDriver.Internal;

internal static class LegacyConnectionCoreParity
{
    const BindingFlags Flags = BindingFlags.NonPublic | BindingFlags.Instance;
    sealed class Logger : ILogger
    {
        internal int Port, ThrowAt;
        internal Exception Injection;
        internal readonly List<object> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception error, Func<TState, Exception, string> formatter)
        {
            var message = formatter(state, error).Replace("127.0.0.1:" + Port, "127.0.0.1:<port>");
            message = Regex.Replace(message, @"established in \d+ ms\.", "established in <elapsed> ms.");
            Entries.Add(new { level = level.ToString().ToLowerInvariant(), message, error = error?.Message });
            if (Entries.Count == ThrowAt) throw Injection;
        }
    }
    internal static IEnumerable<object> Generate()
    {
        var cases = new List<(string Shape, int ThrowAt, bool Typed)>();
        foreach (var shape in new[] { "valid", "empty", "single", "missingVersion", "wrongVersion", "noChallenge", "noFingerprint",
            "authNonzero", "authFunction", "authTruncated", "createFunction", "createTruncated", "unknownKey" }) cases.Add((shape, 0, false));
        foreach (var shape in new[] { "cachedRediscovery", "catalogRetry", "roleRetry", "alternateTsap" }) cases.Add((shape, 0, false));
        foreach (var typed in new[] { false, true })
        foreach (var throwAt in Enumerable.Range(1, 10)) cases.Add(("valid", throwAt, typed));
        var results = new object[cases.Count];
        Parallel.For(0, cases.Count, new ParallelOptions { MaxDegreeOfParallelism = 4 }, index => {
            var input = cases[index]; results[index] = Run(input.Shape, input.ThrowAt, input.Typed);
        });
        return results;
    }
    static byte[] CreateResponse(string shape)
    {
        using var stream = new MemoryStream();
        S7p.EncodeByte(stream, 1); S7p.EncodeByte(stream, Opcode.Response); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeUInt16(stream, Functioncode.CreateObject); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 1);
        S7p.EncodeByte(stream, 0x36); S7p.EncodeUInt64Vlq(stream, 0);
        var ids = shape == "empty" ? Array.Empty<uint>() : shape == "single" ? new uint[] { 0x7000103d } : new uint[] { 0x7000103d, 0x7000103e };
        S7p.EncodeByte(stream, (byte)ids.Length); foreach (var id in ids) S7p.EncodeUInt32Vlq(stream, id);
        var obj = new PObject(0x7000103d, Ids.ClassServerSession, 0);
        if (shape != "noFingerprint") obj.AddAttribute(Ids.ObjectVariableTypeName, new ValueWString(shape == "unknownKey" ? "03:missing"
            : shape is "cachedRediscovery" or "catalogRetry" ? "03" : "03:custom"));
        if (shape != "noChallenge") obj.AddAttribute(Ids.ServerSessionChallenge, new ValueUSIntArray(Enumerable.Range(0, 20).Select(i => (byte)(i * 7)).ToArray()));
        var version = new ValueStruct(Ids.LID_SessionVersionStruct);
        version.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString("1;CPU;V2.9"));
        if (shape != "missingVersion") obj.AddAttribute(Ids.ServerSessionVersion, shape == "wrongVersion" ? new ValueDInt(5) : version);
        obj.Serialize(stream); S7p.EncodeUInt32(stream, 0);
        var bytes = stream.ToArray();
        if (shape == "createFunction") { bytes[4] = 0; bytes[5] = 0; }
        if (shape == "createTruncated") bytes = bytes[..^2];
        return bytes;
    }
    static async Task<byte[]> Packet(NetworkStream stream, CancellationToken token)
    {
        var header = new byte[4]; await stream.ReadExactlyAsync(header, token);
        var length = (header[2] << 8) | header[3]; var packet = new byte[length]; header.CopyTo(packet, 0);
        await stream.ReadExactlyAsync(packet.AsMemory(4), token); return packet;
    }
    static async Task Reply(NetworkStream stream, byte[] pdu, CancellationToken token)
    {
        // The received-PDU representation includes its version; the wire does not.
        var packet = new byte[7 + 4 + pdu.Length - 1 + 4];
        packet[0] = 3; packet[2] = (byte)(packet.Length >> 8); packet[3] = (byte)packet.Length;
        packet[4] = 2; packet[5] = 0xf0; packet[6] = 0x80; packet[7] = 0x72; packet[8] = pdu[0];
        packet[9] = (byte)((pdu.Length - 1) >> 8); packet[10] = (byte)(pdu.Length - 1);
        pdu.AsSpan(1).CopyTo(packet.AsSpan(11)); packet[^4] = 0x72; packet[^3] = pdu[0];
        await stream.WriteAsync(packet, token);
    }
    static object Run(string shape, int throwAt, bool typed)
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
        int port = ((IPEndPoint)listener.LocalEndpoint).Port;
        using var cancellation = new CancellationTokenSource(TimeSpan.FromSeconds(15));
        var create = CreateResponse(shape); var auth = TlsInitializationResponseParity.Response("setup", shape == "authNonzero");
        auth[8] = 0; auth[9] = 2;
        if (shape == "authFunction") { auth[4] = 0; auth[5] = 0; }
        if (shape == "authTruncated") auth = auth[..^2];
        int rejectedAttempts = shape == "alternateTsap" ? 2 : shape is "cachedRediscovery" or "catalogRetry" or "roleRetry" ? 1 : 0;
        var rejectedAuth = TlsInitializationResponseParity.Response("setup", true); rejectedAuth[8] = 0; rejectedAuth[9] = 2;
        int authenticationAttempts = 0;
        var peer = Task.Run(async () => {
            while (!cancellation.IsCancellationRequested) try {
                using var socket = await listener.AcceptTcpClientAsync(cancellation.Token); using var stream = socket.GetStream();
                await Packet(stream, cancellation.Token);
                await stream.WriteAsync(new byte[] { 3, 0, 0, 14, 9, 0xd0, 0, 1, 0, 0, 0, 0xc0, 1, 10 }, cancellation.Token);
                while (true) {
                    var packet = await Packet(stream, cancellation.Token); if (packet.Length == 7) continue;
                    var function = (packet[14] << 8) | packet[15];
                    if (function == Functioncode.CreateObject) await Reply(stream, create, cancellation.Token);
                    else if (function == Functioncode.SetMultiVariables) await Reply(stream,
                        ++authenticationAttempts <= rejectedAttempts ? rejectedAuth : auth, cancellation.Token);
                }
            } catch (Exception error) when (error is OperationCanceledException or IOException or SocketException) { }
            catch (ObjectDisposedException) when (cancellation.IsCancellationRequested) { }
        });
        var session = new S7CommPlusProtocolSession(); var contract = (IS7CommPlusSession)session; contract.SetRequestTimeout(711);
        Exception injection = typed ? new S7CommPlusConnectionException("Logger", "retained", S7Consts.errS7CommPlusLegacyAuthentication, true, "Logger failure.")
            : new InvalidOperationException("Logger failure.");
        var logger = new Logger { Port = port, ThrowAt = throwAt, Injection = injection };
        var publicKey = SeedConsts.Seed1.ToArray()[..64]; Array.Reverse(publicKey, 0, 32); Array.Reverse(publicKey, 32, 32);
        var options = new S7CommPlusClientOptions { Address = "127.0.0.1", Port = port, Logger = logger,
            RequestTimeout = TimeSpan.FromMilliseconds(2500), ConnectTimeout = TimeSpan.FromMilliseconds(5000),
            LegacySessionKeyRefreshEnabled = false, LegacyPublicKeyResolver = shape is "unknownKey" or "cachedRediscovery" or "catalogRetry" ? null : _ => publicKey };
        string initialFingerprint = shape == "cachedRediscovery" ? LegacyPublicKeyCatalog.GetFingerprints("03")[0] : null;
        options.LegacyPublicKeyFingerprintOverride = initialFingerprint;
        int? result = null; Exception fault = null;
        try {
            var method = typeof(S7CommPlusProtocolSession).GetMethod(rejectedAttempts == 0 ? "ConnectLegacyChallengeCore" : "ConnectLegacyChallenge", Flags);
            result = (int)method.Invoke(session, rejectedAttempts == 0 ? new object[] { options, Enum.ToObject(method.GetParameters()[1].ParameterType, 1) } : new object[] { options });
        } catch (TargetInvocationException error) { fault = error.InnerException; }
        object Field(string name) => typeof(S7CommPlusProtocolSession).GetField(name, Flags).GetValue(session);
        var output = new { kind = "legacyConnectionCore", shape, throwAt, typed,
            createHex = Convert.ToHexString(create).ToLowerInvariant(), authHex = Convert.ToHexString(auth).ToLowerInvariant(), rejectedAttempts, initialFingerprint,
            rejectedAuthHex = Convert.ToHexString(rejectedAuth).ToLowerInvariant(),
            publicKeyHex = Convert.ToHexString(publicKey).ToLowerInvariant(), result, connected = session.IsConnected,
            sessionId = (uint)Field("m_SessionId"), sessionId2 = (uint)Field("m_SessionId2"),
            sequence = (ushort)Field("m_SequenceNumber"), integrity = (uint)Field("m_IntegrityId"),
            digest = (bool)Field("m_LegacyDigestActive"), version = Field("m_ServerSessionVersion") != null,
            readTimeout = contract.RequestTimeoutMilliseconds, logs = logger.Entries.ToArray(),
            attemptedFingerprint = (string)Field("m_LegacyAttemptedPublicKeyFingerprint"), cachedFingerprint = options.LegacyPublicKeyFingerprintOverride,
            candidates = (IReadOnlyList<string>)Field("m_LegacyPublicKeyFallbackFingerprints"), authenticationAttempts,
            fault = fault == null ? null : new { type = fault.GetType().Name, message = fault.Message,
                code = (fault as S7CommPlusException)?.ErrorCode, operation = (fault as S7CommPlusException)?.Operation },
            retained = ReferenceEquals(fault, injection) };
        logger.ThrowAt = 0; cancellation.Cancel(); listener.Stop(); peer.GetAwaiter().GetResult();
        contract.Disconnect(1000); return output;
    }
}
