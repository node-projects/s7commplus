using System.Reflection;
using System.Text;
using S7CommPlusDriver;

// Invoke the unmodified driver against an injected packet transport. Replies are
// fixture data; acquisition, request serialization and decoding execute in C#.
internal static class BrowseAcquisitionParity
{
    private const BindingFlags Private = BindingFlags.Instance | BindingFlags.NonPublic;
    private sealed class Transport(Func<byte[], int> send) : IS7Transport
    {
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) => send(buffer[..size]);
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }

    private static PObject Block(uint id, string name, string mode)
    {
        var block = new PObject(id, Ids.DB_Class_Rid, 0);
        if (mode != "missingName") block.AddAttribute(Ids.ObjectVariableTypeName,
            mode == "wrongName" ? new ValueBool(true) : new ValueWString(name));
        return block;
    }

    private static void TypeObject(Stream output, uint id)
    {
        // PObject.Serialize does not emit inbound variable-name/type metadata.
        var type = new PObject(id, 0, 0);
        type.AddAttribute(Ids.TI_TComSize, new ValueUDInt(32));
        using var prefix = new MemoryStream(); type.Serialize(prefix);
        output.Write(prefix.ToArray()[..^1]);
        S7p.EncodeByte(output, ElementID.VarnameList);
        using var names = new MemoryStream();
        var memberNames = id == 2 ? new[] { "Value" } : new[] {
            id switch { 0x90010000 => "IVar", 0x90020000 => "QVar", 0x90030000 => "MVar", 0x90050000 => "TVar", 0x90060000 => "CVar", _ => "Scalar" },
            "Array", "Bits", "Nested" };
        foreach (var name in memberNames) {
            var bytes = Encoding.UTF8.GetBytes(name);
            names.WriteByte((byte)bytes.Length); names.Write(bytes); names.WriteByte(0);
        }
        S7p.EncodeUInt16(output, (ushort)names.Length); output.Write(names.ToArray()); S7p.EncodeUInt16(output, 0);
        S7p.EncodeByte(output, ElementID.VartypeList);
        using var types = new MemoryStream();
        using (var writer = new BinaryWriter(types, Encoding.UTF8, true)) {
            writer.Write(1u);
            for (var index = 1; index <= memberNames.Length; index++) {
                writer.Write(id == 2 ? 7u : (uint)index); writer.Write(0u);
                writer.Write((byte)(index == 3 ? Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL : index == 4 ? Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT : Softdatatype.S7COMMP_SOFTDATATYPE_DINT));
                var offset = index switch { 1 => 8, 2 => 10, 3 => 11, _ => 12 };
                S7p.EncodeUInt16(types, (ushort)(offset << 12 | 0x0a80)); writer.Write((byte)0);
                if (index == 1) { writer.Write((ushort)4); writer.Write((ushort)8); }
                else {
                    writer.Write((ushort)0); writer.Write((ushort)0); writer.Write(12u); writer.Write(16u);
                    if (index == 4) { writer.Write(2u); for (var word = 0; word < 4; word++) writer.Write(0u); }
                    else {
                        writer.Write(-2); writer.Write(index == 2 ? 3u : 10u);
                        if (index == 3) {
                            foreach (var lower in new[] { 5, -2, 0, 0, 0, 0 }) writer.Write(lower);
                            foreach (var count in new uint[] { 5, 2, 0, 0, 0, 0 }) writer.Write(count);
                        }
                    }
                }
            }
        }
        S7p.EncodeUInt16(output, (ushort)types.Length); output.Write(types.ToArray()); S7p.EncodeUInt16(output, 0);
        S7p.EncodeByte(output, ElementID.TerminatingObject);
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "browseAggregate", "browseExpanded", "datablocks", "typeInformation", "liveSymbols" })
        foreach (var mode in new[] { "success", "empty", "missingProgram", "missingContainer", "missingName", "wrongName", "wrongRid",
            "itemError", "missingItem", "zeroBlock", "sendExploreError", "sendReadError", "sendTypeError", "nonzeroReturn", "wrongSequence" })
        {
            var session = new S7CommPlusProtocolSession(); var sessionType = session.GetType();
            sessionType.GetField("m_SessionId", Private).SetValue(session, 42u);
            sessionType.GetField("m_SessionId2", Private).SetValue(session, 43u);
            sessionType.GetField("m_ReadTimeout", Private).SetValue(session, 1000);
            var requests = new List<string>(); var replies = new List<string>(); var sendResults = new List<int>();
            using var transport = new Transport(packet => {
                var payload = packet[11..^4]; requests.Add(Convert.ToHexString(payload).ToLowerInvariant());
                var function = (ushort)((packet[14] << 8) | packet[15]); var sequence = (ushort)((packet[18] << 8) | packet[19]);
                var exploreId = function == Functioncode.Explore ? System.Buffers.Binary.BinaryPrimitives.ReadUInt32BigEndian(payload.AsSpan(14, 4)) : 0u;
                var typeRequest = function == Functioncode.Explore && exploreId != Ids.NativeObjects_thePLCProgram_Rid;
                var failed = (mode == "sendExploreError" && requests.Count == 1) || (mode == "sendReadError" && function == Functioncode.GetMultiVariables)
                    || (mode == "sendTypeError" && function == Functioncode.Explore && typeRequest);
                sendResults.Add(failed ? S7Consts.errTCPDataSend : 0);
                if (failed) { replies.Add(null); return S7Consts.errTCPDataSend; }
                using var response = new MemoryStream();
                S7p.EncodeByte(response, 2); S7p.EncodeByte(response, Opcode.Response); S7p.EncodeUInt16(response, 0);
                S7p.EncodeUInt16(response, function); S7p.EncodeUInt16(response, 0);
                S7p.EncodeUInt16(response, (ushort)(sequence + (mode == "wrongSequence" ? 1 : 0)));
                S7p.EncodeByte(response, 0x34); S7p.EncodeUInt64Vlq(response, mode == "nonzeroReturn" ? 0x8000UL : 0UL);
                if (function == Functioncode.Explore) {
                    S7p.EncodeUInt32(response, exploreId);
                    S7p.EncodeUInt32Vlq(response, (uint)requests.Count);
                    if (typeRequest) {
                        if (mode != "missingContainer") {
                            if (operation == "liveSymbols") TypeObject(response, exploreId);
                            else {
                                var container = new PObject(0, Ids.ClassOMSTypeInfoContainer, 0);
                                using var bytes = new MemoryStream(); container.Serialize(bytes); response.Write(bytes.ToArray()[..^1]);
                                TypeObject(response, 1); TypeObject(response, 2);
                                foreach (var area in new uint[] { 0x90010000, 0x90020000, 0x90030000, 0x90050000, 0x90060000 }) TypeObject(response, area);
                                S7p.EncodeByte(response, ElementID.TerminatingObject);
                            }
                        }
                    } else {
                        var blocks = mode == "empty" ? new List<PObject>() : new List<PObject> {
                            Block(mode == "zeroBlock" ? 0x8a0e0000u : 0x8a0e0001u, "DB測試", mode),
                            Block(0x8a0e0002, "LoadOnly", "success"), Block(0x12340003, "OtherArea", "success"), new PObject(99, 777, 0) };
                        if (operation is "datablocks" or "liveSymbols") foreach (var block in blocks) block.Serialize(response);
                        else if (mode != "missingProgram") {
                            var root = new PObject(0, Ids.PLCProgram_Class_Rid, 0);
                            foreach (var block in blocks) root.AddObject(block); root.Serialize(response);
                        }
                    }
                    S7p.EncodeByte(response, 0);
                } else {
                    if (mode != "itemError" && mode != "missingItem") {
                        S7p.EncodeUInt32Vlq(response, 1);
                        (mode == "wrongRid" ? (PValue)new ValueBool(true) : new ValueRID(1)).Serialize(response);
                    }
                    S7p.EncodeUInt32Vlq(response, 0);
                    if (mode == "itemError") { S7p.EncodeUInt32Vlq(response, 1); S7p.EncodeUInt64Vlq(response, 10); }
                    if (mode != "zeroBlock") { S7p.EncodeUInt32Vlq(response, 2); S7p.EncodeUInt64Vlq(response, 10); }
                    S7p.EncodeUInt32Vlq(response, 0); S7p.EncodeUInt32Vlq(response, (uint)requests.Count);
                }
                var pdu = response.ToArray(); replies.Add(Convert.ToHexString(pdu).ToLowerInvariant());
                using var frame = new MemoryStream(); S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2);
                S7p.EncodeUInt16(frame, (ushort)(pdu.Length - 1)); frame.Write(pdu[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0);
                session.DebugOnDataReceivedForTests(frame.ToArray()); return 0;
            });
            using var client = new S7Client(() => transport); sessionType.GetField("m_client", Private).SetValue(session, client);
            int? result = null; object output = null, fault = null;
            try {
                if (operation == "liveSymbols") {
                    var calls = new List<object>();
                    foreach (var symbol in new[] { "DB測試.Scalar", "DB測試.Array", "DB測試.Array[-2]", "DB測試.Bits", "DB測試.Bits[-1,9]", "DB測試.Nested.Value",
                        "DB測試.Nested", "MVar", "QVar", "IVar", "TVar", "CVar", "Absent", "DB測試.Scalar", "DB測試.Nested.Value" }) {
                        object tagResult = null, tagFault = null;
                        try {
                            var tag = session.getPlcTagBySymbol(symbol);
                            if (tag != null) tagResult = new { className = tag.GetType().Name, name = tag.Name, access = tag.Address.GetAccessString(), crc = tag.Address.SymbolCrc,
                                elements = tag.AggregateElements.Select(e => e.Address.GetAccessString()).ToArray() };
                        } catch (Exception error) { tagFault = new { type = error.GetType().Name, message = error.Message.Replace("\r\n", "\n") }; }
                        calls.Add(new { symbol, tag = tagResult, fault = tagFault, requests = requests.Count });
                    }
                    output = calls;
                } else if (operation == "datablocks") {
                    result = session.GetListOfDatablocks(out var blocks);
                    output = blocks.Select(b => new { dbName = b.db_name, dbNumber = b.db_number, dbBlockRelid = b.db_block_relid, dbBlockTiRelid = b.db_block_ti_relid }).ToArray();
                } else if (operation == "typeInformation") {
                    result = session.GetTypeInformation(Ids.ObjectOMSTypeInfoContainer, out var objects);
                    output = objects.Select(o => new { relationId = o.RelationId, classId = o.ClassId, children = o.GetObjects().Select(c => c.RelationId).ToArray() }).ToArray();
                } else {
                    result = session.Browse(operation == "browseExpanded", out var variables);
                    output = variables.Select(v => new { name = v.Name, accessSequence = v.AccessSequence, softdatatype = v.Softdatatype,
                        symbolCrc = v.SymbolCrc, optAddress = v.OptAddress, nonOptAddress = v.NonOptAddress, arrayElementCount = v.ArrayElementCount,
                        dimensions = v.ArrayDimensions.Select(d => new { lowerBound = d.LowerBound, elementCount = d.ElementCount }).ToArray(),
                        containsIndexedArray = v.ContainsIndexedArray, hmiVisible = v.HmiVisible, hmiAccessible = v.HmiAccessible }).ToArray();
                }
            } catch (Exception error) { fault = new { type = error.GetType().Name, message = error.Message.Replace("\r\n", "\n") }; }
            yield return new { kind = "browseAcquisition", operation, mode, result, output, fault, requests, replies, sendResults,
                lastError = session.m_LastError, sequence = sessionType.GetField("m_SequenceNumber", Private).GetValue(session),
                integrity = sessionType.GetField("m_IntegrityId", Private).GetValue(session) };
        }
    }
}
