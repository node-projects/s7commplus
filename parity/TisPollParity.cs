using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class TisPollParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "watch", "trace" })
        foreach (var mode in new[] { "blob", "empty", "wrong", "fallback", "fallbackEmpty", "failure", "largeOnly", "both", "noJob", "noReference" })
        foreach (var initialSequence in new uint[] { 0, uint.MaxValue })
        {
            var session = new TisTraceParity.Session { NotificationResult = 77, CheckResult = 0 };
            var replies = new List<object>();
            session.OnRequest = request => {
                var result = 0; MemoryStream response = null;
                if (request is SetVariableRequest) result = 88; // Poll recovery ignores failed credit renewal.
                else {
                    var streamed = request is GetVarSubstreamedRequest;
                    var address = streamed ? ((GetVarSubstreamedRequest)request).Address : ((GetVariableRequest)request).Address;
                    var large = address == Ids.TisTraceJob_LargeBuffer;
                    if (mode == "failure" || mode == "noJob" || (!streamed && (mode == "fallback" || mode == "fallbackEmpty"))) result = streamed ? 92 : 91;
                    else {
                        PValue value = mode == "wrong" ? new ValueInt(17) : new ValueBlob(0,
                            mode == "blob" || mode == "fallback" || mode == "both" || mode == "noReference" || (mode == "largeOnly" && large)
                                ? large ? new byte[] { 7, 8 } : new byte[] { 128, 0, 0, 3 } : Array.Empty<byte>());
                        response = Response(streamed, value); session.Reply = response;
                    }
                }
                replies.Add(new { result, hex = response == null ? null : Convert.ToHexString(response.ToArray()).ToLowerInvariant() });
                return result;
            };
            object service = name == "watch" ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
            var type = service.GetType(); var flags = BindingFlags.NonPublic | BindingFlags.Instance;
            var stateType = type.GetNestedType(name == "watch" ? "TisWatchState" : "TraceState", BindingFlags.NonPublic);
            var state = Activator.CreateInstance(stateType);
            var jobId = mode == "noJob" ? 0u : 100u; var referenceId = mode == "noReference" ? 0u : 201u;
            stateType.GetProperty("JobObjectId").SetValue(state, jobId);
            stateType.GetProperty("SubscriptionObjectId").SetValue(state, 200u);
            stateType.GetProperty("SubscriptionRefObjectId").SetValue(state, referenceId);
            stateType.GetProperty("PollSequenceNumber").SetValue(state, initialSequence);
            ((IDictionary)type.GetField("_subscriptions", flags).GetValue(service)).Add(200u, state);
            var rounds = new List<object>();
            for (var i = 0; i < 2; i++) {
                var arguments = new object[] { 200u, 50, null };
                var result = (int)type.GetMethod("WaitForNotifications").Invoke(service, arguments);
                var notifications = ((IEnumerable)arguments[2]).Cast<object>().Select(notification => {
                    var notificationType = notification.GetType();
                    return new { sequence = (uint)notificationType.GetProperty("SequenceNumber").GetValue(notification),
                        tick = (byte)notificationType.GetProperty("CreditTick").GetValue(notification),
                        jobEnabled = notificationType.GetProperty("JobEnabled").GetValue(notification),
                        credit = notificationType.GetProperty("NotificationCredit").GetValue(notification),
                        raw = Convert.ToHexString((byte[])notificationType.GetProperty("RawResult").GetValue(notification)).ToLowerInvariant(),
                        large = name == "trace" ? Convert.ToHexString((byte[])notificationType.GetProperty("RawLargeBuffer").GetValue(notification)).ToLowerInvariant() : null };
                }).ToArray();
                rounds.Add(new { result, diagnostic = (string)type.GetProperty("LastDiagnostic").GetValue(service), notifications });
            }
            yield return new { kind = "tisServicePoll", service = name, mode, initialSequence, jobId, referenceId, rounds, calls = session.Calls, replies,
                finalSequence = (uint)stateType.GetProperty("PollSequenceNumber").GetValue(state) };
        }
    }
    internal static MemoryStream Response(bool streamed, PValue value)
    {
        var stream = new MemoryStream();
        S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, Opcode.Response); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeUInt16(stream, (ushort)(streamed ? Functioncode.GetVarSubStreamed : Functioncode.GetVariable)); S7p.EncodeUInt16(stream, 0);
        S7p.EncodeUInt16(stream, 0); S7p.EncodeByte(stream, 0x34); S7p.EncodeUInt64Vlq(stream, 0);
        if (streamed) S7p.EncodeByte(stream, 0xff);
        value.Serialize(stream); S7p.EncodeUInt32Vlq(stream, 0); stream.Position = 0; return stream;
    }
}
