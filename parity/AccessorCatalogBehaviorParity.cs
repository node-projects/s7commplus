using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class AccessorCatalogBehaviorParity
{
    private sealed class FailingStream(byte[] input, int budget, Exception failure) : Stream
    {
        private readonly MemoryStream memory = new();
        private int remaining = budget;
        internal FailingStream Initialize() { memory.Write(input); memory.Position = 0; return this; }
        internal byte[] Bytes => memory.ToArray();
        public override bool CanRead => true;
        public override bool CanWrite => true;
        public override bool CanSeek => true;
        public override long Length => memory.Length;
        public override long Position { get => memory.Position; set => memory.Position = value; }
        public override void Flush() { }
        public override long Seek(long offset, SeekOrigin origin) => memory.Seek(offset, origin);
        public override void SetLength(long value) => memory.SetLength(value);
        public override int Read(byte[] buffer, int offset, int count) {
            if (remaining == 0) throw failure;
            var length = memory.Read(buffer, offset, Math.Min(count, remaining)); remaining -= length; return length;
        }
        public override void Write(byte[] buffer, int offset, int count) {
            var length = Math.Min(count, remaining); memory.Write(buffer, offset, length); remaining -= length;
            if (length != count) throw failure;
        }
    }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message.Replace("\r\n", "\n"), parameter = (error as ArgumentException)?.ParamName,
        cause = error.InnerException == null ? null : new { type = error.InnerException.GetType().Name, message = error.InnerException.Message.Replace("\r\n", "\n") } };
    private static object Call(Func<object> action) {
        try { return new { value = action(), error = (object)null }; }
        catch (Exception error) { return new { value = (object)null, error = Fault(error is TargetInvocationException wrapper ? wrapper.InnerException : error) }; }
    }
    private static Dictionary<string, PlcTag> Resolved(string shape)
    {
        if (shape == "nullMap") return null;
        if (shape == "missing") return new();
        var tag = new PlcTagDInt("Original", shape == "nullAddress" ? null : new ItemAddress("8A0E0001.2") { SymbolCrc = 123 }, Softdatatype.S7COMMP_SOFTDATATYPE_DINT);
        if (shape is "aggregate" or "nullElement") tag.SetAggregateElements(new PlcTag[] {
            new PlcTagDInt("Child", new ItemAddress("8A0E0001.2.0"), Softdatatype.S7COMMP_SOFTDATATYPE_DINT),
            shape == "nullElement" ? null : new PlcTagDInt("Second", new ItemAddress("8A0E0001.2.1"), Softdatatype.S7COMMP_SOFTDATATYPE_DINT) });
        if (shape == "nullAggregate") typeof(PlcTag).GetField("m_AggregateElements", BindingFlags.Instance | BindingFlags.NonPublic).SetValue(tag, null);
        return new() { ["Scalar"] = shape == "nullTag" ? null : tag, [""] = shape == "nullTag" ? null : tag };
    }
    private static string Wire(S7CommPlusTagAccessorCatalog catalog) {
        using var output = new MemoryStream(); catalog.WriteTo(output); return Convert.ToHexString(output.ToArray()).ToLowerInvariant();
    }
    private static object Snapshot(S7CommPlusTagAccessorCatalog catalog) => new {
        hash = catalog.ProgramStructureHash, requested = catalog.RequestedSymbolCount, resolved = catalog.ResolvedSymbolCount,
        missing = catalog.MissingSymbols, wire = Call(() => Wire(catalog)) };

    internal static IEnumerable<object> Generate()
    {
        foreach (var hash in new[] { null, "", " ", "\u0085", "\ufeff", " hash ", "hash" })
        foreach (var names in new string[][] { null, Array.Empty<string>(), new[] { "Scalar" }, new[] { "Scalar", "Scalar" }, new[] { (string)null },
            new[] { "" }, new[] { "Missing", "Scalar", "Other" } })
        foreach (var shape in new[] { "nullMap", "missing", "scalar", "nullTag", "nullAddress", "aggregate", "nullElement", "nullAggregate" })
        {
            yield return new { kind = "accessorCatalogConstructor", hash, names, shape,
                result = Call(() => Snapshot(new S7CommPlusTagAccessorCatalog(hash, names, Resolved(shape)))) };
        }
        foreach (var operation in new[] { "covers", "create", "createDictionary", "normalize" })
        foreach (var names in new string[][] { null, Array.Empty<string>(), new[] { (string)null }, new[] { "\u0085" }, new[] { "\ufeff" },
            new[] { "Scalar", "Scalar" }, new[] { "Missing", "Missing" }, new[] { "Unknown", null }, new[] { "Scalar", "Unknown" },
            new[] { "Scalar", "Missing", "Other", "Scalar" } })
        {
            var catalog = new S7CommPlusTagAccessorCatalog("hash", new[] { "Scalar", "Missing", "Other", "\ufeff" }, Resolved("scalar"));
            var result = Call(() => operation == "covers" ? catalog.CoversSymbols(names) : operation == "normalize"
                ? typeof(S7CommPlusTagAccessorCatalog).GetMethod("NormalizeSymbols", BindingFlags.Static | BindingFlags.NonPublic).Invoke(null, new object[] { names })
                : (operation == "create" ? catalog.CreateTags(names) : catalog.CreateTagDictionary(names)).Select(e => new { key = e.Key, name = e.Value?.Name }).ToArray());
            yield return new { kind = "accessorCatalogQuery", operation, names, result };
        }
        foreach (var mutation in new[] { "none", "first", "both", "duplicate", "null" })
        {
            var catalog = new S7CommPlusTagAccessorCatalog("hash", new[] { "Missing", "Scalar", "Other" }, Resolved("scalar"));
            var missing = (string[])catalog.MissingSymbols;
            if (mutation != "none") missing[0] = mutation == "null" ? null : mutation == "duplicate" ? "Other" : "Scalar";
            if (mutation == "both") missing[1] = "Absent";
            yield return new { kind = "accessorCatalogMissingOwnership", mutation, retained = ReferenceEquals(missing, catalog.MissingSymbols),
                snapshot = Snapshot(catalog), result = Call(() => catalog.CreateTagDictionary(new[] { "Missing", "Scalar", "Other" })
                    .Select(e => new { key = e.Key, name = e.Value?.Name }).ToArray()) };
        }
        foreach (var left in new[] { "empty", "scalar", "missing" })
        foreach (var right in new[] { "empty", "scalar", "missing" }) {
            var first = new S7CommPlusTagAccessorCatalog("hash", left == "empty" ? Array.Empty<string>() : left == "scalar" ? new[] { "Scalar" } : new[] { "Missing" }, Resolved("scalar"));
            var second = new S7CommPlusTagAccessorCatalog("hash", right == "empty" ? Array.Empty<string>() : right == "scalar" ? new[] { "Scalar" } : new[] { "Missing" }, Resolved("scalar"));
            yield return new { kind = "accessorCatalogEmptyOwnership", left, right, shared = ReferenceEquals(first.MissingSymbols, second.MissingSymbols),
                fixedSize = ((System.Collections.IList)first.MissingSymbols).IsFixedSize,
                hashWritable = typeof(S7CommPlusTagAccessorCatalog).GetProperty("ProgramStructureHash").CanWrite };
        }
        foreach (var nullSource in new[] { false, true })
        foreach (var hash in new[] { null, "", "\u0085", "\ufeff", "hash" })
        foreach (var unreadable in new[] { false, true })
        {
            using var stream = new MemoryStream(); if (unreadable) stream.Dispose();
            yield return new { kind = "accessorCatalogStreamGuard", operation = "read", nullSource, hash, unavailable = unreadable,
                result = Call(() => Snapshot(S7CommPlusTagAccessorCatalog.ReadFrom(nullSource ? null : stream, hash))) };
        }
        foreach (var nullSource in new[] { false, true })
        foreach (var unwritable in new[] { false, true })
        {
            var catalog = new S7CommPlusTagAccessorCatalog("hash", new[] { "Scalar" }, Resolved("scalar"));
            using var stream = new MemoryStream(); if (unwritable) stream.Dispose();
            yield return new { kind = "accessorCatalogStreamGuard", operation = "write", nullSource, hash = "hash", unavailable = unwritable,
                result = Call(() => { catalog.WriteTo(nullSource ? null : stream); return Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); }) };
        }
        var aggregate = new S7CommPlusTagAccessorCatalog("hash", new[] { "Scalar" }, Resolved("aggregate"));
        var valid = Convert.FromHexString(Wire(aggregate));
        for (var length = 0; length <= valid.Length; length++) {
            using var source = new MemoryStream(valid[..length]);
            yield return new { kind = "accessorCatalogReadFailure", hex = Convert.ToHexString(valid[..length]).ToLowerInvariant(),
                result = Call(() => Snapshot(S7CommPlusTagAccessorCatalog.ReadFrom(source, "hash"))), position = source.Position };
        }
        foreach (var invalid in new[] { "FF", "C0", "C080", "C1BF", "C2", "C241", "C2FF", "E0", "E080", "E08080", "E1BF", "E1BF41", "EDA080", "F0", "F08F8080",
            "F09080", "F0908041", "F4908080", "F5808080", "F888808080", "8081", "4142C3", "EFBBBF4142C3", "4142E1BF41" }) {
            using var source = new MemoryStream();
            using (var writer = new BinaryWriter(source, System.Text.Encoding.UTF8, true)) {
                writer.Write(System.Text.Encoding.ASCII.GetBytes("S7PACT01")); writer.Write(2);
                var bytes = Convert.FromHexString(invalid); writer.Write(bytes.Length); writer.Write(bytes);
            }
            source.Position = 0;
            yield return new { kind = "accessorCatalogReadFailure", hex = Convert.ToHexString(source.ToArray()).ToLowerInvariant(),
                result = Call(() => Snapshot(S7CommPlusTagAccessorCatalog.ReadFrom(source, "hash"))), position = source.Position };
        }
        foreach (var operation in new[] { "read", "write" })
        foreach (var type in new[] { "Exception", "IOException", "ArgumentException", "OverflowException", "InvalidDataException" })
        foreach (var budget in new[] { 0, 4, 8, 9, 12, 17, valid.Length - 1 }) {
            var failure = type switch {
                "IOException" => (Exception)new IOException("injected"),
                "ArgumentException" => new ArgumentException("injected", "probe"),
                "OverflowException" => new OverflowException("injected"),
                "InvalidDataException" => new InvalidDataException("injected"),
                _ => new Exception("injected") };
            using var stream = new FailingStream(operation == "read" ? valid : Array.Empty<byte>(), budget, failure).Initialize();
            Exception caught = null;
            try {
                if (operation == "read") S7CommPlusTagAccessorCatalog.ReadFrom(stream, "hash");
                else aggregate.WriteTo(stream);
            } catch (Exception error) { caught = error; }
            yield return new { kind = "accessorCatalogInjectedStream", operation, type, budget, input = Convert.ToHexString(valid).ToLowerInvariant(),
                error = Fault(caught), original = ReferenceEquals(caught, failure), originalCause = ReferenceEquals(caught?.InnerException, failure),
                position = stream.Position, bytes = Convert.ToHexString(stream.Bytes).ToLowerInvariant() };
        }
    }
}
