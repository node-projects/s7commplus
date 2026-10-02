using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

// Bounded regressions for the final implementation batch, using production methods.
internal static class ImplementationBatchParity
{
    private static string Normalize(string value) => value?.Replace("\r\n", "\n");
    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "hmi", "configured" }) {
            var complete = Convert.FromHexString(operation == "hmi"
                ? "010200011234567809010203abcd040506"
                : "123401020003010011010200011234567809010203abcd040506000200000001ffffffff");
            for (var size = 0; size <= complete.Length; size++) {
                var bytes = complete[..size]; using var stream = new MemoryStream(bytes);
                int? consumed = null; string diagnostic = null; Exception failure = null;
                try {
                    if (operation == "hmi") { var value = new S7CommPlusAlarmHmiInfo(); consumed = value.Deserialize(stream); diagnostic = value.ToString(); }
                    else { var value = new S7CommPlusConfiguredAlarmInfo(); consumed = value.Deserialize(stream); diagnostic = value.ToString(); }
                } catch (Exception error) { failure = error; }
                yield return new { kind = "completionStream", operation, hex = Convert.ToHexString(bytes).ToLowerInvariant(), consumed,
                    position = stream.Position, diagnostic = Normalize(diagnostic), errorType = failure?.GetType().Name };
            }
        }
        foreach (var mode in new[] { "unknownNull", "untaggedNull", "packedNull", "byteNull", "byteEmpty", "stringNull", "stringShort" }) {
            var blobs = mode switch {
                "unknownNull" => new[] { new ValueBlob(Ids.AS_CGS_AssociatedValues, null) },
                "untaggedNull" => new[] { new ValueBlob(0, null) },
                "packedNull" => new[] { new ValueBlob(0, Array.Empty<byte>()), new ValueBlob(0, null) },
                "byteNull" => new[] { new ValueBlob(Ids.TI_BYTE, null) },
                "byteEmpty" => new[] { new ValueBlob(Ids.TI_BYTE, Array.Empty<byte>()) },
                "stringNull" => new[] { new ValueBlob(Ids.TI_STRING_START + 8, null) },
                _ => new[] { new ValueBlob(Ids.TI_STRING_START + 8, new byte[] { 8 }) }
            };
            string diagnostic = null; Exception failure = null;
            try { diagnostic = S7CommPlusAlarmAssociatedValues.FromValueBlob(new ValueBlobArray(blobs)).ToString(); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "completionAssociated", mode, diagnostic = Normalize(diagnostic), errorType = failure?.GetType().Name };
        }
        foreach (var number in new[] { -0d, 1e-5, 1e17, double.Epsilon, double.NaN, double.PositiveInfinity }) {
            var value = new S7CommPlusAlarmAssociatedValue(Ids.TI_LREAL); value.SetReal(number);
            yield return new { kind = "completionRealDiagnostic", bits = BitConverter.DoubleToInt64Bits(number).ToString("x16"), diagnostic = value.ToString() };
        }
        foreach (var operation in new[] { "DecompressBlob", "GetFirstBlobBytes" })
        foreach (var empty in new[] { false, true }) {
            var value = new ValueBlob(0, empty ? Array.Empty<byte>() : null);
            var result = typeof(S7CommPlusMetadataService).GetMethod(operation, BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, new object[] { value });
            yield return new { kind = "completionBlob", operation, empty, result = result is byte[] bytes ? Convert.ToHexString(bytes).ToLowerInvariant() : result };
        }
        foreach (var mode in new[] { "nullObjects", "emptyObjects", "nullRoot", "nullChildren", "emptyChildren", "emptyGrandchildren", "missingAttribute", "nullAttributes" }) {
            var root = new PObject(1, 1, 0); var child = new PObject(2, 2, 0); var grandchild = new PObject(3, 3, 0);
            root.AddObject(child); child.AddObject(grandchild);
            var objects = new List<PObject> { root };
            switch (mode) {
                case "nullObjects": objects = null; break;
                case "emptyObjects": objects.Clear(); break;
                case "nullRoot": objects[0] = null; break;
                case "nullChildren": root.Objects = null; break;
                case "emptyChildren": root.Objects.Clear(); break;
                case "emptyGrandchildren": child.Objects.Clear(); break;
                case "nullAttributes": grandchild.Attributes = null; break;
            }
            var session = ExploreSession(objects); int? result = null; Exception failure = null;
            try { result = new S7CommPlusMetadataService(session).GetPlcStructureXml(out _); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "completionStructure", mode, result, errorType = failure?.GetType().Name, parameter = (failure as ArgumentException)?.ParamName };
        }
        foreach (var mode in new[] { "nullObjects", "nullOffsets", "shortOffsets", "nullStringsBeforeNullEntry" }) {
            var library = new PObject(1, Ids.TextLibraryClassRID, 0);
            var offsets = mode == "nullOffsets" ? null : mode == "shortOffsets" ? Array.Empty<ValueBlob>() : new ValueBlob[] { null, null };
            library.AddAttribute(Ids.TextLibraryOffsetArea, new ValueBlobArray(offsets));
            library.AddAttribute(Ids.TextLibraryStringArea, new ValueBlob(0, null));
            var session = ExploreSession(mode == "nullObjects" ? null : new List<PObject> { library });
            var metadata = new S7CommPlusMetadataService(session); int? result = null; Exception failure = null;
            try { result = new S7CommPlusTextListService(session, metadata).GetTextLists(new[] { 1031 }, out _); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "completionLibrary", mode, result, errorType = failure?.GetType().Name };
        }
        foreach (var configured in new[] { 1000, int.MaxValue / 2, int.MaxValue }) {
            var timeout = TimeSpan.FromMilliseconds(configured * 2d);
            var source = new TaskCompletionSource<int>();
            var wait = RuntimeCompatibility.WaitAsync(source.Task, timeout, CancellationToken.None);
            source.SetResult(7);
            yield return new { kind = "completionDeadline", configured, budget = timeout.TotalMilliseconds, result = wait.GetAwaiter().GetResult() };
        }
    }
    private static TisTraceParity.Session ExploreSession(List<PObject> objects)
    {
        var session = new TisTraceParity.Session();
        session.OnRequest = _ => {
            using var body = new MemoryStream();
            S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
            S7p.EncodeUInt16(body, Functioncode.Explore); S7p.EncodeUInt16(body, 0);
            S7p.EncodeUInt16(body, 0); S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, 0);
            S7p.EncodeUInt32(body, 1); S7p.EncodeUInt32Vlq(body, 0); S7p.EncodeByte(body, 0);
            session.Reply = new MemoryStream(body.ToArray()); return 0;
        };
        session.OnCheckResponse = (_, response) => { ((ExploreResponse)response).Objects = objects; return 0; };
        return session;
    }
}
