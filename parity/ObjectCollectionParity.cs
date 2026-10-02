using S7CommPlusDriver;

internal static class ObjectCollectionParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var initialClass in new uint[] { 0, 1, 0x12345678, uint.MaxValue })
        foreach (var newClass in new uint[] { 0, 1, 0x12345678, uint.MaxValue })
        foreach (var changeRelation in new[] { false, true })
        {
            var parent = new PObject(10, 20, 30);
            var first = new PObject(1, initialClass, 40);
            var second = new PObject(2, initialClass, 50);
            parent.AddObject(first); parent.AddObject(second);
            first.ClassId = newClass;
            if (changeRelation) first.RelationId = 3;
            var byInitial = parent.GetObjectsByClassId(initialClass);
            var byNew = parent.GetObjectsByClassId(newClass);
            var detachedList = parent.GetObjects(); detachedList.Clear();
            using var output = new MemoryStream();
            var serializedLength = parent.Serialize(output);
            yield return new { kind = "objectCollection", initialClass, newClass, changeRelation,
                initialRelations = byInitial.Select(child => child.RelationId).ToArray(),
                newRelations = byNew.Select(child => child.RelationId).ToArray(),
                oldKeyOwnsFirst = ReferenceEquals(parent.GetObjectByClassId(initialClass, 1), first),
                firstReferenceShared = ReferenceEquals(byInitial[0], first),
                countAfterClearingList = parent.GetObjects().Count,
                serializedLength, hex = Convert.ToHexString(output.ToArray()).ToLowerInvariant(),
                diagnostic = parent.ToString() };
        }
    }
}
