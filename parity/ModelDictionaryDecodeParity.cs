using S7CommPlusDriver;

internal static class ModelDictionaryDecodeParity
{
    private static object Fault(Exception error) => error == null ? null : new { type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static object Entries<T>(Dictionary<uint, T> dictionary, Func<T, object> box) => dictionary?.Select(pair => new { key = pair.Key, value = box(pair.Value) }).ToArray();
    private static object Value(PValue value) => value is ValueDInt number ? number.GetValue() : value?.ToString();
    private static object Snapshot(object owner)
    {
        string diagnostic = null; Exception error = null;
        try { diagnostic = owner.ToString(); } catch (Exception failure) { error = failure; }
        return owner switch {
            GetMultiVariablesResponse response => new { response.ProtocolVersion, response.SequenceNumber, response.TransportFlags,
                returnValue = response.ReturnValue.ToString(), response.IntegrityId, values = Entries(response.Values, Value),
                errors = Entries(response.ErrorValues, n => n.ToString()), diagnostic, diagnosticError = Fault(error) },
            SetMultiVariablesResponse response => new { response.ProtocolVersion, response.SequenceNumber, response.TransportFlags,
                returnValue = response.ReturnValue.ToString(), response.IntegrityId, errors = Entries(response.ErrorValues, n => n.ToString()), diagnostic, diagnosticError = Fault(error) },
            Notification notification => new { notification.ProtocolVersion, notification.SubscriptionObjectId, notification.Unknown2, notification.Unknown3, notification.Unknown4,
                notification.NotificationCreditTick, notification.NotificationSequenceNumber, notification.SubscriptionChangeCounter,
                timestamp = notification.Add1Timestamp.Ticks.ToString(), notification.Add1SubscriptionChangeCounter,
                values = Entries(notification.Values, Value), errors = Entries(notification.ReturnValues, n => n), online = Entries(notification.OnlineStatusTableValues, n => n),
                diagnostic, diagnosticError = Fault(error) },
            _ => throw new ArgumentException()
        };
    }
    private static byte[] Body(string type, string layout, uint key)
    {
        using var bytes = new MemoryStream();
        if (type != "Notification") {
            S7p.EncodeUInt16(bytes, 0x1234); S7p.EncodeByte(bytes, 0x56); S7p.EncodeUInt64Vlq(bytes, 13);
            if (type == "GetMultiVariablesResponse") {
                if (layout is "value" or "duplicateValue" or "mixed") {
                    S7p.EncodeUInt32Vlq(bytes, key); new ValueDInt(-42).Serialize(bytes);
                    S7p.EncodeUInt32Vlq(bytes, layout == "duplicateValue" ? key : 7); new ValueDInt(77).Serialize(bytes);
                }
                S7p.EncodeByte(bytes, 0);
            }
            if (layout is "error" or "duplicateError" or "mixed") {
                S7p.EncodeUInt32Vlq(bytes, key); S7p.EncodeUInt64Vlq(bytes, ulong.MaxValue);
                S7p.EncodeUInt32Vlq(bytes, layout == "duplicateError" ? key : 7); S7p.EncodeUInt64Vlq(bytes, 77);
            }
            S7p.EncodeByte(bytes, 0); S7p.EncodeUInt32Vlq(bytes, 128);
        } else {
            S7p.EncodeUInt32(bytes, 42); S7p.EncodeUInt16(bytes, 1); S7p.EncodeUInt16(bytes, 2); S7p.EncodeUInt16(bytes, 3);
            S7p.EncodeByte(bytes, 4); S7p.EncodeUInt32Vlq(bytes, 5); S7p.EncodeByte(bytes, 6);
            if (layout.Contains("Value", StringComparison.OrdinalIgnoreCase) || layout == "mixed") {
                var fixedWidth = !layout.Contains("Vlq");
                S7p.EncodeByte(bytes, fixedWidth ? (byte)0x92 : (byte)0x9b);
                if (fixedWidth) S7p.EncodeUInt32(bytes, key); else S7p.EncodeUInt32Vlq(bytes, key);
                new ValueDInt(-42).Serialize(bytes);
                S7p.EncodeByte(bytes, fixedWidth ? (byte)0x92 : (byte)0x9b);
                var secondKey = layout.StartsWith("duplicate") ? key : 7;
                if (fixedWidth) S7p.EncodeUInt32(bytes, secondKey); else S7p.EncodeUInt32Vlq(bytes, secondKey);
                new ValueDInt(77).Serialize(bytes);
            }
            if (layout is "error" or "duplicateError" or "mixed") {
                S7p.EncodeByte(bytes, 3); S7p.EncodeUInt32(bytes, key);
                S7p.EncodeByte(bytes, 0x13); S7p.EncodeUInt32(bytes, layout == "duplicateError" ? key : 7);
            }
            if (layout is "online" or "overwriteOnline" or "mixed") {
                S7p.EncodeByte(bytes, 0x9c); S7p.EncodeUInt32(bytes, ((key & 0xff) << 24) | 1);
                S7p.EncodeByte(bytes, 0x9c); S7p.EncodeUInt32(bytes, ((layout == "overwriteOnline" ? key & 0xff : 7) << 24) | 2);
            }
            S7p.EncodeByte(bytes, 0); S7p.EncodeByte(bytes, 0);
        }
        return bytes.ToArray();
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var type in new[] { "GetMultiVariablesResponse", "SetMultiVariablesResponse", "Notification" }) {
            var layouts = type == "Notification" ? new[] { "valueFixed", "duplicateValueFixed", "valueVlq", "duplicateValueVlq", "error", "duplicateError", "online", "overwriteOnline", "mixed", "empty" }
                : type == "GetMultiVariablesResponse" ? new[] { "value", "duplicateValue", "error", "duplicateError", "mixed", "empty" } : new[] { "error", "duplicateError", "empty" };
            var modes = type == "Notification" ? new[] { "fresh", "seeded", "nullValues", "nullReturnValues", "nullOnline" }
                : type == "GetMultiVariablesResponse" ? new[] { "fresh", "seeded", "nullValues", "nullErrors" } : new[] { "fresh", "seeded", "nullErrors" };
            foreach (var key in new uint[] { 1, 128, uint.MaxValue }) foreach (var layout in layouts) foreach (var mode in modes) {
                var body = Body(type, layout, key);
                foreach (var length in Enumerable.Range(0, body.Length + 1)) {
                    object owner = type == "Notification" ? new Notification(2) : type == "GetMultiVariablesResponse" ? new GetMultiVariablesResponse(2) : new SetMultiVariablesResponse(2);
                    switch (owner) {
                        case GetMultiVariablesResponse response:
                            if (mode == "seeded") { response.Values[128] = new ValueDInt(99); response.ErrorValues[128] = 99; }
                            if (mode == "nullValues") response.Values = null;
                            if (mode == "nullErrors") response.ErrorValues = null;
                            break;
                        case SetMultiVariablesResponse response:
                            if (mode == "seeded") response.ErrorValues[128] = 99;
                            if (mode == "nullErrors") response.ErrorValues = null;
                            break;
                        case Notification notification:
                            if (mode == "seeded") { notification.Values[128] = new ValueDInt(99); notification.ReturnValues[128] = 0x13; notification.OnlineStatusTableValues[128] = 99; }
                            if (mode == "nullValues") notification.Values = null;
                            if (mode == "nullReturnValues") notification.ReturnValues = null;
                            if (mode == "nullOnline") notification.OnlineStatusTableValues = null;
                            break;
                    }
                    using var input = new MemoryStream(body.Take(length).ToArray()); int? reportedLength = null; Exception error = null;
                    try { reportedLength = owner switch {
                        GetMultiVariablesResponse response => response.Deserialize(input),
                        SetMultiVariablesResponse response => response.Deserialize(input),
                        Notification notification => notification.Deserialize(input), _ => throw new ArgumentException()
                    }; } catch (Exception failure) { error = failure; }
                    yield return new { kind = "modelDictionaryDecode", type, key, layout, mode, hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                        reportedLength, position = input.Position, error = Fault(error), snapshot = Snapshot(owner) };
                }
            }
        }
    }
}
