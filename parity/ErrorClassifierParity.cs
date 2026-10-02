using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class ErrorClassifierParity
{
    internal static IEnumerable<object> Generate()
    {
        var codes = typeof(S7Consts).GetFields(BindingFlags.Public | BindingFlags.Static)
            .Where(f => f.Name.StartsWith("err") && f.IsLiteral).Select(f => (int)f.GetRawConstantValue())
            .Concat(new[] { 0, -1, int.MinValue, int.MaxValue, 0x2ffff, 0x3000a, 0x3000f, 0x30013 }).Distinct();
        foreach (var code in codes)
        foreach (var operation in new[] { null, "Read", "Legitimate", "legitimate", "CreateTisWatchSubscription (create TIS watch job)", "CreateTisWatchSubscription", "create TIS watch job" })
        foreach (var detail in new[] { null, "", "  detail \r\n", "\u0085", "\ufeff" })
        {
            var error = S7CommPlusErrorClassifier.CreateException(operation, "plc:102", code, detail);
            yield return new { kind = "errorClassifier", code, operation, detail, text = S7Client.ErrorText(code),
                transient = S7CommPlusErrorClassifier.IsTransient(code), closed = S7CommPlusErrorClassifier.IsConnectionDefinitelyClosed(code),
                className = error.GetType().Name, message = error.Message, exceptionOperation = error.Operation, error.Endpoint, error.ErrorCode, error.IsTransient };
        }
    }
}
