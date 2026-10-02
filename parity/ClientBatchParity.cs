using S7CommPlusDriver;
using S7CommPlusDriver.Tests;

internal static class ClientBatchParity
{
    internal static IEnumerable<object> Generate()
    {
        var addresses = Enumerable.Range(0, 3).Select(index => new ItemAddress($"8A0E0001.1.{index:X}")).ToList();
        var errors = new ulong[] { 0, 7, ulong.MaxValue, 99, 100 };
        foreach (var errorCount in new[] { 0, 1, 3, 5 })
        foreach (var valueCount in new[] { 0, 1, 3, 5 })
        {
            var session = new FakeS7CommPlusSession {
                ReadHandler = _ => (0, Enumerable.Range(0, valueCount).Select(index => (object)(index + 1)).ToList(), errors.Take(errorCount).ToList())
            };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc" }, () => session);
            var result = client.ReadAsync(addresses).GetAwaiter().GetResult();
            yield return new { kind = "clientAddressRead", valueCount, errorCount,
                hasValues = result.Items.Select(item => item.Value != null).ToArray(),
                itemErrors = result.Items.Select(item => item.ItemError.ToString()).ToArray(),
                identities = result.Items.Select((item, index) => ReferenceEquals(item.Address, addresses[index])).ToArray() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        foreach (var errorCount in new[] { 0, 1, 3, 5 })
        {
            var session = new FakeS7CommPlusSession { WriteHandler = (_, _) => (0, errors.Take(errorCount).ToList()) };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", WriteEnabled = true }, () => session);
            var result = client.WriteAsync(addresses, addresses.Select(_ => (PValue)new ValueDInt(42))).GetAwaiter().GetResult();
            yield return new { kind = "clientAddressWrite", errorCount,
                itemErrors = result.Items.Select(item => item.ItemError.ToString()).ToArray(),
                identities = result.Items.Select((item, index) => ReferenceEquals(item.Address, addresses[index])).ToArray() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
