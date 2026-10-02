using System.Reflection;
using S7CommPlusDriver;

internal static class TisWatchNotificationParity
{
    internal static IEnumerable<object> Generate()
    {
        var service = new S7CommPlusTisWatchSubscriptionService(new TisTraceParity.Session());
        var flags = BindingFlags.NonPublic | BindingFlags.Instance;
        var stateType = typeof(S7CommPlusTisWatchSubscriptionService).GetNestedType("TisWatchState", BindingFlags.NonPublic);
        var state = Activator.CreateInstance(stateType);
        var model = new S7CommPlusTisResultModel();
        var point = new S7CommPlusTisWatchPointModel { NetworkId = "N", Uid = "U", Pin = "P", RloOffset = 0 };
        point.Values.Add(new S7CommPlusTisValueModel { ValueOffset = 0, ByteLength = 4, DataType = "DInt" });
        model.WatchPoints.Add(point); stateType.GetProperty("ResultModel").SetValue(state, model);
        foreach (var payload in new[] { "absent", "wrong", "empty", "blob", "sparse", "sparseEmpty" })
        foreach (var enabled in new[] { "absent", "wrong", "false", "true" })
        foreach (var credit in new[] { "absent", "wrong", "zero", "max" })
        {
            var notification = new Notification(2) { Add1Timestamp = new DateTime(621355968001234567, DateTimeKind.Utc),
                NotificationSequenceNumber = uint.MaxValue, NotificationCreditTick = 255 };
            PValue resultValue = null;
            if (payload == "wrong") resultValue = new ValueInt(42);
            if (payload == "empty" || payload == "blob") resultValue = new ValueBlob(0,
                payload == "empty" ? Array.Empty<byte>() : new byte[] { 128, 0, 0, 3 });
            if (payload == "sparse" || payload == "sparseEmpty") resultValue = new ValueBlobSparseArray(
                new Dictionary<uint, ValueBlobSparseArray.BlobEntry> {
                    [uint.MaxValue] = new() { value = payload == "sparse" ? new byte[] { 1, 2, 3, 4 } : Array.Empty<byte>() },
                    [5] = new() { value = payload == "sparse" ? new byte[] { 128, 0, 0, 3 } : null },
                    [0] = new() { value = null }, [1] = new() { value = Array.Empty<byte>() }
                });
            if (resultValue != null) notification.Values.Add(9, resultValue);
            if (enabled != "absent") notification.Values.Add(11, enabled == "wrong" ? new ValueUSInt(1) : new ValueBool(enabled == "true"));
            if (credit != "absent") notification.Values.Add(10, credit == "wrong" ? new ValueUInt(255) : new ValueUSInt(credit == "max" ? (byte)255 : (byte)0));
            var converted = (S7CommPlusTisWatchNotification)typeof(S7CommPlusTisWatchSubscriptionService)
                .GetMethod("ConvertNotification", flags).Invoke(service, new[] { notification, state });
            var retained = resultValue is ValueBlob blob ? ReferenceEquals(blob.GetValue(), converted.RawResult)
                : payload == "sparse" && ReferenceEquals(((ValueBlobSparseArray)resultValue).GetValue()[5].value, converted.RawResult);
            var watchPoint = converted.WatchPoints[0]; var value = watchPoint.Values[0];
            yield return new { kind = "tisWatchConvertNotification", payload, enabled, credit,
                timestamp = converted.Timestamp.Ticks.ToString(), sequence = converted.SequenceNumber, tick = converted.CreditTick,
                jobEnabled = converted.JobEnabled, notificationCredit = converted.NotificationCredit,
                raw = Convert.ToHexString(converted.RawResult).ToLowerInvariant(), retained,
                networkId = watchPoint.NetworkId, uid = watchPoint.Uid, pin = watchPoint.Pin,
                rlo = watchPoint.Rlo, rawRloWord = watchPoint.RawRloWord, executionCount = watchPoint.ExecutionCount,
                value = Convert.ToHexString(value.RawValue).ToLowerInvariant(), display = value.DisplayValue };
        }
    }
}
