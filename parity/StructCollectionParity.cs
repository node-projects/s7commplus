using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class StructCollectionParity
{
    private sealed class DerivedValueByteArray(byte[] bytes) : ValueByteArray(bytes);

    internal static IEnumerable<object> GenerateArrays()
    {
        foreach (var flags in new byte[] { 0x10, 0x20, 0x80 })
        foreach (var shape in new[] { "empty", "nullArray", "nullFirst", "nullLast", "mutated", "returnedCopy" })
        {
            var first = new ValueStruct(314); first.AddStructElement(1, new ValueUDInt(7));
            var second = new ValueStruct(315); second.AddStructElement(2, new ValueBool(true));
            ValueStruct[] source = shape == "nullArray" ? null : shape == "empty" ? Array.Empty<ValueStruct>()
                : shape == "nullFirst" ? new ValueStruct[] { null, second } : shape == "nullLast" ? new ValueStruct[] { first, null } : new[] { first, second };
            var array = new ValueStructArray(source, flags);
            if (shape == "mutated") source[0] = second;
            if (shape == "returnedCopy") array.GetValue()[0] = null;
            var retained = array.GetValue();
            using var output = new MemoryStream(); output.WriteByte(0xa5);
            int? written = null; string errorType = null, message = null;
            try { written = array.Serialize(output); } catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "structArrayOwnership", flags, shape, written, errorType, message,
                ids = retained.Select(value => value == null ? (uint?)null : value.GetValue()),
                bytes = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
    }

    internal static IEnumerable<object> GeneratePayloads()
    {
        foreach (var typeId in new uint[] { 314, 0x02000000, 0x02000001, 0x02fffffe, 0x02ffffff, 0x90000000, 0x90000001, 0x9ffffffe, 0x9fffffff })
        foreach (var fixedWidth in new[] { false, true })
        foreach (var count2 in new[] { false, true })
        foreach (var member in new[] { "null", "number", "bytes0", "bytes3", "bytes128", "subclass" })
        foreach (var second in new[] { false, true })
        {
            var structure = new ValueStruct(typeId) { PackedStructInterfaceTimestamp = 0xfedcba9876543210,
                PackedStructTransportFlags = count2 ? 1026u : 2u };
            var length = member == "bytes128" ? 128 : member == "bytes0" ? 0 : 3;
            var bytes = Enumerable.Range(0, length).Select(i => (byte)(i * 7)).ToArray();
            PValue value = member == "null" ? null : member == "number" ? new ValueUDInt(7)
                : member == "subclass" ? new DerivedValueByteArray(bytes) : new ValueByteArray(bytes);
            structure.AddStructElement(128, value);
            if (second) structure.AddStructElement(uint.MaxValue, new ValueByteArray(new byte[] { 9, 10 }));
            using var output = new MemoryStream(); output.Write(new byte[] { 0xa5, 0x5a });
            int? written = null; string errorType = null, message = null;
            try { written = structure.SerializePayload(output, fixedWidth); }
            catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "structPayloadBoundary", typeId, fixedWidth, count2, member, second, written, errorType, message,
                bytes = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var typeId in new uint[] { 314, 0x02000001 })
        foreach (var id in new uint[] { 0, 1, Ids.LID_SessionVersionSystemPAOMString, uint.MaxValue })
        foreach (var stored in new[] { "missing", "null", "value" })
        foreach (var operation in new[] { "get", "add", "serialize", "text" })
        {
            var structure = new ValueStruct(typeId); PValue original = stored == "null" ? null : new ValueUDInt(7);
            if (stored != "missing") structure.AddStructElement(id, original);
            using var output = new MemoryStream();
            string errorType = null, message = null, text = null; bool? isNull = null, sameReference = null;
            try {
                switch (operation) {
                    case "get": var result = structure.GetStructElement(id); isNull = result == null; sameReference = ReferenceEquals(original, result); break;
                    case "add": structure.AddStructElement(id, new ValueBool(true)); break;
                    case "serialize": structure.Serialize(output); break;
                    case "text": text = structure.ToString().Replace("\r\n", "\n"); break;
                }
            } catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            bool retained = stored != "missing" && ReferenceEquals(original, structure.GetStructElement(id));
            yield return new { kind = "structCollection", typeId, id, stored, operation, errorType, message, text,
                isNull, sameReference, retained, bytes = Convert.ToHexString(output.ToArray()).ToLowerInvariant() };
        }
        foreach (var stored in new[] { "missing", "null" })
        {
            var structure = new ValueStruct(0x02000043) { PackedStructInterfaceTimestamp = 123456789 };
            if (stored == "null") structure.AddStructElement(0x02000043, null);
            var tag = new PlcTagDTL("Test", new ItemAddress(), 123); string errorType = null, message = null;
            try { tag.ProcessReadResult(structure, 0); } catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "structCollectionDtl", stored, errorType, message,
                timestamp = tag.DTLInterfaceTimestamp.ToString(), quality = (int)tag.Quality, lastReadError = tag.LastReadError.ToString() };
        }
    }
}
