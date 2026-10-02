using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientActiveCancellationParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "connect", "read", "write", "disconnect" })
        foreach (var lateFailure in new[] { false, true }) {
            using var started = new ManualResetEventSlim();
            using var release = new ManualResetEventSlim();
            using var finished = new ManualResetEventSlim();
            using var cancellation = new CancellationTokenSource();
            void Block() {
                started.Set();
                if (!release.Wait(TimeSpan.FromSeconds(10))) throw new Exception("Active-cancellation fixture was not released.");
                try { if (lateFailure) throw new InvalidOperationException("late cancellation failure"); }
                finally { finished.Set(); }
            }
            var first = new FakeS7CommPlusSession {
                ConnectHandler = _ => { if (mode == "connect") Block(); return 0; },
                CpuInfoHandler = () => { Block(); return (0, new S7CommPlusCpuInfo()); },
                SetCpuOperatingStateHandler = _ => { Block(); return 0; },
                DisconnectHandler = _ => { Block(); return 0; }
            };
            var second = new FakeS7CommPlusSession(); int factories = 0;
            var options = new S7CommPlusClientOptions { Address = "plc", WriteEnabled = true, AutoReconnect = false,
                SecurityMode = S7CommPlusSecurityMode.Tls, RequestTimeout = TimeSpan.FromSeconds(5) };
            var client = new S7CommPlusClient(options, () => ++factories == 1 ? first : second);
            var states = new List<string>(); var errors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => errors.Add(args.Exception.ErrorCode);
            S7CommPlusException failure = null;
            try {
                if (mode != "connect") client.ConnectAsync().GetAwaiter().GetResult();
                Task operation = mode switch {
                    "connect" => client.ConnectAsync(cancellation.Token),
                    "read" => client.GetCpuInfoAsync(cancellation.Token),
                    "write" => client.StartCpuAsync(cancellation.Token),
                    _ => client.DisconnectAsync(cancellation.Token)
                };
                if (!started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Active-cancellation fixture did not start.");
                cancellation.Cancel();
                try { operation.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { failure = error; }
                var cancellationState = client.State.ToString(); var cancellationConnected = client.IsConnected;
                // This must complete while the first synchronous operation is still blocked.
                client.ConnectAsync().GetAwaiter().GetResult();
                release.Set();
                if (!finished.Wait(TimeSpan.FromSeconds(5))) throw new Exception("Active-cancellation fixture did not finish.");
                yield return new { kind = "clientActiveCancellation", mode, lateFailure, cancellationState, cancellationConnected,
                    state = client.State.ToString(), connected = client.IsConnected, states = states.ToArray(), errors = errors.ToArray(), factories,
                    errorType = failure?.GetType().Name, code = failure?.ErrorCode, operation = failure?.Operation,
                    transient = failure?.IsTransient, message = failure?.Message,
                    cancellationCause = failure?.InnerException is OperationCanceledException };
            } finally { release.Set(); client.DisposeAsync().AsTask().GetAwaiter().GetResult(); }
        }
    }
}
