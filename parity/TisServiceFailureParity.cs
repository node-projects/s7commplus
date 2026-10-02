using System.Collections;
using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class TisServiceFailureParity
{
    private const BindingFlags Private = BindingFlags.NonPublic | BindingFlags.Instance;
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName
    };
    private static Exception Run(Action action) {
        try { action(); return null; }
        catch (TargetInvocationException error) { return error.InnerException; }
        catch (Exception error) { return error; }
    }
    private sealed class Harness
    {
        internal readonly TisTraceParity.Session Session = new() { NotificationResult = 0, CheckResult = 0 };
        internal readonly Exception Injection = new InvalidOperationException("Injected TIS failure.");
        internal readonly List<object> Actions = new();
        internal int Send(int result, MemoryStream reply = null, bool fail = false) {
            Actions.Add(new { method = "send", result, hex = reply == null ? null : Convert.ToHexString(reply.ToArray()).ToLowerInvariant(), error = fail ? Fault(Injection) : null });
            if (fail) throw Injection;
            Session.Reply = reply; return result;
        }
        internal int Delete(uint id, bool fail = false) {
            Actions.Add(new { method = "delete", result = id == 200 ? 55 : 66, hex = (string)null, error = fail ? Fault(Injection) : null });
            if (fail) throw Injection;
            return id == 200 ? 55 : 66;
        }
    }
    private static object Service(string flavor, TisTraceParity.Session session) => flavor == "watch"
        ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
    private static object State(object service, uint subscriptionId, uint jobId, uint sequence = 0) {
        var type = service.GetType().GetNestedType(service is S7CommPlusTisWatchSubscriptionService ? "TisWatchState" : "TraceState", BindingFlags.NonPublic);
        var state = Activator.CreateInstance(type);
        type.GetProperty("JobObjectId").SetValue(state, jobId);
        type.GetProperty("SubscriptionObjectId").SetValue(state, subscriptionId);
        type.GetProperty("SubscriptionRefObjectId").SetValue(state, 201u);
        type.GetProperty("PollSequenceNumber").SetValue(state, sequence);
        return state;
    }
    private static IDictionary Subscriptions(object service) => (IDictionary)service.GetType().GetField("_subscriptions", Private).GetValue(service);
    private static string Diagnostic(object service) => (string)service.GetType().GetProperty("LastDiagnostic").GetValue(service);
    private static object StateOutput(object state) => new {
        job = state.GetType().GetProperty("JobObjectId").GetValue(state),
        subscription = state.GetType().GetProperty("SubscriptionObjectId").GetValue(state),
        reference = state.GetType().GetProperty("SubscriptionRefObjectId").GetValue(state),
        sequence = state.GetType().GetProperty("PollSequenceNumber").GetValue(state)
    };
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "watch", "trace", "continuing" })
        foreach (var mode in new[] { "job", "subscription", "enable", "failedSubCleanup", "failedJobCleanup", "nullSession", "watchClone" }) {
            if (mode == "watchClone" && flavor != "watch") continue;
            var harness = new Harness(); var creates = 0;
            harness.Session.OnRequest = request => {
                if (request is CreateObjectRequest) {
                    var job = creates++ == 0;
                    return harness.Send(0, TisCreateParity.Response(Functioncode.CreateObject, 0, job ? new uint[] { 100 } : new uint[] { 200, 201 }),
                        mode == (job ? "job" : "subscription"));
                }
                if (request is SetMultiVariablesRequest || request is SetVariableRequest)
                    return harness.Send(mode.StartsWith("failed") ? 77 : 0, TisCreateParity.Response((ushort)(request is SetVariableRequest ? Functioncode.SetVariable : Functioncode.SetMultiVariables), 0, null), mode == "enable");
                return harness.Send(17);
            };
            harness.Session.OnDelete = id => harness.Delete(id, mode == (id == 200 ? "failedSubCleanup" : "failedJobCleanup"));
            var service = Service(flavor, mode == "nullSession" ? null : harness.Session);
            object request = flavor == "watch" ? new S7CommPlusTisWatchRequest {
                RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 }, JobName = "Job測試"
            } : new S7CommPlusTisTraceRequest {
                RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 }, InterpretationBlob = new byte[] { 4, 5 },
                ClientData = new byte[] { 6 }, LargeBufferSizeUsed = 4096, UseContinuingJob = flavor == "continuing", JobName = "Job測試"
            };
            if (mode == "watchClone") ((S7CommPlusTisWatchRequest)request).ResultModel.WatchPoints.Add(null);
            var arguments = flavor == "watch" ? new object[] { request, 0u } : new object[] { request, 0u, 0u }; int? result = null;
            var error = Run(() => result = (int)service.GetType().GetMethod("Create").Invoke(service, arguments));
            yield return new { kind = "tisServiceCreateFailure", flavor, mode, result, error = Fault(error), sameFailure = ReferenceEquals(error, harness.Injection),
                stage = request.GetType().GetProperty("LastLifecycleStage").GetValue(request), diagnostic = Diagnostic(service),
                remaining = Subscriptions(service).Count, calls = harness.Session.Calls, actions = harness.Actions };
        }
        foreach (var flavor in new[] { "watch", "trace" })
        foreach (var subscription in new uint[] { 0, 200 })
        foreach (var job in new uint[] { 0, 100 })
        foreach (var mode in new[] { "disable", "subscription", "job", "none", "nullSession" }) {
            var harness = new Harness();
            harness.Session.OnRequest = request => harness.Send(17, null, mode == "disable");
            harness.Session.OnDelete = id => harness.Delete(id, mode == (id == 200 ? "subscription" : "job"));
            var service = Service(flavor, mode == "nullSession" ? null : harness.Session); var state = State(service, subscription, job);
            Subscriptions(service).Add(200u, state); int? result = null;
            var error = Run(() => result = (int)service.GetType().GetMethod("Delete").Invoke(service, new object[] { 200u }));
            var second = (int)service.GetType().GetMethod("Delete").Invoke(service, new object[] { 200u });
            yield return new { kind = "tisServiceDeleteFailure", flavor, mode, subscription, job, result, second,
                error = Fault(error), sameFailure = ReferenceEquals(error, harness.Injection), state = StateOutput(state),
                remaining = Subscriptions(service).Count, calls = harness.Session.Calls, actions = harness.Actions };
        }
        foreach (var flavor in new[] { "watch", "trace" })
        foreach (var mode in new[] { "valuesNull", "sparseNull", "creditThrow", "largeThrow", "fallbackThrow", "noNotification", "unknown", "normal", "parserThrow", "pollParserThrow", "waitThrow" }) {
            var harness = new Harness(); var service = Service(flavor, harness.Session); var state = State(service, 200, 100, uint.MaxValue);
            var notification = new Notification(2) { Add1Timestamp = new DateTime(621355968001234567, DateTimeKind.Utc), NotificationSequenceNumber = 7, NotificationCreditTick = 8 };
            notification.Values[9] = mode == "sparseNull" ? new ValueBlobSparseArray(null) : new ValueBlob(0, new byte[] { 128, 0, 0, 3 });
            notification.Values[10] = new ValueUSInt(255); notification.Values[11] = new ValueBool(true);
            if (mode == "valuesNull") notification.Values = null;
            harness.Session.Notification = mode == "noNotification" ? null : notification;
            if (mode == "pollParserThrow") harness.Session.NotificationResult = 77;
            harness.Session.OnWait = () => { if (mode == "waitThrow") throw harness.Injection; };
            harness.Session.OnRequest = request => {
                if (request is SetVariableRequest) return harness.Send(0, flavor == "trace" ? TisCreateParity.Response(Functioncode.SetVariable, 0, null) : null, mode == "creditThrow");
                var streamed = request is GetVarSubstreamedRequest;
                if (mode == "fallbackThrow" && !streamed) return harness.Send(91);
                return harness.Send(0, TisPollParity.Response(streamed, new ValueBlob(0, mode == "noNotification" ? Array.Empty<byte>() : new byte[] { 128, 0, 0, 3 })),
                    mode == "largeThrow" || mode == "fallbackThrow");
            };
            if (flavor == "watch") {
                var model = new S7CommPlusTisResultModel();
                var point = new S7CommPlusTisWatchPointModel { RloOffset = mode == "parserThrow" || mode == "pollParserThrow" ? int.MaxValue : 0 };
                point.Values.Add(new S7CommPlusTisValueModel { DataType = "DInt", ByteLength = 4, ValueOffset = 0 });
                model.WatchPoints.Add(point); state.GetType().GetProperty("ResultModel").SetValue(state, model);
            }
            if (mode != "unknown") Subscriptions(service).Add(200u, state);
            var arguments = new object[] { 200u, 50, null }; int? result = null;
            var error = Run(() => result = (int)service.GetType().GetMethod("WaitForNotifications").Invoke(service, arguments));
            var count = error == null ? ((ICollection)arguments[2]).Count : (int?)null;
            yield return new { kind = "tisServiceWaitFailure", flavor, mode, result, count, error = Fault(error), sameFailure = ReferenceEquals(error, harness.Injection),
                state = StateOutput(state), diagnostic = Diagnostic(service), remaining = Subscriptions(service).Count,
                calls = harness.Session.Calls, actions = harness.Actions };
        }
        foreach (var operation in new[] { "explore", "sendExplore", "getVariable", "getVarSubstreamed", "createObject", "notification", "setCredit", "setVariable", "setMulti", "invalidCredit", "invalidVariable", "invalidMulti" }) {
            var requests = new S7CommPlusProtocolRequests(null); int? result = null;
            var error = Run(() => result = operation switch {
                "explore" => requests.Explore(123, null, out _), "sendExplore" => requests.SendExplore(new ExploreRequest(2), out _),
                "getVariable" => requests.GetVariable(123, 456, out _), "getVarSubstreamed" => requests.GetVarSubstreamed(123, 456, out _),
                "createObject" => requests.CreateObject(new CreateObjectRequest(2, 0, true), out _), "notification" => requests.WaitNotification(123, 456, out _),
                "setCredit" => requests.SetSubscriptionCreditLimit(123, -1), "setVariable" => requests.SetVariable(123, 456, new ValueInt(-17)),
                "setMulti" => requests.SetMultiVariablesRaw(123, new uint[] { 1 }, new PValue[] { new ValueInt(-17) }),
                "invalidCredit" => requests.SetSubscriptionCreditLimit(0, -1), "invalidVariable" => requests.SetVariable(0, 456, new ValueInt(-17)),
                _ => requests.SetMultiVariablesRaw(123, new uint[] { 1 }, Array.Empty<PValue>())
            });
            yield return new { kind = "protocolRequestsNullSession", operation, result, error = Fault(error) };
        }
    }
}
