using S7CommPlusDriver;

internal static class DeepObjectParity
{
    private static object Snapshot(PObject root)
    {
        if (root == null) return null;
        var nodes = new List<object>(); var pending = new Stack<PObject>(); pending.Push(root);
        while (pending.Count != 0) {
            var current = pending.Pop(); var children = current.GetObjects();
            nodes.Add(new { relationId = current.RelationId, classId = current.ClassId, classFlags = current.ClassFlags,
                attributeId = current.AttributeId, childCount = children.Count,
                attributes = current.Attributes.Select(entry => {
                    using var value = new MemoryStream(); entry.Value.Serialize(value);
                    return new { id = entry.Key, hex = Convert.ToHexString(value.ToArray()).ToLowerInvariant() };
                }).ToArray() });
            for (var i = children.Count - 1; i >= 0; i--) pending.Push(children[i]);
        }
        return nodes;
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var depth in new[] { 1, 32, 63, 64, 65, 66, 128, 256, 512 })
        {
            var root = new PObject(1, 42, 7); var current = root;
            for (var i = 0; i < depth; i++) {
                current.ClassFlags = (uint)(i & 7);
                if (i % 32 == 0) current.AddAttribute(128, new ValueDInt(-i));
                if (i + 1 < depth) { var child = new PObject((uint)(i + 2), (uint)(42 + i % 3), 7); current.AddObject(child); current = child; }
            }
            using var encoded = new MemoryStream(); root.Serialize(encoded); var full = encoded.ToArray();
            foreach (var truncation in new[] { "none", "sentinel", "lastTerminator", "allTerminators" })
            foreach (var mode in new[] { "object", "objectAsList", "list" })
            {
                var bytes = truncation == "sentinel" ? full.Concat(new byte[] { 0 }).ToArray()
                    : full[..(full.Length - (truncation == "none" ? 0 : truncation == "lastTerminator" ? 1 : depth))];
                using var input = new MemoryStream(bytes); PObject value = null; List<PObject> values = null;
                int? length = null; string errorType = null, message = null;
                try { length = mode == "list" ? S7p.DecodeObjectList(input, ref values) : S7p.DecodeObject(input, ref value, mode == "objectAsList"); }
                catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
                string serialized = null;
                if (value != null) { using var output = new MemoryStream(); value.Serialize(output); serialized = Convert.ToHexString(output.ToArray()).ToLowerInvariant(); }
                yield return new { kind = "deepObject", depth, truncation, mode, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    length, position = input.Position, errorType, message,
                    decoded = mode == "list" ? (object)values?.Select(Snapshot).ToArray() : Snapshot(value), serialized };
            }
        }
    }
}
