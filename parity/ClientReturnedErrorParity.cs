using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientReturnedErrorParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var operation in new[] { "GetCpuInfo", "Browse", "Read", "Write", "StartCpu", "StopCpu" })
        foreach (var code in new[] { S7Consts.errCliInvalidParams, S7Consts.errCliJobTimeout, S7Consts.errTCPNotConnected })
        foreach (var detail in new[] { "", "session detail", "\u0085", "\uFEFF" })
        {
            var session = new FakeS7CommPlusSession { LastErrorDetail = detail };
            session.CpuInfoHandler = () => (code, null);
            session.BrowseVariablesHandler = () => (code, null);
            session.ReadHandler = _ => (code, new List<object>(), new List<ulong>());
            session.WriteHandler = (_, _) => (code, new List<ulong>());
            session.SetCpuOperatingStateHandler = _ => code;
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345, WriteEnabled = true, AutoReconnect = false }, () => session);
            var errors = 0; client.CommunicationError += (_, _) => errors++;
            S7CommPlusException fault = null;
            try {
                if (operation == "GetCpuInfo") client.GetCpuInfoAsync().GetAwaiter().GetResult();
                if (operation == "Browse") client.BrowseAsync().GetAwaiter().GetResult();
                if (operation == "Read") client.ReadAsync(new[] { new ItemAddress("8A0E0001.1.1") }).GetAwaiter().GetResult();
                if (operation == "Write") client.WriteAsync(new[] { new ItemAddress("8A0E0001.1.1") }, new PValue[] { new ValueDInt(42) }).GetAwaiter().GetResult();
                if (operation == "StartCpu") client.StartCpuAsync().GetAwaiter().GetResult();
                if (operation == "StopCpu") client.StopCpuAsync().GetAwaiter().GetResult();
            } catch (S7CommPlusException ex) { fault = ex; }
            yield return new { kind = "clientReturnedError", operation, code, detail, message = fault.Message,
                errorType = fault.GetType().Name, errorOperation = fault.Operation, error = fault.ErrorCode,
                endpoint = fault.Endpoint, transient = fault.IsTransient, state = client.State.ToString(), errors };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
