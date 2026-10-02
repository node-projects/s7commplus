using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class ConfiguredAlarmInfoParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (ushort syntax in new ushort[] { 256, 257, 258 })
        foreach (ushort count in new ushort[] { 0, 1, 4 })
        foreach (ushort declaredLength in new ushort[] { 0, 17, 65535 }) {
            using var stream = new MemoryStream();
            S7p.EncodeUInt16(stream, 65535); S7p.EncodeUInt16(stream, 256); S7p.EncodeUInt16(stream, 4); S7p.EncodeByte(stream, 1);
            S7p.EncodeUInt16(stream, declaredLength); S7p.EncodeUInt16(stream, syntax); S7p.EncodeUInt16(stream, 1); S7p.EncodeUInt32(stream, uint.MaxValue); S7p.EncodeByte(stream, 255);
            if (syntax >= 257) { S7p.EncodeByte(stream, 1); S7p.EncodeByte(stream, 2); S7p.EncodeByte(stream, 3); }
            if (syntax >= 258) { S7p.EncodeUInt16(stream, 0xabcd); S7p.EncodeByte(stream, 4); S7p.EncodeByte(stream, 5); S7p.EncodeByte(stream, 6); }
            S7p.EncodeUInt16(stream, count); for (uint i = 0; i < count; i++) S7p.EncodeUInt32(stream, uint.MaxValue - i);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); stream.Position = 0;
            var info = new S7CommPlusConfiguredAlarmInfo(); var consumed = info.Deserialize(stream);
            yield return new { kind = "configuredAlarmInfo", hex, consumed, info.Alid, info.AlarmDomain, info.MessageType, info.AlarmEnabled, info.HmiInfoLength, info.LidCount, info.Lids, diagnostic = info.ToString().Replace("\r\n", "\n") };
        }
    }
}
