using System.Xml;
using System.Xml.Linq;
internal static class XmlNameParity
{
    internal static IEnumerable<object> Generate()
    {
        var flags = new byte[65536];
        for (var value = 0; value < flags.Length; value++)
        {
            var character = ((char)value).ToString();
            if (Valid(character)) flags[value] |= 1;
            if (Valid("A" + character)) flags[value] |= 2;
        }
        yield return new { kind = "xmlNameCharacters", flags = Convert.ToBase64String(flags) };
        foreach (var name in new[] { "ſ", "Aſ", "é", "A·", "\u200c", "𐐨", "A𐐨", "\U000effff", "\U000f0000", "_", "A-", "A.", "0", "A0" })
        {
            bool parsed;
            try { parsed = XDocument.Parse($"<{name}/>").Root!.Name.LocalName == name; }
            catch (XmlException) { parsed = false; }
            yield return new { kind = "xmlNameBoundary", name, parsed, verified = Valid(name) };
        }
    }
    private static bool Valid(string name)
    {
        try { XmlConvert.VerifyNCName(name); return true; }
        catch (XmlException) { return false; }
    }
}
