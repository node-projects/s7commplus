using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class SymbolCrcParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var field in typeof(Softdatatype).GetFields(System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.Public))
        {
            if (!field.IsLiteral || field.FieldType != typeof(uint)) continue;
            var type = (uint)field.GetValue(null);
            foreach (var name in new[] { "flag", "TEST 3", "Grüße.世界😀", "" })
            {
                yield return new { kind = "symbolCrc", name, type, expected = S7CommPlusSymbolCrc.ComputeItemCrc(name, type) };
                foreach (var lowerBound in new[] { int.MinValue, -1, 0, 1, int.MaxValue })
                {
                    yield return new { kind = "arrayCrc", name, type, lowerBound, expected = S7CommPlusSymbolCrc.ComputeArrayItemCrc(name, type, lowerBound) };
                }
            }
        }
        var random = new Random(72103);
        for (var sample = 0; sample < 100; sample++)
        {
            var segments = new List<S7CommPlusSymbolCrc.PathSegment>();
            var inputs = new List<object>();
            for (var index = 0; index < sample % 10; index++)
            {
                var name = index % 2 == 0 ? $"Member {index}" : $"数组{index}";
                var type = (uint)random.Next(256);
                var isArray = random.Next(2) == 0;
                var lowerBound = random.Next(-10000, 10000);
                segments.Add(isArray ? S7CommPlusSymbolCrc.PathSegment.Array(name, type, lowerBound) : S7CommPlusSymbolCrc.PathSegment.Member(name, type));
                inputs.Add(new { name, type, isArray, lowerBound });
            }
            yield return new { kind = "pathCrc", segments = inputs, expected = S7CommPlusSymbolCrc.ComputeFromSegments(segments) };
        }
    }
}
