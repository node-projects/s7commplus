using S7CommPlusDriver;

internal static class TimeValueParity
{
    internal static IEnumerable<object> Generate()
    {
        var random = new Random(7713);
        var samples = new List<ulong> { 0, 1, 999, 1000, 999999, 1000000, 999999999, 1000000000,
            86400000000000, ulong.MaxValue, (ulong)long.MaxValue, 1UL << 63 };
        for (var i = 0; i < 100; i++) { var bytes = new byte[8]; random.NextBytes(bytes); samples.Add(BitConverter.ToUInt64(bytes)); }
        foreach (var sample in samples)
        foreach (var array in new[] { false, true })
        foreach (var timestamp in new[] { false, true })
        {
            var signed = unchecked((long)sample);
            PValue value = timestamp
                ? array ? new ValueTimestampArray(new[] { sample, 1000UL }) : new ValueTimestamp(sample)
                : array ? new ValueTimespanArray(new[] { signed, -1000L }) : new ValueTimespan(signed);
            using var stream = new MemoryStream();
            var length = value.Serialize(stream);
            yield return new { kind = "timeClass", input = value.GetType().Name, hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(),
                expected = timestamp ? sample.ToString() : signed.ToString(), diagnostic = value.ToString(), length };
        }
    }
}
