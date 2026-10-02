using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmHmiInfoParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (ushort syntax in new ushort[] { 0, 256, 257, 258, 65535 })
        foreach (var seed in new[] { 0, 1, 127, 255 })
        {
            using var stream = new MemoryStream();
            S7p.EncodeUInt16(stream, syntax); S7p.EncodeUInt16(stream, (ushort)(seed * 257));
            S7p.EncodeUInt32(stream, (uint)seed * 0x01010101); S7p.EncodeByte(stream, (byte)seed);
            if (syntax >= 257) { S7p.EncodeByte(stream, (byte)seed); S7p.EncodeByte(stream, 128); S7p.EncodeByte(stream, 255); }
            if (syntax >= 258) { S7p.EncodeUInt16(stream, 0x1234); S7p.EncodeByte(stream, 1); S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, 3); }
            var bytes = stream.ToArray(); stream.Position = 0;
            var info = new S7CommPlusAlarmHmiInfo(); var consumed = info.Deserialize(stream);
            var blobInfo = S7CommPlusAlarmHmiInfo.FromValueBlob(new ValueBlob(0, bytes));
            yield return new { kind = "alarmHmiInfo", hex = Convert.ToHexString(bytes).ToLowerInvariant(), consumed,
                fields = new { info.SyntaxId, info.Version, info.ClientAlarmId, info.Priority, info.Reserved1, info.Reserved2, info.Reserved3, info.AlarmClass, info.Producer, info.GroupId, info.Flags },
                diagnostic = info.ToString().Replace("\r\n", "\n"), blobDiagnostic = blobInfo.ToString().Replace("\r\n", "\n") };
        }
    }
}
