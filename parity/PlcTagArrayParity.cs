using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class PlcTagArrayParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "Bool", "Byte", "Word", "Int", "DWord", "DInt", "Real", "USInt", "UInt", "UDInt", "SInt" })
        foreach (var count in new[] { 0, 1, 5 })
        {
            var type = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name + "Array");
            var scalarType = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name);
            var property = type.GetProperty("Value"); var elementType = property.PropertyType.GetElementType();
            object Value(int i) => elementType == typeof(bool) ? (object)(i % 2 == 0) : Convert.ChangeType(i + 1, elementType);
            var tag = (PlcTag)Activator.CreateInstance(type, "Test", new ItemAddress("52.1"), 123u);
            using var defaultStream = new MemoryStream(); tag.GetWriteValue().Serialize(defaultStream);
            var values = Array.CreateInstance(elementType, count);
            for (var i = 0; i < count; i++) values.SetValue(Value(i), i);
            property.SetValue(tag, values);
            var protocol = tag.GetWriteValue();
            var copiedOnWrite = !ReferenceEquals(values, protocol.GetType().GetMethod("GetValue").Invoke(protocol, null));
            tag.ProcessReadResult(protocol, 0);
            var sharesRead = ReferenceEquals(property.GetValue(tag), protocol.GetType().GetMethod("GetValue").Invoke(protocol, null));
            using var stream = new MemoryStream(); tag.GetWriteValue().Serialize(stream);
            var goodDiagnostic = tag.ToString();
            tag.ProcessReadResult(null, 123);
            var errorDiagnostic = tag.ToString();
            var elements = new List<PlcTag>();
            for (var i = 0; i < count; i++) {
                var element = (PlcTag)Activator.CreateInstance(scalarType, "Element", new ItemAddress("52.1"), 123u);
                scalarType.GetProperty("Value").SetValue(element, Value(i)); elements.Add(element);
            }
            tag.SetAggregateElements(elements); tag.CompleteAggregateRead(0);
            var aggregateQuality = tag.Quality;
            var aggregateMirrored = ReferenceEquals(tag.AggregateValue, property.GetValue(tag));
            property.SetValue(tag, values); tag.PrepareAggregateWrite();
            using var elementsStream = new MemoryStream(); foreach (var element in elements) element.GetWriteValue().Serialize(elementsStream);
            bool mismatchThrows = false;
            property.SetValue(tag, Array.CreateInstance(elementType, count + 1));
            try { tag.PrepareAggregateWrite(); } catch (InvalidOperationException) { mismatchThrows = true; }
            yield return new { kind = "plcTagArray", name, count, copiedOnWrite, sharesRead, goodDiagnostic, errorDiagnostic, aggregateQuality, aggregateMirrored, mismatchThrows,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), defaults = Convert.ToHexString(defaultStream.ToArray()).ToLowerInvariant(),
                elements = Convert.ToHexString(elementsStream.ToArray()).ToLowerInvariant() };
        }
    }
}
