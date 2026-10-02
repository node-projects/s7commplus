using System.Reflection;
using S7CommPlusDriver;

internal static class CpuMetadataParity
{
    internal static IEnumerable<object> Generate()
    {
        var type = typeof(S7CommPlusMetadataService);
        foreach (var raw in Enumerable.Range(2500, 200).Concat(new[] { (int)Ids.DB_Class_Rid, (int)Ids.FB_Class_Rid, (int)Ids.FC_Class_Rid, (int)Ids.OB_Class_Rid, (int)Ids.UDT_Class_Rid, 8440, 0, 65535 })) {
            var mapped = (S7CommPlusBlockType)type.GetMethod("GetBlockTypeFromClassId", BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, new object[] { (uint)raw });
            yield return new { kind = "blockTypeMap", raw, mapped = (int)mapped };
        }
        foreach (var method in new[] { "TryGetInt32", "TryGetInt64", "TryGetMilliseconds" })
        foreach (var raw in new[] { "-9223372036854775808", "9223372036854775808", "-2147483649", "2147483648", "-2.5", "-1.5", "0", "1.5", "2.5", "12345.678", "NaN", "Infinity", "-Infinity" }) {
            var number = double.Parse(raw, System.Globalization.CultureInfo.InvariantCulture);
            var args = new object[] { new ValueLReal(number), null };
            bool? success = null; string result = null; string error = null, message = null;
            try {
                success = (bool)type.GetMethod(method, BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, args);
                if (success == true) result = Convert.ToString(args[1], System.Globalization.CultureInfo.InvariantCulture);
            } catch (TargetInvocationException ex) { error = ex.InnerException.GetType().Name; message = ex.InnerException.Message; }
            yield return new { kind = "cpuConversion", method, raw, success, result, error, message };
        }
        for (int raw = -1; raw <= 45; raw++) {
            var mapped = (S7CommPlusCpuOperatingState)type.GetMethod("MapCpuOperatingState", BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, new object[] { raw });
            yield return new { kind = "cpuStateMap", raw, mapped = (int)mapped };
        }
        foreach (var total in new long[] { -1, 0, 100, long.MaxValue })
        foreach (var used in new long[] { -1, 0, 75, 200, long.MaxValue }) {
            var area = new S7CommPlusCpuMemoryArea(null, null, total, used);
            yield return new { kind = "cpuMemoryArea", total = total.ToString(), used = used.ToString(),
                totalBytes = area.TotalBytes.ToString(), usedBytes = area.UsedBytes.ToString(), freeBytes = area.FreeBytes.ToString(), area.UsedPercent, area.FreePercent };
        }
    }
}
