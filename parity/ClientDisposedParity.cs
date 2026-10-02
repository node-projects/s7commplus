using S7CommPlusDriver;
using S7CommPlusDriver.Tests;
using S7CommPlusDriver.ClientApi;

internal static class ClientDisposedParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "connect", "read", "cpuInfo", "legitimate", "invalidate", "disconnect", "dispose", "scope", "emptyRead", "emptyCatalog", "tags", "alarms" })
        foreach (var canceled in new[] { false, true })
        {
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc" }, () => session);
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
            using var cancellation = new CancellationTokenSource();
            if (canceled) cancellation.Cancel();
            var token = cancellation.Token;
            Exception failure = null;
            try {
                switch (operation) {
                    case "connect": client.ConnectAsync(token).GetAwaiter().GetResult(); break;
                    case "read": client.ReadAsync(new[] { new ItemAddress("8A0E0001.1") }, token).GetAwaiter().GetResult(); break;
                    case "cpuInfo": client.GetCpuInfoAsync(token).GetAwaiter().GetResult(); break;
                    case "legitimate": client.LegitimateAsync("password", cancellationToken: token).GetAwaiter().GetResult(); break;
                    case "invalidate": client.InvalidateSymbolCatalogAsync(token).GetAwaiter().GetResult(); break;
                    case "disconnect": client.DisconnectAsync(token).GetAwaiter().GetResult(); break;
                    case "dispose": client.DisposeAsync().AsTask().GetAwaiter().GetResult(); break;
                    case "scope": client.ExecuteWithTimeoutAsync( TimeSpan.FromSeconds(1), _ => Task.FromResult(42), token).GetAwaiter().GetResult(); break;
                    case "emptyRead": client.ReadAsync(Array.Empty<ItemAddress>(), token).GetAwaiter().GetResult(); break;
                    case "emptyCatalog": client.CreateTagAccessorCatalogAsync(Array.Empty<string>(), "hash", token).GetAwaiter().GetResult(); break;
                    case "tags": client.SubscribeTagsAsync(new[] { PlcTags.TagFactory("Tag", new ItemAddress("8A0E0001.1"), Softdatatype.S7COMMP_SOFTDATATYPE_INT) }, cancellationToken: token).GetAwaiter().GetResult(); break;
                    case "alarms": client.SubscribeAlarmsAsync(cancellationToken: token).GetAwaiter().GetResult(); break;
                }
            } catch (Exception error) { failure = error; }
            yield return new { kind = "clientDisposed", operation, canceled,
                category = failure is ObjectDisposedException ? "disposed" : failure is OperationCanceledException ? "canceled" : failure == null ? "success" : "other",
                objectName = (failure as ObjectDisposedException)?.ObjectName,
                message = failure is ObjectDisposedException ? failure.Message : null,
                connects = session.ConnectCount, disconnects = session.DisconnectCount };
        }
    }
}
