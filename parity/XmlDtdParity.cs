using System.Xml;
using System.Xml.Linq;
internal static class XmlDtdParity
{
    private static object Snapshot(XElement element) => new { local = element.Name.LocalName, uri = element.Name.NamespaceName,
        attributes = element.Attributes().Where(a => !a.IsNamespaceDeclaration && a.Name.NamespaceName == "").ToDictionary(a => a.Name.LocalName, a => a.Value),
        allAttributes = element.Attributes().Select(a => new { local = a.Name.LocalName, value = a.Value }),
        children = element.Elements().Select(Snapshot), text = element.Value };
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new[] { "1.0", "1.1", "1.2", "2.0", "1", "1.00", "1.0suffix", "1.01", "1.0 ", "1.0&amp;", "1.0<", "1.0\t" })
            yield return Observe($"<?xml version='{version}'?><Root/>");
        foreach (var encoding in new[] { "utf-8", "UTF-16", "ascii", "windows-1252", "unknown-encoding", "1invalid", "utf 8", "", "é", "a&b", "a<b", "a>b", "a\tb", "a\nb", "a\rb" })
            yield return Observe($"<?xml version='1.0' encoding='{encoding}'?><Root>é</Root>");
        foreach (var standalone in new[] { "yes", "no", "YES", "true", "" })
            yield return Observe($"<?xml version='1.0' standalone='{standalone}'?><Root/>");
        foreach (var xml in new[] {
            "<?xml encoding='bad' version='1.0'?><Root/>", "<?xml version='1.0' encoding='bad' encoding='worse'?><Root/>",
            "<?xml version='1.0' encoding=bad?><Root/>", "<?xml version='1.0' Encoding='bad'?><Root/>",
            "<?xml version='1.0' encoding='a?>b'?><Root/>", " <?xml version='1.0' encoding='bad'?><Root/>",
            "\uFEFF<?xml version='1.0' encoding='bad'?><Root/>", "<?xml version='1.0'encoding='bad'?><Root/>",
            "<?xml version='1.0' standalone='yes' encoding='bad'?><Root/>", "<?xml encoding='bad'?><Root/>" }) yield return Observe(xml);
        foreach (var xml in new[] { "\uFEFF<Root/>", "\uFEFF\uFEFF<Root/>",
            "<?xml version='1.0\"'?><Root/>", "<?xml version='1.0' encoding=\"a' b\"?><Root/>" }) yield return Observe(xml);
        foreach (var target in new[] { "instruction", "a:b", "a::b", "ſ", "é", "1", "XML", "xml-stylesheet" })
        foreach (var placement in new[] { "<?{0} data?><Root/>", "<Root><?{0} data?></Root>", "<Root/><?{0} data?>" })
            yield return Observe(string.Format(placement, target));
        foreach (var body in new[] { "&", "&missing", "&missing;", "&1;", "&ſ;", "&#;", "&#x;", "&#X41;", "&#12;", "&#xD800;", "a' 'b", "a < b", "&a:b;", "&a::b;" })
            yield return Observe($"<!DOCTYPE Root [<!ENTITY value '{body}'>]><Root/>");
        foreach (var trivia in new[] { "<!-- valid -->", "<!-- invalid -- comment -->", "<!-- invalid --->", "<?instruction ]> ?>", "<?instruction [ ?>", "<?xml version='1.0'?>", "<?XML data?>", "<?ſ data?>", "<?a:b data?>", "<?1 data?>" })
            yield return Observe($"<!DOCTYPE Root [{trivia}<!ENTITY value 'text'>]><Root>&value;</Root>");
        foreach (var size in new[] { 4094, 4095, 4096, 4097, 8192 }) {
            yield return Observe("<Root>" + new string(' ', size) + "</Root>");
            yield return Observe("<Root>" + string.Concat(Enumerable.Repeat("&#13;", size)) + "</Root>");
            yield return Observe("<!DOCTYPE Root [<!ENTITY value '" + new string(' ', size) + "'>]><Root>&value;</Root>");
            yield return Observe("<!DOCTYPE Root [<!ENTITY value '" + string.Concat(Enumerable.Repeat("&#13;", size)) + "'>]><Root>&value;</Root>");
        }
        foreach (var xml in new[] { "<Root>&#13;</Root>", "<Root> &#9; <Child/>  </Root>",
            "<Root><Child Name='&#13;'/>   </Root>", "<Root><!-- &#13; -->   </Root>",
            "<Root>\0</Root>", "<!DOCTYPE Root [<!ENTITY value '&#13;'>]><Root>&#00013;<Child/>&value;</Root>" }) yield return Observe(xml);
        foreach (var body in new[] { "text", "A&amp;B", "A&#xD;B", "&#38;amp;", "<Child>inside</Child>", "&#60;Child/>" })
        foreach (var content in new[] { "<Root>&value;</Root>", "<Root Name='&value;'/>", "<Root><![CDATA[&value;]]><!-- &value; --></Root>" })
            yield return Observe($"<!DOCTYPE Root [<!ENTITY value \"{body}\">]>{content}");
        foreach (var xml in new[] {
            "<!DOCTYPE Root [<!ENTITY value 'quote &quot; and &apos;'>]><Root Name='&value;'/>",
            "<!DOCTYPE Root [<!ENTITY first 'A'><!ENTITY second '&first;B'>]><Root>&second;</Root>",
            "<!DOCTYPE Root [<!ENTITY second '&first;B'><!ENTITY first 'A'>]><Root>&second;</Root>",
            "<!DOCTYPE Root [<!ENTITY value 'first'><!ENTITY value 'second'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value ''>]><Root>&value;</Root>",
            "<!DOCTYPE Other [<!ENTITY value 'x'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '&value;'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '&unknown;'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '&unknown;'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY value SYSTEM 'https://example.invalid/entity'>]><Root>&value;</Root>",
            "<!DOCTYPE Root SYSTEM 'https://example.invalid/schema'><Root/>",
            "<!DOCTYPE Root [<!ENTITY value SYSTEM 'https://example.invalid/entity'>]><Root Name='&value;'/>",
            "<!DOCTYPE Root [<!ENTITY value '&#0;'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY value 'text'>]><Root>&value;&value;</Root>",
            "<!DOCTYPE Root [<!-- <!ENTITY fake 'x'> --><!ENTITY value 'text'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY ſ 'text'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY value 'text'>]><Root Name='&value;'> &value; </Root>",
            "<!DOCTYPE Root [<!ENTITY value '<Child/>'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '&lt;Child/&gt;'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '&#x26;#x41;'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '<Child>'>]><Root>&value;</Child></Root>",
            "<!DOCTYPE Root [<!ENTITY first '<Child>'><!ENTITY second '</Child>'>]><Root>&first;&second;</Root>",
            "<!DOCTYPE Root [<!ENTITY value '<Child Name=\"A&#xD;B\"/>'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % declarations \"<!ENTITY value 'text'>\">%declarations;]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % first \"<!ENTITY value 'first'>\"><!ENTITY % first \"<!ENTITY value 'second'>\">%first;]><Root>&value;</Root>",
            "<!DOCTYPE Root [%unknown;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % external SYSTEM 'https://example.invalid/entity'>%external;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'><!ENTITY general '%value;'>]><Root>&general;</Root>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'>]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'>]><Root>%value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'> <!-- %unknown; -->]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % declaration \"<!ENTITY value '&#65;'>\">%declaration;]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % invalid 'text'>%invalid;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value '&unknown;'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value '&#0;'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value '%value;'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value \"<!ENTITY other 'x'>\">%value;%value;]><Root>&other;</Root>",
            "<!DOCTYPE Root [<!ENTITY % ſ 'text'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % second \"<!ENTITY value 'nested'>\"><!ENTITY % first '&#37;second;'>%first;]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % first '&#37;first;'>%first;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % first '&#37;second;'><!ENTITY % second '&#37;first;'>%first;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'><!ENTITY general '% literal'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'><!ENTITY general '%value'>]><Root/>",
            "<!DOCTYPE Root [%unknown]><Root/>",
            "<!DOCTYPE Root [%ſ;]><Root/>",
            "<!DOCTYPE Root [<?instruction %unknown; ?>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % definition \"<!-- comment --><!ENTITY value 'x'>\">%definition;]><Root>&value;</Root>",
            "<!DOCTYPE Root [<!ENTITY % definition \"<!ENTITY value\">%definition; 'x'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value '&#37;unknown;'>%value;]><Root/>",
            "<!DOCTYPE Root [<!ENTITY % value 'text'>%value;]><Root/>" }) yield return Observe(xml);
        foreach (var type in new[] { "CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS", "(one|two)", "NOTATION (one|two)" })
        foreach (var content in new[] { "<Root/>", "<Root Name='  one   two  '/>", "<Root Name='A&#9;B&#10;C&#13;D'/>", "<Root Name='  A\t\r\n B  '/>" })
            yield return Observe($"<!DOCTYPE Root [<!ATTLIST Root Name {type} '  one   two  '>]>{content}");
        foreach (var xml in new[] {
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #REQUIRED>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #IMPLIED>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #FIXED 'default'>]><Root Name='explicit'/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #FIXED 'default'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root First CDATA 'one' Second CDATA 'two'>]><Root Explicit='three'/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA 'first'><!ATTLIST Root Name NMTOKENS 'second'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA 'first'><!ATTLIST Root Name NMTOKENS 'second'>]><Root Name='  a   b  '/>",
            "<!DOCTYPE Root [<!ENTITY value 'entity'><!ATTLIST Root Name CDATA '&value;'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '&value;'><!ENTITY value 'entity'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '&unknown;'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '<bad>'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '&lt;good&gt;'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA 'A&#13;B&#9;C'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name NMTOKENS 'A&#13;B&#9;C'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Child Name CDATA 'default'>]><Root><Child/></Root>",
            "<!DOCTYPE Root [<!ATTLIST Root xmlns CDATA 'urn:default'>]><Root><Child/></Root>",
            "<!DOCTYPE Root [<!ATTLIST p:Root xmlns:p CDATA 'urn:prefix' p:Name CDATA 'value'>]><p:Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root xml:space (default|preserve) 'preserve'>]><Root>  <Child/>  </Root>",
            "<!DOCTYPE Root [<!ENTITY % attributes \"<!ATTLIST Root Name CDATA 'injected'>\">%attributes;]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name INVALID 'value'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #WRONG>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA 'value'Name CDATA 'other'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA 'value' >]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root ſ CDATA 'value'>]><Root/>",
            "<!DOCTYPE Root [<!ENTITY value '<Child/>'><!ATTLIST Child Name CDATA 'default'>]><Root>&value;</Root>" }) yield return Observe(xml);
        foreach (var type in new[] { "()", "( )", "(one|)", "(|one)", "(one||two)", "(one two)", "(1|two)", "NOTATION (1|two)", "(one|one)", "NOTATION (one|one)", "NOTATION(one|two)", "(ſ|two)", "(one|two)", "CDATAx", "IDREFSS", "cdata" })
            yield return Observe($"<!DOCTYPE Root [<!ATTLIST Root Name {type} 'one'>]><Root/>");
        foreach (var xml in new[] {
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '%literal;'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA '&unknown;'>]><Root Name='explicit'/>",
            "<!DOCTYPE Root [<!ATTLIST ſ Name CDATA 'value'>]><Root/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name CDATA #REQUIRED>]><Root Name='  a   b  '/>",
            "<!DOCTYPE Root [<!ATTLIST Root Name NMTOKENS #IMPLIED>]><Root Name='  a   b  '/>",
            "<!DOCTYPE Root [<!ENTITY % type 'CDATA'><!ATTLIST Root Name %type; 'value'>]><Root/>" }) yield return Observe(xml);
        foreach (var model in new[] { "EMPTY", "ANY", "(Child)", "(Child*)", "(Child?)", "(Child+)", "(A,B)", "(A|B)", "((A|B),C*)", "(#PCDATA)", "(#PCDATA)*", "(#PCDATA|Child)*", "(#PCDATA|Child)", "(#PCDATA|Child)+", "()", "(A,)", "(|A)", "(A|B,C)", "(A,,B)", "(A B)", "(A)**", "(A) ?", "EMPTY*", "any", "(ſ)", "(A|ſ)", "(1)", "(#pcdata)" })
        foreach (var content in new[] { "<Root/>", "<Root>unexpected<Other/></Root>" })
            yield return Observe($"<!DOCTYPE Root [<!ELEMENT Root {model}>]>{content}");
        foreach (var declaration in new[] {
            "<!ELEMENT ſ EMPTY>", "<!ELEMENT Root EMPTY><!ELEMENT Root ANY>",
            "<!NOTATION image SYSTEM 'image/type'>", "<!NOTATION image PUBLIC 'public identifier'>",
            "<!NOTATION image PUBLIC 'public identifier' 'image/type'>", "<!NOTATION image PUBLIC 'bad & identifier'>",
            "<!NOTATION image SYSTEM>", "<!NOTATION image SYSTEM 'image/type' extra>", "<!NOTATION ſ SYSTEM 'image/type'>",
            "<!NOTATION image SYSTEM 'first'><!NOTATION image SYSTEM 'second'>",
            "<!ENTITY value SYSTEM 'https://example.invalid/entity' NDATA image>",
            "<!ENTITY value PUBLIC 'public identifier' 'https://example.invalid/entity' NDATA image>",
            "<!ENTITY value PUBLIC 'public identifier'>", "<!ENTITY value SYSTEM>",
            "<!ENTITY value SYSTEM 'https://example.invalid/entity' extra>",
            "<!ENTITY value SYSTEM 'https://example.invalid/entity' NDATA>",
            "<!ENTITY value SYSTEM 'https://example.invalid/entity' NDATA ſ>",
            "<!ENTITY value PUBLIC 'bad & identifier' 'https://example.invalid/entity'>",
            "<!ENTITY % value SYSTEM 'https://example.invalid/entity' NDATA image>" })
            yield return Observe($"<!DOCTYPE Root [{declaration}]><Root/>");
        foreach (var content in new[] { "<Root>&value;</Root>", "<Root Name='&value;'/>", "<Root/>" })
            yield return Observe($"<!DOCTYPE Root [<!NOTATION image SYSTEM 'image/type'><!ENTITY value SYSTEM 'https://example.invalid/entity' NDATA image>]>{content}");
        foreach (var declaration in new[] {
            "Root", "Other", "Root SYSTEM 'https://example.invalid/[ignored]'",
            "Root SYSTEM 'https://example.invalid/[ignored]' [<!ENTITY value 'text'>]",
            "Root SYSTEM", "Root SYSTEM 'https://example.invalid/schema' extra",
            "Root PUBLIC 'identifier'", "Root PUBLIC 'identifier' 'https://example.invalid/schema'",
            "Root PUBLIC 'bad & identifier' 'https://example.invalid/schema'", "ſ",
            "Root SYSTEM 'https://example.invalid/schema#fragment'", "Root SYSTEM 'https://example.invalid/schema' NDATA image" })
            yield return Observe($"<!DOCTYPE {declaration}><Root/>");
        foreach (var depth in new[] { 1, 32, 256, 1024, 4096, 16384 })
        foreach (var suffix in new[] { "", "," }) {
            var model = new string('(', depth) + "Child" + suffix + new string(')', depth);
            yield return Observe($"<!DOCTYPE Root [<!ELEMENT Root {model}>]><Root/>");
        }
        foreach (var depth in new[] { 1, 32, 256, 1024, 4096, 16384 })
        foreach (var recursive in new[] { false, true })
        foreach (var content in new[] { "<Root>&e0;</Root>", "<Root Name='&e0;'/>", "<Root>&e0;&e0;</Root>" }) {
            var declarations = new System.Text.StringBuilder();
            for (var index = 0; index < depth; index++)
                declarations.Append($"<!ENTITY e{index} '&e{index + 1};'>");
            declarations.Append($"<!ENTITY e{depth} '{(recursive ? "&e0;" : "A&#13;B") }'>");
            yield return Observe($"<!DOCTYPE Root [{declarations}]>{content}");
        }
        foreach (var depth in new[] { 1, 32, 256, 1024, 4096, 16384 })
        foreach (var recursive in new[] { false, true })
        foreach (var repeats in new[] { 1, 2 }) {
            var declarations = new System.Text.StringBuilder();
            for (var index = 0; index < depth; index++)
                declarations.Append($"<!ENTITY % p{index} \"&#37;p{index + 1};\">");
            var leaf = recursive ? "&#37;p0;" : "<!ENTITY leaf 'value'><!ATTLIST Root Name CDATA '&leaf;'>";
            declarations.Append($"<!ENTITY % p{depth} \"{leaf}\">");
            declarations.Append(string.Concat(Enumerable.Repeat("%p0;", repeats)));
            yield return Observe($"<!DOCTYPE Root [{declarations}]><Root>&leaf;</Root>");
        }
    }
    private static object Observe(string xml)
    {
        object? root = null; string? error = null;
        try { root = Snapshot(XDocument.Parse(xml).Root!); }
        catch (XmlException) { error = nameof(XmlException); }
        return new { kind = "xmlDtd", xml, root, error };
    }
}
