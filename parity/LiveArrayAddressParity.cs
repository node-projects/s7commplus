using System.Reflection;
using System.Runtime.CompilerServices;
using S7CommPlusDriver;

internal static class LiveArrayAddressParity
{
    private delegate void Calculate(S7CommPlusProtocolSession session, ref string symbol, PVartypeListElement type, VarInfo info);
    internal static IEnumerable<object> Generate()
    {
        var session = (S7CommPlusProtocolSession)RuntimeHelpers.GetUninitializedObject(typeof(S7CommPlusProtocolSession));
        var one = typeof(S7CommPlusProtocolSession).GetMethod("calcAccessSeqFor1DimArray", BindingFlags.Instance | BindingFlags.NonPublic)!.CreateDelegate<Calculate>();
        var multi = typeof(S7CommPlusProtocolSession).GetMethod("calcAccessSeqForMDimArray", BindingFlags.Instance | BindingFlags.NonPublic)!.CreateDelegate<Calculate>();
        foreach (var relation in new[] { false, true })
        {
            foreach (var bounds in new (int lower, uint count)[] { (-2, 4), (0, 0), (int.MinValue, uint.MaxValue), (int.MaxValue, 4), (0, uint.MaxValue) })
            foreach (var symbol in new[] { "[-2]", "[0]", "[-0]", "[01]", "[2147483647]", "[-2147483648]", "[2147483648]", "[+1]", "[ 1]",
                "[١]", "[１]", "[𝟙]", "[1]Suffix", "[1].Next", "[1][2]", "[1,2]", "[]" })
            {
                POffsetInfoType offset = relation ? new POffsetInfoType_Struct1Dim { ArrayLowerBounds = bounds.lower, ArrayElementCount = bounds.count }
                    : new POffsetInfoType_Array1Dim { ArrayLowerBounds = bounds.lower, ArrayElementCount = bounds.count };
                yield return Observe(session, one, false, relation, symbol, bounds.lower, bounds.count, null, null, false, offset);
            }
            foreach (var dimensions in new (uint[] counts, int[] lower)[] {
                (new uint[] { 5, 2, 0, 0, 0, 0 }, new[] { 5, -2, 0, 0, 0, 0 }),
                (new uint[] { uint.MaxValue, 2, 0, 0, 0, 0 }, new[] { int.MinValue, 0, 0, 0, 0, 0 }),
                (new uint[] { 65536, 65536, 2, 0, 0, 0 }, new int[6]),
                (new uint[] { 2, 0, 3, 0, 0, 0 }, new int[6]),
                (new uint[6], new int[6]) })
            foreach (var boolean in new[] { false, true })
            foreach (var symbol in new[] { "[-1,9]", "[ -1, 6 ]", "[0,0]", "[0,-2147483648]", "[0,2147483647]", "[0,2147483648]",
                "[0,65535]", "[1,0,1]", "[0,0,0]", "[+1,0]", "[١,0]", "[１,0]", "[𝟙,0]", "[0]", "[0,  0]", "[0,0].Next", "[0,0][1]" })
            {
                POffsetInfoType offset = relation ? new POffsetInfoType_StructMDim { MdimArrayElementCount = dimensions.counts, MdimArrayLowerBounds = dimensions.lower }
                    : new POffsetInfoType_ArrayMDim { MdimArrayElementCount = dimensions.counts, MdimArrayLowerBounds = dimensions.lower };
                yield return Observe(session, multi, true, relation, symbol, 0, 0, dimensions.counts, dimensions.lower, boolean, offset);
            }
        }
    }
    private static object Observe(S7CommPlusProtocolSession session, Calculate calculate, bool multi, bool relation, string symbol,
        int lower, uint count, uint[]? counts, int[]? lowers, bool boolean, POffsetInfoType offset)
    {
        var info = new VarInfo { AccessSequence = "8A0E0001.2" };
        var type = new PVartypeListElement { OffsetInfoType = offset, Softdatatype = boolean ? Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL : Softdatatype.S7COMMP_SOFTDATATYPE_DINT };
        var remaining = symbol;
        string? error = null, diagnostic = null;
        try { calculate(session, ref remaining, type, info); }
        catch (Exception exception)
        {
            error = exception.GetType().Name;
            diagnostic = exception.Message.Replace("\r\n", "\n");
        }
        return new { kind = "liveArrayAddress", multi, relation, symbol, lower, count, counts, lowers, boolean,
            remaining, accessSequence = info.AccessSequence, indexed = info.ContainsIndexedArray, error, diagnostic };
    }
}
