using System.Globalization;
using System.Reflection;
using S7CommPlusDriver.Alarming;

internal static class AlarmFloatFormatParity
{
    internal static IEnumerable<object> Generate()
    {
        var method = typeof(S7CommPlusAlarmTextFormatter).GetMethod("FormatFloatingPoint", BindingFlags.NonPublic | BindingFlags.Static);
        foreach (var name in new[] { "", "de-DE", "ar-SA" })
        foreach (var value in new[] { double.NaN, double.PositiveInfinity, double.NegativeInfinity, -0d, 0d, -1d, 1d, 2.5, -2.5, 1.005, 0.00001, -0.00001, 1e12, 1e13, 1e17, double.Epsilon, double.MaxValue })
        foreach (var precision in new[] { 0, 2, 6, 16 })
        foreach (var width in new[] { 0, 8 })
        foreach (var pad in new[] { ' ', '0' }) {
            var culture = CultureInfo.GetCultureInfo(name); var f = culture.NumberFormat;
            string result = null; bool threw = false;
            try { result = (string)method.Invoke(null, new object[] { value, (int?)precision, width, pad, culture }); }
            catch (TargetInvocationException e) when (e.InnerException is ArgumentOutOfRangeException) { threw = true; }
            yield return new { kind = "alarmFloatFormat", value = BitConverter.DoubleToInt64Bits(value).ToString(), precision, width, pad = pad.ToString(), result, threw,
                culture = new { decimalSeparator = f.NumberDecimalSeparator, negativeSign = f.NegativeSign, positiveSign = f.PositiveSign, nanSymbol = f.NaNSymbol, positiveInfinitySymbol = f.PositiveInfinitySymbol, negativeInfinitySymbol = f.NegativeInfinitySymbol } };
        }
    }
}
