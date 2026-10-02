using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Legitimation;

internal static class PublicConstantsParity
{
    internal static IEnumerable<object> Generate()
    {
        var types = new[] { typeof(ProtocolVersion), typeof(AccessLevel), typeof(LegitimationType), typeof(PlcTagQC),
            typeof(SiemensOmsAsRole), typeof(SiemensOmsProtocolType), typeof(SiemensOmsProtectionLevel),
            typeof(SiemensOmsAlarmMessageType), typeof(SiemensOmsAlarmJobState), typeof(SiemensOmsAlarmEnableDisableResult),
            typeof(AlarmMessageType), typeof(AlarmEnableDisableResult) };
        foreach (var type in types)
        {
            var members = type.GetFields(BindingFlags.Public | BindingFlags.Static).Where(field => field.IsLiteral)
                .ToDictionary(field => field.Name, field => Convert.ToInt64(field.GetRawConstantValue()));
            yield return new { kind = "publicConstants", name = type.Name, members };
        }
        foreach (var value in new[] { int.MinValue, -1, 0, 1, 2, 3, 4, 5, 32769, int.MaxValue })
            yield return new { kind = "omsAlarmMessageTypeName", value, name = SiemensOmsEnumNames.AlarmMessageTypeName(value) };
    }
}
