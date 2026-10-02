using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class TisTraceNotificationParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var payload in new[] { "absent", "wrong", "empty", "blob", "sparse", "sparseEmpty" })
        foreach (var fields in new[] { "absent", "wrong", "falseZero", "trueMax", "mutated" })
        foreach (var large in new[] { "direct", "fallback", "empty", "failure" })
        foreach (var creditResult in new[] { 0, 88 })
        {
            var notification = new Notification(2) { Add1Timestamp = new DateTime(621355968001234567, DateTimeKind.Utc),
                NotificationSequenceNumber = uint.MaxValue, NotificationCreditTick = 255 };
            PValue resultValue = null;
            if (payload == "wrong") resultValue = new ValueInt(42);
            if (payload == "empty" || payload == "blob") resultValue = new ValueBlob(0,
                payload == "empty" ? Array.Empty<byte>() : new byte[] { 1, 2, 3 });
            if (payload == "sparse" || payload == "sparseEmpty") resultValue = new ValueBlobSparseArray(new Dictionary<uint, ValueBlobSparseArray.BlobEntry> {
                [uint.MaxValue] = new() { value = payload == "sparse" ? new byte[] { 9 } : Array.Empty<byte>() },
                [5] = new() { value = payload == "sparse" ? new byte[] { 1, 2, 3 } : null },
                [0] = new() { value = null }, [1] = new() { value = Array.Empty<byte>() }
            });
            if (resultValue != null) notification.Values.Add(9, resultValue);
            if (fields != "absent") {
                notification.Values.Add(11, fields == "wrong" ? new ValueUSInt(1) : new ValueBool(fields == "trueMax"));
                notification.Values.Add(10, fields == "wrong" ? new ValueUInt(255) : new ValueUSInt(fields == "trueMax" ? (byte)255 : (byte)0));
            }
            var session = new TisTraceParity.Session { NotificationResult = 0, Notification = notification, CheckResult = 0 };
            var replies = new List<object>();
            session.OnRequest = request => {
                var result = 0; MemoryStream response = null;
                if (request is SetVariableRequest) { result = creditResult; response = TisCreateParity.Response(Functioncode.SetVariable, 0, null); session.Reply = response; }
                else {
                    if (fields == "mutated") {
                        notification.Add1Timestamp = new DateTime(621355968001234667, DateTimeKind.Utc);
                        notification.NotificationSequenceNumber = 7; notification.NotificationCreditTick = 8;
                        typeof(ValueBool).GetField("Value", BindingFlags.Instance | BindingFlags.NonPublic).SetValue(notification.Values[11], true);
                        typeof(ValueUSInt).GetField("Value", BindingFlags.Instance | BindingFlags.NonPublic).SetValue(notification.Values[10], (byte)255);
                    }
                    var streamed = request is GetVarSubstreamedRequest;
                    if (large == "failure" || (large == "fallback" && !streamed)) result = streamed ? 92 : 91;
                    else { response = TisPollParity.Response(streamed, new ValueBlob(0, large == "empty" ? Array.Empty<byte>() : new byte[] { 7, 8 })); session.Reply = response; }
                }
                replies.Add(new { result, hex = response == null ? null : Convert.ToHexString(response.ToArray()).ToLowerInvariant() }); return result;
            };
            var service = new S7CommPlusTisTraceSubscriptionService(session);
            var type = service.GetType(); var flags = BindingFlags.NonPublic | BindingFlags.Instance;
            var stateType = type.GetNestedType("TraceState", BindingFlags.NonPublic); var state = Activator.CreateInstance(stateType);
            stateType.GetProperty("JobObjectId").SetValue(state, 100u);
            stateType.GetProperty("SubscriptionObjectId").SetValue(state, 200u);
            stateType.GetProperty("SubscriptionRefObjectId").SetValue(state, 201u);
            ((IDictionary)type.GetField("_subscriptions", flags).GetValue(service)).Add(200u, state);
            var resultCode = service.WaitForNotifications(200, 50, out var notifications);
            var converted = notifications.Single();
            var retained = resultValue is ValueBlob blob ? ReferenceEquals(blob.GetValue(), converted.RawResult)
                : payload == "sparse" && ReferenceEquals(((ValueBlobSparseArray)resultValue).GetValue()[5].value, converted.RawResult);
            yield return new { kind = "tisTraceLiveNotification", payload, fields, large, creditResult, result = resultCode,
                calls = session.Calls, replies, diagnostic = service.LastDiagnostic, retained,
                timestamp = converted.Timestamp.Ticks.ToString(), sequence = converted.SequenceNumber, tick = converted.CreditTick,
                jobEnabled = converted.JobEnabled, notificationCredit = converted.NotificationCredit,
                raw = Convert.ToHexString(converted.RawResult).ToLowerInvariant(), rawLarge = Convert.ToHexString(converted.RawLargeBuffer).ToLowerInvariant() };
        }
    }
}
