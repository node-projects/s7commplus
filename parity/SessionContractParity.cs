using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class SessionContractParity
{
    internal static IEnumerable<object> Generate()
    {
        var contract = typeof(IS7CommPlusSession);
        yield return new { kind = "sessionContract", className = typeof(S7CommPlusProtocolSession).Name,
            methods = contract.GetMethods().Where(method => !method.IsSpecialName).Select(method => method.Name).OrderBy(name => name).ToArray(),
            properties = contract.GetProperties().Select(property => property.Name).OrderBy(name => name).ToArray() };
        var connection = new S7CommPlusProtocolSession();
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Instance;
        var adapter = (IS7CommPlusProtocolSession)typeof(S7CommPlusProtocolSession).GetProperty("ProtocolSession", flags)!.GetValue(connection)!;
        typeof(S7CommPlusProtocolSession).GetField("m_SessionId", flags)!.SetValue(connection, uint.MaxValue);
        typeof(S7CommPlusProtocolSession).GetField("m_SessionId2", flags)!.SetValue(connection, 42u);
        typeof(S7CommPlusProtocolSession).GetField("m_ReadTimeout", flags)!.SetValue(connection, 1234);
        adapter.LastError = 239;
        var receivedPdu = adapter.ReceivedPdu;
        var before = new { lastError = adapter.LastError, readTimeout = adapter.ReadTimeout,
            sessionId = adapter.SessionId, sessionId2 = adapter.SessionId2 };
        adapter.DisconnectTransport();
        var afterDisconnect = new { sessionId = adapter.SessionId, sessionId2 = adapter.SessionId2 };
        adapter.ClearSessionIds();
        yield return new { kind = "sessionAdapter", className = adapter.GetType().Name, before, afterDisconnect,
            afterClear = new { sessionId = adapter.SessionId, sessionId2 = adapter.SessionId2 },
            sharedReceivedPdu = ReferenceEquals(receivedPdu, typeof(S7CommPlusProtocolSession).GetField("m_ReceivedPDU", flags)!.GetValue(connection)),
            cachedAdapter = ReferenceEquals(adapter, typeof(S7CommPlusProtocolSession).GetProperty("ProtocolSession", flags)!.GetValue(connection)),
            methods = typeof(IS7CommPlusProtocolSession).GetMethods().Where(method => !method.IsSpecialName).Select(method => method.Name).OrderBy(name => name).ToArray() };
    }
}
