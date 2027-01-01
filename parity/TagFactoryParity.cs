using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class TagFactoryParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_STRING, Softdatatype.S7COMMP_SOFTDATATYPE_WSTRING })
        foreach (var isArray in new[] { false, true })
        foreach (var capacity in new[] { -1, 0, 7, 255, 256, 65535, 65536 })
        {
            var tag = PlcTags.TagFactory("Capacity", new ItemAddress(), datatype, isArray, capacity);
            tag.SetValue(tag is PlcTagStringArray ? new[] { "ab", "c" } : "ab");
            var wire = tag.GetWriteValue();
            yield return new { kind = "tagCapacity", datatype, isArray, capacity, maximum = tag.GetMaxStringLength(),
                length = wire is ValueUIntArray wide ? wide.GetValue().Length : ((ValueUSIntArray)wire).GetValue().Length };
        }
        {
            var tag = new PlcTagDIntArray("Matrix", new ItemAddress(), 123);
            var elements = Enumerable.Range(1, 6).Select(i => new PlcTagDInt(i.ToString(), new ItemAddress(), 123) { Value = i }).ToArray();
            tag.SetAggregateElements(elements, new uint[] { 2, 3 });
            tag.CompleteAggregateRead(0);
            var shaped = (int[,])tag.GetValue();
            var initial = new[] { shaped[0, 2], shaped[1, 0] };
            shaped[1, 0] = 100;
            tag.PrepareAggregateWrite();
            var edited = elements.Select(element => element.Value).ToArray();
            tag.Value[2] = 99;
            var refreshed = ((int[,])tag.GetValue())[0, 2];
            tag.SetValue(new[,] { { 1, 2, 3 }, { 7, 8, 9 } });
            var assigned = elements.Select(element => element.Value).ToArray();
            ((int[,])tag.GetValue())[1, 0] = 88;
            tag.Value[0] = 66;
            string conflict = null;
            try { tag.PrepareAggregateWrite(); } catch (InvalidOperationException failure) { conflict = failure.Message; }
            yield return new { kind = "tagMatrix", initial, edited, refreshed, assigned, conflict };
        }
        var datatypes = typeof(Softdatatype).GetFields(BindingFlags.Public | BindingFlags.Static)
            .Where(field => field.IsLiteral && field.FieldType == typeof(uint))
            .Select(field => (uint)field.GetRawConstantValue()).Concat(new[] { 0u, uint.MaxValue }).Distinct();
        foreach (var datatype in datatypes)
        foreach (var isArray in new[] { false, true })
        {
            var address = new ItemAddress();
            var tag = PlcTags.TagFactory("Factory", address, datatype, isArray);
            yield return new { kind = "tagFactory", datatype, isArray, className = tag?.GetType().Name,
                name = tag?.Name, tagDatatype = tag?.Datatype, sameAddress = tag != null && ReferenceEquals(address, tag.Address),
                quality = tag?.Quality };
        }
    }
}
