using System.Reflection;
using S7CommPlusDriver;

internal static class ProtocolResponseDecodeParity
{
    internal static IEnumerable<object> Generate()
    {
        object Property(object item, string name) => item.GetType().GetProperty(name)!.GetValue(item)!;
        var fixtures = MultiResponseParity.Generate().Concat(GetVariableResponseParity.Generate()).Concat(ExploreResponseParity.Generate());
        foreach (var fixture in fixtures)
        {
            if (Convert.ToInt32(Property(fixture, "version")) != 2) continue;
            var kind = (string)Property(fixture, "kind");
            var name = kind == "multiResponse" ? (string)Property(fixture, "input") : kind == "exploreResponse" ? "ExploreResponse"
                : (string)Property(fixture, "input") == "set" ? "SetVariableResponse"
                : (string)Property(fixture, "input") == "streamed" ? "GetVarSubstreamedResponse" : "GetVariableResponse";
            var type = typeof(PValue).Assembly.GetType("S7CommPlusDriver." + name)!;
            var integrity = kind != "exploreResponse" || (bool)Property(fixture, "integrity");
            var source = Convert.FromHexString((string)Property(fixture, "hex"));
            foreach (var fromPdu in new[] { false, true })
            {
                var bytes = fromPdu ? source : source.Skip(8).ToArray();
                foreach (var length in Enumerable.Range(0, bytes.Length + 1))
                {
                    using var input = new MemoryStream(bytes.Take(length).ToArray());
                    IS7pResponse response = null; int? reportedLength = null; var rejected = false;
                    try
                    {
                        if (fromPdu)
                        {
                            var args = name == "ExploreResponse" ? new object[] { input, integrity }
                                : name == "GetMultiVariablesResponse" ? new object[] { input, 0 } : new object[] { input };
                            response = (IS7pResponse)type.GetMethod("DeserializeFromPdu")!.Invoke(null, args);
                        }
                        else
                        {
                            response = Create(type);
                            response.WithIntegrityId = integrity;
                            reportedLength = (int)type.GetMethod("Deserialize")!.Invoke(response, new object[] { input })!;
                        }
                    }
                    catch { rejected = true; }
                    string diagnostic = null, value = null;
                    if (!rejected && response != null)
                    {
                        diagnostic = response.ToString().Replace("\r\n", "\n");
                        if (type.GetField("Value")?.GetValue(response) is PValue decoded)
                        {
                            using var output = new MemoryStream(); decoded.Serialize(output);
                            value = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
                        }
                    }
                    yield return new { kind = "protocolResponseDecode", name, integrity, fromPdu, hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                        rejected, isNull = response == null, reportedLength, position = input.Position, diagnostic, value };
                }
            }
        }
    }
    internal static IS7pResponse Create(Type type) => type == typeof(GetMultiVariablesResponse)
        ? new GetMultiVariablesResponse(2) : (IS7pResponse)Activator.CreateInstance(type, (byte)2)!;
}
