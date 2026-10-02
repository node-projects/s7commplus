using System.Globalization;
using System.Reflection;
using S7CommPlusDriver;

internal static class UtilsParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var length in new[] { 0, 1, 7, 8, 9, 16, 17, 32 })
        foreach (var width in new[] { 1, 8, 9, 16, 17 })
        {
            var bytes = Enumerable.Range(0, length).Select(n => (byte)(n * 19)).ToArray();
            yield return new { kind = "utilsHexDump", hex = Convert.ToHexString(bytes).ToLowerInvariant(), width,
                result = Utils.HexDump(bytes, width).Replace("\r\n", "\n") };
        }
        foreach (var pattern in new[] { 0, 1, 2 })
        foreach (var pos in new uint[] { 0, 1, 3, 8 })
        foreach (var name in new[] { "GetUInt8", "GetUInt16LE", "GetUInt16", "GetInt16", "GetUInt32LE", "GetUInt32", "GetInt32", "GetFloat", "GetDouble" })
        {
            var bytes = Enumerable.Range(0, 32).Select(n => pattern == 0 ? (byte)0 : pattern == 1 ? (byte)255 : (byte)(n * 31)).ToArray();
            var value = typeof(Utils).GetMethod(name, BindingFlags.Public | BindingFlags.Static)!.Invoke(null, new object[] { bytes, pos });
            var result = value is float single ? single.ToString("R", CultureInfo.InvariantCulture)
                : value is double number ? number.ToString("R", CultureInfo.InvariantCulture) : Convert.ToString(value, CultureInfo.InvariantCulture);
            yield return new { kind = "utilsReader", name, pos, hex = Convert.ToHexString(bytes).ToLowerInvariant(), result };
        }
        foreach (var value in new ulong[] { 0, 1, 99, 100, 10001, 1234567890123456789, ulong.MaxValue })
            yield return new { kind = "utilsTimestamp", value = value.ToString(), ticks = Utils.DtFromValueTimestamp(value).Ticks.ToString() };
        foreach (var hex in new[] { "", "41c3a942", "eda080", "f09f9480", "f0808080", "fffe", "e282" })
        {
            var bytes = Convert.FromHexString(hex);
            yield return new { kind = "utilsUtf8", hex, result = Utils.GetUtfString(bytes, 0, (uint)bytes.Length) };
        }
    }
}
