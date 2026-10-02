using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientLateConnectParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var lateFailure in new[] { false, true }) {
            using var started = new ManualResetEventSlim();
            using var release = new ManualResetEventSlim();
            using var finished = new ManualResetEventSlim();
            var first = new FakeS7CommPlusSession { ConnectHandler = _ => {
                started.Set();
                if (!release.Wait(TimeSpan.FromSeconds(10))) throw new Exception("Late-connect fixture was not released.");
                try { if (lateFailure) throw new InvalidOperationException("late connect failure"); return 0; }
                finally { finished.Set(); }
            } };
            var second = new FakeS7CommPlusSession(); int factories = 0;
            var options = new S7CommPlusClientOptions { Address = "plc", SecurityMode = S7CommPlusSecurityMode.Tls,
                ConnectTimeout = TimeSpan.FromMilliseconds(100), RequestTimeout = TimeSpan.FromMilliseconds(321) };
            var client = new S7CommPlusClient(options, () => ++factories == 1 ? first : second);
            var states = new List<string>(); var errors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => errors.Add(args.Exception.ErrorCode);
            S7CommPlusException failure = null;
            try {
                var operation = client.ConnectAsync();
                if (!started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Late-connect fixture did not start.");
                try { operation.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { failure = error; }
                var timeoutState = client.State.ToString(); var timeoutConnected = client.IsConnected;
                client.ConnectAsync().GetAwaiter().GetResult();
                var timeoutBeforeLateCompletion = second.RequestTimeoutMilliseconds;
                release.Set();
                if (!finished.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Late-connect fixture did not finish.");
                yield return new { kind = "clientLateConnect", lateFailure, timeoutState, timeoutConnected,
                    state = client.State.ToString(), connected = client.IsConnected, states = states.ToArray(),
                    timeoutBeforeLateCompletion, timeoutAfterLateCompletion = second.RequestTimeoutMilliseconds,
                    errors = errors.ToArray(), factories, errorType = failure?.GetType().Name, errorCode = failure?.ErrorCode };
            } finally { release.Set(); client.DisposeAsync().AsTask().GetAwaiter().GetResult(); }
        }
    }
}
