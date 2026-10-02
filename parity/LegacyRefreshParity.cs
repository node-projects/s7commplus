using System.Reflection;
using HarpoS7.Utilities.Auth;
using S7CommPlusDriver;

internal static class LegacyRefreshParity
{
    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
        var type = typeof(S7CommPlusProtocolSession);
        var start = type.GetMethod("StartLegacySessionKeyRefresh", flags)!;
        var stop = type.GetMethod("StopLegacySessionKeyRefresh", flags)!;
        foreach (var initialGeneration in new[] { 0, int.MaxValue - 1, int.MaxValue, int.MinValue })
        foreach (var enabled in new[] { false, true })
        foreach (var interval in new[] { 0.5, 1.25, 60000.0, 60000.75, (double)int.MaxValue })
        {
            var session = new S7CommPlusProtocolSession();
            type.GetField("m_LegacySessionKeyRefreshGeneration", flags)!.SetValue(session, initialGeneration);
            var options = new S7CommPlusClientOptions { Address = "plc", Port = 102, LegacySessionKeyRefreshEnabled = enabled,
                LegacySessionKeyRefreshInterval = TimeSpan.FromMilliseconds(interval) };
            var publicKey = Enumerable.Repeat((byte)0x55, 64).ToArray();
            object Snapshot() => new {
                generation = (int)type.GetField("m_LegacySessionKeyRefreshGeneration", flags)!.GetValue(session)!,
                interval = (int)type.GetField("m_LegacySessionKeyRefreshIntervalMilliseconds", flags)!.GetValue(session)!,
                family = (int)(EPublicKeyFamily)type.GetField("m_LegacySessionKeyFamily", flags)!.GetValue(session)!,
                timer = type.GetField("m_LegacySessionKeyRefreshTimer", flags)!.GetValue(session) != null,
                endpoint = type.GetField("m_LegacySessionKeyRefreshEndpoint", flags)!.GetValue(session),
                publicKey = type.GetField("m_LegacySessionPublicKey", flags)!.GetValue(session) is byte[] bytes ? Convert.ToHexString(bytes).ToLowerInvariant() : null,
                detached = !ReferenceEquals(type.GetField("m_LegacySessionPublicKey", flags)!.GetValue(session), publicKey)
            };
            try {
                start.Invoke(session, new object[] { options, EPublicKeyFamily.PlcSim, publicKey });
                publicKey[0] = 0x99; var started = Snapshot();
                stop.Invoke(session, null); var stopped = Snapshot();
                stop.Invoke(session, null); var stoppedAgain = Snapshot();
                yield return new { kind = "legacyRefreshLifecycle", initialGeneration, enabled, interval, started, stopped, stoppedAgain };
            } finally { stop.Invoke(session, null); }
        }
    }
}
