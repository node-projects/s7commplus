using System.Reflection;
using S7CommPlusDriver;

internal static class SymbolCatalogBoundaryParity
{
    private static object Capture(string operation, string[] names, Func<object> action)
    {
        try { return new { kind = "symbolCatalogBoundary", operation, names, rejected = false, result = action() }; }
        catch (TargetInvocationException) { return new { kind = "symbolCatalogBoundary", operation, names, rejected = true, result = (object)null }; }
    }
    internal static IEnumerable<object> Generate()
    {
        var normalize = typeof(S7CommPlusClient).GetMethod("NormalizeRequestedSymbols", BindingFlags.Static | BindingFlags.NonPublic);
        var create = typeof(S7CommPlusClient).GetMethod("CreateSymbolCatalog", BindingFlags.Static | BindingFlags.NonPublic);
        var cases = new List<string[]> { null, Array.Empty<string>(), new[] { "DB.Value", "DB.Value", "db.value" }, new[] { "\ufeff", "Value", "\ufeff" } };
        foreach (var text in new[] { (string)null, "", " ", "\t", "\u0085", "\u00a0", "\u1680", "\u2000", "\u2028", "\u202f", "\u3000", "\ufeff", "A\0", "Value" })
            cases.Add(new[] { "First", text, "Last", text });
        foreach (var names in cases)
        {
            yield return Capture("normalize", names, () => ((IReadOnlyCollection<string>)normalize.Invoke(null, new object[] { names })).ToArray());
            yield return Capture("catalog", names, () => {
                var variables = names?.Select((name, index) => new VarInfo { Name = name, Softdatatype = (uint)index }).Append(null).ToArray();
                var catalog = (IReadOnlyDictionary<string, VarInfo>)create.Invoke(null, new object[] { variables });
                return catalog.Select(entry => new { name = entry.Key, datatype = entry.Value.Softdatatype }).ToArray();
            });
        }
    }
}
