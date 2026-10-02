using System.Reflection;
using S7CommPlusDriver;

internal static class MetadataHelperParity
{
    private sealed record Tree(uint relationId, uint classId, Tree[] children);
    internal static IEnumerable<object> Generate()
    {
        var leaf = new Tree(2, 20, Array.Empty<Tree>());
        var roots = new[] { new Tree(1, 10, new[] { leaf }), new Tree(3, 20, Array.Empty<Tree>()) };
        foreach (var mode in new[] { "null", "empty", "root", "childFirst", "sibling", "deep", "absent", "predicateFailure" }) {
            Tree[] input = mode switch {
                "null" => null, "empty" => Array.Empty<Tree>(),
                "deep" => new[] { new Tree(1, 10, new[] { new Tree(2, 20, new[] { new Tree(3, 30, Array.Empty<Tree>()) }) }) },
                _ => roots
            };
            var targets = mode switch { "root" => new uint[] { 1 }, "childFirst" => new uint[] { 2, 3 }, "sibling" or "deep" => new uint[] { 3 }, _ => new uint[] { 999 } };
            var objects = new List<PObject>();
            PObject Build(Tree tree) { var obj = new PObject(tree.relationId, tree.classId, 0); objects.Add(obj); foreach (var child in tree.children) obj.AddObject(Build(child)); return obj; }
            var pObjects = input?.Select(Build).ToArray(); var visited = new List<uint>();
            var providedError = new InvalidOperationException("predicate failure");
            Func<PObject, bool> predicate = obj => {
                visited.Add(obj.RelationId);
                if (mode == "predicateFailure" && obj.RelationId == 2) throw providedError;
                return targets.Contains(obj.RelationId);
            };
            PObject found = null; Exception failure = null;
            try { found = (PObject)typeof(S7CommPlusMetadataService).GetMethod("FindObject", BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, new object[] { pObjects, predicate }); }
            catch (TargetInvocationException error) { failure = error.InnerException; }
            yield return new { kind = "metadataFindObject", mode, input, targets, visited, found = found?.RelationId,
                retainedReference = found == null || objects.Any(obj => ReferenceEquals(obj, found)),
                errorType = failure?.GetType().Name, message = failure?.Message,
                retainedError = failure == null || ReferenceEquals(failure, providedError) };
        }
        foreach (var mode in new[] { "null", "scalar", "nullArray", "empty", "short", "nullName", "full" }) {
            string[] input = mode switch { "nullArray" => null, "empty" => Array.Empty<string>(), "short" => new[] { "1", "2" }, "nullName" => new[] { "1", "2", null }, _ => new[] { "1", "2", "Project", "ignored" } };
            PValue value = mode == "null" ? null : mode == "scalar" ? new ValueWString("scalar") : new ValueWStringArray(input);
            yield return new { kind = "cpuProjectName", mode, input, result = S7CommPlusMetadataService.GetOptionalCpuProjectName(value) };
        }
        foreach (var mode in new[] { "null", "scalar", "missing", "present", "nullElement", "packed", "unsignedId" }) {
            var elementId = mode == "unsignedId" ? -1 : (int)Ids.AS_DIS_OperatingState;
            var structure = new ValueStruct(mode == "packed" ? 0x02000043u : 1u);
            PValue provided = mode == "nullElement" ? null : new ValueDInt(8);
            if (mode != "missing") structure.AddStructElement(unchecked((uint)elementId), provided);
            PValue input = mode == "null" ? null : mode == "scalar" ? new ValueDInt(8) : structure;
            var args = new object[] { input, elementId, null };
            var success = (bool)typeof(S7CommPlusMetadataService).GetMethod("TryGetStructElement", BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, args);
            yield return new { kind = "metadataStructElement", mode, elementId, success,
                isNull = args[2] == null, retainedElement = args[2] == null || ReferenceEquals(args[2], provided) };
        }
    }
}
