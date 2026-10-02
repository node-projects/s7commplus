using S7CommPlusDriver;

internal static class S7pObjectParity
{
    private static object Snapshot(PObject value) => value == null ? null : new {
        relationId = value.RelationId, classId = value.ClassId, classFlags = value.ClassFlags, attributeId = value.AttributeId,
        attributes = value.Attributes.Select(pair => { using var bytes = new MemoryStream(); pair.Value.Serialize(bytes);
            return new { id = pair.Key, hex = Convert.ToHexString(bytes.ToArray()).ToLowerInvariant() }; }).ToArray(),
        objects = value.GetObjects().Select(Snapshot).ToArray() };
    internal static IEnumerable<object> Generate()
    {
        var root = new PObject(0x12345678, 128, 42) { ClassFlags = 9 };
        root.AddAttribute(1, new ValueWString("温度")); root.AddAttribute(2, new ValueDInt(-42));
        root.AddObject(new PObject(2, 128, 0));
        using var encoded = new MemoryStream(); root.Serialize(encoded);
        var body = encoded.ToArray();
        var streams = new List<byte[]> { Array.Empty<byte>(), new byte[] { 0 }, new byte[] { ElementID.TerminatingObject },
            body, body.Concat(new byte[] { 0 }).ToArray(), body.Concat(body).Concat(new byte[] { 0 }).ToArray() };
        streams.AddRange(Enumerable.Range(1, body.Length - 1).Select(length => body.Take(length).ToArray()));
        foreach (var bytes in streams)
        foreach (var mode in new[] { "list", "object", "objectAsList" })
        {
            using var stream = new MemoryStream(bytes);
            int? length = null; object decoded = null; string failure = null;
            try {
                if (mode == "list") { List<PObject> objects = null; length = S7p.DecodeObjectList(stream, ref objects); decoded = objects.Select(Snapshot).ToArray(); }
                else { PObject value = null; length = S7p.DecodeObject(stream, ref value, mode == "objectAsList"); decoded = Snapshot(value); }
            } catch (Exception exception) { failure = exception is InvalidDataException ? exception.Message : exception.GetType().Name; }
            yield return new { kind = "s7pObject", mode, hex = Convert.ToHexString(bytes).ToLowerInvariant(), length,
                decoded, failure, position = stream.Position };
        }
        using var qualifier = new MemoryStream();
        var count = S7p.EncodeObjectQualifier(qualifier);
        yield return new { kind = "s7pQualifier", hex = Convert.ToHexString(qualifier.ToArray()).ToLowerInvariant(), length = count };
    }
}
