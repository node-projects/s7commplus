using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class AlarmPreparationFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var stage in new[] { "culture", "create" })
        foreach (var mode in new[] { "invalid", "timeout", "closed", "denied", "unexpected", "typed" })
        foreach (var diagnostic in new[] { "", "\u0085", "\uFEFF", "creation rejected" })
        foreach (var detail in new[] { "", "session detail" })
        {
            var typed = new S7CommPlusConnectionException("RetainedAlarm", "retained", S7Consts.errCliAccessDenied, false, "typed alarm failure");
            int Result() => mode switch { "invalid" => S7Consts.errCliInvalidParams, "timeout" => S7Consts.errCliJobTimeout,
                "closed" => S7Consts.errTCPNotConnected, "denied" => S7Consts.errCliAccessDenied,
                "unexpected" => throw new InvalidOperationException("alarm preparation failure"), _ => throw typed };
            var cultureCalls = 0;
            var session = new FakeS7CommPlusSession { LastErrorDetail = detail, LastAlarmSubscriptionDiagnostic = diagnostic,
                CpuCultureInfoHandler = () => { cultureCalls++; return (Result(), null); },
                CreateAlarmSubscriptionHandler = (_, _) => Result() };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345 }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            var events = new List<string>();
            client.CommunicationError += (_, _) => events.Add("error");
            client.ConnectionStateChanged += (_, args) => events.Add(args.NewState.ToString());
            S7CommPlusException fault = null;
            try {
                if (stage == "culture") client.SubscribeAlarmsAsync().GetAwaiter().GetResult();
                else client.SubscribeAlarmsAsync(new[] { 1033, 1031 }, 1033).GetAwaiter().GetResult();
            } catch (S7CommPlusException ex) { fault = ex; }
            yield return new { kind = "alarmPreparationFailure", stage, mode, diagnostic, detail, cultureCalls,
                createCalls = session.AlarmSubscriptionCreateCount, errorType = fault?.GetType().Name, message = fault?.Message,
                endpoint = fault?.Endpoint, operation = fault?.Operation, code = fault?.ErrorCode, transient = fault?.IsTransient,
                cause = fault?.InnerException?.Message, retainedIdentity = ReferenceEquals(fault, typed),
                events = events.ToArray(), state = client.State.ToString() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
