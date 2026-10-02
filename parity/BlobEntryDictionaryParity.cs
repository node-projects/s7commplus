using S7CommPlusDriver;
using BlobEntry = S7CommPlusDriver.ValueBlobSparseArray.BlobEntry;

internal static class BlobEntryDictionaryParity
{
    private static string Hex(byte[] value) => value == null ? null : Convert.ToHexString(value).ToLowerInvariant();
    private static object Entry(uint key, BlobEntry value) => new { key, root = value.blobRootId, hex = Hex(value.value) };
    private static object Snapshot(ValueBlobSparseArray value)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99);
        int? length = null; Exception error = null;
        try { length = value.Serialize(buffer); } catch (Exception failure) { error = failure; }
        return new { entries = value.GetValue().Select(item => Entry(item.Key, item.Value)).ToArray(),
            count = value.GetValue().Count, length, serialized = Hex(buffer.ToArray()),
            errorType = error?.GetType().Name, message = error?.Message, diagnostic = value.ToString() };
    }

    internal static IEnumerable<object> GenerateCopies()
    {
        foreach (var access in new[] { "index", "values", "entries", "foreach" })
        foreach (var mutation in new[] { "field", "replacePayload", "payloadByte", "set", "setThenField", "setThenPayloadByte" })
        foreach (var mode in new[] { "null", "empty", "bytes" })
        foreach (var root in new uint[] { 0, 128, uint.MaxValue })
        foreach (var flags in new byte[] { 64, 192 }) {
            byte[] bytes = mode == "null" ? null : mode == "empty" ? Array.Empty<byte>() : new byte[] { 1, 2 };
            var sourceEntry = new BlobEntry { blobRootId = root, value = bytes };
            var source = new Dictionary<uint, BlobEntry> {
                { 128, sourceEntry }, { 7, new BlobEntry { blobRootId = 1, value = new byte[] { 0xaa } } },
                { uint.MaxValue, new BlobEntry { blobRootId = 0, value = new byte[] { 0xbb } } }
            };
            var output = new ValueBlobSparseArray(source, flags);
            var dictionary = output.GetValue();
            BlobEntry selected = default;
            if (access == "index") selected = dictionary[128];
            else if (access == "values") selected = dictionary.Values.First();
            else if (access == "entries") selected = dictionary.First().Value;
            else foreach (var item in dictionary) { selected = item.Value; break; }
            bool initiallyShared = ReferenceEquals(selected.value, bytes);
            if (mutation == "payloadByte") { if (selected.value?.Length > 0) selected.value[0] = 55; }
            else {
                selected.blobRootId = 17;
                if (mutation != "field") selected.value = new byte[] { 44, 45 };
                if (mutation.StartsWith("set")) {
                    dictionary[128] = selected;
                    if (mutation == "setThenField") { selected.blobRootId = 33; selected.value = new byte[] { 66 }; }
                    if (mutation == "setThenPayloadByte") selected.value[0] = 66;
                }
            }
            sourceEntry.blobRootId = 91; source[128] = sourceEntry;
            yield return new { kind = "blobDictionaryCopy", access, mutation, mode, root, flags, initiallyShared,
                retainedOriginalPayload = ReferenceEquals(dictionary[128].value, bytes),
                sharedGetter = ReferenceEquals(output.GetValue(), dictionary),
                selected = Entry(128, selected), source = source.Select(item => Entry(item.Key, item.Value)).ToArray(),
                snapshot = Snapshot(output) };
        }
    }

    private static ValueBlobSparseArray Seed(int count)
    {
        var dictionary = new Dictionary<uint, BlobEntry>();
        foreach (var key in new uint[] { 128, 7, uint.MaxValue }.Take(count))
            dictionary.Add(key, new BlobEntry { blobRootId = key, value = new byte[] { (byte)key } });
        return new ValueBlobSparseArray(dictionary);
    }

    private static void Mutate(Dictionary<uint, BlobEntry> dictionary, string mutation)
    {
        var replacement = new BlobEntry { blobRootId = 77, value = new byte[] { 17 } };
        switch (mutation) {
            case "overwriteFirst": if (dictionary.ContainsKey(128)) dictionary[128] = replacement; break;
            case "add": dictionary[9] = replacement; break;
            case "removeFirst": dictionary.Remove(128); break;
            case "removeMissing": dictionary.Remove(9); break;
            case "clear": dictionary.Clear(); break;
            case "removeReadd": dictionary.Remove(128); dictionary[128] = replacement; break;
            case "clearAdd": dictionary.Clear(); dictionary[9] = replacement; break;
            case "removeTwoAddTwo": dictionary.Remove(128); dictionary.Remove(7); dictionary[9] = replacement; dictionary[10] = replacement; break;
        }
    }

    private static readonly string[] Mutations = { "overwriteFirst", "add", "removeFirst", "removeMissing", "clear", "removeReadd", "clearAdd", "removeTwoAddTwo" };

    private static IEnumerator<object> Iterator(Dictionary<uint, BlobEntry> dictionary, string access)
    {
        // Select creates a lazy iterator. Create the actual Dictionary enumerator now,
        // so mutations before the first MoveNext also exercise its version check.
        if (access == "keys") return new KeyIterator(dictionary.Keys.GetEnumerator());
        if (access == "values") return new ValueIterator(dictionary.Values.GetEnumerator());
        return new EntryIterator(dictionary.GetEnumerator());
    }

    private abstract class Adapter : IEnumerator<object>
    {
        public abstract bool MoveNext();
        public abstract object Current { get; }
        object System.Collections.IEnumerator.Current => Current;
        public void Reset() => throw new NotSupportedException();
        public abstract void Dispose();
    }
    private sealed class EntryIterator(Dictionary<uint, BlobEntry>.Enumerator iterator) : Adapter
    {
        public override bool MoveNext() => iterator.MoveNext();
        public override object Current => Entry(iterator.Current.Key, iterator.Current.Value);
        public override void Dispose() => iterator.Dispose();
    }
    private sealed class KeyIterator(Dictionary<uint, BlobEntry>.KeyCollection.Enumerator iterator) : Adapter
    {
        public override bool MoveNext() => iterator.MoveNext();
        public override object Current => new { key = iterator.Current };
        public override void Dispose() => iterator.Dispose();
    }
    private sealed class ValueIterator(Dictionary<uint, BlobEntry>.ValueCollection.Enumerator iterator) : Adapter
    {
        public override bool MoveNext() => iterator.MoveNext();
        public override object Current => new { root = iterator.Current.blobRootId, hex = Hex(iterator.Current.value) };
        public override void Dispose() => iterator.Dispose();
    }

    internal static IEnumerable<object> GenerateEnumerators()
    {
        foreach (var count in new[] { 0, 1, 3 })
        foreach (var access in new[] { "entries", "values", "keys" })
        foreach (var timing in new[] { "before", "one", "end" })
        foreach (var mutation in Mutations) {
            var output = Seed(count); var dictionary = output.GetValue();
            using var iterator = Iterator(dictionary, access);
            var steps = new List<object>();
            bool Next() {
                bool moved = iterator.MoveNext();
                steps.Add(new { done = !moved, value = moved ? iterator.Current : null });
                return moved;
            }
            if (timing == "one") Next();
            if (timing == "end") while (Next()) { }
            Mutate(dictionary, mutation);
            Exception error = null;
            try { while (Next()) { } } catch (Exception failure) { error = failure; }
            yield return new { kind = "blobDictionaryEnumerator", count, access, timing, mutation, steps,
                errorType = error?.GetType().Name, message = error?.Message, snapshot = Snapshot(output) };
        }
    }

    internal static IEnumerable<object> GenerateForEach()
    {
        foreach (var count in new[] { 0, 1, 3 })
        foreach (var timing in new[] { "first", "last" })
        foreach (var mutation in Mutations) {
            var output = Seed(count); var dictionary = output.GetValue(); var entries = new List<object>();
            Exception error = null;
            try {
                foreach (var item in dictionary) {
                    var selected = item.Value; selected.blobRootId = 33;
                    if (selected.value?.Length > 0) selected.value[0] = 66;
                    entries.Add(Entry(item.Key, selected));
                    if (entries.Count == (timing == "first" ? 1 : count)) Mutate(dictionary, mutation);
                }
            } catch (Exception failure) { error = failure; }
            yield return new { kind = "blobDictionaryForEach", count, timing, mutation, entries,
                errorType = error?.GetType().Name, message = error?.Message, snapshot = Snapshot(output) };
        }
    }
}
