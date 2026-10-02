using System.Net;
using System.Net.Sockets;
using S7CommPlusDriver;

internal static class RawSessionConnectParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var timeout in new[] { 1000, 5000 })
        foreach (var remote in new byte[][] { null, new byte[] { 1, 2, 3 }, System.Text.Encoding.ASCII.GetBytes("SIMATIC-ROOT-ES") })
        {
            // Allocate and close a loopback port so the real C# socket reports refusal.
            var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
            var port = ((IPEndPoint)listener.LocalEndpoint).Port; listener.Stop();
            var session = new S7CommPlusProtocolSession();
            var result = session.Connect("127.0.0.1", "password", "user", timeout, port, 0x1234, remote);
            yield return new { kind = "rawSessionConnect", timeout, remoteHex = remote == null ? null : Convert.ToHexString(remote).ToLowerInvariant(),
                result, connected = session.IsConnected, readTimeout = ((IS7CommPlusSession)session).RequestTimeoutMilliseconds };
            ((IS7CommPlusSession)session).Disconnect(1000);
        }
    }
}
