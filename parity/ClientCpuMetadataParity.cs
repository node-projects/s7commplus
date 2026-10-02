using System.Reflection;
using System.Globalization;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientCpuMetadataParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "GetCpuInfo", "GetCpuState", "GetCpuCycleTime", "GetCpuMemoryUsage", "GetCpuCultureInfo", "GetOnlineCapabilities", "GetCommunicationResources" })
        foreach (var mode in new[] { "value", "null", "invalid", "transient", "transientAlways", "throws", "canceled" })
        foreach (var autoReconnect in new[] { false, true })
        foreach (var scoped in new[] { false, true }) {
            var session = new FakeS7CommPlusSession { LastErrorDetail = "CPU metadata detail" };
            var cpuInfo = new S7CommPlusCpuInfo { PlcName = "CPU Grüße" };
            var cpuState = new S7CommPlusCpuState(8, S7CommPlusCpuOperatingState.Run, 2, "Run");
            var cycleTime = new S7CommPlusCpuCycleTime(null, 100, 1, 2.5, 3);
            var memoryUsage = new S7CommPlusCpuMemoryUsage(new[] { new S7CommPlusCpuMemoryArea("load", "Load memory", 1000, 250) });
            var cultureInfo = new S7CommPlusCpuCultureInfo(new[] { 1031, 1033 });
            var capabilities = new byte[] { 1, 2, 3 };
            var resources = new S7CommPlusCommunicationResourceSnapshot();
            void SetResource(string property, int value) => typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty(property).SetValue(resources, value);
            SetResource("TagsPerReadRequestMax", 0); SetResource("TagsPerWriteRequestMax", -3); SetResource("PlcSubscriptionsMax", 7);
            object supplied = operation switch {
                "GetCpuInfo" => cpuInfo, "GetCpuState" => cpuState, "GetCpuCycleTime" => cycleTime,
                "GetCpuMemoryUsage" => memoryUsage, "GetCpuCultureInfo" => cultureInfo,
                "GetOnlineCapabilities" => capabilities, _ => resources
            };
            if (mode == "null") supplied = null;
            var attempts = 0; var timeouts = new List<int>();
            int Attempt() {
                attempts++; timeouts.Add(session.RequestTimeoutMilliseconds);
                if (mode == "throws") throw new InvalidOperationException("metadata failure");
                if (mode == "invalid") return S7Consts.errCliAccessDenied;
                if (mode == "transientAlways" || mode == "transient" && attempts == 1) return S7Consts.errTCPConnectionReset;
                return 0;
            }
            session.CpuInfoHandler = () => (Attempt(), (S7CommPlusCpuInfo)supplied);
            session.CpuStateHandler = () => (Attempt(), (S7CommPlusCpuState)supplied);
            session.CpuCycleTimeHandler = () => (Attempt(), (S7CommPlusCpuCycleTime)supplied);
            session.CpuMemoryUsageHandler = () => (Attempt(), (S7CommPlusCpuMemoryUsage)supplied);
            session.CpuCultureInfoHandler = () => (Attempt(), (S7CommPlusCpuCultureInfo)supplied);
            session.OnlineCapabilitiesHandler = () => (Attempt(), (byte[])supplied);
            session.CommunicationResourcesHandler = () => (Attempt(), (S7CommPlusCommunicationResourceSnapshot)supplied);
            var client = new S7CommPlusClient(new S7CommPlusClientOptions {
                Address = "plc", Port = 1102, AutoReconnect = autoReconnect,
                RequestTimeout = TimeSpan.FromMilliseconds(321), BrowseTimeout = TimeSpan.FromMilliseconds(654)
            }, () => session);
            var states = new List<string>(); var communicationErrors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => communicationErrors.Add(args.Exception.ErrorCode);
            using var cancel = new CancellationTokenSource(); if (mode == "canceled") cancel.Cancel();
            async Task<object> Invoke() => operation switch {
                "GetCpuInfo" => await client.GetCpuInfoAsync(cancel.Token),
                "GetCpuState" => await client.GetCpuStateAsync(cancel.Token),
                "GetCpuCycleTime" => await client.GetCpuCycleTimeAsync(cancel.Token),
                "GetCpuMemoryUsage" => await client.GetCpuMemoryUsageAsync(cancel.Token),
                "GetCpuCultureInfo" => await client.GetCpuCultureInfoAsync(cancel.Token),
                "GetOnlineCapabilities" => await client.GetOnlineCapabilitiesAsync(cancel.Token),
                _ => await client.GetCommunicationResourcesAsync(cancel.Token)
            };
            object output = null; S7CommPlusException failure = null; var canceled = false;
            try { output = (scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(987), _ => Invoke()) : Invoke()).GetAwaiter().GetResult(); }
            catch (OperationCanceledException) { canceled = true; }
            catch (S7CommPlusException error) { failure = error; }
            string Summary(object value) => value switch {
                S7CommPlusCpuInfo info => info.PlcName,
                S7CommPlusCpuState state => state.RawOperatingState.ToString(),
                S7CommPlusCpuCycleTime cycle => cycle.CurrentMilliseconds.ToString(CultureInfo.InvariantCulture),
                S7CommPlusCpuMemoryUsage memory => memory.Areas[0].UsedBytes.ToString(),
                S7CommPlusCpuCultureInfo culture => string.Join(",", culture.LanguageIds),
                byte[] bytes => Convert.ToHexString(bytes).ToLowerInvariant(),
                S7CommPlusCommunicationResources snapshot => $"{snapshot.TagsPerReadRequestMax},{snapshot.TagsPerWriteRequestMax},{snapshot.PlcSubscriptionsMax}",
                _ => null
            };
            var summary = Summary(output); var sameReference = ReferenceEquals(output, supplied);
            cpuInfo.PlcName = "mutated"; capabilities[0] = 255;
            SetResource("TagsPerReadRequestMax", 99); SetResource("TagsPerWriteRequestMax", 99); SetResource("PlcSubscriptionsMax", 99);
            const BindingFlags fields = BindingFlags.Instance | BindingFlags.NonPublic;
            yield return new { kind = "clientCpuMetadata", operation, mode, autoReconnect, scoped,
                attempts, timeouts, connects = session.ConnectCount, disconnects = session.DisconnectCount,
                restoredTimeout = session.ConnectCount == 0 ? (int?)null : session.RequestTimeoutMilliseconds, summary, afterMutation = Summary(output), sameReference,
                readLimit = (int)typeof(S7CommPlusClient).GetField("_tagsPerReadRequestMax", fields).GetValue(client),
                writeLimit = (int)typeof(S7CommPlusClient).GetField("_tagsPerWriteRequestMax", fields).GetValue(client),
                states = states.ToArray(), communicationErrors = communicationErrors.ToArray(), state = client.State.ToString(), canceled,
                errorType = failure?.GetType().Name, code = failure?.ErrorCode, errorOperation = failure?.Operation,
                endpoint = failure?.Endpoint, transient = failure?.IsTransient, message = failure?.Message,
                causeMessage = failure?.InnerException?.Message };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
