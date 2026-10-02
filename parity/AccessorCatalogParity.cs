using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
internal static class AccessorCatalogParity
{
    internal static IEnumerable<object> Generate()
    {
        var aggregate = S7CommPlusProtocolSession.CreateResolvedPlcTag(new VarInfo { Name = "DB.Array", AccessSequence = "8A0E0001.F",
            Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT, ArrayElementCount = 2,
            ArrayDimensions = new[] { new S7CommPlusArrayDimension(-1, 2) } });
        var scalar = new PlcTagDInt("Original", new ItemAddress("8A0E0001.2") { SymbolCrc = 123 }, Softdatatype.S7COMMP_SOFTDATATYPE_DINT);
        var resolved = new Dictionary<string, PlcTag> { ["DB.Scalar"] = scalar, ["DB.Array"] = aggregate };
        var catalog = new S7CommPlusTagAccessorCatalog("hash測試", new[] { "DB.Scalar", "DB.Missing", "DB.Array" }, resolved);
        using var output = new MemoryStream(); catalog.WriteTo(output);
        yield return new { kind = "accessorCatalog", hex = Convert.ToHexString(output.ToArray()).ToLowerInvariant(),
            hash = catalog.ProgramStructureHash, requested = catalog.RequestedSymbolCount, resolved = catalog.ResolvedSymbolCount, missing = catalog.MissingSymbols };
    }
}
