using System.Net;
using System.Net.Security;
using System.Net.Sockets;
using System.Reflection;
using System.Security.Authentication;
using System.Security.Cryptography.X509Certificates;
using S7CommPlusDriver;
using S7CommPlusDriver.Tls;

// Exercise real TLS records, the connector's plaintext reader and S7Client's callback.
internal static class TlsPacketBoundaryParity
{
    private const BindingFlags Fields = BindingFlags.Instance | BindingFlags.NonPublic;
    private sealed class Sink : IS7TlsConnectorCallback
    {
        internal NetworkStream Network;
        internal readonly S7Client Client = new();
        internal readonly List<string> Callbacks = new();
        internal readonly List<object> Errors = new();
        internal readonly SemaphoreSlim Delivered = new(0);
        internal readonly ManualResetEventSlim Failed = new();
        internal Exception Failure;
        internal bool FailWrites, ThrowErrorCallback;
        public void WriteData(byte[] data, int length)
        {
            if (FailWrites) throw new InvalidOperationException("Ciphertext write failed.");
            Network.Write(data, 0, length);
        }
        public void OnDataAvailable()
        {
            try { Client.OnDataAvailable(); }
            catch (Exception error) { Failure = error; throw; }
            finally { Delivered.Release(); }
        }
        public void OnSslError(int code, string detail)
        {
            Errors.Add(new { code, detail }); Client.OnSslError(code, detail); Failed.Set();
            if (ThrowErrorCallback) throw new InvalidOperationException("SSL error callback failed.");
        }
    }
    private static byte[] Frame(byte version, byte[] body, bool complete = true)
    {
        var frame = new byte[] { 0x72, version, (byte)(body.Length >> 8), (byte)body.Length }.Concat(body);
        return (complete ? frame.Concat(new byte[] { 0x72, version, 0, 0 }) : frame).ToArray();
    }
    internal static IEnumerable<object> Generate()
    {
        using var pem = X509Certificate2.CreateFromPemFile("test/fixtures/server-cert.pem", "test/fixtures/server-key.pem");
        // Schannel needs an imported private key rather than the PEM ephemeral key.
        using var certificate = new X509Certificate2(pem.Export(X509ContentType.Pfx));
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var mode in new[] { "inline", "separate", "joined", "trailerMarker", "splitHeader", "large", "fragments", "mixed" })
            yield return Run(certificate, version, mode).GetAwaiter().GetResult();
        foreach (var mode in new[] { "closeNotify", "closeNotifyAfterFailure", "badRecord", "badRecordWriteFailure", "badRecordErrorCallbackThrows" })
        foreach (var seed in new[] { "idle", "complete", "partial" })
            yield return Run(certificate, 2, mode, seed).GetAwaiter().GetResult();
    }
    private static async Task<object> Run(X509Certificate2 certificate, byte version, string mode, string seed = null)
    {
        var first = Frame(version, new byte[] { 1, 2 }, false);
        var full = Frame(version, new byte[] { 1, 2 });
        var records = mode switch {
            "separate" => new[] { first, new byte[] { 0x72, version, 0, 0 } },
            "joined" => new[] { first.Concat(Frame(version, new byte[] { 3, 4 })).ToArray() },
            "splitHeader" => new[] { full[..1], full[1..] },
            "large" => new[] { Frame(version, Enumerable.Repeat((byte)0x55, 8200).ToArray()) },
            "fragments" => new[] { first, Frame(version, new byte[] { 3, 4 }) },
            "mixed" => new[] { first, Frame((byte)(version % 3 + 1), new byte[] { 3, 4 }) },
            _ => new[] { full }
        };
        if (seed != null) {
            records = seed switch { "idle" => Array.Empty<byte[]>(), "complete" => new[] { full }, _ => new[] { first } };
            if (mode == "closeNotifyAfterFailure") records = records.Concat(new[] { new byte[] { 0x72 } }).ToArray();
        }
        if (mode == "trailerMarker") records[0][^4] = 0;
        byte[] lateRecord = null;
        byte[] rawRecord = mode.StartsWith("badRecord") ? new byte[] { 23, 3, 3, 0, 17 }.Concat(new byte[17]).ToArray() : null;
        var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
        using var tcp = new TcpClient();
        var accept = listener.AcceptTcpClientAsync();
        await tcp.ConnectAsync(IPAddress.Loopback, ((IPEndPoint)listener.LocalEndpoint).Port);
        using var peer = await accept; listener.Stop();
        using var server = new SslStream(peer.GetStream());
        var authentication = server.AuthenticateAsServerAsync(new SslServerAuthenticationOptions {
            ServerCertificate = certificate, EnabledSslProtocols = SslProtocols.Tls13
        });
        var session = new S7CommPlusProtocolSession(); session.m_LastError = 123;
        var sink = new Sink { Network = tcp.GetStream() };
        using var connector = new BouncyCastleTlsConnector(sink);
        typeof(S7Client).GetField("m_sslconn", Fields).SetValue(sink.Client, connector);
        sink.Client.OnDataReceived = (bytes, length) => {
            sink.Callbacks.Add(Convert.ToHexString(bytes[..length]).ToLowerInvariant());
            session.DebugOnDataReceivedForTests(bytes);
        };
        sink.Client.OnReceiveError = (Action<int>)Delegate.CreateDelegate(typeof(Action<int>), session,
            typeof(S7CommPlusProtocolSession).GetMethod("PublishReceiveError", Fields));
        using var stop = new CancellationTokenSource();
        var pump = Task.Run(async () => {
            var buffer = new byte[4096];
            try {
                while (!stop.IsCancellationRequested) {
                    var count = await sink.Network.ReadAsync(buffer, stop.Token);
                    if (count == 0) break;
                    connector.ReadCompleted(buffer, count);
                }
            } catch (OperationCanceledException) { }
        });
        try {
            var handshake = Task.Run(connector.StartHandshake);
            var completed = await Task.WhenAny(handshake, authentication).WaitAsync(TimeSpan.FromSeconds(10));
            await completed;
            await handshake.WaitAsync(TimeSpan.FromSeconds(10));
            await authentication.WaitAsync(TimeSpan.FromSeconds(10));
            var originalExport = connector.GetOmsExporterSecret();
            foreach (var record in records) {
                await server.WriteAsync(record); await server.FlushAsync();
                if (!await sink.Delivered.WaitAsync(5000)) throw new TimeoutException("TLS plaintext callback was not delivered.");
                if (sink.Failure != null) {
                    if (!sink.Failed.Wait(5000)) throw new TimeoutException("TLS reader did not publish callback failure.");
                    var reader = (Thread)typeof(BouncyCastleTlsConnector).GetField("_readerThread", Fields).GetValue(connector);
                    if (!reader.Join(5000)) throw new TimeoutException("TLS reader did not terminate after callback failure.");
                    if (seed == null) {
                        lateRecord = Frame(version, new byte[] { 3, 4 });
                        await server.WriteAsync(lateRecord); await server.FlushAsync();
                    }
                    break;
                }
            }
            if (seed != null) {
                sink.FailWrites = mode == "badRecordWriteFailure";
                sink.ThrowErrorCallback = mode == "badRecordErrorCallbackThrows";
                if (rawRecord != null) {
                    await peer.GetStream().WriteAsync(rawRecord);
                    if (!sink.Failed.Wait(5000)) throw new TimeoutException("TLS reader did not publish record failure.");
                } else await server.ShutdownAsync().WaitAsync(TimeSpan.FromSeconds(5));
                var reader = (Thread)typeof(BouncyCastleTlsConnector).GetField("_readerThread", Fields).GetValue(connector);
                if (!reader.Join(5000)) throw new TimeoutException("TLS plaintext reader did not stop after shutdown.");
            }
            var reads = new List<object>();
            for (var i = 0; i < 3; i++) {
                var result = session.DebugReceiveNextS7plusPduForTests(1, out var pdu);
                reads.Add(new { result, hex = pdu == null ? null : Convert.ToHexString(pdu.ToArray()).ToLowerInvariant() });
            }
            return new { kind = seed == null ? "tlsPacketBoundary" : "tlsLifecycle", version, mode, seed,
                rawRecord = rawRecord == null ? null : Convert.ToHexString(rawRecord).ToLowerInvariant(),
                retainedExport = originalExport.SequenceEqual(connector.GetOmsExporterSecret()),
                records = records.Select(record => Convert.ToHexString(record).ToLowerInvariant()).ToArray(),
                lateRecord = lateRecord == null ? null : Convert.ToHexString(lateRecord).ToLowerInvariant(),
                callbacks = sink.Callbacks.ToArray(), errors = sink.Errors.ToArray(),
                errorType = sink.Failure?.GetType().Name, message = sink.Failure?.Message,
                clientLastError = sink.Client._LastError, clientDetail = sink.Client.LastErrorDetail,
                lastError = session.m_LastError, reads,
                fragmented = (bool)typeof(S7CommPlusProtocolSession).GetField("m_ReceivedNeedMoreDataForCompletePDU", Fields).GetValue(session) };
        } finally { stop.Cancel(); await pump; connector.Dispose(); }
    }
}
