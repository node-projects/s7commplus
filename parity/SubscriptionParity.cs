using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class SubscriptionParity
{
    private sealed class Subscription : S7CommPlusSubscription { }
    internal static IEnumerable<object> Generate()
    {
        foreach (var initial in new short[] { -2, -1, 0, 1, 255, 256 })
        foreach (var step in new short[] { -1, 0, 5, 255, 256 })
        foreach (var requireCycle in new[] { false, true })
        {
            var options = new S7CommPlusSubscriptionOptions { InitialCreditLimit = initial, CreditLimitStep = step, CycleTimeMilliseconds = 0 };
            bool valid = true; try { options.Validate(requireCycle); } catch (ArgumentOutOfRangeException) { valid = false; }
            yield return new { kind = "subscriptionOptions", initial, step, requireCycle, valid, timeout = options.NotificationTimeoutMilliseconds, deleteOnStop = options.DeleteOnStop };
        }
        foreach (var mode in new[] { "complete", "stop", "fault" }) yield return Lifecycle(mode).GetAwaiter().GetResult();
        foreach (var mode in new[] { "created", "complete", "pending", "fault", "unexpected" }) yield return CancelledStop(mode).GetAwaiter().GetResult();
        yield return TagNotification();
        foreach (var count in new[] { 0, 1, 255, 256, 257, 300 }) yield return AlarmReplay(count).GetAwaiter().GetResult();
    }
    private static object TagNotification()
    {
        var tag = new PlcTagInt("tag", new ItemAddress(), 5);
        var tags = new Dictionary<uint, PlcTag> { [2] = tag };
        var subscription = new S7CommPlusTagSubscription(tags);
        var value = new ValueInt(-17);
        var notification = new Notification(2) {
            Add1Timestamp = new DateTime(621355968001234567, DateTimeKind.Utc),
            NotificationSequenceNumber = uint.MaxValue, NotificationCreditTick = 255
        };
        notification.Values.Add(2, value); notification.Values.Add(1, new ValueInt(42));
        notification.ReturnValues.Add(3, 0x13); notification.ReturnValues.Add(2, 3);
        S7CommPlusTagNotification received = null;
        subscription.NotificationReceived += (_, args) => received = args.Notification;
        subscription.Publish(notification);
        return new { kind = "subscriptionTagNotification", timestamp = received.Timestamp.Ticks.ToString(),
            sequence = received.SequenceNumber, credit = received.CreditTick,
            retainedTags = ReferenceEquals(tags, subscription.TagsByReferenceId),
            items = received.Items.Select(item => new { id = item.ItemReferenceId, error = item.ItemError.ToString(),
                success = item.IsSuccess, tag = ReferenceEquals(item.Tag, tag),
                value = item.Value is ValueInt integer ? (int?)integer.GetValue() : null,
                retainedValue = ReferenceEquals(item.Value, value) }).ToArray() };
    }
    private static async Task<object> AlarmReplay(int count)
    {
        var languages = new List<int> { 1033, 1031, 1033 };
        var subscription = new S7CommPlusAlarmSubscription(languages, 1031, null);
        languages.Add(127);
        for (var i = 1; i <= count; i++) subscription.Publish(new Notification(2) {
            NotificationSequenceNumber = (uint)i, P2ReturnValue = 0x81
        });
        var first = new List<S7CommPlusAlarmNotification>();
        var second = new List<S7CommPlusAlarmNotification>();
        var firstReady = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var secondReady = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var expected = Math.Min(count, 256);
        EventHandler<S7CommPlusAlarmNotificationEventArgs> firstHandler = (_, args) => {
            first.Add(args.Notification); if (first.Count == expected) firstReady.TrySetResult(true);
        };
        subscription.NotificationReceived += firstHandler;
        subscription.NotificationReceived += (_, args) => {
            second.Add(args.Notification); if (second.Count == expected) secondReady.TrySetResult(true);
        };
        if (expected > 0) await Task.WhenAll(firstReady.Task, secondReady.Task);
        var retained = first.Zip(second, (a, b) => ReferenceEquals(a, b)).All(value => value);
        subscription.NotificationReceived -= firstHandler;
        subscription.Publish(new Notification(2) { NotificationSequenceNumber = (uint)(count + 1), P2ReturnValue = 0 });
        return new { kind = "subscriptionAlarmReplay", count, languages = subscription.LanguageIds,
            wildcard = subscription.ReceivesAllAlarmTextLanguages, retained,
            first = first.Select(item => item.SequenceNumber).ToArray(),
            second = second.Select(item => item.SequenceNumber).ToArray(),
            success = second.Select(item => item.IsSuccess).ToArray() };
    }
    private static async Task<object> CancelledStop(string mode)
    {
        var subscription = new Subscription();
        var entered = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var finish = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        if (mode != "created") {
            subscription.Start(async _ => {
                entered.SetResult(true);
                if (mode == "pending") await finish.Task;
                if (mode == "fault") throw new S7CommPlusException("Subscribe", "PLC", 42, true, "fault");
                if (mode == "unexpected") throw new InvalidOperationException("unexpected");
            });
            await entered.Task;
            if (mode != "pending") { try { await subscription.Completion; } catch { } }
        }
        var result = "none";
        try { await subscription.StopAsync(new CancellationToken(true)); }
        catch (OperationCanceledException) { result = "cancelled"; }
        catch (Exception) { result = "failure"; }
        var afterStop = subscription.State.ToString();
        finish.TrySetResult(true);
        try { await subscription.Completion; } catch { }
        return new { kind = "cancelledSubscriptionStop", mode, result, afterStop, state = subscription.State.ToString(),
            fault = subscription.FaultException?.ErrorCode, stopped = subscription.IsStopRequested };
    }
    private static async Task<object> Lifecycle(string mode)
    {
        var subscription = new Subscription(); var states = new List<string>(); var errors = new List<int>();
        subscription.StateChanged += (_, e) => states.Add(e.OldState + ">" + e.NewState);
        subscription.CommunicationError += (_, e) => errors.Add(e.Exception.ErrorCode);
        var entered = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        subscription.Start(async token => {
            entered.SetResult(true);
            if (mode == "stop") await Task.Delay(Timeout.Infinite, token);
            if (mode == "fault") throw new S7CommPlusException("Subscribe", "PLC", 42, true, "test failure");
        });
        await entered.Task;
        if (mode == "stop") await subscription.StopAsync();
        else { try { await subscription.Completion; } catch (S7CommPlusException) { } }
        await subscription.StopAsync();
        var lateError = 0;
        if (mode == "fault") {
            var delivered = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            subscription.CommunicationError += (_, e) => { lateError = e.Exception.ErrorCode; delivered.SetResult(true); };
            await delivered.Task;
            subscription.MarkFaulted(new S7CommPlusException("Subscribe", "PLC", 99, false, "duplicate"));
        }
        return new { kind = "subscriptionLifecycle", mode, states, errors, lateError, state = subscription.State.ToString(), fault = subscription.FaultException?.ErrorCode, stopped = subscription.IsStopRequested };
    }
}
