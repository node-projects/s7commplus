using S7CommPlusDriver;

internal static class ScalarDecodeParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in "Bool USInt UInt UDInt ULInt SInt Int DInt LInt Byte Word DWord LWord Real LReal RID AID WString Timestamp Timespan Null S7String Variant".Split(' '))
        foreach (var fixedWidth in new[] { false, true })
        foreach (var pattern in new byte[] { 0, 0x80, 0xff })
        foreach (var size in Enumerable.Range(0, 10))
        {
            var datatype = (byte)typeof(Datatype).GetField(name)!.GetValue(null)!;
            var bytes = (fixedWidth ? new byte[] { 0, 0, 0, datatype } : new byte[] { 0, datatype })
                .Concat(Enumerable.Repeat(pattern, size)).ToArray();
            using var input = new MemoryStream(bytes);
            string encoded = null; var rejected = false; string errorType = null, message = null;
            try { var value = PValue.Deserialize(input, fixedWidth); using var output = new MemoryStream(); value.Serialize(output);
                encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant(); }
            catch (Exception error) { rejected = true; errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "scalarDecode", name, fixedWidth, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                encoded, rejected, position = input.Position, errorType, message };
        }
    }
}
