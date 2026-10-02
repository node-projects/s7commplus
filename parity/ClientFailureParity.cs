using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientFailureParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var write in new[] { false, true })
        foreach (var autoReconnect in new[] { false, true })
        foreach (var failureCount in new[] { 1, 2 })
        {
            var calls = 0;
            void Attempt() { if (++calls <= failureCount) throw new InvalidOperationException("oracle failure"); }
            var session = new FakeS7CommPlusSession {
                ReadHandler = _ => { Attempt(); return (0, new List<object> { new ValueDInt(42) }, new List<ulong> { 0 }); },
                WriteHandler = (_, _) => { Attempt(); return (0, new List<ulong> { 0 }); }
            };
            var options = new S7CommPlusClientOptions { Address = "plc", WriteEnabled = true, AutoReconnect = autoReconnect };
            var client = new S7CommPlusClient(options, () => session);
            var states = new List<string>(); var communicationErrors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => communicationErrors.Add(args.Exception.ErrorCode);
            S7CommPlusException failure = null;
            var address = new ItemAddress("8A0E0001.1");
            try {
                if (write) client.WriteAsync(new[] { address }, new[] { new ValueDInt(42) }).GetAwaiter().GetResult();
                else client.ReadAsync(new[] { address }).GetAwaiter().GetResult();
            } catch (S7CommPlusException error) { failure = error; }
            yield return new { kind = "clientOperationFailure", write, autoReconnect, failureCount, calls,
                connects = session.ConnectCount, disconnects = session.DisconnectCount,
                states = states.ToArray(), communicationErrors = communicationErrors.ToArray(),
                state = client.State.ToString(), errorType = failure?.GetType().Name,
                errorCode = failure?.ErrorCode, operation = failure?.Operation, transient = failure?.IsTransient,
                causeMessage = failure?.InnerException?.Message, message = failure?.Message, endpoint = failure?.Endpoint };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        foreach (var allowReconnect in new[] { false, true })
        foreach (var operationName in new[] { "ReadSessionMutation", "CustomQuery" })
        {
            var calls = 0;
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", AutoReconnect = true }, () => session);
            var states = new List<string>(); var communicationErrors = new List<int>();
            client.ConnectionStateChanged += (_, args) => states.Add(args.NewState.ToString());
            client.CommunicationError += (_, args) => communicationErrors.Add(args.Exception.ErrorCode);
            Func<IS7CommPlusSession, int> action = _ => {
                if (++calls == 1) throw new InvalidOperationException("oracle failure");
                return 42;
            };
            var method = typeof(S7CommPlusClient).GetMethod("ExecuteOperationAsync", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic).MakeGenericMethod(typeof(int));
            S7CommPlusException failure = null; int? result = null;
            try {
                result = ((Task<int>)method.Invoke(client, new object[] { operationName, allowReconnect, action, TimeSpan.FromSeconds(2), CancellationToken.None })).GetAwaiter().GetResult();
            } catch (S7CommPlusException error) { failure = error; }
            yield return new { kind = "clientExplicitRetryPolicy", operationName, allowReconnect, calls, result,
                connects = session.ConnectCount, disconnects = session.DisconnectCount,
                states = states.ToArray(), communicationErrors = communicationErrors.ToArray(),
                state = client.State.ToString(), errorType = failure?.GetType().Name, errorCode = failure?.ErrorCode };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
