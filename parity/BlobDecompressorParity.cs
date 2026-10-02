using System.Reflection;
using System.Text;
using ComponentAce.Compression.Libs.zlib;
using S7CommPlusDriver;
internal static class BlobDecompressorParity
{
    internal static IEnumerable<object> Generate()
    {
        var dictionaries = typeof(BlobDecompressor).GetFields(BindingFlags.NonPublic | BindingFlags.Static)
            .Where(f => f.FieldType == typeof(byte[])).Select(f => (byte[])f.GetValue(null)).Prepend(null);
        foreach (var dictionary in dictionaries) {
            var bytes = dictionary ?? Encoding.UTF8.GetBytes("<Root>Grüße 😀</Root>" + new string('x', 33000));
            var z = new ZStream(); z.deflateInit(6);
            if (dictionary != null) z.deflateSetDictionary(dictionary, dictionary.Length);
            z.next_in = bytes; z.avail_in = bytes.Length; z.next_out = new byte[bytes.Length * 2 + 100]; z.avail_out = z.next_out.Length;
            var code = z.deflate(zlibConst.Z_FINISH);
            if (code != zlibConst.Z_STREAM_END) throw new Exception("Compression failed");
            var compressed = z.next_out.Take((int)z.total_out).ToArray(); z.deflateEnd();
            foreach (var cut in new[] { 0, 1, 4, 5, compressed.Length - 2 })
            foreach (var prefix in new[] { 0, 4 }) {
                var input = new byte[prefix].Concat(compressed.Take(compressed.Length - cut)).ToArray();
                string result = null, error = null;
                try { result = new BlobDecompressor().decompress(input, prefix); }
                catch (Exception ex) { error = ex.GetType().Name; }
                yield return new { kind = "blobDecompress", hex = Convert.ToHexString(input), offset = prefix, result, error };
            }
            compressed[compressed.Length - 1] ^= 255;
            string corruptError = null;
            try { new BlobDecompressor().decompress(compressed, 0); } catch (Exception ex) { corruptError = ex.GetType().Name; }
            yield return new { kind = "blobDecompress", hex = Convert.ToHexString(compressed), offset = 0, result = (string)null, error = corruptError };
        }
    }
}
