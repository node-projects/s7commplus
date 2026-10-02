using System.Text;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmTextsParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var requested in new[] { 1031, 1033, 0xa09c, 999 })
        {
            var entries = new Dictionary<uint, ValueBlobSparseArray.BlobEntry>();
            foreach (uint language in new uint[] { 1033, 0xa09c, 1031 })
            for (uint text = 1; text <= 12; text++) entries.Add((language << 16) | text,
                new ValueBlobSparseArray.BlobEntry { value = text == 3 ? new byte[] { 0xef, 0xbb, 0xbf, 0xff } : Encoding.UTF8.GetBytes($"{language}/{text} Grüße @1%04d@\\nend") });
            var blob = new ValueBlobSparseArray(entries);
            var all = S7CommPlusAlarmTexts.FromNotificationBlobAllLanguages(blob);
            var selected = S7CommPlusAlarmTexts.FromNotificationBlob(blob, requested);
            var before = selected.ToString().Replace("\r\n", "\n");
            var values = new S7CommPlusAlarmAssociatedValues(); values.SD_1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_INT); values.SD_1.SetInt(-17);
            selected.ApplyAssociatedValues(values);
            yield return new { kind = "alarmTexts", requested, keys = all.Keys.ToArray(), first = S7CommPlusAlarmTexts.FirstOrEmpty(all).LanguageId,
                before, after = selected.ToString().Replace("\r\n", "\n"), selected.UnknownValue1, selected.UnknownValue2 };
        }
    }
}
