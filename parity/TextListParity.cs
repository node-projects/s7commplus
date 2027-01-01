using System.Text;
using S7CommPlusDriver;

internal static class TextListParity
{
    internal static IEnumerable<object> Generate()
    {
        var entries = new[] { new S7CommPlusTextListEntry(-10, 20, "range"), new S7CommPlusTextListEntry(2, 2, "exact"), new S7CommPlusTextListEntry(3, 3, null) };
        var lists = new[] {
            new S7CommPlusTextList(512, 1031, S7CommPlusTextListScope.LanguageSpecific, entries),
            new S7CommPlusTextList(512, 1031, S7CommPlusTextListScope.LanguageSpecific, new[] { new S7CommPlusTextListEntry(50, 50, "duplicate") }),
            new S7CommPlusTextList(512, 0, S7CommPlusTextListScope.LanguageIndependent, new[] { new S7CommPlusTextListEntry(50, 50, "fallback") }),
            new S7CommPlusTextList(1584, 0, S7CommPlusTextListScope.LanguageIndependent, entries)
        };
        var catalog = new S7CommPlusTextListCatalog(new[] { 1031, 1033, 1031, 0 }, lists);
        foreach (var name in new[] { null, "", " 512", "512", "513w", "513W", "512garbage", "513Wextra", "2147483648", "٠", "𝟘", "000512", "0W" })
        foreach (var value in new long[] { long.MinValue, -10, 2, 3, 20, 50, long.MaxValue })
        foreach (var language in new[] { 1031, 1033, 0 })
            yield return new { kind = "textListResolve", name, value = value.ToString(), language, text = catalog.ResolveText(name, value, language) };

        var proDiag = Enumerable.Range(0x8200, 4)
            .Select(id => new S7CommPlusTextList(id, 0, S7CommPlusTextListScope.LanguageIndependent,
                new[] { new S7CommPlusTextListEntry(2, 2, id.ToString("X")) })).ToArray();
        var names = new Dictionary<string, int> {
            ["SYSTEM_Global_ProDiag_SupervisionCategories"] = 0x8203,
            ["Project_20261226_1"] = 0x8201,
            ["33280"] = 0x8202
        };
        foreach (var custom in new[] { false, true }) {
            var named = new S7CommPlusTextListCatalog(new[] { 1031 }, proDiag, custom ? names : null);
            foreach (var name in new[] { "SYSTEM_Global_ProDiag_SupervisionCategories", "SYSTEM_Global_ProDiag_SupervisionSubCategories1",
                "SYSTEM_Global_ProDiag_SupervisionSubCategories2", "SYSTEM_Global_ProDiag_SupervisionTypes",
                "system_global_prodiag_supervisiontypes", "Project_20261226_1", "Project_20261226_33280", "33280" })
                yield return new { kind = "textListName", name, custom, text = named.ResolveText(name, 2, 1031) };
        }

        var large = Enumerable.Range(-16, 33).Select(i => new S7CommPlusTextListEntry(i * 2, i * 2, (i * 2).ToString())).ToList();
        foreach (var mixed in new[] { false, true }) {
            if (mixed) {
                large.Insert(0, new S7CommPlusTextListEntry(-32, 32, "Range"));
                large.Add(new S7CommPlusTextListEntry(0, 0, "Duplicate"));
            }
            var list = new S7CommPlusTextList(1, 1031, S7CommPlusTextListScope.LanguageSpecific, large);
            foreach (var value in Enumerable.Range(-33, 67).Append(int.MinValue).Append(int.MaxValue)) {
                var match = list.TryResolve(value, out var text);
                yield return new { kind = "textListLarge", value, mixed, match, text };
            }
        }

        foreach (var legacy in new[] { false, true }) {
            using var lt = new MemoryStream(); using var et = new MemoryStream(); using var st = new MemoryStream();
            var l = new BinaryWriter(lt); var e = new BinaryWriter(et); var s = new BinaryWriter(st);
            l.Write(new byte[16]); l.Write(2u);
            l.Write((ushort)512); l.Write(0u); l.Write((ushort)32768); l.Write(0u);
            e.Write(3u);
            var text = Encoding.UTF8.GetBytes("Grüße 😀"); s.Write((ushort)text.Length); s.Write(text);
            foreach (var value in new[] { 0, 65535, legacy ? 42 : int.MinValue }) {
                if (legacy) e.Write((ushort)value); else e.Write(value);
                e.Write(0u);
            }
            var tables = new[] { lt.ToArray(), et.ToArray(), st.ToArray() };
            // All truncations preserve native error behavior and any already decoded lists.
            for (int table = -1; table < 3; table++) {
                for (int length = 0; length < (table < 0 ? 1 : tables[table].Length); length++) {
                    var input = tables.Select((bytes, index) => index == table ? bytes.Take(length).ToArray() : bytes).ToArray();
                    var decoded = new List<S7CommPlusTextList>();
                    var result = S7CommPlusTextListService.DecodeTextListLibrary(input[0], input[1], input[2], 1031, S7CommPlusTextListScope.LanguageSpecific, decoded);
                    yield return new { kind = "textListDecode", tables = input.Select(Convert.ToHexString).ToArray(), result,
                        lists = decoded.Select(x => new { listId = x.ListId, languageId = x.LanguageId, scope = (int)x.Scope, textListType = (int)x.TextListType,
                            entries = x.Entries.Select(y => new { from = y.From, to = y.To, text = y.Text }) }) };
                }
            }
        }
    }
}
