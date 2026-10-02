using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

internal static class HzEncodingParity
{
    internal static IEnumerable<object> Generate()
    {
        var encoding = Encoding.GetEncoding(52936); var encode = new byte[65536 * 2]; var ascii = new byte[512]; var two = new byte[65536 * 2];
        using var encodeHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        for (var unit = 0; unit < 65536; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit }); encodeHash.AppendData(bytes);
            ushort packed;
            if (bytes.Length == 6 && bytes[0] == '~' && bytes[1] == '{' && bytes[4] == '~' && bytes[5] == '}')
                packed = (ushort)((bytes[2] << 8) | bytes[3]);
            else if (bytes.Length == 2 && bytes[0] == '~' && bytes[1] == '~') packed = (ushort)'~';
            else if (bytes.Length == 1) packed = bytes[0];
            else throw new InvalidOperationException("Review HZ encoder mappings.");
            BinaryPrimitives.WriteUInt16LittleEndian(encode.AsSpan(unit * 2), packed);
        }
        for (var value = 0; value < 256; value++) {
            var bytes = value == '~' ? new[] { (byte)'~', (byte)'~' } : new[] { (byte)value };
            var decoded = encoding.GetString(bytes);
            if (decoded.Length != 1) throw new InvalidOperationException("Review HZ single-byte map.");
            BinaryPrimitives.WriteUInt16LittleEndian(ascii.AsSpan(value * 2), decoded[0]);
        }
        for (var first = 0xa1; first <= 0xf7; first++) for (var second = 0xa1; second <= 0xfe; second++) {
            var decoded = encoding.GetString(new[] { (byte)'~', (byte)'{', (byte)first, (byte)second });
            if (decoded.Length != 1) throw new InvalidOperationException("Review HZ double-byte map.");
            BinaryPrimitives.WriteUInt16LittleEndian(two.AsSpan(((first << 8) | second) * 2), decoded[0]);
        }
        yield return new { kind = "hzEncodingTable", aliases = EncodingAliasParity.ReadAliases().Where(p => p.Value == 52936).Select(p => p.Key).ToArray(),
            encodeBase64 = Convert.ToBase64String(encode), asciiBase64 = Convert.ToBase64String(ascii), twoBase64 = Convert.ToBase64String(two),
            encodeHash = Convert.ToBase64String(encodeHash.GetHashAndReset()) };
        foreach (var prefix in new[] { "", "~{" }) {
            var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
            for (var pair = 0; pair < 65536; pair++) {
                var bytes = Encoding.ASCII.GetBytes(prefix).Concat(new[] { (byte)(pair >> 8), (byte)pair }).ToArray();
                var decoded = encoding.GetString(bytes);
                if (decoded.Length > 2) throw new InvalidOperationException("Review HZ pair width.");
                for (var i = 0; i < decoded.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(pairs.AsSpan(pair * 4 + i * 2), decoded[i]);
                lengths[pair] = (byte)decoded.Length;
            }
            yield return new { kind = "hzPairTable", prefix, pairsBase64 = Convert.ToBase64String(pairs), lengthsBase64 = Convert.ToBase64String(lengths) };
        }
        List<string> inputs = [ "", "Grüße 日本語 中文 한국어", "中文中文", "中~文~{A~}文\n中", "ΩЖאع€", "😀", "\ud800", "\udc00", "\ud800A", "\ud800\ud800\udc00\udc00", "\0\u0080\u00ff", "中A文" ];
        var random = new Random(52936);
        for (var i = 0; i < 500; i++) {
            var chars = new char[random.Next(1, 20)];
            for (var j = 0; j < chars.Length; j++) chars[j] = (char)random.Next(65536);
            inputs.Add(new string(chars));
        }
        foreach (var input in inputs) {
            var bytes = encoding.GetBytes(input);
            yield return new { kind = "hzEncoding", units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        List<byte[]> byteInputs = [ Encoding.ASCII.GetBytes("~{VPND~}~~A"), Encoding.ASCII.GetBytes("~{~\nVP~}\n~~"),
            Encoding.ASCII.GetBytes("~{~~A~x~{~}~"), [0x7e, 0x7b, 0x20, 0xff, 0x21, 0x20, 0x7e, 0x7d], [0x7e, 0x7b, 0x09, 0x0a, 0x00, 0xa1, 0xa1] ];
        for (var i = 0; i < 500; i++) { var bytes = new byte[random.Next(1, 25)]; random.NextBytes(bytes); byteInputs.Add(bytes); byteInputs.Add([(byte)'~', (byte)'{', ..bytes]); }
        foreach (var input in byteInputs) for (var length = 0; length <= input.Length; length++) {
            var bytes = input[..length];
            yield return new { kind = "hzDecoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
    }
}
