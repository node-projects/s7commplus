using S7CommPlusDriver;

internal static class RequestTimeoutParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var connectTimeout in new[] { 1, 5000, 30000 })
        foreach (var requestTimeout in new[] { 1, 100, 5000, int.MaxValue })
        {
            var session = new S7CommPlusProtocolSession();
            try {
                var result = session.DebugApplyRequestTimeoutForTests(connectTimeout, requestTimeout);
                yield return new { kind = "requestTimeoutTransition", connectTimeout, requestTimeout,
                    protocolTimeout = result.ProtocolReadTimeout, receiveTimeout = result.TransportReceiveTimeout,
                    sendTimeout = result.TransportSendTimeout };
            } finally { session.TryDisconnect(); }
        }
    }
}
