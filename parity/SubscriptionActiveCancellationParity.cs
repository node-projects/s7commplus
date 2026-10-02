using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionActiveCancellationParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "tag", "watch", "trace", "alarm", "culture" })
        foreach (var scoped in new[] { false, true })
        {
            using var entered = new ManualResetEventSlim(); using var release = new ManualResetEventSlim();
            using var completed = new ManualResetEventSlim(); using var cancellation = new CancellationTokenSource();
            var session = new FakeS7CommPlusSession(); var calls = 0; var requestTimeout = 0;
            int Hold() {
                calls++; requestTimeout = session.RequestTimeoutMilliseconds; entered.Set();
                try { release.Wait(); return 0; } finally { completed.Set(); }
            }
            session.CreateTagSubscriptionHandler = (_, _, _) => Hold();
            session.CreateTisWatchSubscriptionHandler = _ => Hold();
            session.CreateTisTraceSubscriptionHandler = _ => Hold();
            session.CreateAlarmSubscriptionHandler = (_, _) => Hold();
            session.CpuCultureInfoHandler = () => (Hold(), new S7CommPlusCpuCultureInfo(new[] { 1033 }));
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = 12345,
                RequestTimeout = TimeSpan.FromMilliseconds(1200) }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("error");
            client.ConnectionStateChanged += (_, args) => events.Add(args.NewState.ToString());
            Task Create(CancellationToken token) => flavor switch {
                "tag" => client.SubscribeTagsAsync(new PlcTag[] { new PlcTagInt("tag", new ItemAddress(), 5) }, cancellationToken: token),
                "watch" => client.OpenBlockOnlineViewAsync(new S7CommPlusTisWatchRequest { RequestBlob = [1], TriggerBlob = [2] }, cancellationToken: token),
                "trace" => client.OpenTisTraceAsync(new S7CommPlusTisTraceRequest { RequestBlob = [1], TriggerBlob = [2], InterpretationBlob = [3] }, cancellationToken: token),
                "alarm" => client.SubscribeAlarmsAsync(1033, cancellationToken: token),
                _ => client.SubscribeAlarmsAsync(cancellationToken: token) };
            var pending = scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(650), Create, cancellation.Token) : Create(cancellation.Token);
            entered.Wait(); cancellation.Cancel(); S7CommPlusException fault = null;
            try { pending.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { fault = error; }
            var record = new { kind = "subscriptionActiveCancellation", flavor, scoped, calls, requestTimeout,
                restoredTimeout = session.RequestTimeoutMilliseconds, errorType = fault?.GetType().Name, message = fault?.Message,
                operation = fault?.Operation, endpoint = fault?.Endpoint, code = fault?.ErrorCode, transient = fault?.IsTransient,
                cancellationCause = fault?.InnerException is OperationCanceledException, events = events.ToArray(),
                state = client.State.ToString(), connected = client.IsConnected, sessionConnected = session.IsConnected, closes = session.DisconnectCount };
            release.Set(); completed.Wait(); client.DisposeAsync().AsTask().GetAwaiter().GetResult();
            yield return record;
        }
    }
}
