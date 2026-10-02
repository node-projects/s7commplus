using S7CommPlusDriver;

internal static class MetadataInitializationParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var type in new[] { -1, 16, 255, int.MinValue, int.MaxValue })
        {
            using var input = new MemoryStream(new byte[] { 1, 2, 3, 4, 5 }); input.Position = 2;
            var value = POffsetInfoType.Deserialize(input, type, out var length);
            yield return new { kind = "offsetUnknown", type, isNull = value == null, length, position = input.Position };
        }
        bool Rejects(Func<string> diagnostic) { try { diagnostic(); return false; } catch { return true; } }
        var types = new PVartypeList(); var names = new PVarnameList(); var element = new PVartypeListElement(); var obj = new PObject();
        yield return new { kind = "metadataInitialization", typesNull = types.Elements == null, firstId = types.FirstId,
            namesNull = names.Names == null, offsetNull = element.OffsetInfoType == null,
            lid = element.LID, symbolCrc = element.SymbolCrc, softdatatype = element.Softdatatype,
            attributeFlags = element.AttributeFlags, bitoffsetinfoFlags = element.BitoffsetinfoFlags,
            typesDiagnosticRejected = Rejects(types.ToString), namesDiagnosticRejected = Rejects(names.ToString),
            elementDiagnosticRejected = Rejects(element.ToString), objectTypesNull = obj.VartypeList == null,
            objectNamesNull = obj.VarnameList == null, objectDiagnostic = obj.ToString().Replace("\r\n", "\n") };
        foreach (var shape in new[] { "types", "names" })
        foreach (var hex in new[] { "", "00", "0000", "00030102030000", "0001020061000000", "ffff" })
        {
            var typeList = new PVartypeList { FirstId = 123, Elements = new List<PVartypeListElement> { element } };
            var nameList = new PVarnameList { Names = new List<string> { "previous" } };
            using var input = new MemoryStream(Convert.FromHexString(hex));
            int? length = null; string message = null;
            try { length = shape == "types" ? typeList.Deserialize(input) : nameList.Deserialize(input); }
            catch (Exception error) { message = error.Message; }
            yield return new { kind = "metadataReuse", shape, hex, length, message, position = input.Position,
                firstId = typeList.FirstId, elementCount = typeList.Elements.Count, names = nameList.Names };
        }
        obj.SetVartypeList(types); obj.SetVarnameList(names);
        var retainsLists = ReferenceEquals(obj.VartypeList, types) && ReferenceEquals(obj.VarnameList, names);
        obj.SetVartypeList(null); obj.SetVarnameList(null);
        yield return new { kind = "metadataObjectLists", retainsLists, clearsToNull = obj.VartypeList == null && obj.VarnameList == null };
    }
}
