using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class NullCollectionParity
{
    private static readonly BindingFlags Methods = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;
    internal static IEnumerable<object> Generate()
    {
        var types = typeof(PValue).Assembly.GetTypes().Where(t => t.Name.StartsWith("Value") && t.IsSubclassOf(typeof(PValue)))
            .OrderBy(t => t.Name);
        foreach (var type in types) {
            var ctor = type.GetConstructors(Methods).OrderByDescending(c => c.GetParameters().Length).FirstOrDefault(c => c.GetParameters().Length is 1 or 2
                && (c.GetParameters()[0].ParameterType.IsArray || typeof(IDictionary).IsAssignableFrom(c.GetParameters()[0].ParameterType)));
            if (ctor == null) continue;
            var payloadType = ctor.GetParameters()[0].ParameterType;
            var elementType = payloadType.IsArray ? payloadType.GetElementType() : payloadType.GenericTypeArguments[1];
            var defaultFlags = type.Name == "ValueBlobArray" || type.Name == "ValueWStringArray" ? 32
                : payloadType.IsArray ? 16 : 64;
            foreach (var flags in ctor.GetParameters().Length == 1 ? new[] { defaultFlags } : new[] { defaultFlags, defaultFlags | 128 })
            foreach (var mode in elementType.IsValueType ? new[] { "null", "empty" } : new[] { "null", "empty", "nullElement" }) {
                object payload = null;
                if (mode != "null") {
                    if (payloadType.IsArray) payload = Array.CreateInstance(elementType, mode == "nullElement" ? 1 : 0);
                    else { var map = (IDictionary)Activator.CreateInstance(payloadType); if (mode == "nullElement") map.Add(128u, null); payload = map; }
                }
                PValue output = null; object getter = null, secondGetter = null; bool? sameGetter = null;
                string constructorError = null, constructorMessage = null, getterError = null, getterMessage = null;
                string serializeError = null, serializeMessage = null, diagnosticError = null, diagnosticMessage = null, diagnostic = null;
                int? length = null, count = null; bool? firstNull = null;
                try { output = (PValue)ctor.Invoke(ctor.GetParameters().Length == 1 ? new[] { payload } : new[] { payload, (object)(byte)flags }); }
                catch (Exception error) { error = Unwrap(error); constructorError = error.GetType().Name; constructorMessage = error.Message; }
                using var stream = new MemoryStream(); stream.WriteByte(99);
                if (output != null) {
                    try {
                        getter = type.GetMethod("GetValue", Methods).Invoke(output, null);
                        secondGetter = type.GetMethod("GetValue", Methods).Invoke(output, null);
                        sameGetter = ReferenceEquals(getter, secondGetter);
                        if (getter is Array array) { count = array.Length; if (array.Length > 0) firstNull = array.GetValue(0) == null; }
                        else if (getter is IDictionary map) { count = map.Count; if (map.Count > 0) firstNull = map.Values.Cast<object>().First() == null; }
                    } catch (Exception error) { error = Unwrap(error); getterError = error.GetType().Name; getterMessage = error.Message; }
                    try { length = output.Serialize(stream); } catch (Exception error) { serializeError = error.GetType().Name; serializeMessage = error.Message; }
                    try { diagnostic = output.ToString(); } catch (Exception error) { diagnosticError = error.GetType().Name; diagnosticMessage = error.Message; }
                }
                yield return new { kind = "nullCollection", name = type.Name, flags, mode,
                    constructorError, constructorMessage, getterError, getterMessage, getterNull = getter == null, sameGetter, count, firstNull,
                    length, serialized = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), serializeError, serializeMessage,
                    diagnostic, diagnosticError, diagnosticMessage };
            }
        }
    }
    private static Exception Unwrap(Exception error) => error is TargetInvocationException invocation ? invocation.InnerException : error;
    internal static IEnumerable<object> GenerateTags()
    {
        foreach (var name in "BoolArray ByteArray WordArray IntArray DWordArray DIntArray RealArray USIntArray UIntArray UDIntArray SIntArray Pointer Any".Split(' '))
        foreach (var errorCode in new ulong[] { 0, 123 }) {
            var tagType = typeof(S7CommPlusDriver.ClientApi.PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + name);
            var tag = (S7CommPlusDriver.ClientApi.PlcTag)Activator.CreateInstance(tagType, "Test", new ItemAddress("52.1"), 123u);
            var protocolType = typeof(PValue).Assembly.GetType("S7CommPlusDriver.Value" + (name is "Pointer" or "Any" ? "USIntArray" : name));
            var payload = (PValue)protocolType.GetConstructors(Methods).Single(c => c.GetParameters().Length == 1).Invoke(new object[] { null });
            string readError = null, readMessage = null, serializeError = null, serializeMessage = null;
            string diagnosticError = null, diagnosticMessage = null, diagnostic = null;
            try { tag.ProcessReadResult(payload, errorCode); } catch (Exception error) { readError = error.GetType().Name; readMessage = error.Message; }
            var value = (Array)tagType.GetProperty("Value").GetValue(tag);
            using var stream = new MemoryStream(); stream.WriteByte(99);
            try { tag.GetWriteValue().Serialize(stream); } catch (Exception error) { serializeError = error.GetType().Name; serializeMessage = error.Message; }
            try { diagnostic = tag.ToString(); } catch (Exception error) { diagnosticError = error.GetType().Name; diagnosticMessage = error.Message; }
            yield return new { kind = "nullCollectionTag", name, errorCode = errorCode.ToString(), valueNull = value == null, count = value?.Length,
                quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), readError, readMessage,
                serialized = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), serializeError, serializeMessage,
                diagnostic, diagnosticError, diagnosticMessage };
        }
    }
    internal static IEnumerable<object> GenerateBlobs()
    {
        foreach (var rootId in new uint[] { 0, 1, 128, uint.MaxValue })
        foreach (var flags in new byte[] { 0, 128 })
        foreach (var mode in new[] { "null", "empty" }) {
            var blob = new ValueBlob(rootId, mode == "null" ? null : Array.Empty<byte>(), flags);
            var peer = new ValueBlob(rootId, null, flags);
            using var stream = new MemoryStream(); var length = blob.Serialize(stream);
            yield return new { kind = "nullBlobOwnership", rootId, flags, mode, length,
                samePeer = ReferenceEquals(blob.GetValue(), peer.GetValue()),
                sameGlobalEmpty = ReferenceEquals(blob.GetValue(), Array.Empty<byte>()),
                sameRepeatedGetter = ReferenceEquals(blob.GetValue(), blob.GetValue()),
                serialized = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), diagnostic = blob.ToString() };
        }
    }
}
