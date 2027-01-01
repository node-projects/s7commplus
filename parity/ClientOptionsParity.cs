using S7CommPlusDriver;

internal static class ClientOptionsParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var length in new[] { 1, 238, 239, 255, 256 })
        foreach (var duration in new[] { 0.5, 1.25, 321.75, 2147483647.5 })
        {
            var candidate = new S7CommPlusClientOptions { Address = "plc", RemoteTsap = new string('A', length),
                ConnectTimeout = TimeSpan.FromMilliseconds(duration), RequestTimeout = TimeSpan.FromMilliseconds(duration),
                DisconnectTimeout = TimeSpan.FromMilliseconds(duration), BrowseTimeout = TimeSpan.FromMilliseconds(duration),
                LegacySessionKeyRefreshInterval = TimeSpan.FromMilliseconds(duration) };
            S7CommPlusClient client = null; bool accepted = false; double? retainedDuration = null; int? milliseconds = null;
            try {
                client = new S7CommPlusClient(candidate, () => new S7CommPlusDriver.Tests.FakeS7CommPlusSession());
                accepted = true; retainedDuration = client.Options.RequestTimeout.TotalMilliseconds;
                milliseconds = client.Options.RequestTimeoutMilliseconds;
            } catch (ArgumentException) { }
            yield return new { kind = "clientConstructorOptions", length, duration, accepted, retainedDuration, milliseconds };
            client?.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        {
            var session = new S7CommPlusDriver.Tests.FakeS7CommPlusSession();
            var connectBudgets = new List<int>(); var requestBudgets = new List<int>(); var disconnectBudgets = new List<int>();
            session.ConnectHandler = options => { connectBudgets.Add(options.ConnectTimeoutMilliseconds); connectBudgets.Add(options.RequestTimeoutMilliseconds); return 0; };
            session.CpuInfoHandler = () => { requestBudgets.Add(session.RequestTimeoutMilliseconds); return (0, new S7CommPlusCpuInfo()); };
            session.DisconnectHandler = timeout => { disconnectBudgets.Add(timeout); return 0; };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", ConnectTimeout = TimeSpan.FromMilliseconds(1000.125),
                RequestTimeout = TimeSpan.FromMilliseconds(321.75), DisconnectTimeout = TimeSpan.FromMilliseconds(654.75) }, () => session);
            client.ConnectAsync().GetAwaiter().GetResult();
            client.GetCpuInfoAsync().GetAwaiter().GetResult();
            var restored = session.RequestTimeoutMilliseconds;
            client.DisconnectAsync().GetAwaiter().GetResult();
            yield return new { kind = "clientFractionalBudgets", connect = connectBudgets.ToArray(), request = requestBudgets.ToArray(),
                disconnect = disconnectBudgets.ToArray(), restored };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        var defaults = new S7CommPlusClientOptions();
        yield return new { kind = "clientOptionsDefaults", defaults.Address, defaults.Port, defaults.LocalTsap, defaults.RemoteTsap,
            defaults.Password, defaults.Username, connectTimeout = defaults.ConnectTimeout.TotalMilliseconds,
            requestTimeout = defaults.RequestTimeout.TotalMilliseconds, disconnectTimeout = defaults.DisconnectTimeout.TotalMilliseconds,
            browseTimeout = defaults.BrowseTimeout.TotalMilliseconds, defaults.AutoReconnect, defaults.WriteEnabled, defaults.ReadPipelineDepth,
            defaults.LegacySessionKeyRefreshEnabled, legacySessionKeyRefreshInterval = defaults.LegacySessionKeyRefreshInterval.TotalMilliseconds,
            securityMode = (int)defaults.SecurityMode, tlsBackend = (int)defaults.TlsBackend,
            defaults.NegotiatedSecurityMode, defaults.LegacyPublicKeyId, defaults.LegacyPublicKeyFallbackEnabled };
        var cases = new List<(string property, object value)> {
            ("Address", ""), ("Address", " \t"), ("Address", "\u0085"), ("Address", "\ufeff"),
            ("Port", 0), ("Port", 65535), ("Port", 65536), ("RemoteTsap", null), ("RemoteTsap", ""),
            ("RemoteTsap", "Aé"), ("RemoteTsap", new string('A', 255)), ("RemoteTsap", new string('A', 256)),
            ("SecurityMode", 0), ("SecurityMode", 1), ("SecurityMode", 2), ("SecurityMode", 3),
            ("SecurityMode", 4), ("ReadPipelineDepth", 0), ("ReadPipelineDepth", 1), ("ReadPipelineDepth", 16), ("ReadPipelineDepth", 17),
            ("TlsBackend", 0), ("TlsBackend", 1), ("TlsBackend", 2),
            ("LegacyPublicKeyId", null), ("LegacyPublicKeyId", "  "), ("LegacyPublicKeyId", " 0123456789aBcDeF "),
            ("LegacyPublicKeyId", "\u00850123456789aBcDeF\u0085"), ("LegacyPublicKeyId", "\ufeff0123456789aBcDeF"),
            ("LegacyPublicKeyId", "0123456789abcdeg"), ("LegacyPublicKeyId", "0123456789abcdef0")
        };
        foreach (var (property, value) in cases)
        {
            var options = new S7CommPlusClientOptions { Address = "plc" };
            var prop = typeof(S7CommPlusClientOptions).GetProperty(property);
            prop.SetValue(options, prop.PropertyType.IsEnum ? Enum.ToObject(prop.PropertyType, value) : value);
            bool threw = false; try { options.Validate(); } catch (Exception) { threw = true; }
            yield return new { kind = "clientOptionsValidation", property = char.ToLowerInvariant(property[0]) + property.Substring(1), value, threw };
        }
        foreach (var mode in Enum.GetValues<S7CommPlusSecurityMode>())
        foreach (var backend in Enum.GetValues<S7CommPlusTlsBackend>())
        foreach (var length in new int?[] { null, 31, 32, 33 })
        foreach (var validator in new[] { false, true })
        {
            var pin = length.HasValue ? new byte[length.Value] : null;
            var options = new S7CommPlusClientOptions { Address = "plc", SecurityMode = mode, TlsBackend = backend,
                ServerCertificateSha256Pin = pin, ServerCertificateValidator = validator ? _ => true : null };
            if (pin != null) { pin[0] = 1; options.ServerCertificateSha256Pin[1] = 2; }
            bool threw = false;
            try { options.Validate(); } catch (ArgumentException) { threw = true; }
            yield return new { kind = "certificateOptions", mode, backend, length, validator, threw,
                cloned = options.ServerCertificateSha256Pin?.All(b => b == 0) };
        }
        foreach (var duration in new[] { -1d, 0, 0.0001, 0.9999, 1, 1.9999, 2147483647, 2147483647.0001, 2147483648 })
        {
            var options = new S7CommPlusClientOptions { Address = "plc", ConnectTimeout = TimeSpan.FromTicks((long)(duration * 10000)) };
            bool threw = false; int? milliseconds = null;
            try { milliseconds = options.ConnectTimeoutMilliseconds; } catch (Exception) { threw = true; }
            yield return new { kind = "clientOptionsTimeout", duration = options.ConnectTimeout.TotalMilliseconds, threw, milliseconds };
        }
        foreach (var key in new[] { null, "", " 0123456789abcdef ", "\u00850123456789abcdef\u0085", "\u0085", "\uFEFF" })
        foreach (var fingerprint in new[] { null, "00", "00:abcdef", "0" })
        foreach (var fingerprintOverride in new[] { null, " ", "override", "\u0085", "\uFEFF" })
        {
            var options = new S7CommPlusClientOptions { LegacyPublicKeyId = key, LegacyPublicKeyFingerprintOverride = fingerprintOverride };
            yield return new { kind = "clientOptionsFingerprint", key, fingerprint, fingerprintOverride, result = options.GetLegacyPublicKeyFingerprint(fingerprint) };
        }
        foreach (var error in new S7CommPlusException[] { new S7CommPlusWriteDisabledException("plc:102"),
            new S7CommPlusUnsupportedSecurityModeException(S7CommPlusSecurityMode.Auto, "plc:102", "unsupported") })
            yield return new { kind = "clientException", className = error.GetType().Name, error.Operation, error.Endpoint, error.ErrorCode, error.IsTransient, error.Message };
    }
}
