using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class ProtocolRequestsParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "explore", "getVariable", "getVarSubstreamed", "setVariable", "setCredit", "setMulti", "invalidVariable", "invalidCredit", "invalidMulti", "notification", "activeAlarms" })
        foreach (var sendResult in new[] { 17, 29 })
        {
            var session = new Session { Result = sendResult };
            var requests = new S7CommPlusProtocolRequests(session);
            int result = operation switch {
                "activeAlarms" => new S7CommPlusAlarmBrowseService(session).GetActiveAlarms(out _, 1031, null),
                "explore" => requests.Explore(123, new uint[] { 1, 255 }, out _, 2, 1),
                "getVariable" => requests.GetVariable(123, 456, out _),
                "getVarSubstreamed" => requests.GetVarSubstreamed(123, 456, out _),
                "setVariable" => requests.SetVariable(123, 456, new ValueInt(-17)),
                "setCredit" => requests.SetSubscriptionCreditLimit(123, -1),
                "setMulti" => requests.SetMultiVariablesRaw(123, new uint[] { 1, 255 }, new PValue[] { new ValueInt(-17) }),
                "invalidVariable" => requests.SetVariable(0, 456, new ValueInt(-17)),
                "invalidCredit" => requests.SetSubscriptionCreditLimit(0, -1),
                "invalidMulti" => requests.SetMultiVariablesRaw(123, new uint[] { 1 }, Array.Empty<PValue>()),
                _ => requests.WaitNotification(123, 456, out _)
            };
            yield return new { kind = "protocolRequests", operation, sendResult, result, session.Route, session.Hex, session.Subscription, session.Timeout };
        }
    }
    private sealed class Session : IS7CommPlusProtocolSession
    {
        public bool IsPlaintextSession => false;
        public int Result;
        public string Route = "none", Hex = "";
        public uint Subscription;
        public int Timeout;
        public int LastError { get; set; }
        public int ReadTimeout => 5000;
        public uint SessionId => 0x12345678;
        public uint SessionId2 => 0;
        public MemoryStream ReceivedPdu => throw new Exception("Failed send must not read PDU");
        private int Capture(IS7pRequest request, string route) { Route = route; using var stream = new MemoryStream(); request.Serialize(stream); Hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); return Result; }
        public int SendFunction(IS7pRequest request) => Capture(request, "send");
        public int SendFunctionAndWait(IS7pRequest request) => Capture(request, "wait");
        public void WaitForPdu(int timeoutMilliseconds) => throw new NotImplementedException();
        public int WaitForNotification(uint subscriptionObjectId, int timeoutMilliseconds, out Notification notification) { Route = "notification"; Subscription = subscriptionObjectId; Timeout = timeoutMilliseconds; notification = null; return Result; }
        public int CheckResponse(IS7pRequest request, IS7pResponse response) => throw new Exception("Failed send must not check response");
        public int DeleteObject(uint objectId) => throw new NotImplementedException();
        public void DisconnectTransport() => throw new NotImplementedException();
        public void ClearSessionIds() => throw new NotImplementedException();
    }
}
