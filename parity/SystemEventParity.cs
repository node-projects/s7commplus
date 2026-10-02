using S7CommPlusDriver;

internal static class SystemEventParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "empty", "short", "logout", "unicode", "zero", "positive", "negative", "min", "max", "missing", "wrongType" })
        {
            using var stream = new MemoryStream();
            S7p.EncodeByte(stream, 0xfe);
            S7p.EncodeUInt32(stream, 1); S7p.EncodeUInt32(stream, uint.MaxValue);
            S7p.EncodeUInt32(stream, 2); S7p.EncodeUInt32(stream, 3);
            if (mode == "short" || mode == "logout" || mode == "unicode")
                S7p.EncodeOctets(stream, System.Text.Encoding.UTF8.GetBytes(mode == "short" ? "Hi" : mode == "logout" ? "LOGOUT" : "測試 Grüße"));
            else if (mode != "empty") {
                S7p.EncodeUInt32(stream, Datatype.Struct); S7p.EncodeUInt32(stream, 42);
                if (mode != "missing") {
                    S7p.EncodeUInt32(stream, Ids.ReturnValue);
                    S7p.EncodeUInt32(stream, mode == "wrongType" ? Datatype.UDInt : Datatype.LInt);
                    if (mode == "wrongType") S7p.EncodeUInt32(stream, 0);
                    else S7p.EncodeUInt64(stream, unchecked((ulong)(mode switch {
                        "negative" => -1L, "positive" => 1L, "min" => long.MinValue, "max" => long.MaxValue, _ => 0L
                    })));
                }
                S7p.EncodeUInt32(stream, 0);
            }
            var hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
            stream.Position = 1; var evt = new SystemEvent(0xfe); var reportedLength = evt.Deserialize(stream);
            yield return new { kind = "systemEvent", mode, hex, reportedLength, consumed = stream.Position - 1,
                fatal = evt.IsFatalError(), isData = evt.IsData, isMessage = evt.IsMessage, message = evt.Message,
                diagnostic = evt.ToString().Replace("\r\n", "\n") };
        }
    }
}
