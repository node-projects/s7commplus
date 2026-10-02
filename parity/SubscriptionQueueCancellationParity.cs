using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionQueueCancellationParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "tag", "watch", "trace", "alarm" })
        foreach (var queued in new[] { false, true })
        {
            using var entered = new ManualResetEventSlim(); using var release = new ManualResetEventSlim();
            using var cancellation = new CancellationTokenSource();
            var session = new FakeS7CommPlusSession { ReadHandler = _ => {
                entered.Set(); release.Wait(); return (0, new List<object> { new ValueInt(42) }, new List<ulong> { 0 }); } };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = 12345 }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("error");
            client.ConnectionStateChanged += (_, args) => events.Add(args.NewState.ToString());
            Task read = null;
            if (queued) { read = client.ReadAsync(new[] { new ItemAddress("8A0E0001.1") }); entered.Wait(); }
            else cancellation.Cancel();
            Task pending = flavor switch {
                "tag" => client.SubscribeTagsAsync(new PlcTag[] { new PlcTagInt("tag", new ItemAddress(), 5) }, cancellationToken: cancellation.Token),
                "watch" => client.OpenBlockOnlineViewAsync(new S7CommPlusTisWatchRequest { RequestBlob = [1], TriggerBlob = [2] }, cancellationToken: cancellation.Token),
                "trace" => client.OpenTisTraceAsync(new S7CommPlusTisTraceRequest { RequestBlob = [1], TriggerBlob = [2], InterpretationBlob = [3] }, cancellationToken: cancellation.Token),
                _ => client.SubscribeAlarmsAsync(1033, cancellationToken: cancellation.Token) };
            cancellation.Cancel(); var canceled = false;
            try { pending.GetAwaiter().GetResult(); } catch (OperationCanceledException) { canceled = true; }
            var preservedActiveRead = read != null && !read.IsCompleted;
            release.Set(); read?.GetAwaiter().GetResult();
            yield return new { kind = "subscriptionQueueCancellation", flavor, queued, canceled, preservedActiveRead,
                readCalls = session.ReadCount, createCalls = session.TagSubscriptionCreateCount + session.AlarmSubscriptionCreateCount
                    + session.TisWatchSubscriptionCreateCount + session.TisTraceSubscriptionCreateCount,
                events = events.ToArray(), state = client.State.ToString(), connected = client.IsConnected };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
