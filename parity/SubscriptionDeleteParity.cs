using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Internal;
using S7CommPlusDriver.Tests;

internal static class SubscriptionDeleteParity
{
    private sealed class Logger : ILogger
    {
        public List<string> Levels = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter) => Levels.Add(level.ToString().ToLowerInvariant());
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "disabled", "absent", "closed", "faulted", "success", "status", "throws", "delayed" })
        {
            var logger = new Logger();
            var options = new S7CommPlusClientOptions { WriteEnabled = true, AutoReconnect = false, Address = "plc", RequestTimeout = TimeSpan.FromMilliseconds(10), DisconnectTimeout = TimeSpan.FromMilliseconds(250), Logger = logger };
            var session = new FakeS7CommPlusSession();
            var client = new S7CommPlusClient(options, () => session); client.ConnectAsync().GetAwaiter().GetResult(); logger.Levels.Clear();
            var subscription = new S7CommPlusTagSubscription(new Dictionary<uint, PlcTag>());
            var subscriptionOptions = new S7CommPlusSubscriptionOptions { DeleteOnStop = mode != "disabled" };
            if (mode == "absent") typeof(S7CommPlusClient).GetField("_session", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(client, null);
            var calls = 0; var timeouts = new List<int>(); var errors = new List<int>(); var subscriptionErrors = new List<int>();
            client.CommunicationError += (_, args) => errors.Add(args.Exception.ErrorCode);
            subscription.CommunicationError += (_, args) => subscriptionErrors.Add(args.Exception.ErrorCode);
            if (mode is "closed" or "faulted") subscription.MarkFaulted(S7CommPlusErrorClassifier.CreateException("Wait", "plc", mode == "closed" ? S7Consts.errTCPConnectionReset : S7Consts.errTCPReceiveTimeout));
            Func<int> delete = () => {
                calls++; timeouts.Add(session.RequestTimeoutMilliseconds);
                if (mode == "throws") throw new InvalidOperationException("delete failure");
                if (mode == "delayed") Thread.Sleep(50);
                return mode == "status" ? S7Consts.errCliInvalidParams : 0;
            };
            var method = typeof(S7CommPlusClient).GetMethod("TryDeleteSubscriptionAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
            ((Task)method.Invoke(client, new object[] { "DeleteTagSubscription", subscription, subscriptionOptions, delete })!).GetAwaiter().GetResult();
            yield return new { kind = "subscriptionDelete", mode, calls, timeouts = timeouts.ToArray(), errors = errors.ToArray(),
                subscriptionErrors = subscriptionErrors.ToArray(), levels = logger.Levels.ToArray(), state = subscription.State.ToString(), faultCode = subscription.FaultException?.ErrorCode,
                faultEndpoint = subscription.FaultException?.Endpoint, faultMessage = subscription.FaultException?.Message };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
