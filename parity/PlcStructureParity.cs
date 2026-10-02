using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
internal static class PlcStructureParity
{
    static object Node(S7CommPlusPlcStructureNode n) => new { kind = (int)n.Kind, name = n.Name, relationId = n.RelationId,
        number = n.Number, blockType = n.BlockType, blockLanguage = n.BlockLanguage, subType = n.SubType,
        lastModified = n.LastModified.HasValue ? new { ticks = n.LastModified.Value.Ticks.ToString(), kind = n.LastModified.Value.Kind.ToString().ToLowerInvariant() } : null,
        children = n.Children.Select(Node) };
    internal static IEnumerable<object> Generate()
    {
        foreach (var pair in new[] { ("Tags", "tags"), ("ß", "SS"), ("ﬃ", "FFI"), ("ı", "I"),
            ("ſ", "S"), ("K", "k"), ("σ", "ς"), ("é", "É"), ("𐐨", "𐐀"), ("ᾀ", "ᾈ"), ("i", "İ") })
        {
            var xml = $"<Root><TagTable Name='{pair.Item1}'/><TagTable Name='{pair.Item2}'/><Entity Id='Target'><GroupStructureV2><Unit><PlcTagTables><Group><OnlineId>{pair.Item2}</OnlineId></Group></PlcTagTables></Unit></GroupStructureV2></Entity></Root>";
            var snapshot = PlcStructureXmlParser.CreateSnapshot(xml);
            yield return new { kind = "plcStructureOrdinal", xml, structure = snapshot.Structure.Select(Node),
                tagTableCount = snapshot.ProgramChangeMarker.TagTableCount };
        }
        foreach (var name in new[] { "", " ", "\u0085", "\uFEFF", "\u2007", "測試" })
        {
            var xml = $"<Root><TagTable Name='{name}'/><Entity Id='Target'><GroupStructureV2><Unit Name='{name}'><PlcTagTables><Group Name='{name}'><OnlineId>{name}</OnlineId></Group></PlcTagTables></Unit></GroupStructureV2></Entity></Root>";
            var snapshot = PlcStructureXmlParser.CreateSnapshot(xml);
            yield return new { kind = "plcStructureWhitespace", xml, structure = snapshot.Structure.Select(Node),
                hash = snapshot.ProgramChangeMarker.StructureHash, tagTableCount = snapshot.ProgramChangeMarker.TagTableCount };
        }
        foreach (var xml in new[] { "", " ", "\u0085", "\uFEFF", "\u2007" })
        {
            var rejected = false;
            try { PlcStructureXmlParser.Parse(xml); } catch (System.Xml.XmlException) { rejected = true; }
            yield return new { kind = "plcStructureEmptyInput", xml, rejected };
        }
        foreach (var content in new[] { "<OnlineId> </OnlineId>", "<OnlineId><![CDATA[ ]]></OnlineId>",
            "<OnlineId xml:space='preserve'> </OnlineId>", "<OnlineId> A </OnlineId>",
            "<Group xml:space='preserve'><OnlineId> </OnlineId><OnlineId xml:space='default'> </OnlineId></Group>" })
        {
            var xml = $"<Root><Entity Id='Target'><GroupStructureV2><Unit><PlcTagTables><Group>{content}</Group></PlcTagTables></Unit></GroupStructureV2></Entity></Root>";
            var snapshot = PlcStructureXmlParser.CreateSnapshot(xml);
            yield return new { kind = "plcStructureWhitespace", xml, structure = snapshot.Structure.Select(Node),
                hash = snapshot.ProgramChangeMarker.StructureHash, tagTableCount = snapshot.ProgramChangeMarker.TagTableCount };
        }
        foreach (var ns in new[] { "", " xmlns='urn:plc'" })
        foreach (var date in new[] { "", "2025-01-02T03:04:05.1234567Z", "2024-02-29T12:30:45", "invalid", "2023-02-29T00:00:00" }) {
            var xml = $"<Root{ns}><Entity Rid='42'><Header Name='Block' Number='-2' Type='10' ProgrammingLanguage='4' LastModified='{date}'/></Entity><Entity Rid='42'><Header Name='Ignored'/></Entity><TagTable Name='Tags' LoadRelevantModifiedTime='{date}'/><Entity Id='target'><GroupStructureV2><Unit><ProgramBlocks><Group Name='Main'><OnlineId>42</OnlineId><Group><OnlineId>_x0041_</OnlineId></Group></Group></ProgramBlocks><PlcTagTables><Group><OnlineId>tags</OnlineId></Group></PlcTagTables></Unit></GroupStructureV2></Entity></Root>";
            var snapshot = PlcStructureXmlParser.CreateSnapshot(xml);
            yield return new { kind = "plcStructure", xml, structure = snapshot.Structure.Select(Node), hash = snapshot.ProgramChangeMarker.StructureHash,
                blockCount = snapshot.ProgramChangeMarker.BlockCount, tagTableCount = snapshot.ProgramChangeMarker.TagTableCount };
        }
    }
}
