using System.Reflection;
using S7CommPlusDriver;

internal static class RequestBatchingParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Static | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        var create = type.GetMethod("CreateWriteRequestBatch", flags)!;
        var length = type.GetMethod("GetSerializedRequestLengthForBatching", flags)!;
        foreach (var size in new[] { 1, 120, 600 })
        foreach (var maxItems in new[] { 1, 3, 20 })
        foreach (var payloadLimit in new[] { 0, 91, 954, 987 })
        foreach (var startIndex in new[] { 0, 2 })
        {
            var addressStrings = Enumerable.Range(1, 6).Select(i => $"8A0E{i:X4}.1.7F.80.FFFFFFFF").ToArray();
            var addresses = addressStrings.Select(text => new ItemAddress(text)).ToArray();
            var values = Enumerable.Range(0, addresses.Length)
                .Select(i => (PValue)new ValueBlob(0, Enumerable.Range(0, size).Select(n => (byte)(n + i)).ToArray())).ToArray();
            var arguments = new object[] { addresses, values, startIndex, maxItems, payloadLimit, 0, false };
            var request = (SetMultiVariablesRequest)create.Invoke(null, arguments)!;
            var serializedLength = (long)length.Invoke(null, new object[] { request })!;
            using var stream = new MemoryStream(); request.Serialize(stream);
            yield return new { kind = "writeRequestBatch", size, maxItems, payloadLimit, startIndex,
                addresses = addressStrings, itemCount = (int)arguments[5], serializedLength,
                sessionId = request.SessionId, sequence = request.SequenceNumber, integrity = request.IntegrityId,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
        foreach (var count in new[] { 0, 1, 2, 3, 20, 128 })
        foreach (var integrity in new[] { true, false })
        {
            var addressStrings = Enumerable.Range(1, count).Select(i => $"8A0E{i:X4}.1.7F.80.FFFFFFFF").ToArray();
            var request = new GetMultiVariablesRequest(2) { SessionId = 42, SequenceNumber = 17, IntegrityId = 128, WithIntegrityId = integrity };
            request.AddressList.AddRange(addressStrings.Select(text => new ItemAddress(text)));
            var serializedLength = (long)length.Invoke(null, new object[] { request })!;
            using var stream = new MemoryStream(); request.Serialize(stream);
            yield return new { kind = "readRequestBatchLength", addresses = addressStrings, withIntegrity = integrity,
                serializedLength, sessionId = request.SessionId, sequence = request.SequenceNumber, integrity = request.IntegrityId,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
        foreach (var count in new[] { 1, 128, 8192 })
        foreach (var plaintext in new[] { true, false })
        {
            const string address = "8A0E0001.1.7F.80.FFFFFFFF";
            var addresses = Enumerable.Repeat(new ItemAddress(address), count).ToArray();
            var request = S7CommPlusProtocolSession.CreateReadRequestBatch(addresses, 0, count, out var itemCount, plaintext);
            yield return new { kind = "logicalReadBatch", count, plaintext, address, itemCount,
                serializedLength = (long)length.Invoke(null, new object[] { request })! };
        }
        foreach (var tpduSize in new[] { 0, 128, 256, 1024 })
        foreach (var legacy in new[] { false, true })
        foreach (var version in new byte[] { 1, 2, 3 })
        {
            const BindingFlags instance = BindingFlags.Instance | BindingFlags.NonPublic;
            var session = new S7CommPlusProtocolSession(); var client = new S7Client();
            typeof(S7Client).GetField("_PDULength", instance)!.SetValue(client, tpduSize);
            type.GetField("m_client", instance)!.SetValue(session, client);
            type.GetField("m_LegacyDigestActive", instance)!.SetValue(session, legacy);
            type.GetField("m_LegacySessionKey", instance)!.SetValue(session, new byte[24]);
            yield return new { kind = "singleFramePayloadLimit", tpduSize, legacy, version,
                limit = (int)type.GetMethod("GetSingleFramePayloadLimit", instance)!.Invoke(session, new object[] { version })! };
        }
        foreach (var tpduSize in new[] { 128, 256, 1024 })
        foreach (var extraBytes in new[] { 1, 33 })
        {
            const BindingFlags instance = BindingFlags.Instance | BindingFlags.NonPublic;
            var session = new S7CommPlusProtocolSession(); var client = new S7Client();
            typeof(S7Client).GetField("_PDULength", instance)!.SetValue(client, tpduSize);
            type.GetField("m_client", instance)!.SetValue(session, client);
            session.DebugEnableLegacyDigestForTests(new byte[24]);
            var limit = (int)type.GetMethod("GetSingleFramePayloadLimit", instance)!.Invoke(session, new object[] { (byte)3 })!;
            var size = limit + extraBytes;
            session.m_LastError = 123;
            var result = session.DebugSendLegacyPayloadForTests(new byte[size]);
            yield return new { kind = "legacyOversizedSend", tpduSize, size,
                result, lastError = session.m_LastError };
        }
    }
}
