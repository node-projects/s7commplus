using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionTimeoutSequenceParity
{
    internal static IEnumerable<object> Generate()
    {
        var job = S7Consts.errCliJobTimeout; var receive = S7Consts.errTCPReceiveTimeout;
        var sequences = new[] {
            (Threshold: 0, Codes: new[] { job, receive, 0, job }),
            (Threshold: 1, Codes: new[] { job, 0 }),
            (Threshold: 2, Codes: new[] { job, 0, receive, job }),
            (Threshold: 2, Codes: new[] { job, receive, 0 }),
            (Threshold: 3, Codes: new[] { job, receive, 0, job, receive, job }) };
        foreach (var flavor in new[] { "tag", "alarm", "watch", "trace" })
        foreach (var sequence in sequences)
        foreach (var withNotifications in new[] { false, true })
        {
            var session = new FakeS7CommPlusSession { LastErrorDetail = "sequence detail", LastTisWatchDiagnostic = "watch diagnostic" };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = 12345 }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            S7CommPlusSubscription subscription = flavor == "trace" ? new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42))
                : new S7CommPlusTagSubscription(new Dictionary<uint, PlcTag>());
            var options = new S7CommPlusSubscriptionOptions { DeleteOnStop = false, MaxConsecutiveTimeoutsBeforeFault = sequence.Threshold };
            var operation = flavor switch { "tag" => "WaitForTagSubscriptionNotifications", "alarm" => "WaitForAlarmNotifications",
                "watch" => "WaitForTisWatchNotifications", _ => "WaitForTisTraceNotifications" };
            var waits = 0; var publishes = 0;
            int Wait() {
                var code = sequence.Codes[waits++];
                if (waits == sequence.Codes.Length) _ = subscription.StopAsync();
                return code;
            }
            Task task;
            if (flavor == "trace") {
                session.WaitForTisTraceSubscriptionHandler = _ => (Wait(), withNotifications ? new List<S7CommPlusTisTraceNotification> {
                    new S7CommPlusTisTraceNotification(DateTime.MinValue, 0, 0, null, null, null, null) } : null);
                ((S7CommPlusTisTraceSubscription)subscription).NotificationReceived += (_, _) => publishes++;
                var method = typeof(S7CommPlusClient).GetMethod("RunTisTraceSubscriptionLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { subscription, options, (uint)42, CancellationToken.None })!;
            } else if (flavor == "watch") {
                Func<(int, List<S7CommPlusTisWatchNotification>)> wait = () => (Wait(), withNotifications ? new List<S7CommPlusTisWatchNotification> { null } : null);
                Action<S7CommPlusTisWatchNotification> publish = _ => publishes++;
                var method = typeof(S7CommPlusClient).GetMethod("RunTisWatchLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { operation, subscription, options, wait, publish })!;
            } else {
                Func<(int, List<Notification>)> wait = () => (Wait(), withNotifications ? new List<Notification> { new Notification(2) } : null);
                Action<Notification> publish = _ => publishes++;
                var method = typeof(S7CommPlusClient).GetMethod("RunSubscriptionLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { operation, subscription, options, wait, publish })!;
            }
            try { task.GetAwaiter().GetResult(); } catch (S7CommPlusException) { }
            var fault = subscription.FaultException;
            yield return new { kind = "subscriptionTimeoutSequence", flavor, threshold = sequence.Threshold, codes = sequence.Codes,
                withNotifications, operation, waits, publishes, message = fault?.Message, errorOperation = fault?.Operation, code = fault?.ErrorCode,
                state = client.State.ToString(), subscriptionState = subscription.State.ToString() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
