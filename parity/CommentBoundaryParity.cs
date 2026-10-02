using System.Reflection;
using S7CommPlusDriver;

internal static class CommentBoundaryParity
{
    internal static IEnumerable<object> Generate()
    {
        const string model = "<Part Kind='DBSource'><Member ID='1' Name='Value'/><Member ID='\ufeff' Name='Value'/></Part>";
        var inputs = new List<string?> { null, "", " ", "\u0085", "\ufeff" };
        foreach (var path in new[] { "1", "\ufeff", "\u0085", " " })
        foreach (var content in new[] { "", " ", "\u0085", "\ufeff", " text ", "<b> </b>", "<![CDATA[ ]]>", "<b>nested</b> text" })
            inputs.Add($"<Root><Comment Path='{path}' RefID='0xA'><DictEntry Language='1033'>{content}</DictEntry></Comment></Root>");
        foreach (var xml in inputs)
        {
            string? error = null; int? count = null;
            IReadOnlyDictionary<int, string>? symbol = null, address = null;
            try
            {
                var catalog = S7CommPlusSymbolCommentParser.Parse(0x8a0e0001, "DB", xml!, model);
                count = catalog.Count;
                catalog.TryGetComments(new VarInfo { Name = "DB.Value" }, out symbol);
                catalog.TryGetComments(new VarInfo { AccessSequence = "8A0E0001.A" }, out address);
            }
            catch (Exception exception) { error = exception.GetType().Name; }
            yield return new { kind = "commentXmlBoundary", xml, model, error, count, symbol, address };
        }
        var parse = typeof(S7CommPlusSymbolCommentParser).GetMethod("TryParseUInt32", BindingFlags.Static | BindingFlags.NonPublic)!;
        foreach (var text in new string?[] { null, "", "0", "-0", "+0", "-1", "4294967295", "4294967296", " 1 ", "\u00851", "1\0", "1 \0\0", "1\0 ",
            "0x0", "0XFFFFFFFF", "0x100000000", "0x Ff ", "0xFF\0", "0x+1", " 0xFF", "١", "0x\u0085FF", "0x000000000000000000000000000000001" })
        {
            var arguments = new object?[] { text, 0u };
            var success = (bool)parse.Invoke(null, arguments)!;
            yield return new { kind = "commentUInt32Boundary", text, success, value = (uint)arguments[1]! };
        }
    }
}
