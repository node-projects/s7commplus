using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class ModelDictionaryBehaviorParity
{
    private static readonly uint[] Keys = { 128, 7, uint.MaxValue };
    private static readonly string[] Mutations = { "overwriteFirst", "add", "removeFirst", "removeMissing", "clear", "removeReadd", "clearAdd", "removeTwoAddTwo", "removeLastAdd", "setNull" };
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static object Call(Func<object> action)
    {
        try { return new { value = action(), error = (object)null }; }
        catch (Exception error) { return new { value = (object)null, error = Fault(error) }; }
    }
    private static object Box(object value) => value switch {
        ValueDInt number => number.GetValue(),
        PObject child => new { relationId = child.RelationId, classId = child.ClassId, attributeId = child.AttributeId },
        ulong number => number.ToString(System.Globalization.CultureInfo.InvariantCulture),
        _ => value
    };
    private static object KeyBox(object key) => key is Tuple<uint, uint> tuple ? $"{tuple.Item1}:{tuple.Item2}" : key;
    private static object Entries<K, V>(Dictionary<K, V> dictionary) => dictionary == null ? null : dictionary.Select(pair => new { key = KeyBox(pair.Key), value = Box(pair.Value) }).ToArray();
    private static object Wire(object owner)
    {
        if (owner is not PObject output) return null;
        using var buffer = new MemoryStream(); buffer.WriteByte(99); int? length = null; Exception error = null;
        try { length = output.Serialize(buffer); } catch (Exception failure) { error = failure; }
        return new { length, encoded = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(), error = Fault(error) };
    }
    private static object Owner(string type) => type switch {
        "PObject" => new PObject(10, 20, 30),
        "GetMultiVariablesResponse" => new GetMultiVariablesResponse(2),
        "SetMultiVariablesResponse" => new SetMultiVariablesResponse(2),
        "Notification" => new Notification(2),
        _ => throw new ArgumentException(type)
    };
    private static void Mutate<K, V>(Dictionary<K, V> dictionary, string mutation, Func<uint, K> key, V replacement)
    {
        switch (mutation) {
            case "overwriteFirst": if (dictionary.ContainsKey(key(128))) dictionary[key(128)] = replacement; break;
            case "add": dictionary[key(9)] = replacement; break;
            case "removeFirst": dictionary.Remove(key(128)); break;
            case "removeMissing": dictionary.Remove(key(9)); break;
            case "clear": dictionary.Clear(); break;
            case "removeReadd": dictionary.Remove(key(128)); dictionary[key(128)] = replacement; break;
            case "clearAdd": dictionary.Clear(); dictionary[key(9)] = replacement; break;
            case "removeTwoAddTwo": dictionary.Remove(key(128)); dictionary.Remove(key(7)); dictionary[key(9)] = replacement; dictionary[key(10)] = replacement; break;
            case "removeLastAdd": dictionary.Remove(key(uint.MaxValue)); dictionary[key(9)] = replacement; break;
            case "setNull": dictionary[key(128)] = default; break;
        }
    }
    private static IEnumerable<object> Generate<K, V>(string type, string fieldName, Func<uint, K> key, Func<int, V> item)
    {
        foreach (var count in new[] { 0, 1, 3 }) {
            var field = Owner(type).GetType().GetField(fieldName)!;
            Dictionary<K, V> Get(object owner) => (Dictionary<K, V>)field.GetValue(owner);
            Dictionary<K, V> Source() { var result = new Dictionary<K, V>(); for (var i = 0; i < count; i++) result.Add(key(Keys[i]), item(i + 1)); return result; }
            object Seed() { var owner = Owner(type); var dictionary = Get(owner); for (var i = 0; i < count; i++) dictionary.Add(key(Keys[i]), item(i + 1)); return owner; }
            object Snapshot(object owner) => new { entries = Entries(Get(owner)), diagnostic = Call(() => owner.ToString()), wire = Wire(owner) };
            foreach (var access in new[] { "entries", "keys", "values" }) foreach (var timing in new[] { "before", "one", "end" }) foreach (var mutation in Mutations) {
                var owner = Seed(); var dictionary = Get(owner);
                IEnumerator iterator = access == "keys" ? (IEnumerator)dictionary.Keys.GetEnumerator()
                    : access == "values" ? (IEnumerator)dictionary.Values.GetEnumerator() : dictionary.GetEnumerator();
                var steps = new List<object>();
                bool Next() {
                    var moved = iterator.MoveNext(); object value = null;
                    if (moved) {
                        if (access == "keys") value = new { key = KeyBox(iterator.Current) };
                        else if (access == "values") value = new { value = Box(iterator.Current) };
                        else { var entry = (KeyValuePair<K, V>)iterator.Current; value = new { key = KeyBox(entry.Key), value = Box(entry.Value) }; }
                    }
                    steps.Add(new { done = !moved, value }); return moved;
                }
                if (timing == "one") Next(); if (timing == "end") while (Next()) {}
                Mutate(dictionary, mutation, key, item(77)); Exception error = null;
                try { while (Next()) {} } catch (Exception failure) { error = failure; }
                (iterator as IDisposable)?.Dispose();
                yield return new { kind = "modelDictionaryIterator", type, field = fieldName, count, access, timing, mutation, steps, error = Fault(error), snapshot = Snapshot(owner) };
            }
            foreach (var timing in new[] { "first", "last" }) foreach (var mutation in Mutations) {
                var owner = Seed(); var dictionary = Get(owner); var entries = new List<object>(); Exception error = null;
                try { foreach (var entry in dictionary) {
                    entries.Add(new { key = KeyBox(entry.Key), value = Box(entry.Value) });
                    if (entries.Count == (timing == "first" ? 1 : count)) Mutate(dictionary, mutation, key, item(77));
                } } catch (Exception failure) { error = failure; }
                yield return new { kind = "modelDictionaryForEach", type, field = fieldName, count, timing, mutation, entries, error = Fault(error), snapshot = Snapshot(owner) };
            }
            foreach (var mutation in Mutations) {
                var owner = Owner(type); var source = Source(); field.SetValue(owner, source); var captured = Get(owner);
                Mutate(source, mutation, key, item(77)); var snapshot = Snapshot(owner);
                var replacement = Source(); field.SetValue(owner, replacement); Mutate(source, "add", key, item(88));
                var replaced = Snapshot(owner); field.SetValue(owner, null);
                yield return new { kind = "modelDictionaryAssignment", type, field = fieldName, count, mutation,
                    retainedSource = ReferenceEquals(source, captured), source = Entries(source), snapshot, replaced, nullSnapshot = Snapshot(owner) };
            }
        }
    }
    private static IEnumerable<object> Operations()
    {
        foreach (var mode in new[] { "empty", "populated", "nullAttributes", "nullObjects", "nullRelations", "nullAttributeValue", "nullObjectValue" })
        foreach (var operation in new[] { "addAttribute", "getAttribute", "addRelation", "addObject", "addNullObject", "getObjectByClassId", "getMissingObject", "getObjects", "getObjectsByClassId", "serialize", "toString" }) {
            var owner = new PObject(10, 20, 30); var child = new PObject(1, 128, 40); var value = new ValueDInt(7);
            if (mode != "empty") { owner.AddAttribute(128, value); owner.AddObject(child); owner.AddRelation(128, 7); }
            switch (mode) {
                case "nullAttributes": owner.Attributes = null; break;
                case "nullObjects": owner.Objects = null; break;
                case "nullRelations": owner.Relations = null; break;
                case "nullAttributeValue": owner.Attributes[128] = null; break;
                case "nullObjectValue": owner.Objects[new Tuple<uint, uint>(128, 1)] = null; break;
            }
            using var bytes = new MemoryStream(); bytes.WriteByte(99);
            object result = Call(() => {
                switch (operation) {
                    case "addAttribute": owner.AddAttribute(128, value); return null;
                    case "getAttribute": return Box(owner.GetAttribute(128));
                    case "addRelation": owner.AddRelation(128, 9); return null;
                    case "addObject": owner.AddObject(child); return null;
                    case "addNullObject": owner.AddObject(null); return null;
                    case "getObjectByClassId": return Box(owner.GetObjectByClassId(128, 1));
                    case "getMissingObject": return Box(owner.GetObjectByClassId(uint.MaxValue, 7));
                    case "getObjects": return owner.GetObjects().Select(o => Box(o)).ToArray();
                    case "getObjectsByClassId": return owner.GetObjectsByClassId(128).Select(o => Box(o)).ToArray();
                    case "serialize": return owner.Serialize(bytes);
                    case "toString": return owner.ToString();
                    default: throw new ArgumentException(operation);
                }
            });
            yield return new { kind = "objectDictionaryOperation", mode, operation, result,
                attributes = Entries(owner.Attributes), objects = Entries(owner.Objects), relations = Entries(owner.Relations),
                encoded = Convert.ToHexString(bytes.ToArray()).ToLowerInvariant() };
        }
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var entry in Generate<uint, PValue>("PObject", "Attributes", k => k, i => new ValueDInt(i))) yield return entry;
        foreach (var entry in Generate<Tuple<uint, uint>, PObject>("PObject", "Objects", k => new(k, 3), i => new PObject((uint)i, 1, (uint)i))) yield return entry;
        foreach (var entry in Generate<uint, uint>("PObject", "Relations", k => k, i => (uint)i)) yield return entry;
        foreach (var entry in Generate<uint, PValue>("GetMultiVariablesResponse", "Values", k => k, i => new ValueDInt(i))) yield return entry;
        foreach (var entry in Generate<uint, ulong>("GetMultiVariablesResponse", "ErrorValues", k => k, i => (ulong)i)) yield return entry;
        foreach (var entry in Generate<uint, ulong>("SetMultiVariablesResponse", "ErrorValues", k => k, i => (ulong)i)) yield return entry;
        foreach (var entry in Generate<uint, PValue>("Notification", "Values", k => k, i => new ValueDInt(i))) yield return entry;
        foreach (var entry in Generate<uint, byte>("Notification", "ReturnValues", k => k, i => (byte)i)) yield return entry;
        foreach (var entry in Generate<uint, uint>("Notification", "OnlineStatusTableValues", k => k, i => (uint)i)) yield return entry;
        foreach (var entry in Operations()) yield return entry;
    }
}
