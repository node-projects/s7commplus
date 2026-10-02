using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmStateChangeParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var timestamp in new ulong[] { 0, 99, 100, 1000000001, ulong.MaxValue })
        foreach (uint subtype in new uint[] { 0, Ids.DAI_Coming, Ids.DAI_Going, uint.MaxValue })
        {
            var value = new ValueStruct(0);
            value.AddStructElement(Ids.AS_CGS_AllStatesInfo, new ValueUSInt(255));
            value.AddStructElement(Ids.AS_CGS_Timestamp, new ValueTimestamp(timestamp));
            value.AddStructElement(Ids.AS_CGS_AssociatedValues, new ValueBlobArray(new[] { new ValueBlob(0, Array.Empty<byte>()), new ValueBlob(Ids.TI_INT, new byte[] { 0xff, 0xfe }) }));
            value.AddStructElement(Ids.AS_CGS_AckTimestamp, new ValueTimestamp(ulong.MaxValue - timestamp));
            var change = S7CommPlusAlarmStateChange.FromValueStruct(value);
            var initialSubtype = change.SubtypeId; change.SubtypeId = subtype;
            yield return new { kind = "alarmStateChange", timestamp = timestamp.ToString(), ack = (ulong.MaxValue - timestamp).ToString(), subtype, initialSubtype,
                ticks = change.Timestamp.Ticks.ToString(), ackTicks = change.AckTimestamp.Ticks.ToString(), states = change.AllStatesInfo,
                associated = change.AssociatedValues.GetValue(1).GetSignedInteger().ToString(), diagnostic = change.ToString().Replace("\r\n", "\n") };
        }
    }
}
