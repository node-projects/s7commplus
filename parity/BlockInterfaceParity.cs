using System.Reflection;
using S7CommPlusDriver;

internal static class BlockInterfaceParity
{
    internal static IEnumerable<object> Generate()
    {
        var type = typeof(S7CommPlusSymbolCommentParser).GetNestedType("BlockInterfaceModel", BindingFlags.NonPublic)!;
        var create = type.GetMethod("TryCreate", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)!;
        var resolve = type.GetMethod("TryResolveMemberPath", BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic)!;
        var models = new List<string?> { null, "", " ", "\u0085", "\ufeff", "<Root/>", "<Root>",
            "<Part Kind='DBSource'><Member ID='1' Name='Value'/></Part>" };
        foreach (var kind in new[] { "DBSource", "dbsource", "dbſource", "DbSource", " DBSource " })
        foreach (var comments in new[] { "Comments", "COMMENTS", "commentſ" })
            models.Add($"<Root><Part Kind='Ignored'/><Part Kind='{kind}'><Member ID='1' Name='Root' SubPartIndex='0'/><Member ID='Space' Name=' '/><Member ID='' Name='Blank'/><Member ID='Dup' Name='First'/><Member ID='Dup' Name='Second'/></Part><Part Kind='{comments}'><Member ID='2' Name='CommentPart'/></Part><Part Kind='Struct'><Member ID='2' Name='Child' SubPartIndex='1'/></Part><Part Kind='Struct'><Member ID='3' Name='Leaf'/></Part></Root>");
        foreach (var attribute in new[] { "SubPartIndex", "subpartindex", "ſubPartIndex", "x:SubPartIndex" })
        foreach (var index in new[] { "0", "-0", "+0", " 0 ", "2147483648", "-1", "\u00850", "١" })
            models.Add($"<Root xmlns:x='urn:test'><Part x:Kind='DBSource'><Member x:ID='1' x:Name='Root' {attribute}='{index}'/></Part><Part Kind='Struct'><Member ID='2' Name='Child'/></Part></Root>");
        foreach (var xml in models)
        {
            object? model = null; string? error = null;
            try { model = create.Invoke(null, new object?[] { xml }); }
            catch (TargetInvocationException exception) { error = exception.InnerException!.GetType().Name; }
            var paths = new List<object>();
            if (model != null)
            {
                foreach (var path in new[] { "1", "1:2", "1:2:3", "Space", "space", "", "Dup", "missing", "1::3" })
                {
                    var arguments = new object?[] { path, null };
                    var success = (bool)resolve.Invoke(model, arguments)!;
                    paths.Add(new { path, success, memberPath = (string?)arguments[1] });
                }
            }
            yield return new { kind = "blockInterfaceBoundary", xml, created = model != null, error, paths };
        }
    }
}
