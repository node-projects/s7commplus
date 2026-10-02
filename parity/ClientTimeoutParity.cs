using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientTimeoutParity
{
    internal static IEnumerable<object> Generate()
    {
        var method = typeof(S7CommPlusClient).GetMethod("RunWithTimeoutAsync", BindingFlags.NonPublic | BindingFlags.Instance)!.MakeGenericMethod(typeof(int));
        foreach (var port in new[] { 102, 12345 })
        foreach (var operation in new[] { "Read", "DeleteTagSubscription" })
        foreach (var milliseconds in new double[] { 1, 25, 1000, 1250, 60000, 3600000, 86400000, int.MaxValue, 0.5, 1.25, 25.125, 1000.0001, 1234.5678 })
        {
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = port }, () => new FakeS7CommPlusSession());
            // Exercise the actual wrapper catch without waiting days for the long-duration cases.
            Func<int> action = () => throw new TimeoutException("oracle timeout");
            var task = (Task<int>)method.Invoke(client, new object[] { operation, action, TimeSpan.FromMilliseconds(milliseconds), CancellationToken.None })!;
            S7CommPlusException fault = null;
            try { task.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { fault = error; }
            yield return new { kind = "clientTimeout", port, operation, milliseconds,
                errorType = fault?.GetType().Name, message = fault?.Message, endpoint = fault?.Endpoint,
                errorOperation = fault?.Operation, code = fault?.ErrorCode, transient = fault?.IsTransient };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
