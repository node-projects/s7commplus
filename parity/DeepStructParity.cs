using S7CommPlusDriver;

internal static class DeepStructParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        foreach (var depth in new[] { 1, 32, 63, 64, 65, 66, 128, 256, 512 })
        foreach (var flags in new byte[] { 0, 0x10, 0x20 })
        {
            using var encoded = new MemoryStream();
            void Count(uint value) { if (fixedWidth) S7p.EncodeUInt32(encoded, value); else S7p.EncodeUInt32Vlq(encoded, value); }
            void Header(byte f) { if (fixedWidth) encoded.WriteByte(0); encoded.WriteByte(f); if (fixedWidth) encoded.WriteByte(0); encoded.WriteByte(Datatype.Struct); }
            Header(flags); if (flags != 0) Count(1);
            for (var i = 0; i < depth; i++) {
                S7p.EncodeUInt32(encoded, (uint)(42 + i));
                if (i + 1 < depth) { Count(1); Header(0); }
            }
            for (var i = 0; i < depth; i++) Count(0);
            var full = encoded.ToArray();
            foreach (var truncation in new[] { "none", "lastByte", "lastTerminator", "allTerminators" })
            {
                var width = fixedWidth ? 4 : 1;
                var missing = truncation == "none" ? 0 : truncation == "lastByte" ? 1 : truncation == "lastTerminator" ? width : width * depth;
                var bytes = full[..(full.Length - missing)]; using var input = new MemoryStream(bytes);
                string errorType = null, message = null, serialized = null; int? length = null;
                List<object> nodes = null;
                try {
                    var value = PValue.Deserialize(input, fixedWidth);
                    var current = value is ValueStructArray array ? array.GetValue()[0] : (ValueStruct)value;
                    nodes = new List<object>();
                    for (var i = 0; i < depth; i++) {
                        nodes.Add(new { typeId = current.GetValue(), isArray = current.IsArray(), isAddressArray = current.IsAddressArray(), isSparseArray = current.IsSparseArray() });
                        if (i + 1 < depth) current = (ValueStruct)current.GetStructElement(1);
                    }
                    using var output = new MemoryStream(); length = value.Serialize(output);
                    serialized = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
                } catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
                yield return new { kind = "deepStruct", fixedWidth, depth, flags, truncation,
                    hex = Convert.ToHexString(bytes).ToLowerInvariant(), position = input.Position, nodes, length, serialized, errorType, message };
            }
        }
    }
}
