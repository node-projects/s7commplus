using System.Net;
using System.Net.Sockets;
using S7CommPlusDriver;

internal static class SocketTransportParity
{
    internal static IEnumerable<object> Generate()
    {
        var defaults = new MsgSocket();
        yield return new { kind = "msgSocketDefaults", defaults.ReadTimeout, defaults.WriteTimeout, defaults.ConnectTimeout,
            defaults.LastError, defaults.Connected, send = defaults.Send(new byte[1], 1), receive = defaults.Receive(new byte[1], 0, 1) };
        defaults.Close();
        foreach (var wrapped in new[] { false, true })
        {
            using var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
            var release = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            var server = Task.Run(async () => {
                using var peer = await listener.AcceptTcpClientAsync(); var stream = peer.GetStream();
                var bytes = new byte[2]; await stream.ReadExactlyAsync(bytes); await release.Task;
                await stream.WriteAsync(new byte[] { 0x42 }); return Convert.ToHexString(bytes).ToLowerInvariant();
            });
            var socket = new MsgSocket { ReadTimeout = 100, WriteTimeout = 2000 };
            using var transport = new SocketS7Transport();
            var connect = wrapped ? transport.Connect("127.0.0.1", ((IPEndPoint)listener.LocalEndpoint).Port, 2000, 100, 2000)
                : socket.Connect("127.0.0.1", ((IPEndPoint)listener.LocalEndpoint).Port);
            int Receive(byte[] bytes) => wrapped ? transport.Receive(bytes, 0, 1) : socket.Receive(bytes, 0, 1);
            var buffer = new byte[1]; using var started = new ManualResetEventSlim();
            var read = Task.Run(() => { started.Set(); return Receive(buffer); }); started.Wait();
            var send = wrapped ? transport.Send(new byte[] { 0x12, 0x34 }) : socket.Send(new byte[] { 0x12, 0x34 }, 2);
            var timeout = read.GetAwaiter().GetResult(); var connectedAfterTimeout = wrapped ? transport.Connected : socket.Connected;
            release.TrySetResult(true);
            if (wrapped) transport.SetTimeouts(2000, 2000); else socket.ReadTimeout = 2000;
            var recovery = Receive(buffer); var sent = server.GetAwaiter().GetResult();
            yield return new { kind = "socketConcurrentReadWrite", wrapped, connect, send, timeout, connectedAfterTimeout, recovery,
                bytes = Convert.ToHexString(buffer).ToLowerInvariant(), sent };
            socket.Close();
        }
        foreach (var wrapped in new[] { false, true })
        {
            using var listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start(); var release = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            var server = Task.Run(async () => {
                using var peer = await listener.AcceptTcpClientAsync(); var stream = peer.GetStream();
                var sent = new byte[2]; await stream.ReadExactlyAsync(sent);
                await stream.WriteAsync(new byte[] { 1, 2 }); await release.Task;
                await stream.WriteAsync(new byte[] { 3, 4, 5 });
                return Convert.ToHexString(sent).ToLowerInvariant();
            });
            var socket = new MsgSocket { ReadTimeout = 50, WriteTimeout = 2000, ConnectTimeout = 2000 };
            using var transport = new SocketS7Transport();
            int Receive(byte[] buffer, int start, int size) => wrapped ? transport.Receive(buffer, start, size) : socket.Receive(buffer, start, size);
            bool Connected() => wrapped ? transport.Connected : socket.Connected;
            var connect = wrapped ? transport.Connect("127.0.0.1", ((IPEndPoint)listener.LocalEndpoint).Port, 2000, 50, 2000)
                : socket.Connect("127.0.0.1", ((IPEndPoint)listener.LocalEndpoint).Port);
            var send = wrapped ? transport.Send(new byte[] { 9, 8, 7 }, 2) : socket.Send(new byte[] { 9, 8, 7 }, 2);
            var bytes = Enumerable.Repeat((byte)0xcc, 9).ToArray();
            var partial = Receive(bytes, 2, 5); var connectedAfterTimeout = Connected();
            release.TrySetResult(true);
            if (wrapped) transport.SetTimeouts(2000, 2000); else socket.ReadTimeout = 2000;
            var remainder = Receive(bytes, 4, 3); var reset = Receive(bytes, 0, 1);
            var closed = wrapped ? transport.Close() : 0; if (!wrapped) socket.Close();
            var disconnected = Receive(bytes, 0, 1);
            yield return new { kind = "socketTransport", wrapped, connect, send, partial, connectedAfterTimeout, remainder, reset,
                closed, disconnected, connected = Connected(), bytes = Convert.ToHexString(bytes).ToLowerInvariant(), sent = server.GetAwaiter().GetResult() };
        }
    }
}
