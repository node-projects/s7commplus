using System.Net;
using System.Net.Sockets;
using System.Reflection;
using S7CommPlusDriver;

internal static class LegacyConnectionBudgetParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Instance;
        var method = typeof(S7CommPlusProtocolSession).GetMethod("ConnectLegacyChallengeCore", flags);
        foreach (var connectTimeout in new[] { 1000, 1500, 5000 })
        foreach (var requestTimeout in new[] { 500, 2500, 6000 }) {
            var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
            var port = ((IPEndPoint)listener.LocalEndpoint).Port; listener.Stop();
            var session = new S7CommPlusProtocolSession();
            var options = new S7CommPlusClientOptions { Address = "127.0.0.1", Port = port,
                ConnectTimeout = TimeSpan.FromMilliseconds(connectTimeout), RequestTimeout = TimeSpan.FromMilliseconds(requestTimeout) };
            var role = Enum.ToObject(method.GetParameters()[1].ParameterType, 1);
            var result = (int)method.Invoke(session, new object[] { options, role });
            var client = (S7Client)typeof(S7CommPlusProtocolSession).GetField("m_client", flags).GetValue(session);
            yield return new { kind = "legacyConnectionBudget", connectTimeout, requestTimeout, result,
                protocol = ((IS7CommPlusSession)session).RequestTimeoutMilliseconds,
                connect = client.ConnTimeout, receive = client.RecvTimeout, send = client.SendTimeout };
            ((IS7CommPlusSession)session).Disconnect(1000);
        }
    }
}
