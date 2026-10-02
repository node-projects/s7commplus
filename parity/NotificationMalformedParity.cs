using S7CommPlusDriver;

internal static class NotificationMalformedParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var mode in new[] { "duplicateFixed", "duplicateVlq", "duplicateError", "unsupported" })
        foreach (var key in mode == "unsupported" ? new uint[] { 1, 0x81, 0x82, 0x83, 0x9d, 0xff } : new uint[] { 0, 1, 128, uint.MaxValue })
        {
            using var encoded = new MemoryStream();
            S7p.EncodeByte(encoded, version); S7p.EncodeByte(encoded, Opcode.Notification);
            S7p.EncodeUInt32(encoded, 42); S7p.EncodeUInt16(encoded, 0); S7p.EncodeUInt16(encoded, 0); S7p.EncodeUInt16(encoded, 1);
            S7p.EncodeByte(encoded, 10); S7p.EncodeUInt32Vlq(encoded, 0); S7p.EncodeByte(encoded, 129);
            if (mode == "unsupported") S7p.EncodeByte(encoded, (byte)key);
            else for (var index = 0; index < 2; index++) {
                if (mode == "duplicateError") {
                    S7p.EncodeByte(encoded, index == 0 ? (byte)3 : (byte)0x13); S7p.EncodeUInt32(encoded, key);
                } else {
                    S7p.EncodeByte(encoded, mode == "duplicateFixed" ? (byte)0x92 : (byte)0x9b);
                    if (mode == "duplicateFixed") S7p.EncodeUInt32(encoded, key); else S7p.EncodeUInt32Vlq(encoded, key);
                    (index == 0 ? (PValue)new ValueUDInt(7) : new ValueBool(true)).Serialize(encoded);
                }
            }
            S7p.EncodeByte(encoded, 0); S7p.EncodeByte(encoded, 0);
            var bytes = encoded.ToArray(); using var input = new MemoryStream(bytes); input.Position = 2;
            var notification = new Notification(version); int? length = null; string errorType = null, message = null;
            try { length = notification.Deserialize(input); }
            catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "notificationMalformed", version, mode, key, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                length, position = input.Position, errorType, message, notification.SubscriptionObjectId,
                values = notification.Values.Select(entry => {
                    using var valueBytes = new MemoryStream(); entry.Value.Serialize(valueBytes);
                    return new { key = entry.Key, hex = Convert.ToHexString(valueBytes.ToArray()).ToLowerInvariant() };
                }).ToArray(), returnValues = notification.ReturnValues.Select(entry => new { key = entry.Key, value = entry.Value }).ToArray() };
        }
    }
}
