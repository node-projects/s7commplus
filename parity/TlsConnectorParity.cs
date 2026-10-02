using System.Collections.Concurrent;
using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tls;

internal static class TlsConnectorParity
{
    private sealed class Sink : IS7TlsConnectorCallback
    {
        public void WriteData(byte[] data, int dataLength) { }
        public void OnDataAvailable() { }
        public void OnSslError(int sslError, string sslState) { }
    }
    internal static IEnumerable<object> Generate()
    {
        using var connector = new BouncyCastleTlsConnector(new Sink());
        var bytes = Enumerable.Repeat((byte)0xcc, 5).ToArray();
        var empty = connector.Receive(ref bytes, 5);
        var type = connector.GetType();
        var queue = (BlockingCollection<byte[]>)type.GetField("_decryptedData", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(connector)!;
        queue.Add(new byte[] { 1, 2, 3, 4 });
        var truncated = connector.Receive(ref bytes, 2); var afterTruncated = Convert.ToHexString(bytes).ToLowerInvariant();
        var after = connector.Receive(ref bytes, 5);
        var tlsClient = type.GetField("_tlsClient", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(connector)!;
        var secretField = tlsClient.GetType().GetField("_omsExporterSecret", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var secret = Enumerable.Range(0, 32).Select(value => (byte)value).ToArray(); secretField.SetValue(tlsClient, secret);
        var clone = connector.GetOmsExporterSecret(); clone[0] = 255;
        var retained = connector.GetOmsExporterSecret();
        connector.Dispose(); connector.Dispose();
        bool Rejects(Action action) { try { action(); return false; } catch { return true; } }
        var rejectedReceive = Rejects(() => connector.Receive(ref bytes, 5));
        var rejectedWrite = Rejects(() => connector.Write(bytes, 1));
        var rejectedSecret = Rejects(() => connector.GetOmsExporterSecret());
        connector.ReadCompleted(new byte[] { 1 }, 1); // Disposed input is ignored.
        yield return new { kind = "tlsConnector", empty, truncated, afterTruncated, after,
            retained = Convert.ToHexString(retained).ToLowerInvariant(), cleared = secret.All(value => value == 0), rejectedReceive, rejectedWrite, rejectedSecret };
    }
}
