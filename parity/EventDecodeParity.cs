using System.Reflection;
using S7CommPlusDriver;

internal static class EventDecodeParity
{
    private static string Encode(PValue value)
    {
        if (value == null) return null;
        using var output = new MemoryStream(); value.Serialize(output);
        return Convert.ToHexString(output.ToArray()).ToLowerInvariant();
    }
    private static object State(object value)
    {
        var fields = new Dictionary<string, object>();
        foreach (var field in value.GetType().GetFields(BindingFlags.Public | BindingFlags.Instance))
        {
            var item = field.GetValue(value);
            fields[char.ToLowerInvariant(field.Name[0]) + field.Name.Substring(1)] = item switch {
                PValue protocolValue => Encode(protocolValue),
                Dictionary<uint, PValue> values => values.Select(entry => new object[] { entry.Key, Encode(entry.Value) }).ToArray(),
                Dictionary<uint, byte> codes => codes.Select(entry => new object[] { entry.Key, entry.Value }).ToArray(),
                Dictionary<uint, uint> status => status.Select(entry => new object[] { entry.Key, entry.Value }).ToArray(),
                List<PObject> objects => objects.Select(obj => obj.ToString().Replace("\r\n", "\n")).ToArray(),
                byte[] bytes => Convert.ToHexString(bytes).ToLowerInvariant(),
                DateTime timestamp => timestamp.Ticks.ToString(), ulong number => number.ToString(), _ => item
            };
        }
        string diagnostic = null; var diagnosticRejected = false;
        try { diagnostic = value.ToString().Replace("\r\n", "\n"); } catch { diagnosticRejected = true; }
        return new { fields, diagnostic, diagnosticRejected, fatal = value is SystemEvent evt ? (bool?)evt.IsFatalError() : null };
    }
    internal static IEnumerable<object> Generate()
    {
        object Property(object item, string name) => item.GetType().GetProperty(name)!.GetValue(item)!;
        var fixtures = NotificationParity.Generate().Where(item => (byte)Property(item, "version") == 2).Concat(SystemEventParity.Generate());
        foreach (var fixture in fixtures)
        {
            var notification = (string)Property(fixture, "kind") == "notification";
            var name = notification ? "Notification" : "SystemEvent";
            var type = typeof(PValue).Assembly.GetType("S7CommPlusDriver." + name)!;
            var source = Convert.FromHexString((string)Property(fixture, "hex"));
            foreach (var fromPdu in new[] { false, true })
            foreach (var reuse in new[] { false, true })
            {
                if (fromPdu && reuse) continue;
                var bytes = fromPdu ? source : source.Skip(notification ? 2 : 1).ToArray();
                foreach (var length in Enumerable.Range(0, bytes.Length + 1))
                {
                    object value = fromPdu ? null : Activator.CreateInstance(type, notification ? (byte)2 : (byte)0xfe);
                    var deserialize = type.GetMethod("Deserialize")!;
                    if (reuse) { using var seed = new MemoryStream(bytes); deserialize.Invoke(value, new object[] { seed }); }
                    using var input = new MemoryStream(bytes.Take(length).ToArray());
                    int? consumed = null; var rejected = false; string message = null;
                    try
                    {
                        if (fromPdu) value = type.GetMethod("DeserializeFromPdu")!.Invoke(null, new object[] { input });
                        else consumed = (int)deserialize.Invoke(value, new object[] { input })!;
                    }
                    catch (Exception error) { rejected = true; var cause = error.InnerException ?? error; if (cause is NotSupportedException) message = cause.Message; }
                    yield return new { kind = "eventDecode", name, fromPdu, reuse, seedHex = Convert.ToHexString(bytes).ToLowerInvariant(), hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                        rejected, message, consumed, position = input.Position, expected = value == null ? null : State(value) };
                }
            }
        }
    }
}
