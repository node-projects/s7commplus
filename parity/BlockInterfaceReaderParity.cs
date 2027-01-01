using System.Xml.Linq;
using S7CommPlusDriver.Internal;

internal static class BlockInterfaceReaderParity
{
    public static IEnumerable<object> Generate()
    {
        const string xml = """
          <Interface xmlns="urn:plc"><Part Kind="Values"><SubParts><Part Kind="FBSource"><SubParts>
            <Part Kind="StaticSection"><Payload><Member>
              <Member Name="alias" RID="0x0200_0034" NVT="1" Type="State" LID="17"/>
              <Member Name="counter" RID="0x02000005" Type="IEC_SCOUNTER" LID="22"/>
              <Member Name="record" RID="0x02000005" SubPartIndex="1" LID="11"/>
              <Member Name="rows" RID="0x9A080000" SubPartIndex="1" Type="Array[-1..0] of Struct"/>
              <Member Name="labels" RID="0x0201000B" Type="Array[-2..-1,4..5] of WString[1..16]"/>
              <Member Name="variable" RID="0x02010001" Type="Array[*] of Bool"/>
              <Member Name="device" RID="0x02000090" Type="HW_ANY" LID="10"/>
              <Member Name="stamp" RID="0x02000043" Type="DTL" LID="25"/>
            </Member></Payload></Part>
            <Part Kind="Structure"><Payload><Member>
              <Member Name="child.name" RID="0x02000001" LID="10"/>
              <Member Name="sub" RID="0x92010000" SubPartIndex="2" LID="12"/>
            </Member></Payload></Part>
            <Part Kind="DataTypeSource"><Payload><Root>
              <Member Name="ticks" RID="0x02000005" LID="7"/>
            </Root></Payload></Part>
          </SubParts></Part></SubParts></Part></Interface>
          """;
        const string dbName = "Drive.DB";
        const uint rid = 0x8A0E0005;
        var root = XElement.Parse(xml);
        foreach (var suffix in new[] { "", ".record", ".record.sub", ".rows", ".rows[-1]", ".rows[0].sub",
            ".labels", ".variable", ".absent", ".device", ".device[0]", ".labels[1]", ".counter" })
        {
            var segments = S7CommPlusSymbolPath.Split("\"Drive.DB\"" + suffix);
            object expected;
            try
            {
                expected = S7CommPlusBlockInterfaceReader.BrowseInDbAsync(root, dbName, rid, segments,
                    null, null, CancellationToken.None).GetAwaiter().GetResult();
            }
            catch (InvalidOperationException ex) { expected = new { error = ex.Message }; }
            yield return new { kind = "blockInterfaceReader", input = suffix, xml, dbName, rid, segments, expected };
        }
    }
}
