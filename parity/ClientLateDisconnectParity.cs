using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientLateDisconnectParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "success", "error", "throw" }) {
            using var started = new ManualResetEventSlim();
            using var release = new ManualResetEventSlim();
            using var finished = new ManualResetEventSlim();
            var first = new FakeS7CommPlusSession { DisconnectHandler = _ => {
                started.Set();
                if (!release.Wait(TimeSpan.FromSeconds(10))) throw new Exception("Late-disconnect fixture was not released.");
                try { return mode switch {
                    "error" => S7Consts.errCliInvalidParams,
                    "throw" => throw new InvalidOperationException("late disconnect failure"), _ => 0 };
                } finally { finished.Set(); }
            } };
            var second = new FakeS7CommPlusSession { LastErrorDetail = "replacement detail" }; int factories = 0;
            var options = new S7CommPlusClientOptions { Address = "plc", SecurityMode = S7CommPlusSecurityMode.Tls,
                DisconnectTimeout = TimeSpan.FromMilliseconds(100), RequestTimeout = TimeSpan.FromMilliseconds(321) };
            var client = new S7CommPlusClient(options, () => ++factories == 1 ? first : second);
            var states = new List<string>(); var errors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => errors.Add(args.Exception.ErrorCode);
            try {
                client.ConnectAsync().GetAwaiter().GetResult();
                var operation = client.DisconnectAsync();
                if (!started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Late-disconnect fixture did not start.");
                operation.GetAwaiter().GetResult();
                var timeoutState = client.State.ToString(); var timeoutConnected = client.IsConnected;
                client.ConnectAsync().GetAwaiter().GetResult();
                release.Set();
                if (!finished.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Late-disconnect fixture did not finish.");
                yield return new { kind = "clientLateDisconnect", mode, timeoutState, timeoutConnected,
                    state = client.State.ToString(), connected = client.IsConnected, states = states.ToArray(),
                    errors = errors.ToArray(), factories, detail = second.LastErrorDetail, requestTimeout = second.RequestTimeoutMilliseconds };
            } finally { release.Set(); client.DisposeAsync().AsTask().GetAwaiter().GetResult(); }
        }
    }
}
