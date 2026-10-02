using S7CommPlusDriver;
internal static class SymbolCommentParity
{
    internal static IEnumerable<object> Generate()
    {
        const string model = "<Root><Part Kind='DBSource'><Member ID='1' Name='Values'/></Part></Root>";
        foreach (var language in new[] { "de-DE", "en-US", "1031", "-1", "", "bad_!", "fr-FR" })
        foreach (var reference in new[] { "12", "0xA", "-1", "4294967296" })
        {
            var xml = $"<Root><Comment Path='1'><DictEntry Lanuage='{language}'>Nested <b>text</b></DictEntry></Comment><Comment RefID='{reference}'><DictEntry Language='1033'>Direct</DictEntry></Comment></Root>";
            var catalog = S7CommPlusSymbolCommentParser.Parse(0x8a0e0001, "DB", xml, model);
            catalog.TryGetComments(new VarInfo { Name = "DB.Values[3]" }, out var symbol);
            catalog.TryGetComments(new VarInfo { AccessSequence = "8a0e0001.A" }, out var address);
            yield return new { kind = "symbolComments", xml, model, count = catalog.Count, symbol, address };
        }
    }
}
