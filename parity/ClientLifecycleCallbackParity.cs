using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientLifecycleCallbackParity
{
    private sealed class Logger : ILogger {
        public Action<string> Callback;
        public readonly List<object> Entries = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter) {
            var message = formatter(state, exception);
            Entries.Add(new { level = level.ToString().ToLowerInvariant(), message, error = exception?.Message }); Callback?.Invoke(message);
        }
    }
    private static object Fault(Exception error) => error == null ? null : new { type = error.GetType().Name, message = error.Message,
        parameter = (error as ArgumentException)?.ParamName, operation = (error as S7CommPlusException)?.Operation,
        code = (error as S7CommPlusException)?.ErrorCode, transient = (error as S7CommPlusException)?.IsTransient, cause = error.InnerException?.Message };
    internal static IEnumerable<object> Generate() {
        var targets = new Dictionary<string, string[]> {
            ["connect"] = ["state:1", "state:2", "log:Connecting", "log:Connected"],
            ["read"] = ["state:1", "state:2", "log:Connecting", "log:Connected"],
            ["retry"] = ["state:3", "state:4", "state:0", "state:2", "log:Transient", "log:Connecting", "log:Connected"],
            ["disconnect"] = ["state:4", "state:0", "none", "log:PLC disconnect", "error"],
            ["dispose"] = ["state:4", "state:0", "log:PLC disconnect", "error"]
        };
        foreach (var action in targets.Keys)
        foreach (var target in targets[action])
        foreach (var exception in new[] { "raw", "typed", "transient" })
        foreach (var occurrence in new[] { 1, 2 }) yield return Run(action, target, exception, occurrence).GetAwaiter().GetResult();
        Exception error = null; try { new S7CommPlusCommunicationErrorEventArgs(null); } catch (Exception fault) { error = fault; }
        yield return new { kind = "clientCommunicationArgsGuard", fault = Fault(error) };
    }
    private static async Task<object> Run(string action, string target, string exception, int occurrence) {
        var logger = new Logger(); var session = new FakeS7CommPlusSession { LastErrorDetail = "lifecycle detail" };
        var options = new S7CommPlusClientOptions { Address = "plc", Port = 1102, Logger = logger };
        var client = new S7CommPlusClient(options, () => session);
        if (action is "retry" or "disconnect" or "dispose") await client.ConnectAsync();
        logger.Entries.Clear();
        Exception injection = exception == "raw" ? new InvalidOperationException("Callback failure.")
            : new S7CommPlusConnectionException("Callback", "retained", S7Consts.errCliAccessDenied, exception == "transient", "Callback failure.");
        var hits = 0; var states = new List<int>(); var errors = new List<object>(); var reads = 0;
        void Callback(string current) { if (current == target && ++hits == occurrence) throw injection; }
        logger.Callback = message => {
            if (target.StartsWith("log:") && message.StartsWith(target.Substring(4), StringComparison.Ordinal)) Callback(target);
        };
        client.ConnectionStateChanged += (_, args) => { states.Add((int)args.NewState); Callback("state:" + (int)args.NewState); };
        client.CommunicationError += (_, args) => {
            errors.Add(new { code = args.Exception.ErrorCode, operation = args.Exception.Operation, retained = ReferenceEquals(args.Exception, injection) }); Callback("error");
        };
        session.CpuInfoHandler = () => { reads++; return (action == "retry" && reads == 1 ? S7Consts.errCliJobTimeout : 0, new S7CommPlusCpuInfo { PlcName = "CPU" }); };
        session.DisconnectHandler = _ => target is "log:PLC disconnect" or "error" ? S7Consts.errCliInvalidParams : 0;
        Exception fault = null;
        try {
            if (action == "connect") await client.ConnectAsync();
            else if (action == "disconnect") await client.DisconnectAsync();
            else if (action == "dispose") await client.DisposeAsync();
            else await client.GetCpuInfoAsync();
        } catch (Exception error) { fault = error; }
        var result = new { kind = "clientLifecycleCallback", action, target, exception, occurrence, hits, states = states.ToArray(), errors = errors.ToArray(),
            logs = logger.Entries.ToArray(), reads, connects = session.ConnectCount, disconnects = session.DisconnectCount,
            fault = Fault(fault), retainedInjection = ReferenceEquals(fault, injection), state = (int)client.State, connected = client.IsConnected,
            disposed = (bool)typeof(S7CommPlusClient).GetField("_disposed", BindingFlags.Instance | BindingFlags.NonPublic).GetValue(client) };
        logger.Callback = null; await client.DisposeAsync(); return result;
    }
}
