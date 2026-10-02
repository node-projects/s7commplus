using System.Reflection;
using System.Text;
using S7CommPlusDriver;

internal static class AlarmTextTableParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var includeAlarm in new[] { false, true }) {
            using var t1 = new MemoryStream(); using var t2 = new MemoryStream(); using var t3 = new MemoryStream(); using var strings = new MemoryStream();
            var w1 = new BinaryWriter(t1); var w2 = new BinaryWriter(t2); var w3 = new BinaryWriter(t3); var ws = new BinaryWriter(strings);
            w1.Write(new byte[16]); w1.Write(1u); w1.Write(0xfedcba98u); w1.Write(0u);
            w2.Write(2u); w2.Write((ushort)42); w2.Write(0u); w2.Write((ushort)99); w2.Write(uint.MaxValue); // Unknown alarm must skip invalid table offset.
            w3.Write(13u);
            for (byte i = 0; i < 13; i++) {
                w3.Write(i == 12 ? (byte)255 : i); w3.Write((uint)strings.Position);
                if (i == 12) { ws.Write((ushort)0xabcd); ws.Write((ushort)65535); }
                else { var bytes = Encoding.UTF8.GetBytes($"Text {i} Grüße"); ws.Write((ushort)bytes.Length); ws.Write(bytes); }
            }
            var alarm = new AlarmData(0xfedcba98) { MultipleStai = new S7CommPlusDriver.Alarming.S7CommPlusConfiguredAlarmInfo { Alid = 42, HmiInfo = new S7CommPlusDriver.Alarming.S7CommPlusAlarmHmiInfo(), Lids = Array.Empty<uint>() } };
            var alarms = new Dictionary<ulong, AlarmData>(); if (includeAlarm) alarms.Add(alarm.GetCpuAlarmId(), alarm);
            var method = typeof(S7CommPlusAlarmBrowseService).GetMethod("GetTexts", BindingFlags.NonPublic | BindingFlags.Instance);
            method.Invoke(new S7CommPlusAlarmBrowseService(null), new object[] { t1.ToArray(), t2.ToArray(), t3.ToArray(), strings.ToArray(), alarms, 1031 });
            yield return new { kind = "alarmTextTables", includeAlarm, tables = new[] { t1, t2, t3, strings }.Select(s => Convert.ToHexString(s.ToArray()).ToLowerInvariant()).ToArray(),
                diagnostic = alarm.ToString().Replace("\r\n", "\n"), language = alarm.AlText.LanguageId, id = alarm.GetCpuAlarmId().ToString() };
        }
    }
}
