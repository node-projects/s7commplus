using System.Security.Cryptography;
using System.Text;
using System.Xml;
using System.Xml.Linq;
internal static class XmlEntityBudgetParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var depth in new[] { 0, 1, 2 })
        foreach (var delta in new[] { -1, 0, 1 })
        foreach (var attribute in new[] { false, true })
            yield return Observe(10000000 - depth * 4 + delta, depth, attribute, false);
        foreach (var attribute in new[] { false, true })
            yield return Observe(2000000, 0, attribute, true);
    }
    private static object Observe(int leafLength, int depth, bool attribute, bool carriageReturn)
    {
        var declarations = new StringBuilder();
        for (var index = 0; index < depth; index++) declarations.Append($"<!ENTITY e{index} '&e{index + 1};'>");
        var body = carriageReturn ? string.Concat(Enumerable.Repeat("&#13;", leafLength)) : new string('A', leafLength);
        declarations.Append($"<!ENTITY e{depth} '{body}'>");
        var content = attribute ? "<Root Name='&e0;'/>": "<Root>&e0;</Root>";
        string? error = null, textHash = null, attributeHash = null;
        int? textLength = null, attributeLength = null;
        try {
            var root = XDocument.Parse($"<!DOCTYPE Root [{declarations}]>{content}").Root!;
            var text = root.Value; var value = (string?)root.Attribute("Name");
            textLength = text.Length; attributeLength = value?.Length;
            textHash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text))).ToLowerInvariant();
            if (value != null) attributeHash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value))).ToLowerInvariant();
        } catch (XmlException) { error = nameof(XmlException); }
        return new { kind = "xmlEntityBudget", leafLength, depth, attribute, carriageReturn, error, textLength, attributeLength, textHash, attributeHash };
    }
}
