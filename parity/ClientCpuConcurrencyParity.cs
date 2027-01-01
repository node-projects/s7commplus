using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientCpuConcurrencyParity
{
    private static readonly string[] Operations = ["GetCpuInfo", "GetCpuState", "GetCpuCycleTime", "GetCpuMemoryUsage",
        "GetCpuCultureInfo", "GetOnlineCapabilities", "GetCommunicationResources", "StartCpu", "StopCpu"];
    private const BindingFlags Fields = BindingFlags.NonPublic | BindingFlags.Instance;
    // Capture the actual Task.Run body, including the production API lambda,
    // so late faults and state can be inspected only after it has terminated.
    private static Task CurrentBody() => (Task)typeof(Task).GetProperty("InternalCurrent", BindingFlags.NonPublic | BindingFlags.Static).GetValue(null)
        ?? throw new InvalidOperationException("The C# operation is not running inside Task.Run.");
    private static object Fault(Exception error) => error is OperationCanceledException ? null : error == null ? null : new {
        type = error.GetType().Name, message = error.Message, operation = (error as S7CommPlusException)?.Operation,
        code = (error as S7CommPlusException)?.ErrorCode, transient = (error as S7CommPlusException)?.IsTransient,
        timeoutCause = error.InnerException is TimeoutException, cancellationCause = error.InnerException is OperationCanceledException,
        causeMessage = error.InnerException is OperationCanceledException ? null : error.InnerException?.Message };
    private static async Task<object> Observe(Task<object> task) {
        try { return new { summary = Summary(await task), error = (object)null, canceled = false }; }
        catch (Exception error) { return new { summary = (string)null, error = Fault(error), canceled = error is OperationCanceledException }; }
    }
    private static string Summary(object value) => value switch {
        S7CommPlusCpuInfo info => info.PlcName, S7CommPlusCpuState state => state.RawOperatingState.ToString(),
        S7CommPlusCpuCycleTime cycle => cycle.CurrentMilliseconds.ToString(System.Globalization.CultureInfo.InvariantCulture),
        S7CommPlusCpuMemoryUsage memory => memory.Areas[0].UsedBytes.ToString(), S7CommPlusCpuCultureInfo culture => string.Join(",", culture.LanguageIds),
        byte[] bytes => Convert.ToHexString(bytes).ToLowerInvariant(),
        S7CommPlusCommunicationResources resources => resources.TagsPerReadRequestMax + "," + resources.TagsPerWriteRequestMax,
        _ => (string)value
    };
    private static async Task<object> Invoke(S7CommPlusClient client, string operation, CancellationToken token = default) {
        switch (operation) {
            case "GetCpuInfo": return await client.GetCpuInfoAsync(token);
            case "GetCpuState": return await client.GetCpuStateAsync(token);
            case "GetCpuCycleTime": return await client.GetCpuCycleTimeAsync(token);
            case "GetCpuMemoryUsage": return await client.GetCpuMemoryUsageAsync(token);
            case "GetCpuCultureInfo": return await client.GetCpuCultureInfoAsync(token);
            case "GetOnlineCapabilities": return await client.GetOnlineCapabilitiesAsync(token);
            case "GetCommunicationResources": return await client.GetCommunicationResourcesAsync(token);
            case "StartCpu": await client.StartCpuAsync(token); return "ack";
            default: await client.StopCpuAsync(token); return "ack";
        }
    }
    private sealed class Fixture : IDisposable {
        internal readonly ManualResetEventSlim Started = new(), Release = new(), ResumeCallbacks = new(true);
        internal readonly List<FakeS7CommPlusSession> Sessions = new();
        internal readonly List<object> Calls = new(), States = new(), Errors = new();
        internal Task FirstBody;
        internal readonly List<(int session, string operation, Task body)> AuxiliaryBodies = new();
        internal int Active, MaxActive, Count;
        internal string Mode, LateOutcome = "success";
        internal readonly S7CommPlusClient Client;
        internal Fixture(string mode, bool autoReconnect, double requestTimeout) {
            Mode = mode;
            Client = new(new S7CommPlusClientOptions { Address = "plc", Port = 1102, SecurityMode = S7CommPlusSecurityMode.Tls,
                WriteEnabled = true, AutoReconnect = autoReconnect, RequestTimeout = TimeSpan.FromMilliseconds(requestTimeout) }, Factory);
            Client.ConnectionStateChanged += (_, args) => States.Add(new { state = args.NewState.ToString(), fault = Fault(args.Exception) });
            Client.CommunicationError += (_, args) => Errors.Add(Fault(args.Exception));
        }
        private FakeS7CommPlusSession Factory() {
            int id = Sessions.Count + 1;
            var session = new FakeS7CommPlusSession { LastErrorDetail = "session " + id + " detail" }; Sessions.Add(session);
            void Capture(string operation) {
                lock (AuxiliaryBodies) AuxiliaryBodies.Add((id, operation, CurrentBody()));
                if (!ResumeCallbacks.Wait(TimeSpan.FromSeconds(5))) throw new TimeoutException("Canceled callback did not resume.");
            }
            session.ConnectHandler = _ => { Capture("connect"); return 0; };
            session.DisconnectHandler = _ => { Capture("disconnect"); return 0; };
            int Attempt(string operation) {
                int index = Interlocked.Increment(ref Count), current = Interlocked.Increment(ref Active);
                MaxActive = Math.Max(MaxActive, current);
                lock (Calls) Calls.Add(new { stage = "enter", index, session = id, operation, timeout = session.RequestTimeoutMilliseconds });
                try {
                    if (index == 1) {
                        FirstBody = CurrentBody(); Started.Set();
                        if (!Release.Wait(TimeSpan.FromSeconds(10))) throw new InvalidOperationException("CPU concurrency fixture was not released.");
                    }
                    lock (Calls) Calls.Add(new { stage = "exit", index, session = id, operation, timeout = session.RequestTimeoutMilliseconds });
                    if (index == 1 && (Mode == "firstDenied" || LateOutcome == "denied")) return S7Consts.errCliAccessDenied;
                    if (index == 1 && Mode == "firstTransient") return S7Consts.errTCPConnectionReset;
                    if (index == 1 && LateOutcome == "raw") throw new InvalidOperationException("late CPU failure");
                    return 0;
                } finally { Interlocked.Decrement(ref Active); }
            }
            session.CpuInfoHandler = () => (Attempt("GetCpuInfo"), new S7CommPlusCpuInfo { PlcName = "CPU" + id });
            session.CpuStateHandler = () => (Attempt("GetCpuState"), new S7CommPlusCpuState(id, S7CommPlusCpuOperatingState.Stop, null, null));
            session.CpuCycleTimeHandler = () => (Attempt("GetCpuCycleTime"), new S7CommPlusCpuCycleTime(null, null, 1, id + 0.5, 3));
            session.CpuMemoryUsageHandler = () => (Attempt("GetCpuMemoryUsage"), new S7CommPlusCpuMemoryUsage(new[] { new S7CommPlusCpuMemoryArea("load", "Load", 1000, 100 * id) }));
            session.CpuCultureInfoHandler = () => (Attempt("GetCpuCultureInfo"), new S7CommPlusCpuCultureInfo(new[] { id == 1 ? 1031 : 1033 }));
            session.OnlineCapabilitiesHandler = () => (Attempt("GetOnlineCapabilities"), new byte[] { (byte)id, 2 });
            session.CommunicationResourcesHandler = () => {
                var result = Attempt("GetCommunicationResources"); var resources = new S7CommPlusCommunicationResourceSnapshot();
                typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty("TagsPerReadRequestMax").SetValue(resources, 10 + id);
                typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty("TagsPerWriteRequestMax").SetValue(resources, 20 + id);
                return (result, resources);
            };
            session.SetCpuOperatingStateHandler = value => Attempt(value == 3 ? "StartCpu" : "StopCpu");
            return session;
        }
        internal object Snapshot() => new {
            state = Client.State.ToString(), connected = Client.IsConnected,
            limits = new[] { (int)typeof(S7CommPlusClient).GetField("_tagsPerReadRequestMax", Fields).GetValue(Client),
                (int)typeof(S7CommPlusClient).GetField("_tagsPerWriteRequestMax", Fields).GetValue(Client) },
            sessions = Sessions.Select(session => new { connects = session.ConnectCount, disconnects = session.DisconnectCount,
                timeout = session.RequestTimeoutMilliseconds, writes = session.CpuOperatingStateRequests.ToArray() }).ToArray()
        };
        public void Dispose() { ResumeCallbacks.Set(); Release.Set(); Client.DisposeAsync().AsTask().GetAwaiter().GetResult(); Started.Dispose(); Release.Dispose(); ResumeCallbacks.Dispose(); }
    }
    internal static IEnumerable<object> Generate() {
        ThreadPool.GetMinThreads(out var workers, out var ports); ThreadPool.SetMinThreads(Math.Max(32, workers), ports);
        try {
            foreach (var operation in Operations)
            foreach (var mode in new[] { "normal", "queuedCancel", "queuedDeadline", "firstDenied", "firstTransient", "disconnectQueued" })
            foreach (var autoReconnect in new[] { false, true })
            foreach (var scoped in new[] { false, true })
                yield return Queued(operation, mode, autoReconnect, scoped).GetAwaiter().GetResult();
            foreach (var operation in Operations)
            foreach (var expiry in new[] { "cancel", "timeout" })
            foreach (var outcome in new[] { "success", "denied", "raw" })
            foreach (var autoReconnect in new[] { false, true })
            foreach (var scoped in new[] { false, true })
                yield return Late(operation, expiry, outcome, autoReconnect, scoped).GetAwaiter().GetResult();
        } finally { ThreadPool.SetMinThreads(workers, ports); }
    }
    private static async Task<object> Queued(string operation, string mode, bool autoReconnect, bool scoped) {
        using var fixture = new Fixture(mode, autoReconnect, 321.125); using var cancellation = new CancellationTokenSource();
        var client = fixture.Client; await client.ConnectAsync();
        var first = Observe(client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(5000.125), token => Invoke(client, operation, token)));
        if (!fixture.Started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("CPU queued fixture did not start.");
        var nextOperation = Operations[(Array.IndexOf(Operations, operation) + 1) % Operations.Length];
        double secondTimeout = mode == "queuedDeadline" ? 17.125 : scoped ? 987.125 : 321.125;
        Task<object> secondCall = mode == "disconnectQueued" ? Disconnect(client)
            : scoped || mode == "queuedDeadline" ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(secondTimeout), token => Invoke(client, nextOperation, token), cancellation.Token)
            : Invoke(client, nextOperation, cancellation.Token);
        var second = Observe(secondCall); bool pendingBeforeRelease;
        if (mode == "queuedCancel") { cancellation.Cancel(); await second; pendingBeforeRelease = false; }
        else {
            if (mode == "queuedDeadline") await Task.Delay(75);
            pendingBeforeRelease = !secondCall.IsCompleted;
        }
        int callsBeforeRelease = fixture.Count;
        fixture.Release.Set(); var firstOutcome = await first; var secondOutcome = await second;
        return new { kind = "clientCpuQueued", operation, mode, autoReconnect, scoped, nextOperation, secondTimeout,
            pendingBeforeRelease, callsBeforeRelease, first = firstOutcome, second = secondOutcome,
            maxActive = fixture.MaxActive, calls = fixture.Calls.ToArray(), states = fixture.States.ToArray(), errors = fixture.Errors.ToArray(), final = fixture.Snapshot() };
    }
    private static async Task<object> Disconnect(S7CommPlusClient client) { await client.DisconnectAsync(); return "disconnected"; }
    private static async Task<object> Late(string operation, string expiry, string outcome, bool autoReconnect, bool scoped) {
        using var fixture = new Fixture("late", autoReconnect, expiry == "timeout" ? 100 : 5000); fixture.LateOutcome = outcome;
        using var cancellation = new CancellationTokenSource(); var client = fixture.Client; await client.ConnectAsync();
        double timeout = scoped ? expiry == "timeout" ? 37.125 : 654.125 : expiry == "timeout" ? 100 : 5000;
        var call = Observe(scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(timeout), token => Invoke(client, operation, token), cancellation.Token)
            : Invoke(client, operation, cancellation.Token));
        if (!fixture.Started.Wait(TimeSpan.FromSeconds(5))) throw new Exception("CPU late fixture did not start.");
        if (expiry == "cancel") {
            // A fast fake reconnect must not finish before WaitAsync observes cancellation.
            if (autoReconnect && operation != "StartCpu" && operation != "StopCpu") fixture.ResumeCallbacks.Reset();
            cancellation.Cancel();
        }
        var result = await call;
        fixture.ResumeCallbacks.Set();
        if (expiry == "cancel" && autoReconnect && operation != "StartCpu" && operation != "StopCpu") {
            // Wait for the actual queued Task.Run callbacks before replacing the
            // mutable session field, rather than letting scheduler timing choose it.
            for (int wait = 0; ; wait++) {
                bool ready; lock (fixture.AuxiliaryBodies) ready = fixture.AuxiliaryBodies.Any(item => item.session == 2 && item.operation == "connect")
                    && fixture.AuxiliaryBodies.Any(item => item.session == 1 && item.operation == "disconnect");
                if (ready) break;
                if (wait == 5000) throw new Exception("Canceled CPU reconnect callbacks did not start.");
                await Task.Delay(1);
            }
            Task[] auxiliary; lock (fixture.AuxiliaryBodies) auxiliary = fixture.AuxiliaryBodies.Select(item => item.body).ToArray();
            await Task.WhenAll(auxiliary);
        }
        var beforeReplacement = fixture.Snapshot();
        await client.ConnectAsync(); var beforeLate = fixture.Snapshot();
        fixture.Release.Set(); Exception lateFault = null;
        try { await fixture.FirstBody; } catch (Exception error) { lateFault = error; }
        return new { kind = "clientCpuLate", operation, expiry, outcome, autoReconnect, scoped, timeout, result, beforeReplacement, beforeLate,
            afterLate = fixture.Snapshot(), lateError = Fault(lateFault), maxActive = fixture.MaxActive,
            calls = fixture.Calls.ToArray(), states = fixture.States.ToArray(), errors = fixture.Errors.ToArray() };
    }
}

