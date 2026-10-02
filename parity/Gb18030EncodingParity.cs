using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

internal static class Gb18030EncodingParity
{
    internal static byte[] FourBytes(int offset)
    {
        var fourth = (byte)(offset % 10 + 0x30); offset /= 10;
        var third = (byte)(offset % 126 + 0x81); offset /= 126;
        var second = (byte)(offset % 10 + 0x30); offset /= 10;
        return [(byte)(offset + 0x81), second, third, fourth];
    }
    internal static IEnumerable<object> Generate()
    {
        var encoding = Encoding.GetEncoding(54936);
        var encode = new byte[65536 * 4]; var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
        for (var unit = 0; unit <= 65535; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit }); uint packed = 0;
            if (bytes.Length is not (1 or 2 or 4)) throw new InvalidOperationException("Review GB18030 encoder width.");
            foreach (var value in bytes) packed = (packed << 8) | value;
            BinaryPrimitives.WriteUInt32LittleEndian(encode.AsSpan(unit * 4), packed);
            var decoded = encoding.GetString(new[] { (byte)(unit >> 8), (byte)unit });
            if (decoded.Length is not (1 or 2)) throw new InvalidOperationException("Review GB18030 pair width.");
            BinaryPrimitives.WriteUInt32LittleEndian(pairs.AsSpan(unit * 4), decoded[0] | (decoded.Length == 2 ? (uint)decoded[1] << 16 : 0));
            lengths[unit] = (byte)decoded.Length;
        }
        var fourBmp = new byte[0x99fc * 2];
        using var fourHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        for (var offset = 0; offset < 126 * 10 * 126 * 10; offset++) {
            var decoded = encoding.GetString(FourBytes(offset));
            // Encoding.Unicode would normalize unpaired surrogates; retain raw units.
            var bytes = new byte[decoded.Length * 2];
            for (var i = 0; i < decoded.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(bytes.AsSpan(i * 2), decoded[i]);
            fourHash.AppendData(bytes);
            if (offset < 0x99fc) {
                if (decoded.Length != 1) throw new InvalidOperationException("Review GB18030 BMP range.");
                bytes.CopyTo(fourBmp, offset * 2);
            }
        }
        using var supplementaryHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        for (var scalar = 0x10000; scalar <= 0x10ffff; scalar++) supplementaryHash.AppendData(encoding.GetBytes(char.ConvertFromUtf32(scalar)));
        yield return new { kind = "gb18030Table", aliases = EncodingAliasParity.ReadAliases().Where(p => p.Value == 54936).Select(p => p.Key).ToArray(),
            encodeBase64 = Convert.ToBase64String(encode), pairsBase64 = Convert.ToBase64String(pairs), lengthsBase64 = Convert.ToBase64String(lengths),
            fourBmpBase64 = Convert.ToBase64String(fourBmp), fourDecodeHash = Convert.ToBase64String(fourHash.GetHashAndReset()),
            supplementaryEncodeHash = Convert.ToBase64String(supplementaryHash.GetHashAndReset()) };
        foreach (var input in new[] { "", "Grüße 日本語 中文 한국어", "ΩЖאع€", "😀", "\ud800", "\udc00", "\ud800A", "\ud800\ud800\udc00\udc00", "\u0000\uffff\udbff\udfff" }) {
            var bytes = encoding.GetBytes(input);
            yield return new { kind = "gb18030Encoding", units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        List<byte[]> inputs = [ [0x81, 0x30, 0x81, 0x30, 0x41], [0x81, 0x30, 0x41, 0x30, 0x81, 0x40],
            [0x81, 0x30, 0x81, 0x40], [0x80, 0xff, 0x81, 0x7f, 0x81, 0xff], [0x81, 0x30, 0x81], [0x81, 0x30, 0x41] ];
        foreach (var offset in new[] { 0, 0x99fb, 0x99fc, 0x2e247, 0x2e248, 0x12e247, 0x12e248, 1587599 }) inputs.Add(FourBytes(offset));
        var random = new Random(54936);
        for (var i = 0; i < 1000; i++) { var bytes = new byte[random.Next(1, 25)]; random.NextBytes(bytes); inputs.Add(bytes); }
        foreach (var input in inputs)
        for (var length = 0; length <= input.Length; length++) {
            var bytes = input[..length];
            yield return new { kind = "gb18030Decoding", hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
    }
}
