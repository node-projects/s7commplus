using System.Reflection;
using S7CommPlusDriver;

internal static class ClientContractParity
{
    private sealed class StateTransport(bool connected) : IS7Transport
    {
        public bool Connected => connected;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => 0;
        public int Send(byte[] buffer, int size) => 0;
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
    {
        var type = typeof(S7CommPlusClient);
        yield return new { kind = "clientContract", className = type.Name,
            methods = type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                .Where(method => !method.IsSpecialName).Select(method => new { name = method.Name, isStatic = method.IsStatic,
                    parameters = method.GetParameters().Select(parameter => new { name = parameter.Name, type = parameter.ParameterType.ToString(), optional = parameter.IsOptional }).ToArray() }).ToArray(),
            properties = type.GetProperties().Select(property => property.Name).ToArray(),
            events = type.GetEvents().Select(evt => evt.Name).ToArray() };
        var flags = BindingFlags.Instance | BindingFlags.NonPublic;
        foreach (var state in Enum.GetValues<S7CommPlusConnectionState>())
        foreach (var transportState in new[] { "absent", "closed", "open" })
        {
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc" });
            type.GetField("_state", flags)!.SetValue(client, state);
            if (transportState != "absent") {
                var session = new S7CommPlusProtocolSession();
                var wire = new S7Client();
                typeof(S7Client).GetField("Socket", flags)!.SetValue(wire, new StateTransport(transportState == "open"));
                typeof(S7CommPlusProtocolSession).GetField("m_client", flags)!.SetValue(session, wire);
                type.GetField("_session", flags)!.SetValue(client, session);
            }
            yield return new { kind = "clientConnectionState", state = state.ToString(), transportState, isConnected = client.IsConnected };
            type.GetField("_session", flags)!.SetValue(client, null);
            type.GetField("_state", flags)!.SetValue(client, S7CommPlusConnectionState.Disconnected);
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
