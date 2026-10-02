using S7CommPlusDriver;
using S7CommPlusDriver.Tests;
using System.Reflection;
using System.Runtime.ExceptionServices;

internal static class ClientSymbolExceptionParity
{
    public class SessionProxy : DispatchProxy
    {
        internal FakeS7CommPlusSession Target;
        internal bool Missing;
        protected override object Invoke(MethodInfo method, object[] args)
        {
            if (Missing && method.Name == "GetPlcTagBySymbol") return null;
            try { return method.Invoke(Target, args); }
            catch (TargetInvocationException error) {
                ExceptionDispatchInfo.Capture(error.InnerException).Throw(); throw;
            }
        }
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var mode in new[] { "missing", "argument", "unexpected", "comments" })
        {
            var session = new FakeS7CommPlusSession();
            session.GetTagHandler = _ => mode switch {
                "missing" => null,
                "argument" => throw new ArgumentException("invalid index"),
                _ => throw new InvalidOperationException("lookup failure")
            };
            session.GetSymbolCommentsHandler = _ => throw new InvalidOperationException("XML failure");
            var proxy = DispatchProxy.Create<IS7CommPlusSession, SessionProxy>();
            ((SessionProxy)proxy).Target = session; ((SessionProxy)proxy).Missing = mode == "missing";
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345, AutoReconnect = false }, () => proxy);
            var errors = 0; client.CommunicationError += (_, _) => errors++;
            S7CommPlusException failure = null;
            try {
                if (mode == "comments") client.GetSymbolCommentsAsync(1).GetAwaiter().GetResult();
                else client.GetTagBySymbolAsync("Tag[2]").GetAwaiter().GetResult();
            } catch (S7CommPlusException error) { failure = error; }
            yield return new { kind = "clientSymbolException", mode, message = failure.Message,
                endpoint = failure.Endpoint, operation = failure.Operation, code = failure.ErrorCode,
                transient = failure.IsTransient, errorType = failure.GetType().Name,
                causeMessage = failure.InnerException?.Message, state = client.State.ToString(), errors };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
