using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Tests;

internal static class ClientTagBatchParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var count in new[] { 0, 1, 7, 21 })
        foreach (var limit in new[] { -1, 0, 3, 20, 30 })
        foreach (var shortened in new[] { false, true })
        foreach (var write in new[] { false, true })
        {
            var tags = Enumerable.Range(0, count).Select(index => new PlcTagDInt($"Tag{index}", new ItemAddress($"8A0E0001.1.{index:X}"), 0) { Value = 10 + index }).ToList();
            var batches = new List<int[]>();
            var resources = new S7CommPlusCommunicationResourceSnapshot();
            typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty("TagsPerReadRequestMax")!.SetValue(resources, limit);
            typeof(S7CommPlusCommunicationResourceSnapshot).GetProperty("TagsPerWriteRequestMax")!.SetValue(resources, limit);
            int[] Indices(List<ItemAddress> addresses) => addresses.Select(address => tags.FindIndex(tag => ReferenceEquals(tag.Address, address))).ToArray();
            List<ulong> Errors(int[] indices) => indices.Take(indices.Length - (shortened ? 1 : 0)).Select(index => index % 5 == 4 ? 7UL : 0UL).ToList();
            var session = new FakeS7CommPlusSession {
                CommunicationResourcesHandler = () => (0, resources),
                ReadHandler = addresses => {
                    var indices = Indices(addresses); batches.Add(indices);
                    var values = indices.Take(indices.Length - (shortened ? 1 : 0)).Select(index => (object)new ValueDInt(100 + index)).ToList();
                    return (0, values, Errors(indices));
                },
                WriteHandler = (addresses, values) => {
                    var indices = Indices(addresses); batches.Add(indices);
                    if (!values.Select(value => ((ValueDInt)value).GetValue()).SequenceEqual(indices.Select(index => 10 + index)))
                        throw new InvalidOperationException("Unexpected tag write values");
                    return (0, Errors(indices));
                }
            };
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", WriteEnabled = true }, () => session);
            if (limit >= 0) client.GetCommunicationResourcesAsync().GetAwaiter().GetResult();
            var errors = write ? client.WriteAsync(tags).GetAwaiter().GetResult().Items.Select(item => item.ItemError.ToString()).ToArray()
                : client.ReadAsync(tags).GetAwaiter().GetResult().Items.Select(item => item.ItemError.ToString()).ToArray();
            yield return new { kind = "clientTagBatch", count, limit, shortened, write, batches,
                itemErrors = errors, values = tags.Select(tag => tag.Value).ToArray(),
                lastErrors = tags.Select(tag => (write ? tag.LastWriteError : tag.LastReadError).ToString()).ToArray() };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
    }
}
