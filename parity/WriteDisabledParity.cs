using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class WriteDisabledParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var port in new[] { 102, 12345 })
        foreach (var operation in new[] { "addresses", "tags", "start", "stop" })
        foreach (var empty in operation == "addresses" || operation == "tags" ? new[] { false, true } : new[] { false })
        {
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = port, WriteEnabled = false }, () => session);
            var errors = 0; client.CommunicationError += (_, _) => errors++;
            S7CommPlusException fault = null; int? items = null;
            try {
                if (operation == "addresses") items = client.WriteAsync(empty ? Array.Empty<ItemAddress>() : new[] { new ItemAddress("8A0E0001.1.1") },
                    empty ? Array.Empty<PValue>() : new PValue[] { new ValueInt(42) }).GetAwaiter().GetResult().Items.Count;
                if (operation == "tags") items = client.WriteAsync(empty ? Array.Empty<PlcTag>() : new PlcTag[] { new PlcTagInt("tag", new ItemAddress(), 5) }).GetAwaiter().GetResult().Items.Count;
                if (operation == "start") client.StartCpuAsync().GetAwaiter().GetResult();
                if (operation == "stop") client.StopCpuAsync().GetAwaiter().GetResult();
            } catch (S7CommPlusException ex) { fault = ex; }
            yield return new { kind = "writeDisabled", port, operation, empty, items, errorType = fault?.GetType().Name,
                message = fault?.Message, endpoint = fault?.Endpoint, errorOperation = fault?.Operation, code = fault?.ErrorCode,
                state = client.State.ToString(), connects = session.ConnectCount, errors };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
