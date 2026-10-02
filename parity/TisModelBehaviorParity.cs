using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
using static S7CommPlusDriver.ValueBlobSparseArray;

internal static class TisModelBehaviorParity
{
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName
    };
    private static object Run(Action action) {
        try { action(); return null; }
        catch (TargetInvocationException error) { return Fault(error.InnerException); }
        catch (Exception error) { return Fault(error); }
    }
    private static byte[] Blob(int mode) => mode == 0 ? null : mode == 1 ? Array.Empty<byte>() : new byte[] { 1, 2 };
    private static object Point(S7CommPlusTisWatchPointResult point) => new {
        networkId = point.NetworkId, uid = point.Uid, pin = point.Pin, rlo = point.Rlo, rawRloWord = point.RawRloWord,
        executionCount = point.ExecutionCount, values = point.Values.Select(value => new {
            networkId = value.NetworkId, uid = value.Uid, pin = value.Pin, dataType = value.DataType,
            raw = Convert.ToHexString(value.RawValue).ToLowerInvariant(), boolValue = value.BoolValue,
            validity = value.Validity, validCount = value.ValidCount, display = value.DisplayValue
        }).ToArray()
    };
    internal static IEnumerable<object> Generate()
    {
        foreach (var trace in new[] { false, true })
        for (var request = 0; request < 3; request++)
        for (var trigger = 0; trigger < 3; trigger++)
        for (var interpretation = 0; interpretation < (trace ? 3 : 1); interpretation++) {
            object error;
            if (trace) error = Run(() => new S7CommPlusTisTraceRequest {
                RequestBlob = Blob(request), TriggerBlob = Blob(trigger), InterpretationBlob = Blob(interpretation)
            }.Validate());
            else error = Run(() => new S7CommPlusTisWatchRequest { RequestBlob = Blob(request), TriggerBlob = Blob(trigger) }.Validate());
            yield return new { kind = "tisModelValidation", trace, request, trigger, interpretation, error };
        }
        foreach (var trace in new[] { false, true }) {
            var error = trace ? Run(() => new S7CommPlusTisTraceNotificationEventArgs(null))
                : Run(() => new S7CommPlusTisWatchNotificationEventArgs(null));
            yield return new { kind = "tisModelEventArgument", trace, error };
        }
        {
            var trace = new S7CommPlusTisTraceRequest(); var watch = new S7CommPlusTisWatchRequest();
            var traceClone = trace.Clone(); var watchClone = watch.Clone();
            var bytes = new byte[] { 1, 2 }; var points = new List<S7CommPlusTisWatchPointResult>();
            var values = new List<S7CommPlusTisValueResult>();
            var traceNotification = new S7CommPlusTisTraceNotification(DateTime.MinValue, 0, 0, null, null, null, null);
            var watchNotification = new S7CommPlusTisWatchNotification(DateTime.MinValue, 0, 0, null, null, null, null);
            var point = new S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, null);
            var value = new S7CommPlusTisValueResult(null, null, null, null, null, null, null, null);
            var populatedTrace = new S7CommPlusTisTraceNotification(DateTime.MinValue, 0, 0, null, null, bytes, bytes);
            var populatedWatch = new S7CommPlusTisWatchNotification(DateTime.MinValue, 0, 0, null, null, bytes, points);
            var populatedPoint = new S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, values);
            var populatedValue = new S7CommPlusTisValueResult(null, null, null, null, bytes, null, null, null);
            yield return new { kind = "tisModelOwnership", checks = new Dictionary<string, bool> {
                ["requestDefaultsShareBytes"] = ReferenceEquals(trace.RequestBlob, watch.RequestBlob) && ReferenceEquals(trace.RequestBlob, trace.TriggerBlob)
                    && ReferenceEquals(trace.RequestBlob, trace.InterpretationBlob) && ReferenceEquals(trace.RequestBlob, watch.TriggerBlob)
                    && ReferenceEquals(trace.RequestBlob, new S7CommPlusTisWatchValueSpec().DataAddressBlob),
                ["requestCloneCopiesEmptyBytes"] = !ReferenceEquals(trace.RequestBlob, traceClone.RequestBlob) && !ReferenceEquals(traceClone.RequestBlob, traceClone.TriggerBlob)
                    && !ReferenceEquals(watch.RequestBlob, watchClone.RequestBlob) && !ReferenceEquals(watchClone.RequestBlob, watchClone.TriggerBlob),
                ["notificationDefaultsShareBytes"] = ReferenceEquals(traceNotification.RawResult, trace.RequestBlob) && ReferenceEquals(traceNotification.RawLargeBuffer, trace.RequestBlob)
                    && ReferenceEquals(watchNotification.RawResult, trace.RequestBlob) && ReferenceEquals(value.RawValue, trace.RequestBlob),
                ["notificationRetainsBytes"] = ReferenceEquals(populatedTrace.RawResult, bytes) && ReferenceEquals(populatedTrace.RawLargeBuffer, bytes)
                    && ReferenceEquals(populatedWatch.RawResult, bytes) && ReferenceEquals(populatedValue.RawValue, bytes),
                ["notificationRetainsLists"] = ReferenceEquals(populatedWatch.WatchPoints, points) && ReferenceEquals(populatedPoint.Values, values),
                ["emptyPointListsShared"] = ReferenceEquals(watchNotification.WatchPoints, new S7CommPlusTisWatchNotification(DateTime.MinValue, 0, 0, null, null, null, null).WatchPoints),
                ["emptyValueListsShared"] = ReferenceEquals(point.Values, new S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, null).Values),
                ["mutableModelListsIndependent"] = !ReferenceEquals(watch.ResultModel.WatchPoints, watchClone.ResultModel.WatchPoints)
                    && !ReferenceEquals(new S7CommPlusTisWatchPointModel().Values, new S7CommPlusTisWatchPointModel().Values)
            }};
        }
        foreach (var target in new[] { "result", "point", "request", "parser" }) {
            var model = new S7CommPlusTisResultModel(); var point = new S7CommPlusTisWatchPointModel();
            if (target == "result" || target == "request") model.WatchPoints.Add(null);
            else { point.Values.Add(null); model.WatchPoints.Add(point); }
            var error = Run(() => {
                if (target == "result") model.Clone();
                else if (target == "point") point.Clone();
                else if (target == "request") new S7CommPlusTisWatchRequest { ResultModel = model }.Clone();
                else S7CommPlusTisResultParser.Parse(Array.Empty<byte>(), model);
            });
            yield return new { kind = "tisModelNullChild", target, error };
        }
        foreach (var field in new[] { "rlo", "value", "count" })
        foreach (var offset in new[] { int.MinValue, -1, 0, 1, 3, 4, 5, 7, 8, int.MaxValue - 3, int.MaxValue - 2, int.MaxValue - 1, int.MaxValue })
        foreach (var length in new[] { -1, 0, 1, 4 })
        foreach (var payloadLength in new[] { 0, 4, 8 }) {
            var model = new S7CommPlusTisResultModel();
            var point = new S7CommPlusTisWatchPointModel { NetworkId = null, Uid = "U", Pin = "P", RloOffset = field == "rlo" ? offset : 0 };
            point.Values.Add(new S7CommPlusTisValueModel { NetworkId = "N", Uid = null, Pin = null, DataType = "Bool", ByteLength = length,
                ValueOffset = field == "value" ? offset : 0, ValidityOffset = 1, ValidCountOffset = field == "count" ? offset : 2, InvertBool = true });
            model.WatchPoints.Add(point); var bytes = new byte[] { 128, 1, 2, 3, 4, 5, 6, 7 }.Take(payloadLength).ToArray();
            object output = null; var error = Run(() => output = S7CommPlusTisResultParser.Parse(bytes, model).Select(Point).ToArray());
            yield return new { kind = "tisModelParser", field, offset, length, payloadLength, output, error };
        }
        foreach (var type in new string[] { null, "", "\u0085", "\uFEFF", "Bool", "BOOL", "Boolean", "xBOOLx", "{&QUOT;PLC&QUOT; Boolean}", "bo\u200bol", "DInt" })
        foreach (var invert in new[] { false, true }) {
            var model = new S7CommPlusTisResultModel(); var point = new S7CommPlusTisWatchPointModel();
            point.Values.Add(new S7CommPlusTisValueModel { DataType = type, ValueOffset = 0, ByteLength = 1, InvertBool = invert });
            model.WatchPoints.Add(point);
            yield return new { kind = "tisModelBool", type, invert, output = S7CommPlusTisResultParser.Parse(new byte[] { 1 }, model).Select(Point).ToArray() };
        }
        foreach (var trace in new[] { false, true }) {
            var serviceType = trace ? typeof(S7CommPlusTisTraceSubscriptionService) : typeof(S7CommPlusTisWatchSubscriptionService);
            var extract = serviceType.GetMethod("ExtractBlob", BindingFlags.Static | BindingFlags.NonPublic);
            foreach (var mode in new[] { "null", "wrong", "scalarNull", "scalarEmpty", "scalar", "sparseNull", "sparseEmpty", "sparse" }) {
                var bytes = new byte[] { 0xaa, 0xbb };
                PValue input = mode switch {
                    "wrong" => new ValueBool(true), "scalarNull" => new ValueBlob(0, null), "scalarEmpty" => new ValueBlob(0, Array.Empty<byte>()),
                    "scalar" => new ValueBlob(0, bytes), "sparseNull" => new ValueBlobSparseArray(null),
                    "sparseEmpty" => new ValueBlobSparseArray(new Dictionary<uint, BlobEntry>()),
                    "sparse" => new ValueBlobSparseArray(new Dictionary<uint, BlobEntry> {
                        [uint.MaxValue] = new BlobEntry { value = new byte[] { 99 } }, [7] = new BlobEntry { value = bytes },
                        [1] = new BlobEntry { value = null }, [3] = new BlobEntry { value = Array.Empty<byte>() }
                    }), _ => null
                };
                byte[] result = null; var error = Run(() => result = (byte[])extract.Invoke(null, new object[] { input }));
                object output = result == null ? null : new {
                    hex = Convert.ToHexString(result).ToLowerInvariant(), sharedEmpty = ReferenceEquals(result, Array.Empty<byte>()),
                    retainedPayload = mode == "scalar" ? ReferenceEquals(result, ((ValueBlob)input).GetValue())
                        : mode == "sparse" ? ReferenceEquals(result, ((ValueBlobSparseArray)input).GetValue()[7].value) : false
                };
                yield return new { kind = "tisModelExtractBlob", trace, mode, output, error };
            }
            foreach (var name in new string[] { null, "", "\u0085", "Watch測試" }) {
                var session = new TisTraceParity.Session(); var service = Activator.CreateInstance(serviceType, session);
                var stateType = serviceType.GetNestedType(trace ? "TraceState" : "TisWatchState", BindingFlags.NonPublic);
                var state = Activator.CreateInstance(stateType); stateType.GetProperty("JobObjectId").SetValue(state, 100u);
                var result = (int)serviceType.GetMethod("CreateSubscription", BindingFlags.Instance | BindingFlags.NonPublic).Invoke(service, new object[] { name, state });
                yield return new { kind = "tisModelSubscriptionName", trace, name, result, hex = session.Hex, disconnections = session.Disconnections };
            }
        }
    }
}
