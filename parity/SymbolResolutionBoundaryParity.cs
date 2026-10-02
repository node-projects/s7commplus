using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class SymbolResolutionBoundaryParity
{
    private static object Capture(string operation, object input, Func<object> action)
    {
        try { return new { kind = "symbolBoundary", operation, input, rejected = false, result = action(), errorType = (string)null }; }
        catch (Exception error) { return new { kind = "symbolBoundary", operation, input, rejected = true, result = (object)null, errorType = error.GetType().Name }; }
    }
    private static object Tag(PlcTag tag) => tag == null ? null : new {
        className = tag.GetType().Name, name = tag.Name, address = tag.Address.GetAccessString(), crc = tag.Address.SymbolCrc
    };
    internal static IEnumerable<object> Generate()
    {
        var whitespace = new[] { "", " ", "\t", "\n", "\r", "\v", "\f", "\u0085", "\u00a0", "\u1680", "\u2000", "\u2028", "\u202f", "\u3000", "\ufeff" };
        var indices = new List<string> { null, "", "5", "+5", "-0", "+0005", "5\0", "5\0\0", "5 \0", "5\0 ", "5\0x", "2147483648", "-2147483649", "５", "٥", "5.0", "5e0", "1,2" };
        indices.AddRange(whitespace.SelectMany(space => new[] { space + "5", "5" + space, space + "5" + space }));
        foreach (var indexText in indices.Distinct())
        {
            var input = new { requestedSymbol = "DB.Values[index]", indicesText = indexText, accessSequence = "8A0E0001.F", lowerBounds = new[] { 5 }, counts = new[] { 5u }, total = 5u, datatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT };
            yield return Capture("indexed", input, () => {
                var variable = new VarInfo { Name = "DB.Values", AccessSequence = input.accessSequence, Softdatatype = input.datatype,
                    ArrayElementCount = input.total, ArrayDimensions = new[] { new S7CommPlusArrayDimension(5, 5) } };
                var resolved = S7CommPlusProtocolSession.TryCreateResolvedPrimitiveArrayElement(variable, input.requestedSymbol, indexText, out var tag);
                return new { resolved, tag = Tag(tag) };
            });
        }
        foreach (var text in whitespace.Append(null))
        {
            foreach (var field in new[] { "name", "accessSequence" })
            {
                var input = new { name = field == "name" ? text : "DB.Value", accessSequence = field == "accessSequence" ? text : "8A0E0001.F" };
                yield return Capture("resolved", input, () => Tag(S7CommPlusProtocolSession.CreateResolvedPlcTag(new VarInfo {
                    Name = input.name, AccessSequence = input.accessSequence, Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT
                })));
            }
            foreach (var field in new[] { "requestedSymbol", "accessSequence" })
            {
                var input = new { requestedSymbol = field == "requestedSymbol" ? text : "DB.Values[5]", indicesText = "5",
                    accessSequence = field == "accessSequence" ? text : "8A0E0001.F", lowerBounds = new[] { 5 }, counts = new[] { 5u }, total = 5u, datatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT };
                yield return Capture("indexed", input, () => {
                    var variable = new VarInfo { AccessSequence = input.accessSequence, Softdatatype = input.datatype, ArrayElementCount = input.total,
                        ArrayDimensions = new[] { new S7CommPlusArrayDimension(5, 5) } };
                    var resolved = S7CommPlusProtocolSession.TryCreateResolvedPrimitiveArrayElement(variable, input.requestedSymbol, input.indicesText, out var tag);
                    return new { resolved, tag = Tag(tag) };
                });
            }
        }
        foreach (var shape in new[] { "null", "scalar", "one", "multi" })
        foreach (var count in new[] { 0u, 1u, 5u, 0x80000000u })
        {
            // Large counts only use the checked Int32 rejection path; never allocate a huge successful array.
            var input = new { shape, count };
            yield return Capture("ids", input, () => {
                var type = new PVartypeListElement { OffsetInfoType = shape switch {
                    "null" => null, "scalar" => new POffsetInfoType_Std(),
                    "one" => new POffsetInfoType_Array1Dim { ArrayElementCount = count },
                    _ => new POffsetInfoType_ArrayMDim { ArrayElementCount = count, MdimArrayElementCount = new[] { 3u, 2u, 0u, 9u, 0u, 0u } }
                } };
                return S7CommPlusProtocolSession.GetAggregateArrayElementAccessIds(type);
            });
        }
        foreach (var (lowerBounds, counts, indexText) in new[] {
            (new[] { int.MinValue }, new[] { uint.MaxValue }, "2147483646"),
            (new[] { int.MinValue }, new[] { uint.MaxValue }, "2147483647"),
            (new[] { 0, 0 }, new[] { 65536u, 65536u }, "0,0"),
            (new[] { -2, 5 }, new[] { 2u, 5u }, "-1,6\0"),
            (new[] { -2, 5 }, new[] { 2u, 5u }, "-1,\u00a06"),
            (new[] { -2, 5 }, new[] { 2u, 5u }, "-1, 6") })
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_DINT, Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, Softdatatype.S7COMMP_SOFTDATATYPE_DTL })
        {
            var input = new { requestedSymbol = "DB.Values[index]", indicesText = indexText, accessSequence = "8A0E0001.F", lowerBounds, counts, total = 1u, datatype };
            yield return Capture("indexed", input, () => {
                var variable = new VarInfo { AccessSequence = input.accessSequence, Softdatatype = datatype, ArrayElementCount = 1,
                    ArrayDimensions = lowerBounds.Zip(counts, (lower, count) => new S7CommPlusArrayDimension(lower, count)).ToArray() };
                var resolved = S7CommPlusProtocolSession.TryCreateResolvedPrimitiveArrayElement(variable, input.requestedSymbol, indexText, out var tag);
                return new { resolved, tag = Tag(tag) };
            });
        }
    }
}
