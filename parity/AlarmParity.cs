using System.Text;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class AlarmParity
{
    internal static IEnumerable<object> Generate()
    {
        const string first = "<AlarmClassList><AlarmClass Id='37' Name='Error' Prio='12'><DisplayName LCID='1031'>Fehler</DisplayName></AlarmClass></AlarmClassList>";
        foreach (var second in new[] {
            "<AlarmClassList><AlarmClass Id='35' Name='Warning'/><AlarmClass Id='37' Name='Error' Ack='true'><DisplayName LCID='1033'>Error</DisplayName><ShortName LCID='1031'>F</ShortName></AlarmClass></AlarmClassList>",
            "<AlarmClassList><AlarmClass Id='37' Name='Conflict'/></AlarmClassList>",
            "<AlarmClassList><AlarmClass Id='37' Name='Error'><DisplayName LCID='1031'>Conflict</DisplayName></AlarmClass></AlarmClassList>",
            "<AlarmClassList><AlarmClass Id='65536' Name='Invalid'/></AlarmClassList>",
            "<!DOCTYPE AlarmClassList><AlarmClassList/>"
        }) {
            var xml = new[] { first, second };
            var parent = new PObject();
            for (int i = 0; i < xml.Length; i++) {
                var block = new PObject((uint)i + 1, Ids.DB_Class_Rid, 0);
                block.AddAttribute(Ids.Block_AlarmDescription, new ValueBlobSparseArray(new Dictionary<uint, ValueBlobSparseArray.BlobEntry> {
                    { 1, new ValueBlobSparseArray.BlobEntry { value = Encoding.UTF8.GetBytes(xml[i]) } }
                }));
                parent.AddObject(block);
            }
            var result = S7CommPlusAlarmClassParser.Parse(new[] { parent }, out var classes);
            yield return new { kind = "alarmClassCatalog", xml, result, classes = classes.Select(c => new {
                id = c.Id, name = c.Name, priority = c.Priority, ack = c.AcknowledgementRequired,
                display = c.DisplayNames, shortNames = c.ShortNames
            }) };
        }
        foreach (var state in new[] { "none", "coming", "going", "both" })
        foreach (var language in new[] { 0, 1031, 1033, 999 })
        foreach (var messageType in new[] { 1, -1 }) {
            var obj = new PObject(123, 456, 0);
            obj.AddAttribute(Ids.ObjectVariableTypeName, new ValueWString("alarm"));
            obj.AddAttribute(Ids.DAI_CPUAlarmID, new ValueLWord(0xfedcba9887654321));
            obj.AddAttribute(Ids.DAI_AllStatesInfo, new ValueUSInt(255));
            obj.AddAttribute(Ids.DAI_AlarmDomain, new ValueUInt(65535));
            obj.AddAttribute(Ids.DAI_MessageType, new ValueDInt(messageType));
            obj.AddAttribute(Ids.DAI_HmiInfo, new ValueBlob(0, Convert.FromHexString("010200011234567809010203abcd040506")));
            obj.AddAttribute(Ids.DAI_SequenceCounter, new ValueUDInt(uint.MaxValue));
            var str = new ValueStruct(0);
            str.AddStructElement(Ids.AS_CGS_AllStatesInfo, new ValueUSInt(1));
            str.AddStructElement(Ids.AS_CGS_Timestamp, new ValueTimestamp(123456789));
            str.AddStructElement(Ids.AS_CGS_AssociatedValues, new ValueBlobArray(new[] { new ValueBlob(0, Array.Empty<byte>()), new ValueBlob(Ids.TI_INT, new byte[] { 0xff, 0xfe }) }));
            str.AddStructElement(Ids.AS_CGS_AckTimestamp, new ValueTimestamp(987654321));
            if (state == "coming" || state == "both") obj.AddAttribute(Ids.DAI_Coming, str);
            if (state == "going" || state == "both") obj.AddAttribute(Ids.DAI_Going, str);
            obj.AddAttribute(Ids.DAI_AlarmTexts_Rid, new ValueBlobSparseArray(new Dictionary<uint, ValueBlobSparseArray.BlobEntry> {
                { (1033u << 16) | 2, new ValueBlobSparseArray.BlobEntry { value = Encoding.UTF8.GetBytes("English @1%d@") } },
                { (1031u << 16) | 2, new ValueBlobSparseArray.BlobEntry { value = Encoding.UTF8.GetBytes("Deutsch @1%d@") } }
            }));
            var alarm = S7CommPlusAlarm.FromNotificationObject(obj, language);
            using var wire = new MemoryStream();
            S7p.EncodeByte(wire, ElementID.StartOfObject); S7p.EncodeUInt32(wire, obj.RelationId);
            S7p.EncodeUInt32Vlq(wire, obj.ClassId); S7p.EncodeUInt32Vlq(wire, obj.ClassFlags); S7p.EncodeUInt32Vlq(wire, obj.AttributeId);
            foreach (var attribute in obj.Attributes) { S7p.EncodeByte(wire, ElementID.Attribute); S7p.EncodeUInt32Vlq(wire, attribute.Key); WriteInbound(wire, attribute.Value); }
            S7p.EncodeByte(wire, ElementID.TerminatingObject);
            yield return new { kind = "alarm", wireHex = Convert.ToHexString(wire.ToArray()).ToLowerInvariant(), state, language, messageType, isNull = alarm == null,
                sourceRelationId = alarm?.SourceRelationId, sourceAlarmId = alarm?.SourceAlarmId,
                selectedLanguage = alarm?.AlarmTexts.LanguageId, diagnostic = alarm?.ToString().Replace("\r\n", "\n") };
        }
    }
    private static void WriteInbound(Stream stream, PValue value)
    {
        if (value is ValueBlobArray array) {
            S7p.EncodeByte(stream, 0x20); S7p.EncodeByte(stream, Datatype.Blob); S7p.EncodeUInt32Vlq(stream, (uint)array.GetValue().Length);
            foreach (var blob in array.GetValue()) {
                S7p.EncodeUInt32Vlq(stream, blob.BlobRootId);
                if (blob.BlobRootId > 1) { S7p.EncodeUInt64(stream, 0); S7p.EncodeByte(stream, 2); }
                S7p.EncodeUInt32Vlq(stream, (uint)blob.GetValue().Length); stream.Write(blob.GetValue());
            }
        } else if (value is ValueStruct str) {
            S7p.EncodeByte(stream, 0); S7p.EncodeByte(stream, Datatype.Struct); S7p.EncodeUInt32(stream, str.GetValue());
            foreach (uint id in new uint[] { Ids.AS_CGS_AllStatesInfo, Ids.AS_CGS_Timestamp, Ids.AS_CGS_AssociatedValues, Ids.AS_CGS_AckTimestamp }) {
                S7p.EncodeUInt32Vlq(stream, id); WriteInbound(stream, str.GetStructElement(id));
            }
            S7p.EncodeUInt32Vlq(stream, 0);
        } else value.Serialize(stream);
    }
}
