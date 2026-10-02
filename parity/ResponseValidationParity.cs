using System.Reflection;
using S7CommPlusDriver;

internal static class ResponseValidationParity
{
    internal static IEnumerable<object> Generate()
    {
        var session = new S7CommPlusProtocolSession();
        var check = typeof(S7CommPlusProtocolSession).GetMethod("checkResponseWithIntegrity", BindingFlags.Instance | BindingFlags.NonPublic)!;
        foreach (var sequence in new ushort[] { 0, 1, 65535 })
        foreach (var integrity in new uint[] { 0, 1, uint.MaxValue })
        foreach (var mode in new[] { "match", "integrityMismatch", "sequenceMismatch", "null" })
        {
            var request = new GetMultiVariablesRequest(2) { SequenceNumber = sequence, IntegrityId = integrity };
            var response = mode == "null" ? null : new GetMultiVariablesResponse(2) {
                SequenceNumber = mode == "sequenceMismatch" ? unchecked((ushort)(sequence + 1)) : sequence,
                IntegrityId = unchecked((uint)sequence + integrity + (mode == "integrityMismatch" ? 1u : 0u))
            };
            yield return new { kind = "responseValidation", sequence, integrity, mode,
                responseSequence = response?.SequenceNumber, responseIntegrity = response?.IntegrityId,
                result = (int)check.Invoke(session, new object[] { request, response })! };
        }
    }
}
