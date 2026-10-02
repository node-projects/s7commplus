using System.Globalization;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmSubstitutionParity
{
    internal static IEnumerable<object> Generate()
    {
        var texts = new List<string> { null, "", "plain", "bad @x%d@ good @1%d@ absent @9%d@", "@1%t#missing@ @1%d@", "@1%t#nested@", "@1%t#cycle@", "@1%t#empty@", "@1%t#nested@@2%s@" };
        foreach (var type in new[] { "", "B", "Y", "W", "I", "D", "R", "O", "T" })
        foreach (var format in new[] { "d", "u", "x", "b", "s", ".2f", "08.2f" }) texts.Add("before @1" + type + "%" + format + "@ after @2%08s@");
        foreach (var packed in new[] { false, true })
        foreach (var text in texts)
        {
            var values = new S7CommPlusAlarmAssociatedValues();
            if (packed) values = S7CommPlusAlarmAssociatedValues.FromValueBlob(new ValueBlobArray(new[] { new ValueBlob(0, Array.Empty<byte>()), new ValueBlob(0, Convert.FromHexString("ffffffff3fc00000")) }));
            else { values.SD_1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_DINT); values.SD_1.SetInt(-17); values.SD_2 = new S7CommPlusAlarmAssociatedValue(Ids.TI_STRING); values.SD_2.SetString("Grüße"); }
            var calls = new List<object>();
            string Resolve(string name, long value, int language) { calls.Add(new { name, value = value.ToString(), language }); return name switch { "nested" => "Value @1%04d@", "cycle" => "@1%t#cycle@", "empty" => "", _ => null }; }
            var result = S7CommPlusAlarmTextFormatter.Format(text, values, 127, Resolve);
            yield return new { kind = "alarmSubstitution", text, packed, result, calls };
        }
    }
}
