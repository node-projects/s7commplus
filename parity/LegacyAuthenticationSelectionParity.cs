using System.Reflection;
using Microsoft.Extensions.Logging;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

internal static class LegacyAuthenticationSelectionParity
{
    private sealed class Logger : ILogger
    {
        internal readonly List<object> Messages = [];
        public IDisposable BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel level) => true;
        public void Log<TState>(LogLevel level, EventId id, TState state, Exception exception, Func<TState, Exception, string> formatter)
            => Messages.Add(new { level = level.ToString().ToLowerInvariant(), message = formatter(state, exception), exception = exception != null });
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var fingerprint in new[] { null, "", "\u0085", "\uFEFF", "03", "99", "03:missing" })
        foreach (var fallback in new[] { false, true })
            yield return Run(fingerprint, fallback, null, null, "none");
        foreach (var resolver in new[] { "empty", "bytes", "throws" })
            yield return Run("03", true, null, null, resolver);
        yield return Run("03", true, "03:missing", null, "none");
        yield return Run("03", true, null, "0123456789abcdef", "none");
    }

    private static object Run(string fingerprint, bool fallback, string fingerprintOverride, string keyId, string resolver)
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var logger = new Logger();
        var options = new S7CommPlusClientOptions { Address = "plc", Port = 1102, Logger = logger,
            LegacyPublicKeyFallbackEnabled = fallback, LegacyPublicKeyFingerprintOverride = fingerprintOverride, LegacyPublicKeyId = keyId };
        if (resolver == "empty") options.LegacyPublicKeyResolver = _ => Array.Empty<byte>();
        if (resolver == "bytes") options.LegacyPublicKeyResolver = _ => new byte[64];
        if (resolver == "throws") options.LegacyPublicKeyResolver = _ => throw new InvalidOperationException("resolver failed");
        var constructor = typeof(LegacyChallengeHandshake).GetConstructors(flags).Single();
        var parameters = constructor.GetParameters();
        // Unsupported family exercises the post-selection failure path without random cryptographic output.
        var challenge = constructor.Invoke(new object[] { 1u, fingerprint, new byte[20],
            Enum.ToObject(parameters[3].ParameterType, 99), Enum.ToObject(parameters[4].ParameterType, 0), null,
            Enum.ToObject(parameters[6].ParameterType, 0) });
        var session = new S7CommPlusProtocolSession();
        var arguments = new object[] { challenge, options, null, null, null, null };
        var success = (bool)typeof(S7CommPlusProtocolSession).GetMethod("TryCreateLegacyAuthentication", flags).Invoke(session, arguments);
        var attempted = (string)typeof(S7CommPlusProtocolSession).GetField("m_LegacyAttemptedPublicKeyFingerprint", flags).GetValue(session);
        var candidates = (IReadOnlyList<string>)typeof(S7CommPlusProtocolSession).GetField("m_LegacyPublicKeyFallbackFingerprints", flags).GetValue(session);
        return new { kind = "legacyAuthenticationSelection", fingerprint, fallback, fingerprintOverride, keyId, resolver,
            success, attempted, candidates, messages = logger.Messages };
    }
}
