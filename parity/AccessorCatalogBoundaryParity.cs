using System.Text;
using S7CommPlusDriver;

internal static class AccessorCatalogBoundaryParity
{
    private static void WriteString(BinaryWriter writer, string value)
    {
        var bytes = Encoding.UTF8.GetBytes(value);
        writer.Write(bytes.Length);
        writer.Write(bytes);
    }

    private static byte[] Build(int version = 2, string hash = "hash", string symbol = "DB.Tag",
        string tagName = "Stored.Name", byte present = 1, uint datatype = 7, int addressCount = 1,
        int elementCount = 0, int entries = 1)
    {
        using var stream = new MemoryStream();
        using var writer = new BinaryWriter(stream);
        writer.Write(Encoding.ASCII.GetBytes("S7PACT01"));
        writer.Write(version);
        WriteString(writer, hash);
        writer.Write(entries);
        for (var i = 0; i < Math.Min(entries, 2); i++)
        {
            WriteString(writer, symbol);
            writer.Write(present);
            if (present == 0) continue;
            if (version == 1) WriteString(writer, tagName);
            writer.Write(datatype);
            writer.Write(123u); writer.Write(0x8a0e0001u); writer.Write(1u);
            writer.Write(addressCount);
            if (addressCount == 1) writer.Write(2u);
            writer.Write(elementCount);
            if (version >= 3) writer.Write(11);
            if (version >= 4) writer.Write(0);
            if (version >= 5) { writer.Write(1); writer.Write(-3); writer.Write(4u); }
        }
        return stream.ToArray();
    }

    private static object Observe(string name, byte[] bytes, string expectedHash = "hash")
    {
        using var source = new MemoryStream(bytes);
        string? error = null;
        string? materializationError = null;
        string? rewritten = null;
        string[]? names = null;
        int? requested = null;
        IReadOnlyList<string>? missing = null;
        try
        {
            var catalog = S7CommPlusTagAccessorCatalog.ReadFrom(source, expectedHash);
            requested = catalog.RequestedSymbolCount;
            missing = catalog.MissingSymbols;
            using var output = new MemoryStream(); catalog.WriteTo(output);
            rewritten = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
            try { names = catalog.CreateTags(new[] { "DB.Tag", "\ufeff" }.Where(s => catalog.CoversSymbols(new[] { s }))).Values.Select(t => t.Name).ToArray(); }
            catch (Exception exception) { materializationError = exception.Message; }
        }
        catch (Exception exception) { error = exception.Message; }
        return new { kind = "accessorCatalogBoundary", name, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
            expectedHash, position = source.Position, error, requested, missing, rewritten, names, materializationError };
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new[] { 1, 2, 3, 4, 5 })
        {
            var valid = Build(version);
            yield return Observe($"v{version}", valid);
            for (var length = 0; length < valid.Length; length++)
                yield return Observe($"v{version}-truncated-{length}", valid[..length]);
            yield return Observe($"v{version}-nonzero-boolean", Build(version, present: 255));
            yield return Observe($"v{version}-unsupported-datatype", Build(version, datatype: uint.MaxValue));
            yield return Observe($"v{version}-missing", Build(version, present: 0));
            yield return Observe($"v{version}-duplicate", Build(version, entries: 2));
            foreach (var text in new[] { "", " ", "\u0085", "\ufeff", "\u200b", "\0", "測試" })
            {
                yield return Observe($"v{version}-hash-{Convert.ToHexString(Encoding.UTF8.GetBytes(text))}", Build(version, hash: text), text.Length == 0 ? "hash" : text);
                yield return Observe($"v{version}-symbol-{Convert.ToHexString(Encoding.UTF8.GetBytes(text))}", Build(version, symbol: text));
                if (version == 1) yield return Observe($"v1-name-{Convert.ToHexString(Encoding.UTF8.GetBytes(text))}", Build(version, tagName: text));
            }
        }
        foreach (var count in new[] { -1, 2000001, int.MaxValue })
        {
            yield return Observe($"entries-{count}", Build(entries: count));
            yield return Observe($"elements-{count}", Build(elementCount: count));
        }
        foreach (var count in new[] { -1, 4097, int.MaxValue }) yield return Observe($"address-{count}", Build(addressCount: count));
        foreach (var version in new[] { -1, 0, 6, int.MaxValue }) yield return Observe($"version-{version}", Build(version));
        foreach (var value in new[] { -1, 7, int.MaxValue })
        {
            var bytes = Build(5);
            BitConverter.GetBytes(value).CopyTo(bytes, bytes.Length - 16);
            yield return Observe($"invalid-dimension-count-{value}", bytes);
            bytes = Build(5);
            BitConverter.GetBytes(value).CopyTo(bytes, bytes.Length - 12);
            yield return Observe($"invalid-declaration-count-{value}", bytes);
        }
        var emptyDeclaration = Build(5);
        BitConverter.GetBytes(0).CopyTo(emptyDeclaration, emptyDeclaration.Length - 4);
        yield return Observe("empty-array-declaration", emptyDeclaration);
        yield return Observe("hash-mismatch", Build(), "other");
        // Mutate only the four-byte string count or bytes, leaving the actual C# parser authoritative.
        foreach (var count in new[] { -1, 4194305, int.MaxValue })
        {
            var bytes = Build(); BitConverter.GetBytes(count).CopyTo(bytes, 12);
            yield return Observe($"hash-byte-count-{count}", bytes);
        }
        foreach (var invalid in new byte[][] { new byte[] { 0xff }, new byte[] { 0xc0, 0x80 }, new byte[] { 0xed, 0xa0, 0x80 } })
        {
            var bytes = Build(); Array.Copy(invalid, 0, bytes, 16, invalid.Length);
            yield return Observe($"invalid-utf8-{Convert.ToHexString(invalid)}", bytes);
        }
        foreach (var depth in new[] { 1, 32, 33 })
        {
            using var stream = new MemoryStream();
            stream.Write(Build(elementCount: 1));
            using var writer = new BinaryWriter(stream);
            for (var level = 1; level <= depth; level++)
            {
                WriteString(writer, "Child"); writer.Write(7u);
                writer.Write(0u); writer.Write(0x8a0e0001u); writer.Write(1u); writer.Write(0);
                writer.Write(level == depth ? 0 : 1);
            }
            yield return Observe($"nested-{depth}", stream.ToArray());
        }
        var catalog = new S7CommPlusTagAccessorCatalog("hash", new[] { "DB.Tag", "\ufeff", "Missing" },
            new Dictionary<string, S7CommPlusDriver.ClientApi.PlcTag>());
        foreach (var symbols in new string[][] { new[] { "DB.Tag", "DB.Tag" }, new[] { "Missing", "Missing" },
            new[] { "\ufeff" }, new[] { "\u0085" }, new[] { " " }, new[] { "" }, new[] { (string)null! },
            new[] { "unknown", " " }, new[] { "DB.Tag", " " }, new[] { "db.tag" } })
        {
            foreach (var operation in new[] { "covers", "create" })
            {
                string? error = null; bool? covered = null; string[]? keys = null;
                try
                {
                    if (operation == "covers") covered = catalog.CoversSymbols(symbols);
                    else keys = catalog.CreateTags(symbols).Keys.ToArray();
                }
                catch (Exception exception) { error = exception.Message; }
                yield return new { kind = "accessorCatalogSymbols", operation, symbols, error, covered, keys };
            }
        }
    }
}
