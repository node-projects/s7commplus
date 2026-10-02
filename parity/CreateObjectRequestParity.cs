using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class CreateObjectRequestParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var version in new byte[] { 1, 2, 3 })
        foreach (var integrity in new[] { false, true })
        foreach (var mode in new[] { "null", "engineering", "hmi", "custom" })
        {
            var request = new CreateObjectRequest(version, ushort.MaxValue, integrity)
                { SessionId = uint.MaxValue, IntegrityId = uint.MaxValue };
            if (mode == "null") request.SetNullServerSessionData();
            else if (mode == "custom")
            {
                request.SetRequestIdValue(128, new ValueDInt(-128));
                var obj = new PObject(42, 43, 44);
                obj.AddAttribute(45, new ValueWString("世界"));
                request.SetRequestObject(obj);
            }
            else
            {
                request.SetTiaServerSessionData((LegacyServerSessionRole)(mode == "engineering" ? 1 : 2));
                request.RequestObject.Attributes[Ids.ServerSessionClientRID] = new ValueRID(0x1234abcd);
                request.RequestObject.Attributes[Ids.ServerSessionHost] = new ValueWString("test-host");
                request.RequestObject.Attributes[Ids.ServerSessionUser] = new ValueWString("test-user");
                request.RequestObject.Attributes[Ids.ObjectVariableTypeName] = new ValueWString("test-host_1234ABCD_1600.1.115.1");
            }
            using var stream = new MemoryStream(); var length = request.Serialize(stream);
            yield return new { kind = "createObjectRequest", version, integrity, mode, length,
                hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), diagnostic = request.ToString().Replace("\r\n", "\n") };
        }
    }
}
