using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientCancellationRetryParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var lateReadFailure in new[] { false, true }) {
            using var started = new ManualResetEventSlim();
            using var reconnectStarted = new ManualResetEventSlim();
            using var release = new ManualResetEventSlim();
            using var finished = new CountdownEvent(3);
            using var cancellation = new CancellationTokenSource();
            void Block(bool read) {
                if (read) started.Set();
                if (!release.Wait(TimeSpan.FromSeconds(10))) throw new Exception("Canceled-retry fixture was not released.");
                try { if (read && lateReadFailure) throw new InvalidOperationException("late read failure"); }
                finally { finished.Signal(); }
            }
            var first = new FakeS7CommPlusSession {
                CpuInfoHandler = () => { Block(true); return (0, new S7CommPlusCpuInfo()); },
                DisconnectHandler = _ => { Block(false); return 0; }
            };
            var second = new FakeS7CommPlusSession { ConnectHandler = _ => { reconnectStarted.Set(); Block(false); return 0; } };
            var third = new FakeS7CommPlusSession(); int factories = 0;
            var options = new S7CommPlusClientOptions { Address = "plc", AutoReconnect = true,
                SecurityMode = S7CommPlusSecurityMode.Tls, RequestTimeout = TimeSpan.FromSeconds(5) };
            var client = new S7CommPlusClient(options, () => ++factories switch { 1 => first, 2 => second, _ => third });
            var states = new List<string>(); var errors = new List<object>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => errors.Add(new { operation = args.Exception.Operation, code = args.Exception.ErrorCode });
            S7CommPlusException failure = null;
            try {
                client.ConnectAsync().GetAwaiter().GetResult();
                var operation = client.GetCpuInfoAsync(cancellation.Token);
                if (!started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Canceled-retry fixture did not start.");
                cancellation.Cancel();
                try { operation.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { failure = error; }
                var cancellationState = client.State.ToString(); var cancellationConnected = client.IsConnected;
                // ConnectCore's queued callback reads the mutable session field.
                // Establish the intended blocked second-session call before a
                // public connect replaces that field with the third session.
                if (!reconnectStarted.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Canceled-retry reconnect did not start.");
                client.ConnectAsync().GetAwaiter().GetResult();
                release.Set();
                if (!finished.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Canceled-retry work did not finish.");
                yield return new { kind = "clientCancellationRetry", lateReadFailure, cancellationState, cancellationConnected,
                    state = client.State.ToString(), connected = client.IsConnected, states = states.ToArray(), errors = errors.ToArray(), factories,
                    errorType = failure?.GetType().Name, code = failure?.ErrorCode, operation = failure?.Operation,
                    transient = failure?.IsTransient, message = failure?.Message,
                    cancellationCause = failure?.InnerException is OperationCanceledException };
            } finally { release.Set(); client.DisposeAsync().AsTask().GetAwaiter().GetResult(); }
        }
    }
}
