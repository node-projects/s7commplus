using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class SubscriptionWaitParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var trace in new[] { false, true })
        {
            S7CommPlusSubscription subscription = null;
            var waits = new List<int>();
            var requestTimeouts = new List<int>();
            var session = new FakeS7CommPlusSession();
            void Wait(int timeout) {
                waits.Add(timeout); requestTimeouts.Add(session.RequestTimeoutMilliseconds);
                Thread.Sleep(50); _ = subscription.StopAsync();
            }
            session.WaitForTisWatchSubscriptionHandler = timeout => { Wait(timeout); return (0, new List<S7CommPlusTisWatchNotification>()); };
            session.WaitForTisTraceSubscriptionHandler = timeout => { Wait(timeout); return (0, new List<S7CommPlusTisTraceNotification>()); };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", RequestTimeout = TimeSpan.FromMilliseconds(10) }, () => session);
            var options = new S7CommPlusSubscriptionOptions { NotificationTimeout = TimeSpan.FromMilliseconds(100) };
            subscription = trace ? client.OpenTisTraceAsync(new S7CommPlusTisTraceRequest {
                RequestBlob = [1], TriggerBlob = [2], InterpretationBlob = [3] }, options).GetAwaiter().GetResult()
                : client.OpenBlockOnlineViewAsync(new S7CommPlusTisWatchRequest { RequestBlob = [1], TriggerBlob = [2] }, options).GetAwaiter().GetResult();
            subscription.Completion.GetAwaiter().GetResult();
            yield return new { kind = "subscriptionWaitTimeout", trace, waits = waits.ToArray(), requestTimeouts = requestTimeouts.ToArray(),
                subscriptionState = subscription.State.ToString(), state = client.State.ToString(),
                deletes = trace ? session.TisTraceSubscriptionDeleteCount : session.TisWatchSubscriptionDeleteCount };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
