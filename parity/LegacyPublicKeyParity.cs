using HarpoS7.PublicKeys.Impl;
using S7CommPlusDriver.Internal;

internal static class LegacyPublicKeyParity
{
    internal static IEnumerable<object> Generate()
    {
        var store = new DefaultPublicKeyStore();
        foreach (var family in new[] { "00", "01", "02", "03", "04", "05", "99", "", "0", "  " })
        {
            var fingerprints = LegacyPublicKeyCatalog.GetFingerprints(family);
            yield return new { kind = "legacyPublicKeyCatalog", family, fingerprints };
            foreach (var fingerprint in fingerprints)
            {
                var destination = Enumerable.Repeat((byte)0xa5, 256).ToArray();
                store.ReadPublicKey(destination, fingerprint);
                int? length = null;
                try { length = store.GetPublicKeyLength(fingerprint); } catch (ArgumentException) { }
                yield return new { kind = "legacyPublicKey", fingerprint, length, bytes = Convert.ToHexString(destination).ToLowerInvariant() };
            }
        }
    }
}
