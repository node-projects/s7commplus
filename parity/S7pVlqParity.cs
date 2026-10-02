using System.Reflection;
using S7CommPlusDriver;

internal static class S7pVlqParity
{
    internal static IEnumerable<object> Generate()
    {
        var random = new Random(72103);
        foreach (var method in new[] { "DecodeUInt32Vlq", "DecodeInt32Vlq", "DecodeUInt64Vlq", "DecodeInt64Vlq" })
        foreach (var hex in new[] { "", "80", "ff", "80808080", "8080808080", "ffffffff7f", "ffffffffffffffffff", "8080808080808080", "808080808080808080", "ffffffffffffffffffff", "00ff", "7f00" }
            .Concat(Enumerable.Range(0, 200).Select(_ => { var bytes = new byte[random.Next(1, 11)]; random.NextBytes(bytes); return Convert.ToHexString(bytes).ToLowerInvariant(); })))
        {
            using var stream = new MemoryStream(Convert.FromHexString(hex));
            var args = new object[] { stream, null };
            int? length = null; string message = null, errorType = null;
            try { length = (int)typeof(S7p).GetMethod(method)!.Invoke(null, args)!; }
            catch (TargetInvocationException exception) { message = exception.InnerException!.Message; errorType = exception.InnerException.GetType().Name; }
            yield return new { kind = "s7pVlq", method, hex, length, value = length.HasValue ? args[1].ToString() : null,
                message, errorType, position = stream.Position };
        }
    }
}
