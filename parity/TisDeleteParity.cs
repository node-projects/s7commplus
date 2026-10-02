using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class TisDeleteParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var kind in new[] { "watch", "trace" })
        foreach (var subscriptionId in new uint[] { 0, 200 })
        foreach (var jobId in new uint[] { 0, 100 })
        foreach (var subscriptionError in new[] { 0, 55 })
        foreach (var jobError in new[] { 0, 66 })
        {
            var session = new TisTraceParity.Session();
            session.DeleteResults[200] = subscriptionError; session.DeleteResults[100] = jobError;
            object service = kind == "watch" ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
            var type = service.GetType();
            var stateType = type.GetNestedType(kind == "watch" ? "TisWatchState" : "TraceState", BindingFlags.NonPublic);
            var state = Activator.CreateInstance(stateType);
            stateType.GetProperty("JobObjectId").SetValue(state, jobId);
            stateType.GetProperty("SubscriptionObjectId").SetValue(state, subscriptionId);
            stateType.GetProperty("SubscriptionRefObjectId").SetValue(state, 201u);
            var subscriptions = (IDictionary)type.GetField("_subscriptions", BindingFlags.NonPublic | BindingFlags.Instance).GetValue(service);
            subscriptions.Add(200u, state);
            var method = type.GetMethod("Delete");
            var result = (int)method.Invoke(service, new object[] { 200u });
            var second = (int)method.Invoke(service, new object[] { 200u });
            yield return new { kind = "tisServiceDelete", service = kind, subscriptionId, jobId, subscriptionError, jobError,
                result, second, calls = session.Calls, remaining = subscriptions.Count,
                finalJobId = (uint)stateType.GetProperty("JobObjectId").GetValue(state),
                finalSubscriptionId = (uint)stateType.GetProperty("SubscriptionObjectId").GetValue(state),
                finalReferenceId = (uint)stateType.GetProperty("SubscriptionRefObjectId").GetValue(state) };
        }
    }
}
