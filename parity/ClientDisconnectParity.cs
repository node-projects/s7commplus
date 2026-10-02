using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientDisconnectParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var port in new[] { 102, 12345 })
        foreach (var detail in new[] { "", "stale session detail" })
        foreach (var mode in new[] { "success", "invalid", "timeout", "closed", "unexpected", "typed" })
        {
            var typed = new S7CommPlusConnectionException("CustomDisconnect", "retained", S7Consts.errCliAccessDenied, false, "typed failure");
            var session = new FakeS7CommPlusSession { LastErrorDetail = detail, DisconnectHandler = _ => mode switch {
                "invalid" => S7Consts.errCliInvalidParams, "timeout" => S7Consts.errCliJobTimeout,
                "closed" => S7Consts.errTCPNotConnected, "unexpected" => throw new InvalidOperationException("oracle disconnect"),
                "typed" => throw typed, _ => 0 } };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = port }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<object>();
            client.ConnectionStateChanged += (_, args) => events.Add(new { kind = "state", state = args.NewState.ToString() });
            client.CommunicationError += (_, args) => {
                var error = args.Exception;
                events.Add(new { kind = "error", errorType = error.GetType().Name, message = error.Message,
                    endpoint = error.Endpoint, operation = error.Operation, code = error.ErrorCode, transient = error.IsTransient,
                    cause = error.InnerException?.Message, retainedIdentity = ReferenceEquals(error, typed) });
            };
            client.DisconnectAsync().GetAwaiter().GetResult();
            client.DisconnectAsync().GetAwaiter().GetResult();
            yield return new { kind = "clientDisconnect", port, detail, mode, events, state = client.State.ToString(),
                connected = client.IsConnected, disconnects = session.DisconnectCount };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
