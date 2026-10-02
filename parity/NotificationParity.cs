using S7CommPlusDriver;

internal static class NotificationParity
{
    internal static IEnumerable<object> GeneratePrefixes()
        => GeneratePrefixCore(false);
    internal static IEnumerable<object> GenerateReusedPrefixes()
        => GeneratePrefixCore(true);
    private static IEnumerable<object> GeneratePrefixCore(bool reused)
    {
        var fixture = 0;
        foreach (var source in Generate()) {
            var json = System.Text.Json.JsonSerializer.SerializeToElement(source);
            var full = Convert.FromHexString(json.GetProperty("hex").GetString());
            var version = json.GetProperty("version").GetByte();
            foreach (var style in new[] { "pdu", "payload" }) {
                var bytes = style == "pdu" ? full : full[2..];
                for (var prefix = 0; prefix <= bytes.Length; prefix++) {
                    using var input = new MemoryStream(bytes[..prefix]); input.Position = style == "pdu" ? 2 : 0;
                    var notification = new Notification(version);
                    if (reused) {
                        notification.SubscriptionObjectId = 99; notification.Unknown2 = 101; notification.Unknown3 = 102; notification.Unknown4 = 103;
                        notification.NotificationCreditTick = 104; notification.NotificationSequenceNumber = 123;
                        notification.SubscriptionChangeCounter = 105; notification.Add1Timestamp = new DateTime(621355968000009999, DateTimeKind.Utc);
                        notification.Add1SubscriptionChangeCounter = 106;
                        notification.P2SubscriptionObjectId = 107; notification.P2Unknown1 = 108; notification.P2ReturnValue = 0x77;
                        notification.Values.Add(42, new ValueDInt(-3)); notification.ReturnValues.Add(43, 3);
                        notification.OnlineStatusTableValues.Add(255, 0xff010101);
                        notification.P2Objects = new List<PObject> { new PObject(99, 42, 7) };
                        notification.TrailingBytes = new byte[] { 0xaa, 0xbb };
                    }
                    var originalObjects = notification.P2Objects; var originalTrailing = notification.TrailingBytes;
                    int? length = null; string errorType = null, message = null;
                    try { length = notification.Deserialize(input); }
                    catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
                    yield return new { kind = reused ? "notificationReusedPrefix" : "notificationPrefix", fixture, style, version, prefix,
                        hex = Convert.ToHexString(bytes[..prefix]).ToLowerInvariant(), length, position = input.Position, errorType, message,
                        notification.SubscriptionObjectId, notification.Unknown2, notification.Unknown3, notification.Unknown4,
                        notification.NotificationCreditTick, notification.NotificationSequenceNumber, notification.SubscriptionChangeCounter,
                        timestampTicks = notification.Add1Timestamp.Ticks.ToString(), notification.Add1SubscriptionChangeCounter,
                        notification.P2SubscriptionObjectId, notification.P2Unknown1, notification.P2ReturnValue,
                        objectCount = notification.P2Objects?.Count,
                        objectsRetained = ReferenceEquals(notification.P2Objects, originalObjects),
                        trailingRetained = ReferenceEquals(notification.TrailingBytes, originalTrailing),
                        trailingHex = notification.TrailingBytes == null ? null : Convert.ToHexString(notification.TrailingBytes).ToLowerInvariant(),
                        values = notification.Values.Select(entry => {
                            using var output = new MemoryStream(); string failure = null;
                            try { entry.Value.Serialize(output); } catch (Exception error) { failure = error.GetType().Name; }
                            return new { key = entry.Key, hex = Convert.ToHexString(output.ToArray()).ToLowerInvariant(), failure };
                        }).ToArray(),
                        returnValues = notification.ReturnValues.Select(entry => new { key = entry.Key, value = entry.Value }).ToArray(),
                        onlineValues = notification.OnlineStatusTableValues.Select(entry => new { key = entry.Key, value = entry.Value }).ToArray() };
                }
            }
            fixture++;
        }
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var timestamp in new[] { false, true })
        foreach (var populated in new[] { false, true })
        foreach (var tail in new[] { "none", "alarm", "extension" })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, version); S7p.EncodeByte(stream, Opcode.Notification);
            S7p.EncodeUInt32(stream, uint.MaxValue); S7p.EncodeUInt16(stream, 1); S7p.EncodeUInt16(stream, 2); S7p.EncodeUInt16(stream, 65535);
            S7p.EncodeByte(stream, 255); S7p.EncodeUInt32Vlq(stream, uint.MaxValue);
            if (timestamp) { S7p.EncodeUInt64(stream, 1700000000123456); S7p.EncodeByte(stream, 128); }
            else S7p.EncodeByte(stream, 129);
            if (populated) {
                S7p.EncodeByte(stream, 0x92); S7p.EncodeUInt32(stream, uint.MaxValue); new ValueDInt(-128).Serialize(stream);
                S7p.EncodeByte(stream, 0x9b); S7p.EncodeUInt32Vlq(stream, 128); new ValueWString("測試").Serialize(stream);
                S7p.EncodeByte(stream, 3); S7p.EncodeUInt32(stream, 1);
                S7p.EncodeByte(stream, 0x13); S7p.EncodeUInt32(stream, 2);
                S7p.EncodeByte(stream, 0x9c); S7p.EncodeUInt32(stream, 0xff010203);
                S7p.EncodeByte(stream, 0x9c); S7p.EncodeUInt32(stream, 0xff040506);
            }
            S7p.EncodeByte(stream, 0);
            if (tail != "none") {
                S7p.EncodeUInt32(stream, 0x80000001); S7p.EncodeUInt16(stream, 65535); S7p.EncodeByte(stream, (byte)(tail == "alarm" ? 0x81 : 0x77));
                if (tail == "alarm") {
                    for (uint i = 0; i < 2; i++) {
                        var obj = new PObject(i + 1, 42, 7); obj.AddAttribute(128, new ValueWString("Alarm"));
                        var child = new PObject(3, 43, 8); child.AddAttribute(129, new ValueBool(true)); obj.AddObject(child); obj.Serialize(stream);
                    }
                } else S7p.EncodeUInt32(stream, 0xabcdef01);
            }
            S7p.EncodeByte(stream, 0);
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 2; var notification = new Notification(version); var reportedLength = notification.Deserialize(stream);
            yield return new { kind = "notification", version, timestamp, populated, tail, hex, reportedLength, consumed = stream.Position - 2,
                timestampTicks = notification.Add1Timestamp.Ticks.ToString(), diagnostic = notification.ToString().Replace("\r\n", "\n") };
        }
    }
}
