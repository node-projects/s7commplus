using System.Text;

internal static class EncodingParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in new[] { "iso-8859-1", "us-ascii" }) {
            var encoding = Encoding.GetEncoding(name);
            var table = new byte[65536];
            for (var i = 0; i < table.Length; i++) {
                var bytes = encoding.GetBytes(new[] { (char)i });
                if (bytes.Length != 1) throw new Exception("Unexpected single-byte mapping");
                table[i] = bytes[0];
            }
            yield return new { kind = "encodingTable", name, base64 = Convert.ToBase64String(table) };
        }
        foreach (var name in new[] { "iso-8859-1", "us-ascii", "utf-8", "utf-16", "utf-16BE", "utf-32", "utf-32BE" })
        foreach (var input in new[] { "", "Grüße 測試", "😀", "\ud800", "\udc00", "\ud800A", "\ufeffA", "ŒŁĀ’€" }) {
            var encoding = Encoding.GetEncoding(name);
            var bytes = encoding.GetBytes(input);
            yield return new { kind = "encoding", name, units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(), decoded = encoding.GetString(bytes) };
        }
        foreach (var name in new[] { "utf-32", "utf-32BE" })
        foreach (var scalars in new uint[][] { [0, 65, 0xfeff, 0x1f600, 0x10ffff], [0xd7ff, 0xd800, 0xdfff, 0xe000], [0x110000, 0xffffffff, 0x80000000, 65] }) {
            using var stream = new MemoryStream();
            foreach (var scalar in scalars) {
                var bytes = BitConverter.GetBytes(scalar);
                if (name == "utf-32BE") Array.Reverse(bytes);
                stream.Write(bytes);
            }
            var data = stream.ToArray(); var encoding = Encoding.GetEncoding(name);
            for (var length = 0; length <= data.Length; length++) {
                var bytes = data[..length];
                yield return new { kind = "encodingDecode", name, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
        }
    }
}
