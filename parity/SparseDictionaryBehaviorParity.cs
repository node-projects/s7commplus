using System.Collections;
using S7CommPlusDriver;

internal static class SparseDictionaryBehaviorParity
{
    private static readonly uint[] Keys = { 128, 7, uint.MaxValue };
    private static readonly string[] Mutations = { "overwriteFirst", "add", "removeFirst", "removeMissing", "clear", "removeReadd", "clearAdd", "removeTwoAddTwo", "removeLastAdd", "setNull" };
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static object Box<T>(T value) => value is ValueVariant variant ? (object)variant.GetValue() : value;
    private static object Entries<T>(Dictionary<uint, T> values) => values.Select(v => new { key = v.Key, value = Box(v.Value) }).ToArray();
    private static object Snapshot<T>(PValue output, Func<PValue, Dictionary<uint, T>> get)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99); int? length = null; Exception error = null;
        try { length = output.Serialize(buffer); } catch (Exception failure) { error = failure; }
        return new { entries = Entries(get(output)), length, encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(), error = Fault(error), diagnostic = output.ToString() };
    }
    private static void Mutate<T>(Dictionary<uint, T> values, string mutation, T replacement)
    {
        switch (mutation) {
            case "overwriteFirst": if (values.ContainsKey(128)) values[128] = replacement; break;
            case "add": values[9] = replacement; break;
            case "removeFirst": values.Remove(128); break;
            case "removeMissing": values.Remove(9); break;
            case "clear": values.Clear(); break;
            case "removeReadd": values.Remove(128); values[128] = replacement; break;
            case "clearAdd": values.Clear(); values[9] = replacement; break;
            case "removeTwoAddTwo": values.Remove(128); values.Remove(7); values[9] = replacement; values[10] = replacement; break;
            case "removeLastAdd": values.Remove(uint.MaxValue); values[9] = replacement; break;
            case "setNull": values[128] = default; break;
        }
    }
    private static IEnumerable<object> Generate<T>(string type, Func<Dictionary<uint, T>, byte, PValue> create, Func<PValue, Dictionary<uint, T>> get, Func<int, T> item)
    {
        foreach (var count in new[] { 0, 1, 3 }) foreach (var flags in type == "Variant" ? new byte[] { 64 } : new byte[] { 64, 192 }) {
            Dictionary<uint, T> Source() { var result = new Dictionary<uint, T>(); for (var i = 0; i < count; i++) result.Add(Keys[i], item(i + 1)); return result; }
            PValue Output(Dictionary<uint, T> source) => create(source, flags);
            foreach (var access in new[] { "entries", "keys", "values" }) foreach (var timing in new[] { "before", "one", "end" }) foreach (var mutation in Mutations) {
                var source = Source(); var output = Output(source); var dictionary = get(output);
                // Create the actual strongly typed enumerator now. IEnumerable's empty-map
                // optimization returns a singleton instead and skips dictionary version checks.
                IEnumerator iterator = access == "keys" ? (IEnumerator)dictionary.Keys.GetEnumerator()
                    : access == "values" ? (IEnumerator)dictionary.Values.GetEnumerator() : dictionary.GetEnumerator();
                var steps = new List<object>();
                bool Next() {
                    var moved = iterator.MoveNext(); object value = null;
                    if (moved) {
                        if (access == "keys") value = new { key = (uint)iterator.Current };
                        else if (access == "values") value = new { value = Box((T)iterator.Current) };
                        else { var entry = (KeyValuePair<uint, T>)iterator.Current; value = new { key = entry.Key, value = Box(entry.Value) }; }
                    }
                    steps.Add(new { done = !moved, value }); return moved;
                }
                if (timing == "one") Next(); if (timing == "end") while (Next()) {}
                Mutate(dictionary, mutation, item(77)); Exception error = null;
                try { while (Next()) {} } catch (Exception failure) { error = failure; }
                (iterator as IDisposable)?.Dispose();
                yield return new { kind = "sparseDictionaryIterator", type, count, flags, access, timing, mutation, steps, error = Fault(error),
                    sharesGetter = ReferenceEquals(dictionary, get(output)), getter = Entries(dictionary), source = Entries(source), snapshot = Snapshot(output, get) };
            }
            foreach (var timing in new[] { "first", "last" }) foreach (var mutation in Mutations) {
                var source = Source(); var output = Output(source); var dictionary = get(output); var entries = new List<object>(); Exception error = null;
                try { foreach (var entry in dictionary) {
                    entries.Add(new { key = entry.Key, value = Box(entry.Value) });
                    if (entries.Count == (timing == "first" ? 1 : count)) Mutate(dictionary, mutation, item(77));
                } } catch (Exception failure) { error = failure; }
                yield return new { kind = "sparseDictionaryForEach", type, count, flags, timing, mutation, entries, error = Fault(error),
                    getter = Entries(dictionary), source = Entries(source), snapshot = Snapshot(output, get) };
            }
            foreach (var mutation in Mutations) {
                var source = Source(); var output = Output(source); var first = get(output); var second = get(output);
                Mutate(source, mutation, item(77));
                yield return new { kind = "sparseDictionarySource", type, count, flags, mutation, source = Entries(source), first = Entries(first), second = Entries(second),
                    sharesGetter = ReferenceEquals(first, second), sharesSource = ReferenceEquals(first, source), snapshot = Snapshot(output, get) };
            }
        }
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var value in Generate("DInt", (source, flags) => new ValueDIntSparseArray(source, flags), value => ((ValueDIntSparseArray)value).GetValue(), i => i)) yield return value;
        foreach (var value in Generate("UDInt", (source, flags) => new ValueUDIntSparseArray(source, flags), value => ((ValueUDIntSparseArray)value).GetValue(), i => (uint)i)) yield return value;
        foreach (var value in Generate("WString", (source, flags) => new ValueWStringSparseArray(source, flags), value => ((ValueWStringSparseArray)value).GetValue(), i => "value" + i)) yield return value;
        foreach (var value in Generate("Variant", (source, flags) => new ValueVariantSparseArray(source), value => ((ValueVariantSparseArray)value).GetValue(), i => new ValueVariant((uint)i))) yield return value;
    }
}
