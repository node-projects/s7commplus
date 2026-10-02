using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

internal static class Iso2022JpParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var codePage in new[] { 50220, 50221, 50222 }) {
            var encoding = Encoding.GetEncoding(codePage); var encode = new byte[65536 * 2];
            using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            for (var unit = 0; unit < 65536; unit++) {
                var bytes = encoding.GetBytes(new[] { (char)unit }); hash.AppendData(bytes); ushort packed;
                if (bytes.Length == 1) packed = bytes[0];
                else if (bytes.Length == 8 && bytes[..3].SequenceEqual(new byte[] { 0x1b, 0x24, 0x42 }) && bytes[5..].SequenceEqual(new byte[] { 0x1b, 0x28, 0x42 }))
                    packed = (ushort)((bytes[3] << 8) | bytes[4]);
                else if (codePage == 50221 && bytes.Length == 7 && bytes[..3].SequenceEqual(new byte[] { 0x1b, 0x28, 0x49 }) && bytes[4..].SequenceEqual(new byte[] { 0x1b, 0x28, 0x42 }))
                    packed = (ushort)(0x1000 | bytes[3]);
                else if (codePage == 50222 && bytes.Length == 3 && bytes[0] == 0x0e && bytes[2] == 0x0f) packed = (ushort)(0x1000 | bytes[1]);
                else throw new InvalidOperationException("Review ISO-2022-JP encoder mapping.");
                BinaryPrimitives.WriteUInt16LittleEndian(encode.AsSpan(unit * 2), packed);
            }
            var ascii = new byte[512]; var half = new byte[512]; var two = new byte[65536 * 2];
            for (var value = 0; value < 256; value++) {
                var single = encoding.GetString(new byte[] { 0x1b, 0x24, 0x42, 0, (byte)value });
                var kana = encoding.GetString(new byte[] { 0x1b, 0x24, 0x42, 0x2a, (byte)value });
                if (single.Length != 1 || kana.Length != 1) throw new InvalidOperationException("Review ISO-2022-JP single/kana map.");
                BinaryPrimitives.WriteUInt16LittleEndian(ascii.AsSpan(value * 2), single[0]);
                BinaryPrimitives.WriteUInt16LittleEndian(half.AsSpan(value * 2), kana[0]);
            }
            for (var pair = 0; pair < 65536; pair++) {
                var first = pair >> 8; var decoded = first is 0x0e or 0x0f or 0x1b ? "\u30fb"
                    : encoding.GetString(new byte[] { 0x1b, 0x24, 0x42, (byte)first, (byte)pair });
                if (decoded.Length != 1) throw new InvalidOperationException("Review ISO-2022-JP double-byte map.");
                BinaryPrimitives.WriteUInt16LittleEndian(two.AsSpan(pair * 2), decoded[0]);
            }
            yield return new { kind = "iso2022JpTable", codePage, aliases = EncodingAliasParity.ReadAliases().Where(p => p.Value == codePage).Select(p => p.Key).ToArray(),
                encodeBase64 = Convert.ToBase64String(encode), asciiBase64 = Convert.ToBase64String(ascii), halfBase64 = Convert.ToBase64String(half), twoBase64 = Convert.ToBase64String(two),
                encodeHash = Convert.ToBase64String(hash.GetHashAndReset()) };
            foreach (var prefix in new[] { "", "1b2442", "1b2849" }) {
                var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
                for (var pair = 0; pair < 65536; pair++) {
                    var bytes = Convert.FromHexString(prefix).Concat(new[] { (byte)(pair >> 8), (byte)pair }).ToArray(); var decoded = encoding.GetString(bytes);
                    if (decoded.Length > 2) throw new InvalidOperationException("Review ISO-2022-JP pair width.");
                    for (var i = 0; i < decoded.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(pairs.AsSpan(pair * 4 + i * 2), decoded[i]);
                    lengths[pair] = (byte)decoded.Length;
                }
                yield return new { kind = "iso2022JpPairTable", codePage, prefix, pairsBase64 = Convert.ToBase64String(pairs), lengthsBase64 = Convert.ToBase64String(lengths) };
            }
            List<string> inputs = [ "", "Grüße 日本語 中文 한국어", "ｶﾀｶﾅ", "日ｶ本ﾀ語", "ｶAﾀ日ｶﾀ", "ΩЖאع€", "😀", "\ud800", "\udc00", "\ud800A", "\ud800\ud800\udc00\udc00", "\0\u0080\u00ff", "日\u001b$B\u000e\u000fｶ" ];
            var random = new Random(50220);
            for (var i = 0; i < 500; i++) { var chars = new char[random.Next(1, 20)]; for (var j = 0; j < chars.Length; j++) chars[j] = (char)random.Next(65536); inputs.Add(new string(chars)); }
            foreach (var input in inputs) {
                var bytes = encoding.GetBytes(input);
                yield return new { kind = "iso2022JpEncoding", codePage, units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(), decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
            List<byte[]> byteInputs = [ [0x1b, 0x24, 0x42, 0x46, 0x7c, 0x0e, 0x36, 0x0f, 0x46, 0x7c], [0x1b, 0x26, 0x40, 0x0e, 0x36, 0x0f, 0x41],
                [0x1b, 0x24, 0x28, 0x44, 0x2a, 0x36, 0x1b, 0x28, 0x4a, 0x5c, 0x7e], [0xa1, 0xdf, 0x1b, 0x28, 0x49, 0xa1, 0xdf], [0x1b, 0x24, 0x42, 0x1b, 0x1b, 0x24, 0x42, 0x41] ];
            for (var i = 0; i < 250; i++) { var bytes = new byte[random.Next(1, 25)]; random.NextBytes(bytes); byteInputs.Add(bytes); byteInputs.Add([0x1b, 0x24, 0x42, ..bytes]); byteInputs.Add([0x1b, 0x28, 0x49, ..bytes]); }
            foreach (var input in byteInputs) for (var length = 0; length <= input.Length; length++) {
                var bytes = input[..length]; yield return new { kind = "iso2022JpDecoding", codePage, hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
            foreach (var prefix in new[] { "1b", "1b24", "1b2428", "1b28", "1b26", "1b24421b", "1b28491b" }) for (var value = 0; value < 256; value++) {
                var bytes = Convert.FromHexString(prefix).Concat(new[] { (byte)value }).ToArray(); yield return new { kind = "iso2022JpDecoding", codePage, hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
        }
    }
}
