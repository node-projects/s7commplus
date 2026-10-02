using System.Net;
using System.Net.Sockets;
using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;

internal static class SessionConnectOptionsParity
{
    private sealed class Logger : ILogger
    {
        public int Port;
        public Exception Failure;
        public readonly List<object> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter)
        {
            Entries.Add(new { level = level.ToString().ToLowerInvariant(), message = formatter(state, exception).Replace("127.0.0.1:" + Port, "127.0.0.1:<port>"), error = exception?.Message });
            if (Failure != null) throw Failure;
        }
    }
    private static object Fault(Exception error) => error == null ? null : new { type = error.GetType().Name, message = error.Message,
        code = (error as S7CommPlusException)?.ErrorCode, operation = (error as S7CommPlusException)?.Operation };
    internal static IEnumerable<object> Generate()
    {
        var cases = new List<(int? Mode, string Remote, int Seed, int? OptionSeed, string Logger)>();
        foreach (var seed in new[] { 0, 1 }) cases.Add((null, "CUSTOM", seed, null, "none"));
        foreach (var mode in new[] { -1, 3, int.MaxValue })
        foreach (var seed in new[] { 0, 1 })
        foreach (int? optionSeed in new int?[] { null, 0, 1 }) cases.Add((mode, "CUSTOM", seed, optionSeed, "none"));
        foreach (var mode in new[] { 0, 1, 2 })
        foreach (var remote in new[] { "SIMATIC-ROOT-HMI", "SIMATIC-ROOT-ES", "CUSTOM" })
        foreach (var seed in new[] { 0, 1 })
        foreach (int? optionSeed in new int?[] { null, 0, 1 })
        foreach (var logger in new[] { "none", "raw", "typed" }) cases.Add((mode, remote, seed, optionSeed, logger));
        // Each case owns its session, port and logger. Bound socket concurrency while
        // retaining input order; refused Windows sockets can each take about a second.
        var results = new object[cases.Count];
        Parallel.For(0, cases.Count, new ParallelOptions { MaxDegreeOfParallelism = 4 }, index => {
            var input = cases[index]; results[index] = Run(input.Mode, input.Remote, input.Seed, input.OptionSeed, input.Logger);
        });
        return results;
    }
    private static object Run(int? mode, string remote, int seed, int? optionSeed, string loggerMode)
    {
        // The unmodified C# connector reaches real refused sockets in each selected branch.
        var listener = new TcpListener(IPAddress.Loopback, 0); listener.Start();
        var port = ((IPEndPoint)listener.LocalEndpoint).Port; listener.Stop();
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Instance;
        var session = new S7CommPlusProtocolSession(); var contract = (IS7CommPlusSession)session;
        contract.SetRequestTimeout(711);
        typeof(S7CommPlusProtocolSession).GetField("m_NegotiatedSecurityMode", flags).SetValue(session, (S7CommPlusSecurityMode)seed);
        Exception injection = loggerMode == "raw" ? new InvalidOperationException("Logger failure.")
            : new S7CommPlusConnectionException("Logger", "retained", S7Consts.errS7CommPlusLegacyAuthentication, true, "Logger failure.");
        var logger = new Logger { Port = port, Failure = loggerMode == "none" ? null : injection };
        var options = mode == null ? null : new S7CommPlusClientOptions { Address = "127.0.0.1", Port = port, RemoteTsap = remote,
            SecurityMode = (S7CommPlusSecurityMode)mode.Value, ConnectTimeout = TimeSpan.FromMilliseconds(1000),
            RequestTimeout = TimeSpan.FromMilliseconds(321), DisconnectTimeout = TimeSpan.FromMilliseconds(654), Logger = logger };
        if (options != null) typeof(S7CommPlusClientOptions).GetProperty("NegotiatedSecurityMode").SetValue(options,
            optionSeed.HasValue ? (S7CommPlusSecurityMode?)optionSeed.Value : null);
        Exception fault = null; int? result = null;
        try { result = contract.Connect(options); } catch (Exception error) { fault = error; }
        var output = new { kind = "sessionConnectOptions", mode, remote, seed, optionSeed, loggerMode, result,
            connected = session.IsConnected, readTimeout = contract.RequestTimeoutMilliseconds,
            negotiated = (int)(S7CommPlusSecurityMode)typeof(S7CommPlusProtocolSession).GetField("m_NegotiatedSecurityMode", flags).GetValue(session),
            optionsNegotiated = options?.NegotiatedSecurityMode == null ? (int?)null : (int)options.NegotiatedSecurityMode,
            logs = logger.Entries.ToArray(), fault = Fault(fault), retained = ReferenceEquals(fault, injection) };
        logger.Failure = null; contract.Disconnect(1000); return output;
    }
}
