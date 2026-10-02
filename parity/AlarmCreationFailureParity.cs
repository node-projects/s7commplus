using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class AlarmCreationFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var diagnostic in new[] { "", "\u0085", "\uFEFF", "creation rejected" })
        foreach (var code in new[] { S7Consts.errCliJobTimeout, S7Consts.errCliInvalidParams, S7Consts.errTCPNotConnected })
        {
            var session = new FakeS7CommPlusSession { LastAlarmSubscriptionDiagnostic = diagnostic, LastErrorDetail = "alarm detail" };
            session.CreateAlarmSubscriptionHandler = (_, _) => code;
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345 }, () => session);
            var errors = 0; client.CommunicationError += (_, _) => errors++;
            S7CommPlusException fault = null;
            try { client.SubscribeAlarmsAsync(1033).GetAwaiter().GetResult(); } catch (S7CommPlusException ex) { fault = ex; }
            yield return new { kind = "alarmCreationFailure", diagnostic, code, operation = fault.Operation,
                message = fault.Message, error = fault.ErrorCode, state = client.State.ToString(), errors };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
