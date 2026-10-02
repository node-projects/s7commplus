using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class AlarmPhaseTimeoutParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "bothFit", "cultureTimeout", "createTimeout" })
        foreach (var scoped in new[] { false, true })
        {
            var configuredTimeout = scoped ? 1200 : 650;
            var cultureDelay = mode == "bothFit" ? 400 : mode == "cultureTimeout" ? 1000 : 0;
            var createDelay = mode == "bothFit" ? 400 : mode == "createTimeout" ? 1000 : 0;
            var session = new FakeS7CommPlusSession();
            var phaseTimeouts = new List<int>(); var cultureCalls = 0; var createCalls = 0;
            using var cultureComplete = new ManualResetEventSlim(); using var createComplete = new ManualResetEventSlim();
            session.CpuCultureInfoHandler = () => {
                cultureCalls++; phaseTimeouts.Add(session.RequestTimeoutMilliseconds);
                try { Thread.Sleep(cultureDelay); return (0, new S7CommPlusCpuCultureInfo(new[] { 1033 })); }
                finally { cultureComplete.Set(); }
            };
            session.CreateAlarmSubscriptionHandler = (_, _) => {
                createCalls++; phaseTimeouts.Add(session.RequestTimeoutMilliseconds);
                try { Thread.Sleep(createDelay); return 0; } finally { createComplete.Set(); }
            };
            session.WaitForAlarmSubscriptionHandler = (_, _) => { Thread.Sleep(5); return (S7Consts.errCliJobTimeout, null); };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345,
                RequestTimeout = TimeSpan.FromMilliseconds(configuredTimeout) }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("error");
            client.ConnectionStateChanged += (_, args) => events.Add(args.NewState.ToString());
            S7CommPlusException fault = null; S7CommPlusAlarmSubscription subscription = null;
            var options = new S7CommPlusSubscriptionOptions { DeleteOnStop = false };
            try {
                subscription = (scoped ? client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(650), token => client.SubscribeAlarmsAsync(options, token))
                    : client.SubscribeAlarmsAsync(options)).GetAwaiter().GetResult();
                subscription.StopAsync().GetAwaiter().GetResult();
            } catch (S7CommPlusException error) { fault = error; }
            var record = new { kind = "alarmPhaseTimeout", mode, scoped, configuredTimeout, cultureDelay, createDelay,
                cultureCalls, createCalls, phaseTimeouts = phaseTimeouts.ToArray(), restoredTimeout = session.RequestTimeoutMilliseconds,
                errorType = fault?.GetType().Name, operation = fault?.Operation, message = fault?.Message, endpoint = fault?.Endpoint,
                code = fault?.ErrorCode, events = events.ToArray(), state = client.State.ToString(), succeeded = subscription != null };
            // Let timed-out fake synchronous calls finish before disposing their fixtures.
            if (cultureCalls > 0) cultureComplete.Wait();
            if (createCalls > 0) createComplete.Wait();
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
            yield return record;
        }
    }
}
