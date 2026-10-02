using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class SharedSubscriptionBehaviorParity
{
    private sealed class Probe : S7CommPlusSubscription { }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName,
        objectName = (error as ObjectDisposedException)?.ObjectName
    };
    private static Exception Capture(Action action) {
        try { action(); return null; } catch (Exception error) { return error; }
    }
    private static S7CommPlusException DriverError(int code) => new("Subscribe", "PLC", code, true, "Subscription failure.");
    private static object Option(string field, long value, bool requireCycle, S7CommPlusSubscriptionOptions options) {
        var validation = Capture(() => options.Validate(requireCycle)); int? timeout = null;
        var timeoutError = Capture(() => timeout = options.NotificationTimeoutMilliseconds);
        var clone = options.Clone(); var same = ReferenceEquals(options, clone);
        var cloneMatches = options.CycleTimeMilliseconds == clone.CycleTimeMilliseconds && options.NotificationTimeout == clone.NotificationTimeout
            && options.InitialCreditLimit == clone.InitialCreditLimit && options.CreditLimitStep == clone.CreditLimitStep
            && options.MaxConsecutiveTimeoutsBeforeFault == clone.MaxConsecutiveTimeoutsBeforeFault && options.DeleteOnStop == clone.DeleteOnStop;
        clone.InitialCreditLimit = 12;
        return new { kind = "sharedSubscriptionOption", field, value = value.ToString(), requireCycle,
            validation = Fault(validation), timeout, timeoutError = Fault(timeoutError), same, cloneMatches, retainedInitial = options.InitialCreditLimit };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var require in new[] { false, true }) {
            foreach (var value in new ushort[] { 0, 1, 1000, ushort.MaxValue })
                yield return Option("cycle", value, require, new() { CycleTimeMilliseconds = value });
            foreach (var ticks in new long[] { long.MinValue, -21474836490000, -21474836489999, -21474836480000, -10000, -9999, -1, 0,
                1, 9999, 10000, 50000000, 21474836470000, 21474836479999, 21474836480000, long.MaxValue })
                yield return Option("timeout", ticks, require, new() { NotificationTimeout = TimeSpan.FromTicks(ticks) });
            foreach (var value in new short[] { short.MinValue, -2, -1, 0, 1, 255, 256, short.MaxValue })
                yield return Option("initial", value, require, new() { InitialCreditLimit = value });
            foreach (var value in new short[] { short.MinValue, -1, 0, 5, 255, 256, short.MaxValue })
                yield return Option("step", value, require, new() { CreditLimitStep = value });
            foreach (var value in new[] { int.MinValue, -1, 0, 1, int.MaxValue })
                yield return Option("threshold", value, require, new() { MaxConsecutiveTimeoutsBeforeFault = value });
            for (var mask = 0; mask < 32; mask++) yield return Option("mask", mask, require, new() {
                CycleTimeMilliseconds = (ushort)((mask & 1) == 0 ? 1 : 0), NotificationTimeout = TimeSpan.FromTicks((mask & 2) == 0 ? 1 : 0),
                InitialCreditLimit = (short)((mask & 4) == 0 ? 1 : 0), CreditLimitStep = (short)((mask & 8) == 0 ? 1 : -1),
                MaxConsecutiveTimeoutsBeforeFault = (mask & 16) == 0 ? 1 : -1, DeleteOnStop = false
            });
        }
        foreach (var operation in new[] { "errorArgs", "tagArgs", "alarmArgs", "tagNotification", "alarmNotification", "tagSubscription", "snapshot", "startNull",
            "tagPublishNull", "tagValuesNull", "tagReturnsNull", "alarmPublishNull" }) {
            var error = Capture(() => {
                switch (operation) {
                    case "errorArgs": new S7CommPlusSubscriptionErrorEventArgs(null); break;
                    case "tagArgs": new S7CommPlusTagNotificationEventArgs(null); break;
                    case "alarmArgs": new S7CommPlusAlarmNotificationEventArgs(null); break;
                    case "tagNotification": new S7CommPlusTagNotification(DateTime.MinValue, 0, 0, null); break;
                    case "alarmNotification": new S7CommPlusAlarmNotification(DateTime.MinValue, 0, 0, 0, null); break;
                    case "tagSubscription": new S7CommPlusTagSubscription(null); break;
                    case "snapshot": new S7CommPlusAlarmSubscriptionWithSnapshot(null, null); break;
                    case "startNull": new Probe().Start(null); break;
                    case "alarmPublishNull": new S7CommPlusAlarmSubscription(null, 0, null).Publish(null); break;
                    default:
                        var subscription = new S7CommPlusTagSubscription(new Dictionary<uint, PlcTag>());
                        var notification = new Notification(2);
                        if (operation == "tagValuesNull") notification.Values = null;
                        if (operation == "tagReturnsNull") notification.ReturnValues = null;
                        subscription.Publish(operation == "tagPublishNull" ? null : notification); break;
                }
            });
            yield return new { kind = "sharedSubscriptionGuard", operation, error = Fault(error) };
        }
        foreach (var state in Enum.GetValues<S7CommPlusSubscriptionState>())
        foreach (var oldFault in new[] { false, true })
        foreach (var nullFault in new[] { false, true })
        foreach (var handler in new[] { "none", "receive", "throwError", "throwState" }) {
            var subscription = new Probe(); var events = new List<string>(); var injection = new InvalidOperationException("Listener failure.");
            typeof(S7CommPlusSubscription).GetMethod("SetState", BindingFlags.Instance | BindingFlags.NonPublic)
                .Invoke(subscription, new object[] { state, null });
            subscription.StateChanged += (_, args) => {
                events.Add($"state:{(int)args.OldState}:{(int)args.NewState}:{(args.Exception is S7CommPlusException ex ? ex.ErrorCode.ToString() : "null")}");
                if (handler == "throwState") throw injection;
            };
            if (handler != "none") subscription.CommunicationError += (_, args) => {
                events.Add("error:" + args.Exception.ErrorCode); if (handler == "throwError") throw injection;
            };
            var seed = DriverError(41); var input = nullFault ? null : DriverError(42);
            if (oldFault) typeof(S7CommPlusSubscription).GetProperty("FaultException").SetValue(subscription, seed);
            var error = Capture(() => subscription.MarkFaulted(input));
            yield return new { kind = "sharedSubscriptionMarkFault", state = (int)state, oldFault, nullFault, handler,
                error = Fault(error), sameFailure = ReferenceEquals(error, injection), events,
                finalState = (int)subscription.State, faultCode = subscription.FaultException?.ErrorCode,
                retainedInput = input != null && ReferenceEquals(subscription.FaultException, input), retainedSeed = ReferenceEquals(subscription.FaultException, seed) };
        }
        foreach (var mode in new[] { "created", "complete", "stop", "fault", "unexpected" }) yield return Disposal(mode).GetAwaiter().GetResult();
        yield return Replay().GetAwaiter().GetResult();
        yield return AlarmReplay().GetAwaiter().GetResult();
        {
            var subscription = new S7CommPlusAlarmSubscription(null, 0, null);
            var first = new S7CommPlusAlarmSubscriptionWithSnapshot(null, subscription);
            var second = new S7CommPlusAlarmSubscriptionWithSnapshot(null, subscription);
            var supplied = new List<S7CommPlusDriver.Alarming.S7CommPlusAlarm>();
            var suppliedSnapshot = new S7CommPlusAlarmSubscriptionWithSnapshot(supplied, subscription);
            yield return new { kind = "sharedSubscriptionSnapshotOwnership", sharedEmpty = ReferenceEquals(first.ActiveAlarms, second.ActiveAlarms),
                retainedList = ReferenceEquals(supplied, suppliedSnapshot.ActiveAlarms), retainedSubscription = ReferenceEquals(first.Subscription, subscription) };
        }
    }
    private static async Task<object> Disposal(string mode) {
        var subscription = new Probe(); var saved = subscription.StopToken; var events = new List<string>();
        subscription.StateChanged += (_, args) => events.Add($"{(int)args.OldState}>{(int)args.NewState}");
        var entered = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        if (mode != "created") {
            subscription.Start(async token => {
                entered.SetResult(); if (mode == "stop") await Task.Delay(Timeout.Infinite, token);
                if (mode == "fault") throw DriverError(42);
                if (mode == "unexpected") throw new InvalidOperationException("Callback failure.");
            });
            await entered.Task;
            if (mode != "stop") { try { await subscription.Completion; } catch { } }
        }
        Exception disposalError = null; try { await subscription.DisposeAsync(); } catch (Exception error) { disposalError = error; }
        var stateAfterDispose = (int)subscription.State;
        var tokenError = Capture(() => { var token = subscription.StopToken; });
        var invoked = 0; var startError = Capture(() => subscription.Start(_ => { invoked++; return Task.CompletedTask; }));
        Exception completionError = null; try { await subscription.Completion; } catch (Exception error) { completionError = error; }
        return new { kind = "sharedSubscriptionDisposal", mode, disposalError = Fault(disposalError), stateAfterDispose,
            tokenError = Fault(tokenError), startError = Fault(startError), completionError = Fault(completionError), invoked, events,
            finalState = (int)subscription.State, faultCode = subscription.FaultException?.ErrorCode, stopped = subscription.IsStopRequested, savedCanceled = saved.IsCancellationRequested };
    }
    private static async Task<object> AlarmReplay() {
        var subscription = new S7CommPlusAlarmSubscription(null, 0, null);
        subscription.Publish(new Notification(2) { NotificationSequenceNumber = 1 });
        subscription.Publish(new Notification(2) { NotificationSequenceNumber = 2 });
        var delivered = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var sameSender = false; var callerFailed = false; var count = 0; uint firstSequence = 0;
        try { subscription.NotificationReceived += (sender, args) => {
            sameSender = ReferenceEquals(sender, subscription); count++; firstSequence = args.Notification.SequenceNumber;
            delivered.SetResult(); throw new InvalidOperationException("Replay failure.");
        }; } catch { callerFailed = true; }
        await delivered.Task;
        return new { kind = "sharedSubscriptionAlarmReplayFailure", sameSender, callerFailed, count, firstSequence };
    }
    private static async Task<object> Replay() {
        var subscription = new Probe(); var fault = DriverError(42); subscription.MarkFaulted(fault);
        var delivered = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var sameSender = false; var sameFault = false; var callerFailed = false;
        try { subscription.CommunicationError += (sender, args) => {
            sameSender = ReferenceEquals(sender, subscription); sameFault = ReferenceEquals(args.Exception, fault);
            delivered.SetResult(); throw new InvalidOperationException("Replay failure.");
        }; } catch { callerFailed = true; }
        await delivered.Task;
        return new { kind = "sharedSubscriptionReplayFailure", sameSender, sameFault, callerFailed, state = (int)subscription.State, faultCode = subscription.FaultException?.ErrorCode };
    }
}
