using System.Reflection;
using S7CommPlusDriver;

internal static class RequestCountersParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        var nextSequence = type.GetMethod("GetNextSequenceNumber", flags)!;
        var nextIntegrity = type.GetMethod("GetNextIntegrityId", flags)!;
        var functions = typeof(Functioncode).GetFields(BindingFlags.Static | BindingFlags.Public)
            .Where(field => field.IsLiteral).Select(field => Convert.ToUInt16(field.GetRawConstantValue()))
            .Append((ushort)0xffff).Distinct().OrderBy(code => code).ToArray();
        foreach (var initial in new[] {
            (Sequence: (ushort)0, Read: 0u, Write: 0u),
            (Sequence: (ushort)65534, Read: uint.MaxValue - 1, Write: 7u),
            (Sequence: (ushort)65535, Read: 7u, Write: uint.MaxValue - 1),
            (Sequence: (ushort)1, Read: uint.MaxValue, Write: uint.MaxValue)
        })
        {
            var session = new S7CommPlusProtocolSession();
            type.GetField("m_SequenceNumber", flags)!.SetValue(session, initial.Sequence);
            type.GetField("m_IntegrityId", flags)!.SetValue(session, initial.Read);
            type.GetField("m_IntegrityId_Set", flags)!.SetValue(session, initial.Write);
            var calls = new List<object>();
            foreach (var function in functions.Concat(functions))
                calls.Add(new { function, sequence = (ushort)nextSequence.Invoke(session, null)!,
                    integrity = (uint)nextIntegrity.Invoke(session, new object[] { function })! });
            yield return new { kind = "requestCounters", sequence = initial.Sequence, read = initial.Read, write = initial.Write, calls };
        }
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var withIntegrity in new[] { false, true })
        foreach (var legacyDigestActive in new[] { false, true })
        foreach (var sessionId in new[] { 0u, 0x80000001u })
        {
            var session = new S7CommPlusProtocolSession();
            type.GetField("m_client", flags)!.SetValue(session, new S7Client());
            type.GetField("m_SequenceNumber", flags)!.SetValue(session, ushort.MaxValue);
            type.GetField("m_IntegrityId", flags)!.SetValue(session, 17u);
            type.GetField("m_IntegrityId_Set", flags)!.SetValue(session, 31u);
            type.GetField("m_SessionId", flags)!.SetValue(session, sessionId);
            type.GetField("m_LegacyDigestActive", flags)!.SetValue(session, legacyDigestActive);
            var request = new GetVariableRequest(version) { WithIntegrityId = withIntegrity, IntegrityId = 99, InObjectId = 50, Address = 4196 };
            // The disconnected send still executes the actual C# request preparation
            // before reporting transport/digest failure. No network is opened here.
            type.GetMethod("SendS7plusFunctionObject", flags)!.Invoke(session, new object[] { request });
            using var stream = new MemoryStream(); request.Serialize(stream);
            yield return new { kind = "requestPreparation", version, withIntegrity, legacyDigestActive, sessionId,
                protocolVersion = request.ProtocolVersion, sequence = request.SequenceNumber, integrity = request.IntegrityId,
                effectiveSessionId = request.SessionId, hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant() };
        }
    }
}
