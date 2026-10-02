using System.Reflection;
using System.IO.Compression;
using System.Text;
using S7CommPlusDriver;

internal static class CommentsXmlParity
{
    private sealed class Transport(Action<byte[]> send, int error) : IS7Transport
    {
        public bool Connected => true;
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) { send(buffer[..size]); return error; }
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() => 0;
        public void Dispose() { }
    }
    private static byte[] Blob(string text) {
        using var stream = new MemoryStream(); stream.Write(new byte[4]);
        using (var zlib = new ZLibStream(stream, CompressionLevel.Optimal, true)) zlib.Write(Encoding.UTF8.GetBytes(text));
        return stream.ToArray();
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "empty", "normal", "multi", "emptySparse", "badType", "badZip", "sendError" }) {
            var session = new S7CommPlusProtocolSession(); const uint relationId = 0x8a0e0001;
            var objects = new List<PObject>(); var first = new PObject(1, 42, 0);
            if (mode != "empty") {
                first.AddAttribute(Ids.ASObjectES_Comment, new ValueWStringSparseArray(new Dictionary<uint, string> { [1033] = "a<&", [1031] = "測試" }));
                PValue lines = mode == "badType" ? new ValueInt(1) : new ValueBlobSparseArray(mode == "emptySparse" ? new() : new() {
                    [9] = new() { value = mode == "badZip" ? new byte[] { 0, 0, 0, 0, 255 } : Blob("<first/>") },
                    [1] = new() { value = Blob("<second/>") } });
                first.AddAttribute(Ids.DataInterface_LineComments, lines); objects.Add(first);
                if (mode == "multi") { var second = new PObject(2, 42, 0); second.AddAttribute(Ids.ASObjectES_Comment, new ValueWStringSparseArray(new() { [1] = "last" }));
                    second.AddAttribute(Ids.DataInterface_LineComments, new ValueBlobSparseArray(new() { [2] = new() { value = Blob("<last/>") } })); objects.Add(second); }
            }
            using var body = new MemoryStream();
            S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, Functioncode.Explore); S7p.EncodeUInt16(body, 0);
            S7p.EncodeUInt16(body, 1); S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, 0); S7p.EncodeUInt32(body, relationId); S7p.EncodeUInt32Vlq(body, 1);
            foreach (var obj in objects) obj.Serialize(body);
            var response = body.ToArray(); string requestHex = "";
            var sendError = mode == "sendError" ? S7Consts.errTCPDataSend : 0;
            using var transport = new Transport(packet => {
                requestHex = Convert.ToHexString(packet[11..^4]).ToLowerInvariant();
                if (sendError != 0) return;
                using var frame = new MemoryStream(); S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, (ushort)(response.Length - 1)); frame.Write(response[1..]);
                S7p.EncodeByte(frame, 0x72); S7p.EncodeByte(frame, 2); S7p.EncodeUInt16(frame, 0); session.DebugOnDataReceivedForTests(frame.ToArray());
            }, sendError);
            using var client = new S7Client(() => transport);
            typeof(S7CommPlusProtocolSession).GetField("m_client", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(session, client);
            string line = "", db = "", error = null; int? result = null;
            try { result = session.GetCommentsXml(relationId, out line, out db); } catch (Exception ex) { error = ex is InvalidCastException ? "cast" : "decompress"; }
            yield return new { kind = "commentsXml", mode, relationId, sendError, responseHex = Convert.ToHexString(response).ToLowerInvariant(), requestHex, result,
                xmlLineComment = line, xmlDbComment = db.Replace("\r\n", "\n"), error };
        }
    }
}
