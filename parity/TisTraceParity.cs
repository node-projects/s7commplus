using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
internal static class TisTraceParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var continuing in new[] { false, true })
        foreach (var clientData in new byte[][] { null, Array.Empty<byte>(), new byte[] { 4, 5 } })
        {
            var session = new Session(); var service = new S7CommPlusTisTraceSubscriptionService(session);
            var request = new S7CommPlusTisTraceRequest { RequestBlob = new byte[] { 1, 2 }, TriggerBlob = new byte[] { 3 },
                InterpretationBlob = new byte[] { 6, 7 }, ClientData = clientData, UseContinuingJob = continuing, LargeBufferSizeUsed = 4096, JobName = "Trace測試" };
            var result = service.Create(request, out _, out var id);
            yield return new { kind = "tisTraceCreate", continuing, clientData = clientData?.Select(b => (int)b).ToArray(), result, id,
                hex = session.Hex, disconnections = session.Disconnections, stage = request.LastLifecycleStage };
        }
        {
            var session = new Session(); var service = new S7CommPlusTisTraceSubscriptionService(session);
            var stateType = typeof(S7CommPlusTisTraceSubscriptionService).GetNestedType("TraceState", BindingFlags.NonPublic);
            var state = Activator.CreateInstance(stateType);
            stateType.GetProperty("JobObjectId").SetValue(state, 100u);
            var result = (int)typeof(S7CommPlusTisTraceSubscriptionService).GetMethod("CreateSubscription", BindingFlags.Instance | BindingFlags.NonPublic)
                .Invoke(service, new object[] { "Trace測試", state });
            yield return new { kind = "tisTraceSubscription", result, hex = session.Hex, disconnections = session.Disconnections };
        }
    }
    internal sealed class Session : IS7CommPlusProtocolSession
    {
        public bool IsPlaintextSession => false;
        public string Hex; public int Disconnections;
        public readonly List<string> Calls = new();
        public readonly Dictionary<uint, int> DeleteResults = new();
        public Func<IS7pRequest, int> OnRequest;
        public Func<uint, int> OnDelete;
        public Action OnWait;
        public MemoryStream Reply;
        public int? NotificationResult;
        public Notification Notification;
        public int? CheckResult;
        public Func<IS7pRequest, IS7pResponse, int> OnCheckResponse;
        public int LastError { get; set; }
        public int ReadTimeout => 5000;
        public uint SessionId => 1;
        public uint SessionId2 => 0x12345678;
        public MemoryStream ReceivedPdu => Reply ?? throw new Exception();
        public int SendFunction(IS7pRequest request) => SendFunctionAndWait(request);
        public int SendFunctionAndWait(IS7pRequest request) { using var stream = new MemoryStream(); request.Serialize(stream); Hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); Calls.Add("send:" + Hex); return OnRequest?.Invoke(request) ?? 17; }
        public void WaitForPdu(int timeoutMilliseconds) => throw new Exception();
        public int WaitForNotification(uint subscriptionObjectId, int timeoutMilliseconds, out Notification notification) {
            notification = Notification; if (NotificationResult == null) throw new Exception();
            Calls.Add($"wait:{subscriptionObjectId}:{timeoutMilliseconds}"); OnWait?.Invoke(); return NotificationResult.Value;
        }
        public int CheckResponse(IS7pRequest request, IS7pResponse response) => OnCheckResponse?.Invoke(request, response) ?? CheckResult ?? throw new Exception();
        public int DeleteObject(uint objectId) { Calls.Add("delete:" + objectId); return OnDelete?.Invoke(objectId) ?? (DeleteResults.TryGetValue(objectId, out var result) ? result : 0); }
        public void DisconnectTransport() { Disconnections++; Calls.Add("disconnect"); }
        public void ClearSessionIds() => throw new Exception();
    }
}
