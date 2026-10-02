using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionCoordinationParity
{
    private sealed class ThrowingLogger : ILogger {
        public Exception Failure;
        public List<string> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter) {
            Entries.Add(formatter(state, exception)); if (Failure != null) throw Failure;
        }
    }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName,
        operation = (error as S7CommPlusException)?.Operation, code = (error as S7CommPlusException)?.ErrorCode,
        transient = (error as S7CommPlusException)?.IsTransient, cause = error.InnerException?.Message
    };
    internal static IEnumerable<object> Generate() {
        foreach (var flavor in new[] { "tag", "alarm", "watch", "trace" }) yield return Ownership(flavor).GetAwaiter().GetResult();
        foreach (var languages in new[] { "explicit", "cpu", "nullCpu", "emptyCpu" })
        foreach (var mode in new[] { "success", "null", "status", "typed", "raw" })
        foreach (var cleanup in new[] { "success", "status", "raw" })
        foreach (var throwingListener in new[] { false, true })
            yield return Snapshot(languages, mode, cleanup, throwingListener).GetAwaiter().GetResult();
        foreach (var disposed in new[] { false, true })
        foreach (var operation in new[] { "active", "texts" })
        foreach (var language in operation == "active" ? new[] { -1, int.MinValue } : new[] { -1, int.MinValue, 65536, int.MaxValue })
            yield return MetadataGuard(operation, language, disposed).GetAwaiter().GetResult();
        foreach (var stage in new[] { "event", "logger" })
        foreach (var exception in new[] { "raw", "typed", "transient" })
        foreach (var port in new[] { 102, 1102 })
            yield return RetryCallback(stage, exception, port).GetAwaiter().GetResult();
    }
    private static async Task<object> Ownership(string flavor) {
        var session = new FakeS7CommPlusSession();
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, Address = "plc" }, () => session); await client.ConnectAsync();
        var gate = (SemaphoreSlim)typeof(S7CommPlusClient).GetField("_operationGate", BindingFlags.Instance | BindingFlags.NonPublic).GetValue(client);
        gate.Wait();
        var options = new S7CommPlusSubscriptionOptions { CycleTimeMilliseconds = 123, NotificationTimeout = TimeSpan.FromTicks(1234567), InitialCreditLimit = 23, CreditLimitStep = 17, DeleteOnStop = false };
        var first = new PlcTagInt("first", new ItemAddress(), 5); var second = new PlcTagInt("second", new ItemAddress(), 6);
        var tags = new List<PlcTag> { first, first, second }; var languages = new List<int> { 1031, 1031, 1033 };
        var model = new S7CommPlusTisResultModel(); model.WatchPoints.Add(new S7CommPlusTisWatchPointModel { Uid = "before", RloOffset = 32 });
        var watchRequest = new S7CommPlusTisWatchRequest { RequestBlob = [1, 2], TriggerBlob = [3, 4], JobName = "before", ResultModel = model };
        var traceRequest = new S7CommPlusTisTraceRequest { RequestBlob = [1, 2], TriggerBlob = [3, 4], InterpretationBlob = [5, 6], ClientData = [7, 8], JobName = "before" };
        var calls = new List<string>(); bool requestCopied = false; bool buffersCopied = false; bool modelCopied = false;
        session.CreateTagSubscriptionHandler = (list, cycle, credit) => { calls.Add($"create:{list.Count}:{cycle}:{credit}:{((PlcTagInt)list[0]).Value}"); return 0; };
        session.CreateAlarmSubscriptionHandler = (ids, credit) => { calls.Add($"create:{string.Join(',', ids)}:{credit}"); return 0; };
        session.CreateTisWatchSubscriptionHandler = request => {
            requestCopied = !ReferenceEquals(request, watchRequest); buffersCopied = !ReferenceEquals(request.RequestBlob, watchRequest.RequestBlob) && !ReferenceEquals(request.TriggerBlob, watchRequest.TriggerBlob);
            modelCopied = !ReferenceEquals(request.ResultModel, model) && !ReferenceEquals(request.ResultModel.WatchPoints[0], model.WatchPoints[0]);
            calls.Add($"create:{Convert.ToHexString(request.RequestBlob)}:{Convert.ToHexString(request.TriggerBlob)}:{request.JobName}:{request.ResultModel.WatchPoints[0].Uid}:{request.ResultModel.WatchPoints[0].RloOffset}"); return 0;
        };
        session.CreateTisTraceSubscriptionHandler = request => {
            requestCopied = !ReferenceEquals(request, traceRequest); buffersCopied = !ReferenceEquals(request.RequestBlob, traceRequest.RequestBlob) && !ReferenceEquals(request.ClientData, traceRequest.ClientData);
            calls.Add($"create:{Convert.ToHexString(request.RequestBlob)}:{Convert.ToHexString(request.TriggerBlob)}:{Convert.ToHexString(request.InterpretationBlob)}:{Convert.ToHexString(request.ClientData)}:{request.JobName}"); return 0;
        };
        using var entered = new ManualResetEventSlim(); using var finish = new ManualResetEventSlim();
        int Wait(uint id, int timeout, short? step) { calls.Add($"wait:{id}:{timeout}:{step?.ToString() ?? "none"}"); entered.Set(); finish.Wait(); return 0; }
        session.WaitForTagSubscriptionByIdHandler = (id, timeout, step) => (Wait(id, timeout, step), null);
        session.WaitForAlarmSubscriptionByIdHandler = (id, timeout, step) => (Wait(id, timeout, step), null);
        session.WaitForTisWatchSubscriptionByIdHandler = (id, timeout) => (Wait(id, timeout, null), null);
        session.WaitForTisTraceSubscriptionByIdHandler = (id, timeout) => (Wait(id, timeout, null), null);
        Task<S7CommPlusSubscription> Begin() => flavor switch {
            "tag" => Upcast(client.SubscribeTagsAsync(tags, options)), "alarm" => Upcast(client.SubscribeAlarmsAsync(languages, 0, options)),
            "watch" => Upcast(client.OpenBlockOnlineViewAsync(watchRequest, options)), _ => Upcast(client.OpenTisTraceAsync(traceRequest, options)) };
        var pending = Begin();
        tags.Clear(); languages.Clear(); first.Value = 9;
        options.CycleTimeMilliseconds = 999; options.NotificationTimeout = TimeSpan.FromSeconds(9); options.InitialCreditLimit = 79; options.CreditLimitStep = 99; options.DeleteOnStop = true;
        watchRequest.RequestBlob[0] = 9; watchRequest.TriggerBlob[0] = 9; watchRequest.JobName = "after"; model.WatchPoints[0].Uid = "after"; model.WatchPoints[0].RloOffset = 99;
        traceRequest.RequestBlob[0] = 9; traceRequest.TriggerBlob[0] = 9; traceRequest.InterpretationBlob[0] = 9; traceRequest.ClientData[0] = 9; traceRequest.JobName = "after";
        gate.Release(); var subscription = await pending; entered.Wait();
        var stopping = subscription.StopAsync(); finish.Set(); await stopping;
        var tagOwnership = subscription is S7CommPlusTagSubscription tag && tag.TagsByReferenceId.Count == 3 && ReferenceEquals(tag.TagsByReferenceId[1], first) && ReferenceEquals(tag.TagsByReferenceId[2], first) && ReferenceEquals(tag.TagsByReferenceId[3], second);
        var result = new { kind = "subscriptionStartupOwnership", flavor, calls = calls.ToArray(), requestCopied, buffersCopied, modelCopied, tagOwnership,
            languages = subscription is S7CommPlusAlarmSubscription alarm ? alarm.LanguageIds : null,
            modelUid = subscription is S7CommPlusTisWatchSubscription watch ? watch.ResultModel.WatchPoints[0].Uid : null,
            state = (int)subscription.State, deletes = session.TagSubscriptionDeleteCount + session.AlarmSubscriptionDeleteCount + session.TisWatchSubscriptionDeleteCount + session.TisTraceSubscriptionDeleteCount };
        await subscription.DisposeAsync(); await client.DisposeAsync(); return result;
    }
    private static async Task<S7CommPlusSubscription> Upcast<T>(Task<T> task) where T : S7CommPlusSubscription => await task;
    private static async Task<object> Snapshot(string languages, string mode, string cleanup, bool throwingListener) {
        var liveSession = new FakeS7CommPlusSession { LastErrorDetail = "live detail" };
        var snapshotSession = new FakeS7CommPlusSession { LastErrorDetail = "snapshot detail" };
        var live = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, Address = "live" }, () => liveSession);
        var snapshot = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, Address = "snapshot" }, () => snapshotSession);
        await live.ConnectAsync(); await snapshot.ConnectAsync();
        var calls = new List<string>(); var events = new List<string>(); var waits = 0;
        using var earlyPublished = new ManualResetEventSlim(); using var readFinished = new ManualResetEventSlim();
        liveSession.CpuCultureInfoHandler = () => { calls.Add("culture"); return (0, languages == "nullCpu" ? null : new S7CommPlusCpuCultureInfo(languages == "emptyCpu" ? Array.Empty<int>() : new[] { 1031, 1031, 1033, 1036, 2057 })); };
        liveSession.CreateAlarmSubscriptionHandler = (ids, credit) => { calls.Add($"create:{string.Join(',', ids)}:{credit}"); return 0; };
        liveSession.WaitForAlarmSubscriptionHandler = (_, _) => {
            if (Interlocked.Increment(ref waits) == 1) return (0, new List<Notification> { new Notification(2) { NotificationSequenceNumber = 42 } });
            earlyPublished.Set(); readFinished.Wait(); Thread.Sleep(1); return (S7Consts.errCliJobTimeout, null);
        };
        liveSession.DeleteAlarmSubscriptionHandler = () => { calls.Add("delete"); return cleanup switch {
            "status" => S7Consts.errCliInvalidParams, "raw" => throw new InvalidOperationException("Cleanup failure."), _ => 0 }; };
        var inputAlarm = new S7CommPlusAlarm(); var supplied = new List<S7CommPlusAlarm> { null, inputAlarm, null };
        var original = new S7CommPlusConnectionException("Original", "retained", S7Consts.errCliAccessDenied, false, "Snapshot failure.");
        var injection = new InvalidOperationException("Snapshot listener failure.");
        snapshot.CommunicationError += (_, _) => { events.Add("snapshotError"); if (throwingListener) throw injection; };
        snapshot.ConnectionStateChanged += (_, args) => events.Add("snapshot:" + (int)args.NewState);
        live.CommunicationError += (_, _) => events.Add("liveError");
        snapshotSession.ActiveAlarmsHandler = () => {
            calls.Add("snapshot"); earlyPublished.Wait(); readFinished.Set();
            return mode switch { "status" => (S7Consts.errCliInvalidParams, supplied), "typed" => throw original,
                "raw" => throw new InvalidOperationException("Snapshot failure."), "null" => (0, null), _ => (0, supplied) };
        };
        var catalog = new S7CommPlusTextListCatalog(new[] { 1031 }, new[] { new S7CommPlusTextList(7, 1031, S7CommPlusTextListScope.LanguageSpecific, new[] { new S7CommPlusTextListEntry(42, 42, "resolved") }) });
        S7CommPlusAlarmSubscriptionWithSnapshot result = null; Exception fault = null;
        try { result = await live.SubscribeAlarmsWithSnapshotAsync(snapshot, languages == "explicit" ? new[] { 1031, 1031, 1033 } : null, 0, catalog); }
        catch (Exception error) { fault = error; }
        var retainedAlarm = result != null && result.ActiveAlarms.Count == 1 && ReferenceEquals(result.ActiveAlarms[0], inputAlarm);
        var detachedList = result != null && !ReferenceEquals(result.ActiveAlarms, supplied);
        int? count = result?.ActiveAlarms.Count; supplied.Clear();
        uint? replaySequence = null; string resolution = null; int? subscriptionState = null;
        if (result != null) {
            var replayReady = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
            result.Subscription.NotificationReceived += (_, args) => { replaySequence = args.Notification.SequenceNumber; replayReady.TrySetResult(); };
            await replayReady.Task;
            var resolver = (Func<string, long, int, string>)typeof(S7CommPlusAlarmSubscription).GetField("_textListResolver", BindingFlags.Instance | BindingFlags.NonPublic).GetValue(result.Subscription);
            resolution = resolver("List7", 42, 1031);
            await result.DisposeAsync(); subscriptionState = (int)result.Subscription.State;
        }
        var record = new { kind = "alarmSnapshotCoordination", languages, mode, cleanup, throwingListener, calls = calls.ToArray(), events = events.ToArray(),
            fault = Fault(fault), retainedOriginal = ReferenceEquals(fault, original), retainedInjection = ReferenceEquals(fault, injection),
            succeeded = result != null, count, retainedAlarm, detachedList, replaySequence, resolution, subscriptionState,
            deletes = liveSession.AlarmSubscriptionDeleteCount, snapshotLanguage = snapshotSession.LastActiveAlarmsLanguageId,
            liveState = (int)live.State, snapshotState = (int)snapshot.State };
        await live.DisposeAsync(); await snapshot.DisposeAsync(); return record;
    }
    private static async Task<object> MetadataGuard(string operation, int language, bool disposed) {
        var session = new FakeS7CommPlusSession(); var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, Address = "plc" }, () => session);
        if (disposed) await client.DisposeAsync(); Exception fault = null;
        try { if (operation == "active") await client.GetActiveAlarmsAsync(language); else await client.GetTextListsAsync(new[] { language }); }
        catch (Exception error) { fault = error; }
        var result = new { kind = "alarmMetadataGuard", operation, language, disposed, fault = Fault(fault), connects = session.ConnectCount };
        await client.DisposeAsync(); return result;
    }
    private static async Task<object> RetryCallback(string stage, string exception, int port) {
        var logger = new ThrowingLogger(); var session = new FakeS7CommPlusSession { LastErrorDetail = "retry detail" };
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, Address = "plc", Port = port, Logger = logger }, () => session);
        await client.ConnectAsync(); logger.Entries.Clear();
        var original = exception == "raw" ? (Exception)new InvalidOperationException("Callback failure.")
            : new S7CommPlusConnectionException("Callback", "retained", S7Consts.errCliAccessDenied, exception == "transient", "Callback failure.");
        var reads = 0; var errors = new List<int>(); var states = new List<int>();
        session.CpuInfoHandler = () => { reads++; return (S7Consts.errCliJobTimeout, null); };
        client.CommunicationError += (_, args) => { errors.Add(args.Exception.ErrorCode); if (stage == "event") throw original; };
        client.ConnectionStateChanged += (_, args) => states.Add((int)args.NewState);
        if (stage == "logger") logger.Failure = original;
        Exception fault = null; try { await client.GetCpuInfoAsync(); } catch (Exception error) { fault = error; }
        var result = new { kind = "clientRetryCallback", stage, exception, port, reads, errors = errors.ToArray(), states = states.ToArray(),
            logs = logger.Entries.ToArray(), fault = Fault(fault), retainedOriginal = ReferenceEquals(fault, original), state = (int)client.State };
        logger.Failure = null; await client.DisposeAsync(); return result;
    }
}
