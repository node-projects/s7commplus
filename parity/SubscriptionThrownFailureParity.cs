using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionThrownFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "tag", "alarm", "watch", "trace" })
        foreach (var stage in new[] { "wait", "publish" })
        foreach (var isTyped in new[] { false, true })
        foreach (var port in new[] { 102, 12345 })
        {
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = port }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var typed = new S7CommPlusConnectionException("RetainedOperation", "retained", S7Consts.errCliAccessDenied, false, "typed failure");
            Exception original = isTyped ? typed : new InvalidOperationException("notification failure");
            var operation = flavor switch { "tag" => "WaitForTagSubscriptionNotifications", "alarm" => "WaitForAlarmNotifications",
                "watch" => "WaitForTisWatchNotifications", _ => "WaitForTisTraceNotifications" };
            S7CommPlusSubscription subscription = flavor == "trace" ? new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42))
                : new S7CommPlusTagSubscription(new Dictionary<uint, PlcTag>());
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("clientError");
            client.ConnectionStateChanged += (_, args) => events.Add("client:" + args.NewState);
            subscription.CommunicationError += (_, _) => events.Add("subscriptionError");
            subscription.StateChanged += (_, args) => events.Add("subscription:" + args.NewState);
            var options = new S7CommPlusSubscriptionOptions { DeleteOnStop = false };
            var waits = 0; var publishes = 0;
            void Wait() { waits++; if (stage == "wait") throw original; }
            void Publish() { publishes++; throw original; }
            Task task;
            if (flavor == "trace") {
                session.WaitForTisTraceSubscriptionHandler = _ => { Wait(); return (0, new List<S7CommPlusTisTraceNotification> {
                    new S7CommPlusTisTraceNotification(DateTime.MinValue, 0, 0, null, null, null, null) }); };
                ((S7CommPlusTisTraceSubscription)subscription).NotificationReceived += (_, _) => Publish();
                var method = typeof(S7CommPlusClient).GetMethod("RunTisTraceSubscriptionLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { subscription, options, (uint)42, CancellationToken.None })!;
            } else if (flavor == "watch") {
                Func<(int, List<S7CommPlusTisWatchNotification>)> wait = () => { Wait(); return (0, new List<S7CommPlusTisWatchNotification> { null }); };
                Action<S7CommPlusTisWatchNotification> publish = _ => Publish();
                var method = typeof(S7CommPlusClient).GetMethod("RunTisWatchLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { operation, subscription, options, wait, publish })!;
            } else {
                Func<(int, List<Notification>)> wait = () => { Wait(); return (0, new List<Notification> { new Notification(2) }); };
                Action<Notification> publish = _ => Publish();
                var method = typeof(S7CommPlusClient).GetMethod("RunSubscriptionLoopAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
                task = (Task)method.Invoke(client, new object[] { operation, subscription, options, wait, publish })!;
            }
            S7CommPlusException fault = null;
            try { task.GetAwaiter().GetResult(); } catch (S7CommPlusException error) { fault = error; }
            yield return new { kind = "subscriptionThrownFailure", flavor, stage, isTyped, port, operation, waits, publishes, events = events.ToArray(),
                errorType = fault?.GetType().Name, message = fault?.Message, endpoint = fault?.Endpoint, errorOperation = fault?.Operation,
                code = fault?.ErrorCode, transient = fault?.IsTransient, cause = fault?.InnerException?.Message,
                retainedIdentity = ReferenceEquals(fault, original), subscriptionIdentity = ReferenceEquals(fault, subscription.FaultException),
                state = client.State.ToString(), subscriptionState = subscription.State.ToString() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
