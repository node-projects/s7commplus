using S7CommPlusDriver;

internal static class BasicRequestParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var sample in new uint[] { 0, 1, 127, 128, 16383, 16384, 0x80000000, uint.MaxValue })
        foreach (var integrity in new[] { false, true })
        foreach (var version in new byte[] { 1, 2, 3 })
        {
            var sequence = unchecked((ushort)sample);
            foreach (IS7pRequest request in new IS7pRequest[] {
                new InitSslRequest(version, sequence, sample),
                new DeleteObjectRequest(version) { DeleteObjectId = sample },
                new GetVariableRequest(version) { InObjectId = sample, Address = sample, TransportFlags = 0x74 },
                new GetVarSubstreamedRequest(version) { InObjectId = sample, Address = unchecked((ushort)sample), TransportFlags = 0x74 },
                new GetVarSubstreamedRequest(version) { InObjectId = sample, Address = unchecked((ushort)sample), TransportFlags = 0x74, UseOldFirmwareV2IntegrityFraming = true },
                new SetVariableRequest(version) { InObjectId = sample, Address = sample, Value = new ValueDInt(unchecked((int)sample)), TransportFlags = 0x74 }
            }) {
                request.SessionId = sample; request.SequenceNumber = sequence;
                request.IntegrityId = sample; request.WithIntegrityId = integrity;
                using var stream = new MemoryStream();
                var length = request.Serialize(stream);
                yield return new { kind = "basicRequest", input = request.GetType().Name, sample, sequence, version, integrity,
                    oldFraming = request is GetVarSubstreamedRequest streamed && streamed.UseOldFirmwareV2IntegrityFraming,
                    hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), length,
                    diagnostic = request.ToString().Replace("\r\n", "\n") };
            }
        }
    }
}
