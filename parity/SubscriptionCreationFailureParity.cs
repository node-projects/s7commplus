using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class SubscriptionCreationFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "tag", "watch", "trace" })
        foreach (var stage in flavor == "tag" ? new[] { "" } : new[] { "", "\u0085", "\uFEFF", "create TIS watch job", "enable", "create job" })
        foreach (var code in new[] { S7Consts.errCliInvalidParams, S7Consts.errCliJobTimeout, S7Consts.errTCPNotConnected, S7Consts.errCliAccessDenied, -1, -2 })
        {
            var typed = new S7CommPlusConnectionException("RetainedCreation", "retained", S7Consts.errCliAccessDenied, false, "typed creation failure");
            int Result() { if (code == -1) throw new InvalidOperationException("creation failure"); if (code == -2) throw typed; return code; }
            var session = new FakeS7CommPlusSession { LastErrorDetail = "creation detail" };
            session.CreateTagSubscriptionHandler = (_, _, _) => Result();
            session.CreateTisWatchSubscriptionHandler = request => { request.LastLifecycleStage = stage; return Result(); };
            session.CreateTisTraceSubscriptionHandler = request => { request.LastLifecycleStage = stage; return Result(); };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", Port = 12345 }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("error");
            client.ConnectionStateChanged += (_, args) => events.Add(args.NewState.ToString());
            S7CommPlusException fault = null;
            var watchRequest = new S7CommPlusTisWatchRequest { RequestBlob = [1], TriggerBlob = [2] };
            var traceRequest = new S7CommPlusTisTraceRequest { RequestBlob = [1], TriggerBlob = [2], InterpretationBlob = [3] };
            try {
                if (flavor == "tag") client.SubscribeTagsAsync(new PlcTag[] { new PlcTagInt("tag", new ItemAddress(), 5) }).GetAwaiter().GetResult();
                if (flavor == "watch") client.OpenBlockOnlineViewAsync(watchRequest).GetAwaiter().GetResult();
                if (flavor == "trace") client.OpenTisTraceAsync(traceRequest).GetAwaiter().GetResult();
            } catch (S7CommPlusException ex) { fault = ex; }
            yield return new { kind = "subscriptionCreationFailure", flavor, stage, code,
                errorType = fault?.GetType().Name, message = fault?.Message, endpoint = fault?.Endpoint, operation = fault?.Operation,
                transient = fault?.IsTransient, events = events.ToArray(), state = client.State.ToString(),
                cause = fault?.InnerException?.Message, retainedIdentity = ReferenceEquals(fault, typed),
                callerStage = flavor == "watch" ? watchRequest.LastLifecycleStage : flavor == "trace" ? traceRequest.LastLifecycleStage : "" };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
