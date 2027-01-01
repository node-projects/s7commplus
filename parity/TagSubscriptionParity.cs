using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Internal;

internal static class TagSubscriptionParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var device in new[] { "1;6ES7 211-1AE40-0XB0 ;V4.7", "1;6ES7 214-1AG40-0XB0 ;V4.5",
            "1;6ES7 511-1AK01-0AB0;V2.9", "1;6ES7 512-1SM03-0AB0;V4.1", "1;6ES7 217-1AG90-0XB0 ;V4.9",
            "1;6AG1 214-1AG40-2XB0 ;V4.5", "1;6ES7 SIM-01200-VPLC;V4.7", null })
        foreach (var legacy in new[] { false, true })
        {
            var session = new Session();
            var version = new ValueStruct(Ids.ServerSessionVersion);
            if (device != null) version.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(device));
            new S7CommPlusAlarmSubscriptionService(session).Create(new uint[] { 1031 }, 10, out _, version, legacy);
            yield return new { kind = "alarmDevice", device, legacy, session.Hex };
        }
        foreach (short credit in new short[] { -1, 10, 255 })
        foreach (var languages in new uint[][] { null, Array.Empty<uint>(), new uint[] { 1031, 1033 }, new uint[] { uint.MaxValue } })
        {
            var session = new Session(); var service = new S7CommPlusAlarmSubscriptionService(session);
            for (var attempt = 0; attempt < 2; attempt++) {
                var result = service.Create(languages, credit, out var id);
                yield return new { kind = "alarmSubscriptionCreate", credit, languages, attempt, result, id, session.Hex, session.Disconnections, service.LastDiagnostic };
            }
        }
        foreach (short credit in new short[] { -1, 10, 255 })
        foreach (var count in new[] { 0, 1, 3 })
        {
            var session = new Session(); var service = new S7CommPlusTagSubscriptionService(session);
            var tags = Enumerable.Range(0, count).Select(i => (PlcTag)new PlcTagInt("tag" + i, new ItemAddress("8A0E0001.A.1.2.3.4.5"), 5)).ToList();
            for (var attempt = 0; attempt < 2; attempt++) {
                var result = service.Create(tags, 1000, credit, out var id, out _);
                yield return new { kind = "tagSubscriptionCreate", credit, count, attempt, result, id, session.Hex, session.Disconnections };
            }
        }
    }
    private sealed class Session : IS7CommPlusProtocolSession
    {
        public bool IsPlaintextSession => false;
        public string Hex;
        public int Disconnections;
        public int LastError { get; set; }
        public int ReadTimeout => 5000;
        public uint SessionId => 1;
        public uint SessionId2 => 0x12345678;
        public MemoryStream ReceivedPdu => throw new Exception();
        public int SendFunction(IS7pRequest request) => throw new Exception();
        public int SendFunctionAndWait(IS7pRequest request) { using var stream = new MemoryStream(); request.Serialize(stream); Hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); return 17; }
        public void WaitForPdu(int timeoutMilliseconds) => throw new Exception();
        public int WaitForNotification(uint subscriptionObjectId, int timeoutMilliseconds, out Notification notification) => throw new Exception();
        public int CheckResponse(IS7pRequest request, IS7pResponse response) => throw new Exception();
        public int DeleteObject(uint objectId) => throw new Exception();
        public void DisconnectTransport() { Disconnections++; }
        public void ClearSessionIds() => throw new Exception();
    }
}
