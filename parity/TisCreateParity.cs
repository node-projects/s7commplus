using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class TisCreateParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var flavor in new[] { "watch", "trace", "continuing" })
        foreach (var mode in new[] { "null", "jobIo", "jobRejectedIds", "jobRejectedEmpty", "jobEmpty", "jobZero",
            "subIo", "subRejected", "subEmpty", "subNoRef", "subZeroRef", "subZero", "enableIo", "enableResponseError", "extraIds", "success" })
        {
            var session = new TisTraceParity.Session { CheckResult = mode == "enableResponseError" ? 44 : 0 };
            session.DeleteResults[100] = 90; session.DeleteResults[200] = 91;
            var replies = new List<object>(); var creates = 0;
            session.OnRequest = request => {
                var result = 0; MemoryStream response = null;
                if (request is CreateObjectRequest) {
                    var job = creates++ == 0;
                    if ((job && mode == "jobIo") || (!job && mode == "subIo")) result = job ? 55 : 66;
                    else {
                        var code = job && mode.StartsWith("jobRejected") ? ulong.MaxValue : !job && mode == "subRejected" ? 1UL : 0UL;
                        var ids = job ? mode == "jobEmpty" || mode == "jobRejectedEmpty" ? Array.Empty<uint>() : new uint[] { mode == "jobZero" ? 0u : 100u }
                            : mode == "subEmpty" ? Array.Empty<uint>() : mode == "subNoRef" ? new uint[] { 200 }
                            : mode == "extraIds" ? new uint[] { 200, 201, 202 } : new uint[] { mode == "subZero" ? 0u : 200u, mode == "subZeroRef" ? 0u : 201u };
                        response = Response(Functioncode.CreateObject, code, ids); session.Reply = response;
                    }
                } else if (request is SetMultiVariablesRequest || request is SetVariableRequest) {
                    if (mode == "enableIo") result = 77;
                    else { response = Response((ushort)(request is SetVariableRequest ? Functioncode.SetVariable : Functioncode.SetMultiVariables), mode == "enableResponseError" ? 1UL : 0UL, null); session.Reply = response; }
                } else result = 88;
                replies.Add(new { result, hex = response == null ? null : Convert.ToHexString(response.ToArray()).ToLowerInvariant() });
                return result;
            };
            object service = flavor == "watch" ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
            object requestModel = flavor == "watch" ? new S7CommPlusTisWatchRequest {
                RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 }, JobName = "Job測試"
            } : new S7CommPlusTisTraceRequest {
                RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 }, InterpretationBlob = new byte[] { 4, 5 },
                ClientData = new byte[] { 6 }, LargeBufferSizeUsed = 4096, UseContinuingJob = flavor == "continuing", JobName = "Job測試"
            };
            var arguments = flavor == "watch" ? new object[] { mode == "null" ? null : requestModel, 0u } : new object[] { mode == "null" ? null : requestModel, 0u, 0u };
            var resultCode = (int)service.GetType().GetMethod("Create").Invoke(service, arguments);
            var subscriptions = (IDictionary)service.GetType().GetField("_subscriptions", BindingFlags.NonPublic | BindingFlags.Instance).GetValue(service);
            yield return new { kind = "tisServiceCreate", flavor, mode, result = resultCode, id = (uint)arguments[^1],
                stage = (string)requestModel.GetType().GetProperty("LastLifecycleStage").GetValue(requestModel),
                diagnostic = (string)service.GetType().GetProperty("LastDiagnostic").GetValue(service),
                remaining = subscriptions.Count, disconnections = session.Disconnections, calls = session.Calls, replies, checkResult = session.CheckResult };
        }
    }
    internal static MemoryStream Response(ushort function, ulong code, uint[] ids)
    {
        var stream = new MemoryStream();
        S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, Opcode.Response); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeUInt16(stream, function); S7p.EncodeUInt16(stream, 0); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeByte(stream, 0x34); S7p.EncodeUInt64Vlq(stream, code);
        if (ids != null) {
            S7p.EncodeByte(stream, (byte)ids.Length); foreach (var id in ids) S7p.EncodeUInt32Vlq(stream, id);
            new PObject(42, 43, 0).Serialize(stream); S7p.EncodeUInt32(stream, 0);
        } else { S7p.EncodeUInt32Vlq(stream, 0); S7p.EncodeUInt32Vlq(stream, 0); }
        stream.Position = 0; return stream;
    }
}
