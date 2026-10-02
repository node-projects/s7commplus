using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionClientBehaviorParity
{
    private sealed class Logger : ILogger {
        public readonly List<object> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter) =>
            Entries.Add(new { level = level.ToString().ToLowerInvariant(), message = formatter(state, exception), error = exception?.Message });
    }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName,
        operation = (error as S7CommPlusException)?.Operation, code = (error as S7CommPlusException)?.ErrorCode,
        transient = (error as S7CommPlusException)?.IsTransient, cause = error.InnerException?.Message
    };
    private static Task Invoke(S7CommPlusClient client, string method, params object[] args) =>
        (Task)typeof(S7CommPlusClient).GetMethod(method, BindingFlags.Instance | BindingFlags.NonPublic).Invoke(client, args);
    internal static IEnumerable<object> Generate() {
        foreach (var disposed in new[] { false, true })
        foreach (var invalidOptions in new[] { false, true })
        foreach (var operation in new[] { "tagNull", "tagEmpty", "tagEntryNull", "watchNull", "traceNull", "snapshotNull", "snapshotSame", "languageNegative", "textLanguageNegative", "bothNegative" })
            yield return CreationGuard(operation, disposed, invalidOptions).GetAwaiter().GetResult();
        foreach (var flavor in new[] { "tag", "alarm", "watch", "trace" })
        foreach (var mode in new[] { "empty", "notification", "status", "typed", "raw" })
        foreach (var handler in new[] { "none", "clientError", "clientState", "subscriptionError", "subscriptionState", "notification" })
        foreach (var deleteError in new[] { false, true })
            yield return Loop(flavor, mode, handler, deleteError).GetAwaiter().GetResult();
        foreach (var flavor in new[] { "tag", "watch", "trace", "delete" })
        foreach (var missing in new[] { "subscription", "options", "wait" }) {
            if ((flavor is "trace" or "delete") && missing == "wait") continue;
            yield return LoopGuard(flavor, missing).GetAwaiter().GetResult();
        }
    }
    private static async Task<object> CreationGuard(string operation, bool disposed, bool invalidOptions) {
        var session = new FakeS7CommPlusSession();
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc" }, () => session);
        if (disposed) await client.DisposeAsync();
        var options = new S7CommPlusSubscriptionOptions { NotificationTimeout = invalidOptions ? TimeSpan.Zero : TimeSpan.FromSeconds(5) };
        Exception fault = null;
        try {
            switch (operation) {
                case "tagNull": await client.SubscribeTagsAsync(null, options); break;
                case "tagEmpty": await client.SubscribeTagsAsync(Array.Empty<PlcTag>(), options); break;
                case "tagEntryNull": await client.SubscribeTagsAsync(new PlcTag[] { null }, options); break;
                case "watchNull": await client.OpenBlockOnlineViewAsync(null, options); break;
                case "traceNull": await client.OpenTisTraceAsync(null, options); break;
                case "snapshotNull": await client.SubscribeAlarmsWithSnapshotAsync(null, options); break;
                case "snapshotSame": await client.SubscribeAlarmsWithSnapshotAsync(client, options); break;
                case "languageNegative": await client.SubscribeAlarmsAsync(new[] { 0, -1 }, 0, options); break;
                case "textLanguageNegative": await client.SubscribeAlarmsAsync(new[] { 0 }, -1, options); break;
                case "bothNegative": await client.SubscribeAlarmsAsync(new[] { -1 }, -1, options); break;
            }
        } catch (Exception error) { fault = error; }
        var result = new { kind = "subscriptionClientCreationGuard", operation, disposed, invalidOptions, fault = Fault(fault),
            connectCalls = session.ConnectCount, createCalls = session.TagSubscriptionCreateCount + session.AlarmSubscriptionCreateCount + session.TisWatchSubscriptionCreateCount + session.TisTraceSubscriptionCreateCount };
        await client.DisposeAsync(); return result;
    }
    private static async Task<object> Loop(string flavor, string mode, string handler, bool deleteError) {
        var logger = new Logger(); var session = new FakeS7CommPlusSession { LastErrorDetail = "loop detail" };
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = 12345, RequestTimeout = TimeSpan.FromMilliseconds(200), DisconnectTimeout = TimeSpan.FromMilliseconds(1000), Logger = logger }, () => session);
        await client.ConnectAsync(); logger.Entries.Clear();
        S7CommPlusSubscription subscription = flavor switch {
            "alarm" => new S7CommPlusAlarmSubscription(null, 0, null), "watch" => new S7CommPlusTisWatchSubscription(null),
            "trace" => new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42)), _ => new S7CommPlusTagSubscription(new Dictionary<uint, PlcTag>()) };
        var options = new S7CommPlusSubscriptionOptions { NotificationTimeout = TimeSpan.FromTicks(123456), CreditLimitStep = 17 };
        var events = new List<string>(); var calls = new List<string>();
        var injection = new InvalidOperationException("Listener failure.");
        var original = mode == "typed" ? (Exception)new S7CommPlusConnectionException("Original", "retained", S7Consts.errCliAccessDenied, false, "Typed wait failure.") : new InvalidOperationException("Raw wait failure.");
        void Event(string name) { events.Add(name); if (handler == name) throw injection; }
        client.CommunicationError += (_, _) => Event("clientError");
        client.ConnectionStateChanged += (_, args) => { events.Add("client:" + (int)args.NewState); if (handler == "clientState") throw injection; };
        subscription.CommunicationError += (_, _) => Event("subscriptionError");
        subscription.StateChanged += (_, args) => { events.Add("subscription:" + (int)args.NewState); if (handler == "subscriptionState") throw injection; };
        int Wait(uint id, int timeout, short? step) {
            calls.Add($"wait:{id}:{timeout}:{step?.ToString() ?? "none"}");
            if (mode is "typed" or "raw") throw original;
            _ = subscription.StopAsync();
            return mode == "status" ? S7Consts.errCliInvalidParams : 0;
        }
        int Delete() { calls.Add("delete:" + session.RequestTimeoutMilliseconds); return deleteError ? S7Consts.errCliInvalidParams : 0; }
        session.WaitForTagSubscriptionByIdHandler = (id, timeout, step) => (Wait(id, timeout, step), mode == "empty" ? null : new List<Notification> { new Notification(2) });
        session.WaitForAlarmSubscriptionByIdHandler = (id, timeout, step) => (Wait(id, timeout, step), mode == "empty" ? null : new List<Notification> { new Notification(2) });
        session.WaitForTisWatchSubscriptionByIdHandler = (id, timeout) => (Wait(id, timeout, null), mode == "empty" ? null : new List<S7CommPlusTisWatchNotification> { new S7CommPlusTisWatchNotification(DateTime.MinValue, 0, 0, null, null, null, null) });
        session.WaitForTisTraceSubscriptionByIdHandler = (id, timeout) => (Wait(id, timeout, null), mode == "empty" ? null : new List<S7CommPlusTisTraceNotification> { new S7CommPlusTisTraceNotification(DateTime.MinValue, 0, 0, null, null, null, null) });
        session.DeleteTagSubscriptionHandler = Delete; session.DeleteAlarmSubscriptionHandler = Delete;
        session.DeleteTisWatchSubscriptionHandler = Delete; session.DeleteTisTraceSubscriptionHandler = Delete;
        if (subscription is S7CommPlusTagSubscription tag) tag.NotificationReceived += (_, _) => Event("notification");
        if (subscription is S7CommPlusAlarmSubscription alarm) alarm.NotificationReceived += (_, _) => Event("notification");
        if (subscription is S7CommPlusTisWatchSubscription watch) watch.NotificationReceived += (_, _) => Event("notification");
        if (subscription is S7CommPlusTisTraceSubscription trace) trace.NotificationReceived += (_, _) => Event("notification");
        var method = flavor switch { "alarm" => "RunAlarmSubscriptionLoopAsync", "watch" => "RunTisWatchSubscriptionLoopAsync", "trace" => "RunTisTraceSubscriptionLoopAsync", _ => "RunTagSubscriptionLoopAsync" };
        Exception fault = null;
        try { await Invoke(client, method, subscription, options, (uint)42, CancellationToken.None); } catch (Exception error) { fault = error; }
        var result = new { kind = "subscriptionClientLoop", flavor, mode, handler, deleteError, calls = calls.ToArray(), events = events.ToArray(), logs = logger.Entries.ToArray(),
            fault = Fault(fault), sameInjection = ReferenceEquals(fault, injection), sameOriginal = ReferenceEquals(fault, original),
            subscriptionFault = Fault(subscription.FaultException), retainedFault = fault != null && ReferenceEquals(fault, subscription.FaultException),
            state = (int)client.State, subscriptionState = (int)subscription.State, stopped = subscription.IsStopRequested };
        await client.DisposeAsync(); return result;
    }
    private static async Task<object> LoopGuard(string flavor, string missing) {
        var session = new FakeS7CommPlusSession(); var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc" }, () => session);
        await client.ConnectAsync();
        S7CommPlusSubscription subscription = missing == "subscription" ? null : new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42));
        var options = missing == "options" ? null : new S7CommPlusSubscriptionOptions { DeleteOnStop = false };
        Exception fault = null;
        try {
            if (flavor == "delete") {
                if (options != null) options.DeleteOnStop = true;
                await Invoke(client, "TryDeleteSubscriptionAsync", "Delete", subscription, options, (Func<int>)(() => 0));
            } else if (flavor == "trace") await Invoke(client, "RunTisTraceSubscriptionLoopAsync", subscription, options, (uint)42, CancellationToken.None);
            else if (flavor == "watch") await Invoke(client, "RunTisWatchLoopAsync", "Wait", subscription, options,
                missing == "wait" ? null : (Func<(int, List<S7CommPlusTisWatchNotification>)>)(() => throw new InvalidOperationException("wait failure")), (Action<S7CommPlusTisWatchNotification>)(_ => { }));
            else await Invoke(client, "RunSubscriptionLoopAsync", "Wait", subscription, options,
                missing == "wait" ? null : (Func<(int, List<Notification>)>)(() => throw new InvalidOperationException("wait failure")), (Action<Notification>)(_ => { }));
        } catch (Exception error) { fault = error; }
        var result = new { kind = "subscriptionClientLoopGuard", flavor, missing, fault = Fault(fault),
            state = (int)client.State, subscriptionState = subscription == null ? (int?)null : (int)subscription.State };
        await client.DisposeAsync(); return result;
    }
}
