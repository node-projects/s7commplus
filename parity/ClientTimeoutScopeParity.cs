using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientTimeoutScopeParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var timeout in new[] { 1000.125, 1234.5678, 9876.0001 })
        {
            var session = new FakeS7CommPlusSession(); var observed = new List<int>();
            session.CpuInfoHandler = () => { observed.Add(session.RequestTimeoutMilliseconds); return (0, new S7CommPlusCpuInfo()); };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", RequestTimeout = TimeSpan.FromMilliseconds(321.75) }, () => session);
            client.GetCpuInfoAsync().GetAwaiter().GetResult();
            client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(timeout), async token => {
                await client.GetCpuInfoAsync(token);
                await client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(2345.25), t => client.GetCpuInfoAsync(t), token);
                await client.GetCpuInfoAsync(token);
            }).GetAwaiter().GetResult();
            client.GetCpuInfoAsync().GetAwaiter().GetResult();
            yield return new { kind = "clientTimeoutScopePrecision", timeout, observed = observed.ToArray(),
                restoredTimeout = session.RequestTimeoutMilliseconds };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        foreach (var operation in new[] { "Browse", "CustomQuery" })
        foreach (var timeout in new[] { 321, 654 })
        foreach (var scoped in new[] { false, true })
        {
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", RequestTimeout = TimeSpan.FromMilliseconds(321), BrowseTimeout = TimeSpan.FromMilliseconds(654) }, () => session);
            var method = typeof(S7CommPlusClient).GetMethods(System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)
                .Single(m => m.Name == "ExecuteReadOperationAsync" && m.GetParameters().Length == 4).MakeGenericMethod(typeof(int));
            Func<IS7CommPlusSession, int> action = s => s.RequestTimeoutMilliseconds;
            Task<int> Invoke(CancellationToken token) => (Task<int>)method.Invoke(client, new object[] { operation, action, TimeSpan.FromMilliseconds(timeout), token });
            var observed = scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(987.125), Invoke).GetAwaiter().GetResult()
                : Invoke(CancellationToken.None).GetAwaiter().GetResult();
            yield return new { kind = "clientExplicitTimeout", operation, timeout, scoped, observed, restoredTimeout = session.RequestTimeoutMilliseconds };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
