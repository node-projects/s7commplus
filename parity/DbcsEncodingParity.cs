using System.Text;
using System.Buffers.Binary;

internal static class DbcsEncodingParity
{
    internal static IEnumerable<Encoding> Encodings() => Encoding.GetEncodings().Select(info => info.GetEncoding())
        // Supported public lookups omitted by the provider's enumeration.
        .Concat(new[] { 10003, 10008, 50227, 51932, 51936, 51949 }.Select(Encoding.GetEncoding))
        .DistinctBy(encoding => encoding.CodePage)
        .Where(encoding => encoding.GetType().Name is "DBCSCodePageEncoding" or "EUCJPEncoding" || encoding.CodePage == 51932)
        .OrderBy(encoding => encoding.CodePage);
    internal static bool Supports(int codePage) => Encodings().Any(encoding => encoding.CodePage == codePage);
    internal static IEnumerable<object> Generate()
    {
        var aliases = EncodingAliasParity.ReadAliases();
        foreach (var encoding in Encodings()) {
            var encode = new byte[65536 * 2];
            for (var unit = 0; unit <= 65535; unit++) {
                var bytes = encoding.GetBytes(new[] { (char)unit });
                if (bytes.Length is not (1 or 2)) throw new InvalidOperationException("Review changed DBCS encoder width.");
                ushort packed = bytes.Length == 1 ? bytes[0] : (ushort)((bytes[0] << 8) | bytes[1]);
                BinaryPrimitives.WriteUInt16LittleEndian(encode.AsSpan(unit * 2), packed);
            }
            var single = new byte[512]; var leads = new byte[256]; var chars = new char[8];
            for (var value = 0; value <= 255; value++) {
                var bytes = new[] { (byte)value }; var decoded = encoding.GetString(bytes);
                if (decoded.Length != 1) throw new InvalidOperationException("Review changed DBCS single-byte fallback.");
                BinaryPrimitives.WriteUInt16LittleEndian(single.AsSpan(value * 2), decoded[0]);
                leads[value] = encoding.GetDecoder().GetChars(bytes, 0, 1, chars, 0, false) == 0 ? (byte)1 : (byte)0;
            }
            var pairs = new byte[65536 * 4]; var flags = new byte[65536]; var decoder = encoding.GetDecoder();
            var finalPairs = new byte[65536 * 4]; var finalLengths = new byte[65536];
            for (var pair = 0; pair <= 65535; pair++) {
                var bytes = new[] { (byte)(pair >> 8), (byte)pair }; decoder.Reset();
                var count = decoder.GetChars(bytes, 0, 2, chars, 0, false);
                var pending = decoder.GetChars(Array.Empty<byte>(), 0, 0, chars, count, true);
                if (count + pending > 2) throw new InvalidOperationException("Review changed DBCS pair decoding width.");
                // Keep the output emitted before flush; a pending second byte is
                // reprocessed by the native loop, so long input retains its state.
                var consumed = leads[bytes[0]] != 0 && pending != 0 ? 1 : 2;
                if (consumed == 1 && count != 1) throw new InvalidOperationException("Review changed DBCS invalid-trail recovery.");
                var outputCount = consumed == 1 ? count : count + pending;
                uint packed = outputCount > 0 ? chars[0] : 0u;
                if (outputCount == 2) packed |= (uint)chars[1] << 16;
                BinaryPrimitives.WriteUInt32LittleEndian(pairs.AsSpan(pair * 4), packed);
                flags[pair] = (byte)(outputCount | (consumed << 2));
                var final = encoding.GetString(bytes);
                if (final.Length is not (1 or 2)) throw new InvalidOperationException("Review changed DBCS final pair decoding.");
                uint finalPacked = final[0]; if (final.Length == 2) finalPacked |= (uint)final[1] << 16;
                BinaryPrimitives.WriteUInt32LittleEndian(finalPairs.AsSpan(pair * 4), finalPacked);
                finalLengths[pair] = (byte)final.Length;
            }
            yield return new { kind = "dbcsEncodingTable", name = encoding.WebName.ToLowerInvariant(), codePage = encoding.CodePage,
                aliases = aliases.Where(pair => pair.Value == encoding.CodePage).Select(pair => pair.Key).ToArray(),
                encodeBase64 = Convert.ToBase64String(encode), singleBase64 = Convert.ToBase64String(single), leadsBase64 = Convert.ToBase64String(leads),
                pairsBase64 = Convert.ToBase64String(pairs), flagsBase64 = Convert.ToBase64String(flags),
                finalPairsBase64 = Convert.ToBase64String(finalPairs), finalLengthsBase64 = Convert.ToBase64String(finalLengths) };
            foreach (var input in new[] { "", "Grüße 日本語 中文 한국어", "ΩЖאع€", "😀", "\ud800", "\udc00", "\ud800A", "\u0000\u0081\u008d\u008f\u0090\u009d" }) {
                var bytes = encoding.GetBytes(input);
                yield return new { kind = "dbcsEncoding", name = encoding.WebName.ToLowerInvariant(), codePage = encoding.CodePage, units = input.Select(c => (int)c).ToArray(),
                    hex = Convert.ToHexString(bytes).ToLowerInvariant(), decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
            foreach (var input in new byte[][] { [0x81, 0x81, 0x40], [0x81, 0, 0x81, 0x40], [0x81, 0xff, 0x40], [0x8e, 0x8f, 0xa1, 0xa1], [0xff, 0x81, 0xfe, 0x81], [0xa1, 0xa1, 0xa1],
                [0x8e, 0xa1, 0x8e, 0xb6], [0x8f, 0xa1, 0xa1, 0x41], [0xa1, 0x8e, 0xb6, 0xa1, 0xa1] })
            for (var length = 0; length <= input.Length; length++) {
                var bytes = input[..length];
                yield return new { kind = "dbcsDecoding", name = encoding.WebName.ToLowerInvariant(), codePage = encoding.CodePage, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
            }
        }
    }
}
