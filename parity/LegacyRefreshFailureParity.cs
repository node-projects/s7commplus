using System.Reflection;
using Microsoft.Extensions.Logging;
using HarpoS7.Utilities.Auth;
using S7CommPlusDriver;

internal static class LegacyRefreshFailureParity
{
    private const BindingFlags Flags = BindingFlags.Instance | BindingFlags.NonPublic;
    private sealed class Logger(string mode) : ILogger
    {
        public List<string> Levels = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter)
        {
            if (level == LogLevel.Debug) return;
            Levels.Add(level.ToString().ToLowerInvariant());
            if (mode == "loggerFailure") throw new InvalidOperationException("logger failure");
        }
    }
    private sealed class Transport(string mode) : IS7Transport
    {
        public int Sends, Closes;
        public bool Connected => mode != "disconnected";
        public int Connect(string address, int port, int connectTimeoutMilliseconds, int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) => 0;
        public void SetTimeouts(int receiveTimeoutMilliseconds, int sendTimeoutMilliseconds) { }
        public int Send(byte[] buffer) => Send(buffer, buffer.Length);
        public int Send(byte[] buffer, int size) {
            Sends++;
            if (mode is "renewalThrows" or "loggerFailure") throw new InvalidOperationException("renewal failure");
            return S7Consts.errTCPDataSend;
        }
        public int Receive(byte[] buffer, int start, int size) => S7Consts.errTCPReceiveTimeout;
        public int Close() { Closes++; return 0; }
        public void Dispose() { }
    }
    internal static IEnumerable<object> Generate()
    {
        var type = typeof(S7CommPlusProtocolSession);
        foreach (var mode in new[] { "sendError", "renewalThrows", "loggerFailure", "stale", "disconnected", "noDigest", "noPublicKey" }) {
            var session = new S7CommPlusProtocolSession(); var transport = new Transport(mode); var logger = new Logger(mode);
            var client = new S7Client();
            typeof(S7Client).GetField("Socket", Flags).SetValue(client, transport);
            type.GetField("m_client", Flags).SetValue(session, client);
            type.GetField("m_LegacyDigestActive", Flags).SetValue(session, mode != "noDigest");
            type.GetField("m_LegacySessionKey", Flags).SetValue(session, new byte[24]);
            type.GetField("m_LastErrorDetail", Flags).SetValue(session, "existing detail");
            var options = new S7CommPlusClientOptions { Address = "plc", Logger = logger, LegacySessionKeyRefreshInterval = TimeSpan.FromMinutes(1) };
            type.GetMethod("StartLegacySessionKeyRefresh", Flags).Invoke(session, new object[] { options, EPublicKeyFamily.PlcSim, new byte[64] });
            var generation = (int)type.GetField("m_LegacySessionKeyRefreshGeneration", Flags).GetValue(session);
            if (mode == "noPublicKey") type.GetField("m_LegacySessionPublicKey", Flags).SetValue(session, null);
            type.GetMethod("RefreshLegacySessionKey", Flags).Invoke(session, new object[] { mode == "stale" ? generation - 1 : generation });
            yield return new { kind = "legacyRefreshFailure", mode, sends = transport.Sends, closes = transport.Closes,
                lastError = session.m_LastError, detail = ((IS7CommPlusSession)session).LastErrorDetail, levels = logger.Levels.ToArray(),
                clientPresent = type.GetField("m_client", Flags).GetValue(session) != null,
                timerPresent = type.GetField("m_LegacySessionKeyRefreshTimer", Flags).GetValue(session) != null,
                digestActive = (bool)type.GetField("m_LegacyDigestActive", Flags).GetValue(session),
                generationChange = (int)type.GetField("m_LegacySessionKeyRefreshGeneration", Flags).GetValue(session) - generation };
            session.CloseTransport();
        }
    }
}
