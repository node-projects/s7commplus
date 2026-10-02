using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
using S7CommPlusDriver.Tests;

internal static class ClientRetryPolicyParity
{
    private sealed class Logger : ILogger
    {
        public readonly List<object> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter)
            => Entries.Add(new { level = level.ToString().ToLowerInvariant(), message = formatter(state, exception), error = exception?.Message });
    }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, operation = (error as S7CommPlusException)?.Operation,
        code = (error as S7CommPlusException)?.ErrorCode, endpoint = (error as S7CommPlusException)?.Endpoint,
        transient = (error as S7CommPlusException)?.IsTransient, cause = error.InnerException?.Message
    };
    internal static IEnumerable<object> Generate()
    {
        var modes = new[] { "success", "denied", "transient", "raw", "typedTransient", "typedDenied", "twiceTransient",
            "secondDenied", "secondRaw", "secondTypedDenied", "initialDenied", "initialTransient", "initialRaw", "initialTyped",
            "retryDenied", "retryTransient", "retryRaw", "retryTyped", "disconnectDenied", "disconnectTransient", "disconnectRaw", "disconnectTyped",
            "parser", "secondParser", "timeout", "secondTimeout", "range", "secondRange", "initialParser", "retryParser", "disconnectParser" };
        foreach (var mode in modes)
        foreach (var allowReconnect in new[] { false, true })
        foreach (var autoReconnect in new[] { false, true })
        foreach (var initialState in new[] { "disconnected", "connected", "faulted" })
        foreach (var scoped in new[] { false, true })
            yield return Run(mode, allowReconnect, autoReconnect, initialState, scoped).GetAwaiter().GetResult();
    }
    private static async Task<object> Run(string mode, bool allowReconnect, bool autoReconnect, string initialState, bool scoped)
    {
        var logger = new Logger(); var sessions = new List<FakeS7CommPlusSession>();
        var attempts = new List<object>(); var states = new List<object>(); var errors = new List<object>();
        var calls = 0; var running = false;
        var injection = new S7CommPlusConnectionException("Injected", "retained", S7Consts.errCliAccessDenied,
            mode != "typedDenied" && mode != "secondTypedDenied", "Retained protocol failure.");
        int Status(string phase, string selected)
        {
            if (selected.EndsWith("Raw", StringComparison.Ordinal)) throw new InvalidOperationException(phase + " raw failure.");
            if (selected.EndsWith("Parser", StringComparison.Ordinal)) throw new InvalidDataException(phase + " parser failure.");
            if (selected.EndsWith("Typed", StringComparison.Ordinal)) throw injection;
            return selected.EndsWith("Denied", StringComparison.Ordinal) ? S7Consts.errCliAccessDenied : S7Consts.errTCPConnectionReset;
        }
        FakeS7CommPlusSession Factory()
        {
            var id = sessions.Count + 1;
            var session = new FakeS7CommPlusSession { LastErrorDetail = "session " + id + " detail" };
            session.ConnectHandler = _ => running && mode.StartsWith(calls == 0 ? "initial" : "retry", StringComparison.Ordinal)
                ? Status("Connect", mode) : 0;
            session.DisconnectHandler = _ => running && mode.StartsWith("disconnect", StringComparison.Ordinal) ? Status("Disconnect", mode) : 0;
            sessions.Add(session); return session;
        }
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 1102,
            RequestTimeout = TimeSpan.FromMilliseconds(321.25), AutoReconnect = autoReconnect, Logger = logger }, Factory);
        if (initialState != "disconnected") await client.ConnectAsync();
        if (initialState == "faulted") typeof(S7CommPlusClient).GetField("_state", BindingFlags.NonPublic | BindingFlags.Instance)
            .SetValue(client, S7CommPlusConnectionState.Faulted);
        logger.Entries.Clear(); running = true;
        client.ConnectionStateChanged += (_, args) => states.Add(new { state = (int)args.NewState, fault = Fault(args.Exception) });
        client.CommunicationError += (_, args) => errors.Add(new { fault = Fault(args.Exception), retained = ReferenceEquals(args.Exception, injection) });
        Func<IS7CommPlusSession, int> action = session => {
            calls++; attempts.Add(new { session = sessions.IndexOf((FakeS7CommPlusSession)session) + 1, timeout = session.RequestTimeoutMilliseconds });
            var selected = calls == 1 ? mode : mode switch {
                "twiceTransient" => "transient", "secondDenied" => "denied", "secondRaw" => "raw", "secondTypedDenied" => "typedDenied",
                "secondParser" => "parser", "secondTimeout" => "timeout", "secondRange" => "range", _ => "success"
            };
            if (selected == "success") return 42;
            if (selected == "raw") throw new InvalidOperationException("Query raw failure.");
            if (selected == "parser") throw new InvalidDataException("Query parser failure.");
            if (selected == "timeout") throw new TimeoutException("Query timeout failure.");
            if (selected == "range") throw new ArgumentOutOfRangeException("payload", "Query range failure.");
            if (selected == "typedTransient" || selected == "typedDenied") throw injection;
            var code = selected == "denied" ? S7Consts.errCliAccessDenied : S7Consts.errTCPConnectionReset;
            throw S7CommPlusErrorClassifier.CreateException("Query", "plc:1102", code, session.LastErrorDetail);
        };
        var method = typeof(S7CommPlusClient).GetMethod("ExecuteOperationAsync", BindingFlags.NonPublic | BindingFlags.Instance).MakeGenericMethod(typeof(int));
        Task<int> Invoke(CancellationToken token) => (Task<int>)method.Invoke(client,
            new object[] { "Query", allowReconnect, action, TimeSpan.FromMilliseconds(654.125), token });
        Exception failure = null; int? result = null;
        try { result = await (scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(987.125), Invoke) : Invoke(CancellationToken.None)); }
        catch (Exception error) { failure = error; }
        var operationState = (int)client.State; var operationConnected = client.IsConnected;
        var operationStates = states.ToArray(); var operationErrors = errors.ToArray(); var operationLogs = logger.Entries.ToArray();
        var operationSessions = sessions.Select(s => new { connects = s.ConnectCount, disconnects = s.DisconnectCount }).ToArray();
        Exception cleanupFailure = null;
        try { await client.DisconnectAsync(); } catch (Exception error) { cleanupFailure = error; }
        var cleanup = new { state = (int)client.State, connected = client.IsConnected, fault = Fault(cleanupFailure),
            states = states.Skip(operationStates.Length).ToArray(), errors = errors.Skip(operationErrors.Length).ToArray(),
            logs = logger.Entries.Skip(operationLogs.Length).ToArray(),
            sessions = sessions.Select(s => new { connects = s.ConnectCount, disconnects = s.DisconnectCount }).ToArray() };
        var output = new { kind = "clientRetryPolicy", mode, allowReconnect, autoReconnect, initialState, scoped,
            calls, result, attempts = attempts.ToArray(), states = operationStates, errors = operationErrors, logs = operationLogs,
            sessions = operationSessions, state = operationState, connected = operationConnected, fault = Fault(failure),
            retained = ReferenceEquals(failure, injection), cleanup };
        running = false; await client.DisposeAsync(); return output;
    }
}
