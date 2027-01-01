using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Internal;

internal static class SymbolResolutionParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_BOOL, Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, Softdatatype.S7COMMP_SOFTDATATYPE_DTL,
            Softdatatype.S7COMMP_SOFTDATATYPE_STRING, Softdatatype.S7COMMP_SOFTDATATYPE_DATEANDTIME, Softdatatype.S7COMMP_SOFTDATATYPE_DINT })
        foreach (var multidimensional in new[] { false, true })
        {
            var dimensions = multidimensional ? new[] { new S7CommPlusArrayDimension(-2, 2), new S7CommPlusArrayDimension(5, 5) }
                : new[] { new S7CommPlusArrayDimension(5, 5) };
            var variable = new VarInfo { Name = "DB.Values", AccessSequence = "8A0E0001.F", Softdatatype = datatype,
                ArrayElementCount = multidimensional ? 10u : 5u, ArrayDimensions = dimensions };
            var tag = S7CommPlusProtocolSession.CreateResolvedPlcTag(variable);
            var type = new PVartypeListElement { Softdatatype = datatype, OffsetInfoType = multidimensional
                ? new POffsetInfoType_ArrayMDim { ArrayElementCount = 10, MdimArrayElementCount = new uint[] { 5, 2, 0, 0, 0, 0 } }
                : new POffsetInfoType_Array1Dim { ArrayElementCount = 5 } };
            yield return new { kind = "aggregateAccessIds", datatype, multidimensional,
                ids = S7CommPlusProtocolSession.GetAggregateArrayElementAccessIds(type),
                aggregate = S7CommPlusProtocolSession.IsAggregatePrimitiveArray(type, ""),
                indexed = S7CommPlusProtocolSession.IsAggregatePrimitiveArray(type, "[5]") };
            yield return new { kind = "resolvedArray", datatype, multidimensional, className = tag?.GetType().Name,
                crc = tag?.Address.SymbolCrc, elements = tag?.AggregateElements.Select(element => new {
                    name = element.Name, className = element.GetType().Name, address = element.Address.GetAccessString(), crc = element.Address.SymbolCrc }).ToArray() };
            foreach (var indices in new[] { "5", "9", "4", "10", "+6", " 6 ", "2147483648", "-2,5", "-1,9", "-3,5", "-1,10", "-1,+6", "-1, 6", "", "1,2,3", "5.0" })
            {
                var resolved = S7CommPlusProtocolSession.TryCreateResolvedPrimitiveArrayElement(variable, "DB.Values[" + indices + "]", indices, out var element);
                yield return new { kind = "resolvedElement", datatype, multidimensional, indices, resolved,
                    className = element?.GetType().Name, address = element?.Address.GetAccessString(), crc = element?.Address.SymbolCrc };
            }
        }
    }
}
