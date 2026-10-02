using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class SymbolCatalogFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var catalog in new[] { false, true })
        foreach (var code in new[] { S7Consts.errCliAccessDenied, S7Consts.errTCPConnectionReset })
        foreach (var autoReconnect in new[] { false, true })
        foreach (var scoped in new[] { false, true })
        {
            var timeouts = new List<int>();
            var session = new FakeS7CommPlusSession();
            session.BrowseVariablesHandler = () => {
                timeouts.Add(session.RequestTimeoutMilliseconds);
                session.LastErrorDetail = "PLC catalog unavailable";
                return (code, new List<VarInfo>());
            };
            var options = new S7CommPlusClientOptions { Address = "plc", Port = 1102,
                AutoReconnect = autoReconnect, RequestTimeout = TimeSpan.FromMilliseconds(321),
                BrowseTimeout = TimeSpan.FromMilliseconds(654) };
            var client = new S7CommPlusClient(options, () => session);
            var states = new List<string>(); var communicationErrors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => communicationErrors.Add(args.Exception.ErrorCode);
            async Task Invoke(CancellationToken token) {
                if (catalog) await client.CreateTagAccessorCatalogAsync(new[] { "Missing" }, "hash", token);
                else await client.GetTagsBySymbolsAsync(new[] { "Missing" }, token);
            }
            S7CommPlusException failure = null;
            try {
                if (scoped) client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(987), Invoke).GetAwaiter().GetResult();
                else Invoke(CancellationToken.None).GetAwaiter().GetResult();
            } catch (S7CommPlusException error) { failure = error; }
            yield return new { kind = "symbolCatalogFailure", catalog, code, autoReconnect, scoped,
                timeouts = timeouts.ToArray(), restoredTimeout = session.RequestTimeoutMilliseconds,
                connects = session.ConnectCount, disconnects = session.DisconnectCount,
                states = states.ToArray(), communicationErrors = communicationErrors.ToArray(), state = client.State.ToString(),
                errorType = failure?.GetType().Name, errorCode = failure?.ErrorCode,
                operation = failure?.Operation, endpoint = failure?.Endpoint,
                transient = failure?.IsTransient, message = failure?.Message };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
