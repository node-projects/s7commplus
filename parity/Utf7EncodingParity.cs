using System.Text;

internal static class Utf7EncodingParity
{
    internal static IEnumerable<object> Generate()
    {
#pragma warning disable SYSLIB0001
        var encoding = new UTF7Encoding();
#pragma warning restore SYSLIB0001
        foreach (var input in new[] { "", "Grüße 測試", "😀", "\ud800", "\udc00", "\ud800A", "+", "+-", "!\"#$%&*;<=>@[\\]^_`{|}~", "\0\t\r\nA", "é A", "é-A", "é+A" }) {
            yield return new { kind = "utf7Encoding", units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(encoding.GetBytes(input)).ToLowerInvariant() };
        }
        foreach (var text in new[] { "", "+", "+-", "+!", "+A-", "+AA-", "+AAA-", "+AAAA-", "+2AA-", "+3AA-", "+2D3eAA-", "+AAAAAA-", "+AAA!A", "A+AAA B", "++-", "+/w-" }) {
            var data = Encoding.ASCII.GetBytes(text);
            for (var length = 0; length <= data.Length; length++) {
                var bytes = data[..length];
                yield return new { kind = "utf7Decoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
        }
        for (var value = 0; value <= 255; value++)
        foreach (var prefix in new byte[][] { [], [(byte)'+'], [(byte)'+', (byte)'A', (byte)'A', (byte)'A'] }) {
            var bytes = prefix.Concat(new[] { (byte)value }).ToArray();
            yield return new { kind = "utf7Decoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        var table = new List<string>();
        for (var unit = 0; unit <= 65535; unit++) table.Add(Convert.ToBase64String(encoding.GetBytes(new[] { (char)unit })));
        yield return new { kind = "utf7EncodeTable", entries = table.ToArray() };
    }
}
