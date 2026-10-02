using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
internal static class TisWatchParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var field in new[] { "rlo", "value", "count" })
        foreach (var offset in new[] { -2, -1, 0, 1, 2, 3, 4, 5, 2147483645, 2147483646, 2147483647 })
        {
            var model = new S7CommPlusTisResultModel();
            var point = new S7CommPlusTisWatchPointModel { RloOffset = field == "rlo" ? offset : -1 };
            point.Values.Add(new S7CommPlusTisValueModel { DataType = "DInt", ByteLength = 4,
                ValueOffset = field == "value" ? offset : -1, ValidCountOffset = field == "count" ? offset : -1 });
            model.WatchPoints.Add(point);
            var bytes = new byte[] { 128, 1, 2, 3, 4, 5, 6, 7 };
            object output = null; var failed = false;
            try {
                var result = S7CommPlusTisResultParser.Parse(bytes, model)[0]; var value = result.Values[0];
                output = new { rlo = result.Rlo, rawRloWord = result.RawRloWord, executionCount = result.ExecutionCount,
                    raw = Convert.ToHexString(value.RawValue).ToLowerInvariant(), validCount = value.ValidCount, display = value.DisplayValue };
            } catch (ArgumentException) { failed = true; }
            yield return new { kind = "tisWatchParserOffset", field, offset, failed, output };
        }
        foreach (var name in new string[] { null, "", " ", "\t\r\n", "\u0085", "\u00a0", "\u1680", "\u2007", "\u2028", "\u202f", "\u3000", "\uFEFF", "\u200b", "  Watch測試  " })
        foreach (var mode in new[] { 0, 1, 2 })
        {
            var watch = new S7CommPlusTisWatchRequest {
                JobName = name, LastLifecycleStage = null,
                RequestBlob = mode == 0 ? null : mode == 1 ? Array.Empty<byte>() : new byte[] { 1, 2 },
                TriggerBlob = mode == 2 ? new byte[] { 3 } : Array.Empty<byte>(),
                ResultModel = mode == 0 ? null : new S7CommPlusTisResultModel()
            };
            if (watch.ResultModel != null) {
                var point = new S7CommPlusTisWatchPointModel { NetworkId = null, Uid = "U", Pin = null, RloOffset = 7 };
                point.Values.Add(new S7CommPlusTisValueModel { NetworkId = null, Uid = "V", Pin = null, DataType = null,
                    ValueOffset = 8, ByteLength = 4, ValidityOffset = 12, ValidCountOffset = 13, InvertBool = true });
                watch.ResultModel.WatchPoints.Add(point);
            }
            var cloned = watch.Clone();
            var validation = "none"; try { cloned.Validate(); } catch (ArgumentException ex) { validation = ex.ParamName; }
            if (watch.RequestBlob?.Length > 0) watch.RequestBlob[0] = 99;
            if (watch.TriggerBlob?.Length > 0) watch.TriggerBlob[0] = 99;
            if (watch.ResultModel != null) watch.ResultModel.WatchPoints[0].Values[0].ValueOffset = 99;
            yield return new { kind = "tisWatchClone", name, mode, jobName = cloned.JobName, stage = cloned.LastLifecycleStage,
                request = Convert.ToHexString(cloned.RequestBlob).ToLowerInvariant(), trigger = Convert.ToHexString(cloned.TriggerBlob).ToLowerInvariant(),
                validation, points = cloned.ResultModel.WatchPoints.Select(point => new { networkId = point.NetworkId, uid = point.Uid, pin = point.Pin,
                    rloOffset = point.RloOffset, values = point.Values.Select(value => new { networkId = value.NetworkId, uid = value.Uid, pin = value.Pin,
                        dataType = value.DataType, valueOffset = value.ValueOffset, byteLength = value.ByteLength,
                        validityOffset = value.ValidityOffset, validCountOffset = value.ValidCountOffset, invertBool = value.InvertBool }).ToArray() }).ToArray() };
            var trace = new S7CommPlusTisTraceRequest {
                JobName = name, LastLifecycleStage = null, RequestBlob = mode == 2 ? new byte[] { 1, 2 } : null,
                TriggerBlob = mode == 2 ? new byte[] { 3 } : null, InterpretationBlob = mode == 1 ? null : new byte[] { 4, 5 },
                ClientData = mode == 0 ? null : mode == 1 ? Array.Empty<byte>() : new byte[] { 6, 7 },
                LargeBufferSizeUsed = uint.MaxValue, UseContinuingJob = true
            };
            var traceClone = trace.Clone(); validation = "none";
            try { traceClone.Validate(); } catch (ArgumentException ex) { validation = ex.ParamName; }
            foreach (var bytes in new[] { trace.RequestBlob, trace.TriggerBlob, trace.InterpretationBlob, trace.ClientData })
                if (bytes?.Length > 0) bytes[0] = 99;
            yield return new { kind = "tisTraceClone", name, mode, jobName = traceClone.JobName, stage = traceClone.LastLifecycleStage, validation,
                request = Convert.ToHexString(traceClone.RequestBlob).ToLowerInvariant(), trigger = Convert.ToHexString(traceClone.TriggerBlob).ToLowerInvariant(),
                interpretation = Convert.ToHexString(traceClone.InterpretationBlob).ToLowerInvariant(), clientData = traceClone.ClientData == null ? null : Convert.ToHexString(traceClone.ClientData).ToLowerInvariant(),
                largeBufferSizeUsed = traceClone.LargeBufferSizeUsed, useContinuingJob = traceClone.UseContinuingJob };
        }
        foreach (var type in new[] { "Int", "int", "ınt", "ſInt", "SInt", "LDT", "{&QUOT;PLC&QUOT; DInt}", "\"Int\"\t", "\u0085", "\uFEFF", "Vendor:UDInt", "Unknown" })
        foreach (var hex in new[] { "", "ff", "8000", "ffffffff", "0000000000000000", "000000003b9aca01", "ffffffffffffffff", "010203040506070809" })
        {
            var result = new S7CommPlusTisValueResult(null, null, null, type, Convert.FromHexString(hex), null, null, null);
            yield return new { kind = "tisWatchDisplay", type, hex, display = result.DisplayValue };
        }
        {
            var session = new TisTraceParity.Session(); var service = new S7CommPlusTisWatchSubscriptionService(session);
            var request = new S7CommPlusTisWatchRequest { RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 }, JobName = "Watch測試" };
            var result = service.Create(request, out var id);
            yield return new { kind = "tisWatchCreate", result, id, hex = session.Hex, disconnections = session.Disconnections, stage = request.LastLifecycleStage };
            var stateType = typeof(S7CommPlusTisWatchSubscriptionService).GetNestedType("TisWatchState", System.Reflection.BindingFlags.NonPublic);
            var state = Activator.CreateInstance(stateType); stateType.GetProperty("JobObjectId").SetValue(state, 100u);
            result = (int)typeof(S7CommPlusTisWatchSubscriptionService).GetMethod("CreateSubscription", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)
                .Invoke(service, new object[] { "Watch測試", state });
            yield return new { kind = "tisWatchSubscription", result, hex = session.Hex, disconnections = session.Disconnections };
        }
        foreach (var type in new[] { "Bool", "", "Int", "UInt", "DInt", "UDInt", "LInt", "ULInt", "Byte", "USInt", "SInt", "LDT", "Real", "{&quot;PLC&quot; DInt}", "{\"Int\"}", "Vendor:UDInt", "\u0085", "\uFEFF" })
        foreach (var length in new[] { 0, 1, 2, 4, 8, 12 })
        foreach (var invert in new[] { false, true })
        {
            var model = new S7CommPlusTisResultModel();
            var point = new S7CommPlusTisWatchPointModel { NetworkId = "N", Uid = "U", Pin = "P", RloOffset = 0 };
            point.Values.Add(new S7CommPlusTisValueModel { NetworkId = "N", Uid = "V", Pin = "X", ValueOffset = 4,
                ByteLength = 8, DataType = type, ValidityOffset = 1, ValidCountOffset = 2, InvertBool = invert });
            model.WatchPoints.Add(point);
            var bytes = Enumerable.Repeat((byte)255, length).ToArray();
            var result = S7CommPlusTisResultParser.Parse(bytes, model)[0]; var value = result.Values[0];
            yield return new { kind = "tisWatchResult", type, length, invert, rlo = result.Rlo, rawRloWord = result.RawRloWord, executionCount = result.ExecutionCount,
                raw = Convert.ToHexString(value.RawValue).ToLowerInvariant(), boolValue = value.BoolValue, validity = value.Validity, validCount = value.ValidCount, display = value.DisplayValue };
        }
    }
}
