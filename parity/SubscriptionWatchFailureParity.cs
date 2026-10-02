using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class SubscriptionWatchFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var diagnostic in new[] { "", "\u0085", "\uFEFF", "poll unavailable" })
        foreach (var code in new[] { 0, S7Consts.errCliJobTimeout, S7Consts.errCliInvalidParams, S7Consts.errTCPNotConnected })
        {
            var session = new FakeS7CommPlusSession { LastErrorDetail = "watch detail" };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc" }, () => session);
            S7CommPlusSubscription subscription = null; var waits = 0;
            session.WaitForTisWatchSubscriptionHandler = timeout => {
                waits++; Thread.Sleep(30); session.LastTisWatchDiagnostic = diagnostic;
                if (code == 0) _ = subscription.StopAsync();
                return (code, null);
            };
            subscription = client.OpenBlockOnlineViewAsync(new S7CommPlusTisWatchRequest { RequestBlob = [1], TriggerBlob = [2] },
                new S7CommPlusSubscriptionOptions { MaxConsecutiveTimeoutsBeforeFault = 1 }).GetAwaiter().GetResult();
            try { subscription.Completion.GetAwaiter().GetResult(); } catch (S7CommPlusException) { }
            var fault = subscription.FaultException;
            yield return new { kind = "subscriptionWatchFailure", diagnostic, code, waits,
                operation = fault?.Operation, message = fault?.Message, error = fault?.ErrorCode,
                state = client.State.ToString(), subscriptionState = subscription.State.ToString(), deletes = session.TisWatchSubscriptionDeleteCount };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
