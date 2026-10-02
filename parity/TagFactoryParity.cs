using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class TagFactoryParity
{
    internal static IEnumerable<object> Generate()
    {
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
