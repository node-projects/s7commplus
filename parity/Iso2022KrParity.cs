using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

internal static class Iso2022KrParity
{
    internal static IEnumerable<object> Generate()
    {
        var encoding = Encoding.GetEncoding(50225); var encode = new byte[65536 * 2]; var ascii = new byte[512]; var two = new byte[65536 * 2];
        using var encodeHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        for (var unit = 0; unit < 65536; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit }); encodeHash.AppendData(bytes);
            ushort packed;
            if (bytes.Length == 8 && bytes[..5].SequenceEqual(new byte[] { 0x1b, 0x24, 0x29, 0x43, 0x0e }) && bytes[7] == 0x0f)
                packed = (ushort)((bytes[5] << 8) | bytes[6]);
            else if (bytes.Length == 1) packed = bytes[0];
            else throw new InvalidOperationException("Review ISO-2022-KR encoder mapping.");
            BinaryPrimitives.WriteUInt16LittleEndian(encode.AsSpan(unit * 2), packed);
        }
        // A zero lead in shifted mode indexes the underlying single-byte map;
        // unlike an ordinary input byte, its trail bypasses shift/escape parsing.
        for (var value = 0; value < 256; value++) {
            var decoded = encoding.GetString(new byte[] { 0x0e, 0, (byte)value });
            if (decoded.Length != 1) throw new InvalidOperationException("Review ISO-2022-KR single-byte map.");
            BinaryPrimitives.WriteUInt16LittleEndian(ascii.AsSpan(value * 2), decoded[0]);
        }
        for (var pair = 0; pair < 65536; pair++) BinaryPrimitives.WriteUInt16LittleEndian(two.AsSpan(pair * 2), (ushort)'?');
        for (var first = 0x21; first <= 0x7e; first++) for (var second = 0x21; second <= 0x7e; second++) {
            var decoded = encoding.GetString(new byte[] { 0x0e, (byte)first, (byte)second });
            if (decoded.Length != 1) throw new InvalidOperationException("Review ISO-2022-KR double-byte map.");
            BinaryPrimitives.WriteUInt16LittleEndian(two.AsSpan(((first << 8) | second) * 2), decoded[0]);
        }
        yield return new { kind = "iso2022KrTable", aliases = EncodingAliasParity.ReadAliases().Where(p => p.Value == 50225).Select(p => p.Key).ToArray(),
            encodeBase64 = Convert.ToBase64String(encode), asciiBase64 = Convert.ToBase64String(ascii), twoBase64 = Convert.ToBase64String(two),
            encodeHash = Convert.ToBase64String(encodeHash.GetHashAndReset()) };
        foreach (var prefix in new[] { "", "0e" }) {
            var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
            for (var pair = 0; pair < 65536; pair++) {
                var bytes = Convert.FromHexString(prefix).Concat(new[] { (byte)(pair >> 8), (byte)pair }).ToArray();
                var decoded = encoding.GetString(bytes);
                if (decoded.Length > 2) throw new InvalidOperationException("Review ISO-2022-KR pair width.");
                for (var i = 0; i < decoded.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(pairs.AsSpan(pair * 4 + i * 2), decoded[i]);
                lengths[pair] = (byte)decoded.Length;
            }
            yield return new { kind = "iso2022KrPairTable", prefix, pairsBase64 = Convert.ToBase64String(pairs), lengthsBase64 = Convert.ToBase64String(lengths) };
        }
        List<string> inputs = [ "", "Grüße 日本語 中文 한국어", "한국어한국어", "한A국 B어", "ΩЖאع€", "😀", "\ud800", "\udc00", "\ud800A", "\ud800\ud800\udc00\udc00", "\0\u0080\u00ff", "한\u001b$)C\u000e\u000f어" ];
        var random = new Random(50225);
        for (var i = 0; i < 500; i++) {
            var chars = new char[random.Next(1, 20)];
            for (var j = 0; j < chars.Length; j++) chars[j] = (char)random.Next(65536);
            inputs.Add(new string(chars));
        }
        foreach (var input in inputs) {
            var bytes = encoding.GetBytes(input);
            yield return new { kind = "iso2022KrEncoding", units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        List<byte[]> byteInputs = [ [0x1b, 0x24, 0x29, 0x43, 0x0e, 0x47, 0x51, 0x0f],
            [0x0e, 0x20, 0x09, 0x0a, 0x47, 0x51, 0x0f], [0x0e, 0x1b, 0x24, 0x29, 0x43, 0x47, 0x51],
            [0x0e, 0x1b, 0x24, 0x29, 0x1b, 0x1b, 0x24, 0x29, 0x43, 0x41], [0x0e, 0, 0x1b, 0, 0x0e, 0, 0x0f] ];
        for (var i = 0; i < 500; i++) { var bytes = new byte[random.Next(1, 25)]; random.NextBytes(bytes); byteInputs.Add(bytes); byteInputs.Add([0x0e, ..bytes]); }
        foreach (var input in byteInputs) for (var length = 0; length <= input.Length; length++) {
            var bytes = input[..length];
            yield return new { kind = "iso2022KrDecoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        foreach (var prefix in new[] { "1b", "1b24", "1b2429", "0e1b", "0e1b24", "0e1b2429" }) for (var value = 0; value < 256; value++) {
            var bytes = Convert.FromHexString(prefix).Concat(new[] { (byte)value }).ToArray();
            yield return new { kind = "iso2022KrDecoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
    }
}
