using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class ProtocolConstantsParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var type in new[] { typeof(S7CommPlusProtocolConstants), typeof(LegacyOmsConstants),
            typeof(SubscriptionFunctionClass), typeof(SubscriptionRouteMode), typeof(LegacyOmsSecurityType),
            typeof(LegacyServerSessionRole), typeof(LegacyOmsPublicKeyType), typeof(LegacyOmsPublicKeyFamily) })
        {
            var members = type.GetFields(BindingFlags.Public | BindingFlags.Static).Where(field => field.IsLiteral)
                .ToDictionary(field => field.Name, field => field.GetRawConstantValue());
            yield return new { kind = "protocolConstants", name = type.Name, isEnum = type.IsEnum, members };
        }
        foreach (var code in typeof(S7Consts).GetFields(BindingFlags.Public | BindingFlags.Static)
            .Where(field => field.Name.StartsWith("err") && field.IsLiteral).Select(field => (int)field.GetRawConstantValue()!)
            .Concat(new[] { 0, -1, int.MinValue, int.MaxValue, 0x3000a, 0x3000f, 0x30013 }).Distinct())
        {
            yield return new { kind = "netErrorName", code, text = S7CommPlusDriver.Net.Error.GetErrorText(code) };
        }
    }
}
