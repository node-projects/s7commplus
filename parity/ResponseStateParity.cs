using System.Reflection;
using S7CommPlusDriver;

internal static class ResponseStateParity
{
    private static string Encode(PValue value)
    {
        if (value == null) return null;
        using var output = new MemoryStream(); value.Serialize(output);
        return Convert.ToHexString(output.ToArray()).ToLowerInvariant();
    }
    private static object State(IS7pResponse response)
    {
        var type = response.GetType();
        object Field(string name) => type.GetField(name)?.GetValue(response);
        string diagnostic = null; bool diagnosticRejected = false;
        try { diagnostic = response.ToString().Replace("\r\n", "\n"); } catch { diagnosticRejected = true; }
        return new {
            sequenceNumber = response.SequenceNumber, transportFlags = Field("TransportFlags"), returnValue = Field("ReturnValue")?.ToString(),
            integrityId = response.IntegrityId, withIntegrityId = response.WithIntegrityId,
            singleValue = Encode(Field("Value") as PValue),
            values = (Field("Values") as Dictionary<uint, PValue>)?.Select(item => new object[] { item.Key, Encode(item.Value) }).ToArray(),
            errorValues = (Field("ErrorValues") as Dictionary<uint, ulong>)?.Select(item => new object[] { item.Key, item.Value.ToString() }).ToArray(),
            exploreId = Field("ExploreId"), objects = (Field("Objects") as List<PObject>)?.Select(item => item.ToString().Replace("\r\n", "\n")).ToArray(),
            objectIdCount = Field("ObjectIdCount"), objectIds = Field("ObjectIds"),
            responseObject = (Field("ResponseObject") as PObject)?.ToString().Replace("\r\n", "\n"), diagnostic, diagnosticRejected
        };
    }
    internal static IEnumerable<object> Generate()
    {
        object Property(object item, string name) => item.GetType().GetProperty(name)!.GetValue(item)!;
        var fixtures = MultiResponseParity.Generate().Concat(GetVariableResponseParity.Generate()).Concat(ExploreResponseParity.Generate())
            .Concat(CreateObjectResponseParity.Generate()).Where(item => Convert.ToInt32(Property(item, "version")) == 2);
        string Name(object fixture)
        {
            var kind = (string)Property(fixture, "kind");
            return kind == "multiResponse" ? (string)Property(fixture, "input") : kind == "exploreResponse" ? "ExploreResponse"
                : kind == "createObjectResponse" ? "CreateObjectResponse"
                : (string)Property(fixture, "input") == "set" ? "SetVariableResponse"
                : (string)Property(fixture, "input") == "streamed" ? "GetVarSubstreamedResponse" : "GetVariableResponse";
        }
        foreach (var fixture in fixtures.GroupBy(Name).Select(group => group.Last()))
        {
            var name = Name(fixture); var type = typeof(PValue).Assembly.GetType("S7CommPlusDriver." + name)!;
            var source = Convert.FromHexString((string)Property(fixture, "hex")).Skip(8).ToArray();
            // The largest CreateObject count is already covered elsewhere; use a bounded two-ID fixture for state prefixes.
            if (name == "CreateObjectResponse")
                source = Convert.FromHexString((string)Property(fixtures.Last(item => Name(item) == name && Convert.ToInt32(Property(item, "count")) == 2), "hex")).Skip(8).ToArray();
            foreach (var reuse in new[] { false, true })
            foreach (var length in Enumerable.Range(0, source.Length + 1))
            {
                var response = (IS7pResponse)Activator.CreateInstance(type, (byte)2)!;
                response.WithIntegrityId = name != "ExploreResponse" || (bool)Property(fixture, "integrity");
                var deserialize = type.GetMethod("Deserialize")!;
                if (reuse) { using var seed = new MemoryStream(source); deserialize.Invoke(response, new object[] { seed }); }
                var refs = new[] { "Values", "ErrorValues", "Objects", "ObjectIds", "ResponseObject" }.ToDictionary(field => field, field => type.GetField(field)?.GetValue(response));
                using var input = new MemoryStream(source.Take(length).ToArray());
                int? consumed = null; var rejected = false;
                try { consumed = (int)deserialize.Invoke(response, new object[] { input })!; } catch { rejected = true; }
                var retained = refs.ToDictionary(item => char.ToLowerInvariant(item.Key[0]) + item.Key.Substring(1), item => ReferenceEquals(item.Value, type.GetField(item.Key)?.GetValue(response)));
                yield return new { kind = "responseState", name, reuse, seedHex = Convert.ToHexString(source).ToLowerInvariant(), hex = Convert.ToHexString(input.ToArray()).ToLowerInvariant(),
                    integrity = response.WithIntegrityId, rejected, consumed, position = input.Position, retained, expected = State(response) };
            }
            var fresh = (IS7pResponse)Activator.CreateInstance(type, (byte)2)!;
            yield return new { kind = "responseInitialization", name, expected = State(fresh) };
        }
    }
}
