using System.Reflection;
using S7CommPlusDriver;

internal static class NullableStringParity
{
    private static int[] Units(string value) => value?.Select(character => (int)character).ToArray();
    private static readonly string[] Texts = { null, "", "a\0b", "Grüße😀", "\ud800", "\udc00", "q\ud800r" };
    internal static IEnumerable<object> Generate()
    {
        foreach (var text in Texts)
        foreach (var flags in new byte[] { 0, 128 }) {
            var value = new ValueWString(text, flags);
            yield return Capture("scalar", flags, new[] { text }, false, value);
        }
        var inputs = new string[][] { null, Array.Empty<string>(), new string[] { null }, new[] { "" },
            new[] { "Grüße😀" }, new[] { "a", null }, new[] { null, "a" }, new[] { "a", null, "" },
            new[] { "", "Grüße😀" }, new[] { "\ud800", "\udc00" }, new string[] { null, null } };
        foreach (var shape in new[] { "array", "sparse" })
        foreach (var extra in new byte[] { 0, 128 })
        foreach (var input in inputs)
        foreach (var mutate in new[] { false, true }) {
            var flags = (byte)((shape == "array" ? 32 : 64) | extra);
            var source = input?.ToArray(); var original = source?.ToArray();
            var map = source?.Select((text, index) => (text, key: (uint)(128 + index))).ToDictionary(item => item.key, item => item.text);
            PValue value = shape == "array" ? new ValueWStringArray(source, flags) : new ValueWStringSparseArray(map, flags);
            if (mutate && source?.Length > 0) {
                if (shape == "array") source[0] = source[0] == null ? "mutated" : null;
                else map[128] = map[128] == null ? "mutated" : null;
            }
            yield return Capture(shape, flags, original, mutate, value);
        }
    }
    private static object Capture(string shape, byte flags, string[] input, bool mutate, PValue value)
    {
        object state = null; bool? sameGetter = null; string diagnostic = null; Exception serializeError = null, diagnosticError = null;
        if (value is ValueWString scalar) state = Units(scalar.GetValue());
        else if (value is ValueWStringArray array) { state = array.GetValue()?.Select(Units).ToArray(); sameGetter = ReferenceEquals(array.GetValue(), array.GetValue()); }
        else if (value is ValueWStringSparseArray sparse) { state = sparse.GetValue()?.Select(item => new { key = item.Key, units = Units(item.Value) }).ToArray(); sameGetter = ReferenceEquals(sparse.GetValue(), sparse.GetValue()); }
        using var stream = new MemoryStream(); stream.WriteByte(99); int? length = null;
        try { length = value.Serialize(stream); } catch (Exception error) { serializeError = error; }
        try { diagnostic = value.ToString(); } catch (Exception error) { diagnosticError = error; }
        return new { kind = "nullableString", shape, flags, input = input?.Select(Units).ToArray(), mutate,
            state, sameGetter, length, encoded = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(),
            serializeError = serializeError?.GetType().Name, serializeMessage = serializeError?.Message,
            serializeParameter = (serializeError as ArgumentException)?.ParamName, diagnostic = Units(diagnostic),
            diagnosticError = diagnosticError?.GetType().Name, diagnosticMessage = diagnosticError?.Message };
    }
    internal static IEnumerable<object> GenerateConsumers()
    {
        var texts = new[] { null, "", "plain", "\t ", "<x RefID='9'/>", "<x refid='4294967295'/>",
            "<x RefID='2147483648'/>", "<x RefID='invalid'/>", "<x>", "Grüße😀", "\ufeff<x RefID='11'/>", "\0",
            "\u0085<x RefID='11'/>", "\u00a0<x RefID='11'/>", "\t<x RefID=' +9 '/>",
            "<!DOCTYPE x [<!ENTITY id '17'>]><x RefID='&id;'/>",
            "<!DOCTYPE x [<!ATTLIST x RefID CDATA '19'>]><x/>",
            "<x xmlns:a='a' a:RefID='9' refID='11'/>", "<x RefID='invalid' refid='9'/>",
            "<x RefID='4294967296'/>", "<x RefID=' -0 '/>", "<x RefID=' +4294967295 '/>", "<x refıd='23'/>",
            "<x RefID='&#x31;&#x39;'/>", "<x><y RefID='99'/></x>",
            "<?xml version='1.0'?><x RefID='29'/>", "<?xml version='1.1'?><x RefID='29'/>" };
        foreach (var text in texts)
        foreach (var operation in new[] { "TryReadTextRefId", "ReadSparseStrings" }) {
            var input = new Dictionary<uint, string> { [128] = text, [129] = null, [130] = "<x RefID='9'/>" };
            var value = new ValueWStringSparseArray(input);
            object result = null; Exception failure = null;
            try { result = typeof(S7CommPlusMetadataService).GetMethod(operation, BindingFlags.NonPublic | BindingFlags.Static)
                .Invoke(null, new object[] { operation == "TryReadTextRefId" ? (object)text : value }); }
            catch (Exception error) { failure = error is TargetInvocationException invocation ? invocation.InnerException : error; }
            if (result is Dictionary<uint, string> dictionary) result = dictionary.Select(item => new { key = item.Key, units = Units(item.Value) }).ToArray();
            yield return new { kind = "nullableStringMetadata", operation, input = Units(text), result,
                errorType = failure?.GetType().Name, message = failure?.Message };
        }
        foreach (var version in new[] { null, "", " ", "invalid" }) {
            var session = new S7CommPlusProtocolSession(); var server = new ValueStruct(Ids.LID_SessionVersionStruct);
            server.AddStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(version));
            int? result = null; Exception failure = null;
            try { result = (int)typeof(S7CommPlusProtocolSession).GetMethod("legitimate", BindingFlags.NonPublic | BindingFlags.Instance)
                .Invoke(session, new object[] { server, "password", "", false }); }
            catch (Exception error) { failure = error is TargetInvocationException invocation ? invocation.InnerException : error; }
            yield return new { kind = "nullableStringFirmware", input = Units(version), result,
                errorType = failure?.GetType().Name, message = failure?.Message, parameter = (failure as ArgumentException)?.ParamName };
        }
    }
    internal static IEnumerable<object> GenerateRecords()
    {
        foreach (var mode in new[] { "null", "nullValues", "mixed" }) {
            var dictionary = mode == "null" ? null : new Dictionary<uint, string> { [128] = null, [129] = mode == "mixed" ? "text" : null };
            var source = new S7CommPlusClientBlockContent(1, null, S7CommPlusProgrammingLanguage.DB, 1,
                S7CommPlusBlockType.DB, null, dictionary, null, null, null, null, null, null,
                OnlineMetadata: dictionary, NetworkComments: dictionary, NetworkTitles: dictionary);
            var copy = source with { };
            if (dictionary != null) dictionary[128] = "changed";
            yield return new { kind = "nullableStringRecord", mode, equal = source.Equals(copy),
                sharedXml = ReferenceEquals(source.XmlComments, dictionary) && ReferenceEquals(copy.XmlComments, dictionary),
                sharedOnline = ReferenceEquals(source.OnlineMetadata, dictionary) && ReferenceEquals(copy.OnlineMetadata, dictionary),
                sharedNetworkComments = ReferenceEquals(source.NetworkComments, dictionary) && ReferenceEquals(copy.NetworkComments, dictionary),
                sharedNetworkTitles = ReferenceEquals(source.NetworkTitles, dictionary) && ReferenceEquals(copy.NetworkTitles, dictionary),
                values = copy.XmlComments?.Select(item => new { key = item.Key, units = Units(item.Value) }).ToArray(),
                diagnostic = source.ToString() };
        }
    }
}
