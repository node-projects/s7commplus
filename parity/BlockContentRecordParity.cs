using System.Reflection;
using S7CommPlusDriver;

internal static class BlockContentRecordParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "defaults", "full", "nulls", "unknownEnums" }) {
            var dictionary = new Dictionary<uint, string> { [1] = "value" };
            var list = new List<string> { "entry" };
            var bytes = new byte[] { 1, 2, 3 };
            var nullable = mode == "nulls";
            var source = new S7CommPlusClientBlockContent(0x8a0e0001, nullable ? null : "DB<&測試", mode == "unknownEnums" ? (S7CommPlusProgrammingLanguage)999 : S7CommPlusProgrammingLanguage.SCL,
                1, mode == "unknownEnums" ? (S7CommPlusBlockType)999 : S7CommPlusBlockType.DB, nullable ? null : "line", nullable ? null : dictionary,
                nullable ? null : "interface", nullable ? null : list, nullable ? null : "code", nullable ? null : "debug", nullable ? null : list, nullable ? null : list);
            if (mode == "full") source = source with { FunctionalObjectCodeBytes = bytes, CodeModifiedTimestampBytes = bytes,
                BinaryArtifacts = new Dictionary<uint, byte[]> { [1] = bytes }, OnlineMetadata = dictionary, NetworkComments = dictionary, NetworkTitles = dictionary };
            var copy = source with { };
            var properties = typeof(S7CommPlusClientBlockContent).GetProperties(BindingFlags.Public | BindingFlags.Instance).OrderBy(property => property.MetadataToken).ToArray();
            var changes = new List<object>();
            foreach (var property in properties) {
                var changed = source with { }; object value;
                if (property.PropertyType == typeof(uint)) value = (uint)2;
                else if (property.PropertyType == typeof(string)) value = "changed";
                else if (property.PropertyType.IsEnum) value = Enum.ToObject(property.PropertyType, 123);
                else if (property.PropertyType == typeof(byte[])) value = new byte[] { 1, 2, 3 };
                else if (property.PropertyType == typeof(IReadOnlyList<string>)) value = new List<string> { "entry" };
                else if (property.PropertyType == typeof(IReadOnlyDictionary<uint, byte[]>)) value = new Dictionary<uint, byte[]> { [1] = bytes };
                else value = new Dictionary<uint, string> { [1] = "value" };
                property.SetValue(changed, value);
                changes.Add(new { name = property.Name, equal = source.Equals(changed), copyEqual = copy.Equals(changed) });
            }
            var args = new object[19]; typeof(S7CommPlusClientBlockContent).GetMethod("Deconstruct")!.Invoke(source, args);
            var hash = source.GetHashCode(); dictionary[2] = "mutated"; list.Add("mutated"); bytes[0] = 255;
            yield return new { kind = "blockContentRecord", mode, text = source.ToString(), equalCopy = source.Equals(copy), equalNull = source.Equals(null),
                equalOther = source.Equals(new object()), hashStable = hash == source.GetHashCode(), hashCopy = source.GetHashCode() == copy.GetHashCode(),
                shared = properties.Select(property => Equals(property.GetValue(source), property.GetValue(copy))).ToArray(),
                deconstructed = properties.Select((property, index) => Equals(property.GetValue(source), args[index])).ToArray(), changes };
        }
    }
}
