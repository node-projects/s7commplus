using System.Globalization;

internal static class NumberCultureParity
{
    internal static IEnumerable<object> Generate()
    {
        var baseIds = Enumerable.Range(1, 65535).Where(id => {
            try { CultureInfo.GetCultureInfo(id); return true; }
            catch (CultureNotFoundException) { return false; }
        }).ToArray();
        // LCIDs carry a four-bit sort identifier. Both CPU culture descriptors
        // and alarm formatting accept these IDs; capture the complete finite
        // sort domain for every supported base language rather than a few samples.
        var ids = Enumerable.Range(0, 65536).Concat(CultureInfo.GetCultures(CultureTypes.AllCultures).Select(c => c.LCID))
            .Concat(baseIds.SelectMany(id => Enumerable.Range(1, 15).Select(sort => id | sort << 16)))
            .Concat(new[] { -1, int.MaxValue }).Distinct().OrderBy(id => id);
        foreach (var id in ids) {
            CultureInfo culture;
            try { culture = CultureInfo.GetCultureInfo(id); }
            catch (CultureNotFoundException) { continue; }
            catch (ArgumentOutOfRangeException) { continue; }
            var f = culture.NumberFormat;
            yield return new { kind = "numberCulture", id, name = culture.Name, culture = new { decimalSeparator = f.NumberDecimalSeparator,
                negativeSign = f.NegativeSign, positiveSign = f.PositiveSign, nanSymbol = f.NaNSymbol,
                positiveInfinitySymbol = f.PositiveInfinitySymbol, negativeInfinitySymbol = f.NegativeInfinitySymbol } };
        }
    }
}
