using System.Buffers.Binary;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;

internal static class IsciiEncodingParity
{
    private delegate ReadOnlySpan<int> IntSpanGetter();
    private delegate ReadOnlySpan<byte> ByteSpanGetter();
    internal static IEnumerable<object> Generate()
    {
        var type = Encoding.GetEncoding(57002).GetType(); const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var unicode = type.GetProperty("UnicodeToIndicChar", flags).GetMethod.CreateDelegate<IntSpanGetter>()().ToArray();
        var second = type.GetProperty("SecondIndicByte", flags).GetMethod.CreateDelegate<ByteSpanGetter>()().ToArray();
        var indices = type.GetProperty("IndicMappingIndex", flags).GetMethod.CreateDelegate<IntSpanGetter>()().ToArray();
        var mapping = (char[,,])type.GetField("s_IndicMapping", flags).GetValue(null);
        if (unicode.Length != 0xd6f - 0x901 + 1 || mapping.GetLength(1) != 2 || mapping.GetLength(2) != 96 || indices.Length != 12)
            throw new InvalidOperationException("Review changed ISCII runtime table layout.");
        yield return new { kind = "isciiTables", unicodeToIndicChar = unicode, secondIndicByte = second, indicMappingIndex = indices,
            scriptCount = mapping.GetLength(0), indicMapping = mapping.Cast<char>().Select(c => (int)c).ToArray() };
        for (var codePage = 57002; codePage <= 57011; codePage++) {
            var encoding = Encoding.GetEncoding(codePage); using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            for (var unit = 0; unit < 65536; unit++) hash.AppendData(encoding.GetBytes(new[] { (char)unit }));
            var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
            for (var pair = 0; pair < 65536; pair++) {
                var decoded = encoding.GetString(new[] { (byte)(pair >> 8), (byte)pair });
                if (decoded.Length > 2) throw new InvalidOperationException("Review ISCII pair width.");
                for (var i = 0; i < decoded.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(pairs.AsSpan(pair * 4 + i * 2), decoded[i]);
                lengths[pair] = (byte)decoded.Length;
            }
            yield return new { kind = "isciiProfile", codePage, aliases = EncodingAliasParity.ReadAliases().Where(p => p.Value == codePage).Select(p => p.Key).ToArray(),
                encodeHash = Convert.ToBase64String(hash.GetHashAndReset()), pairsBase64 = Convert.ToBase64String(pairs), lengthsBase64 = Convert.ToBase64String(lengths),
                encoderFallbackHex = Convert.ToHexString(encoding.GetBytes("\ufffd")).ToLowerInvariant(), decoderFallbackUnits = encoding.GetString(new byte[] { 0xef }).Select(c => (int)c).ToArray() };
            List<string> inputs = [ "", "Grüße 😀", "हिन्दी বাংলা தமிழ் తెలుగు ಕನ್ನಡ മലയാളം ગુજરાતી ਪੰਜਾਬੀ", "\u094d\u200c\u094d\u200d", "\u200c\u200d", "\u0952\u0970\u093c", "\ud800", "\udc00", "\ud800A", "\ud800\ud800\udc00\udc00", "\0\u009f\u00a0" ];
            var random = new Random(57002);
            for (var i = 0; i < 200; i++) { var chars = new char[random.Next(1, 20)]; for (var j = 0; j < chars.Length; j++) chars[j] = (char)random.Next(0x901, 0xd70); inputs.Add(new string(chars)); }
            foreach (var input in inputs) {
                var bytes = encoding.GetBytes(input); yield return new { kind = "isciiEncoding", codePage, units = input.Select(c => (int)c).ToArray(), hex = Convert.ToHexString(bytes).ToLowerInvariant(), decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
            List<byte[]> byteInputs = [ [0xe8, 0xe8, 0xe8, 0xe9], [0xf0, 0xb8, 0xf0, 0xbf, 0xf0, 0x41], [0xef, 0x42, 0xb3, 0xe9, 0xef, 0x41, 0xb3], [0xef, 0xef, 0x42, 0xe8, 0xef, 0x4b, 0xe9] ];
            for (var i = 0; i < 150; i++) { var bytes = new byte[random.Next(1, 20)]; random.NextBytes(bytes); byteInputs.Add(bytes); }
            foreach (var input in byteInputs) for (var length = 0; length <= input.Length; length++) {
                var bytes = input[..length]; yield return new { kind = "isciiDecoding", codePage, hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
            for (var script = 0x40; script <= 0x4b; script++) for (var value = 0; value < 256; value++) {
                var bytes = new byte[] { 0xef, (byte)script, (byte)value }; yield return new { kind = "isciiDecoding", codePage, hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
        }
    }
}
