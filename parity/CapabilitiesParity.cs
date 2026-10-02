using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class CapabilitiesParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "blob", "emptyBlob", "bytes", "emptyBytes", "wrong", "sendError", "badOpcode", "badFunction", "returnValue" }) {
            var wire = new TisTraceParity.Session(); byte[] response = null;
            wire.OnRequest = request => {
                if (mode == "sendError") return S7Consts.errTCPDataSend;
                PValue value = mode switch {
                    "emptyBlob" => new ValueBlob(0, Array.Empty<byte>()), "bytes" => new ValueByteArray(new byte[] { 1, 2, 255 }),
                    "emptyBytes" => new ValueByteArray(Array.Empty<byte>()), "wrong" => new ValueDInt(7), _ => new ValueBlob(0, new byte[] { 1, 2, 255 })
                };
                response = TisPollParity.Response(false, value).ToArray();
                if (mode == "badOpcode") response[1] = Opcode.Request;
                if (mode == "badFunction") response[4] = response[5] = 255;
                if (mode == "returnValue") response[11] = 1;
                wire.Reply = new MemoryStream(response); return 0;
            };
            var session = new S7CommPlusProtocolSession();
            typeof(S7CommPlusProtocolSession).GetField("_protocolSession", BindingFlags.NonPublic | BindingFlags.Instance).SetValue(session, wire);
            byte[] first = null, second = null; int? result = null; Exception failure = null;
            try { result = ((IS7CommPlusSession)session).GetOnlineCapabilities(out first); ((IS7CommPlusSession)session).GetOnlineCapabilities(out second); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "capabilitiesWire", mode, result, output = first == null ? null : Convert.ToHexString(first).ToLowerInvariant(),
                sameRepeatedReference = first != null && ReferenceEquals(first, second),
                sendResult = mode == "sendError" ? S7Consts.errTCPDataSend : 0,
                responseHex = response == null ? null : Convert.ToHexString(response).ToLowerInvariant(), calls = wire.Calls.ToArray(),
                errorType = failure?.GetType().Name, message = failure?.Message };
        }
        foreach (var mode in new[] { "null", "empty", "bytes" }) {
            var provided = mode == "null" ? null : mode == "empty" ? Array.Empty<byte>() : new byte[] { 1, 2, 255 };
            var session = new FakeS7CommPlusSession { OnlineCapabilitiesHandler = () => (0, provided) };
            var options = new S7CommPlusClientOptions { Address = "plc" };
            var client = new S7CommPlusClient(options, () => session);
            var first = client.GetOnlineCapabilitiesAsync().GetAwaiter().GetResult(); var second = client.GetOnlineCapabilitiesAsync().GetAwaiter().GetResult();
            var other = new S7CommPlusClient(options, () => new FakeS7CommPlusSession { OnlineCapabilitiesHandler = () => (0, provided) });
            var third = other.GetOnlineCapabilitiesAsync().GetAwaiter().GetResult();
            yield return new { kind = "capabilitiesOwnership", mode, output = Convert.ToHexString(first).ToLowerInvariant(),
                sameRepeatedReference = ReferenceEquals(first, second), crossClientReference = ReferenceEquals(first, third),
                sameProvidedReference = ReferenceEquals(first, provided) };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult(); other.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
