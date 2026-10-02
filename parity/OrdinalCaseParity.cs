using System.Text;

internal static class OrdinalCaseParity
{
    internal static IEnumerable<object> Generate()
    {
        var mapping = new Dictionary<int, int>();
        for (var code = 0; code <= 0x10ffff; code++)
        {
            if (!Rune.IsValid(code)) continue;
            var rune = new Rune(code);
            var upper = Rune.ToUpperInvariant(rune);
            if (upper != rune && StringComparer.OrdinalIgnoreCase.Equals(rune.ToString(), upper.ToString()))
                mapping.Add(code, upper.Value);
        }
        yield return new { kind = "ordinalCaseMap", mapping };
        foreach (var pair in new[] { ("Tags", "tags"), ("ß", "SS"), ("ﬃ", "FFI"), ("ı", "I"),
            ("ſ", "S"), ("K", "k"), ("σ", "ς"), ("é", "É"), ("𐐨", "𐐀"), ("ᾀ", "ᾈ"),
            ("測試", "測試"), ("i", "İ"), ("\ud800", "\ud800"), ("A\ud800", "a\ud800") })
            yield return new { kind = "ordinalCase", left = pair.Item1, right = pair.Item2,
                equal = StringComparer.OrdinalIgnoreCase.Equals(pair.Item1, pair.Item2) };
    }
}
