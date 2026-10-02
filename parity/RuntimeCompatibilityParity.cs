using S7CommPlusDriver;
internal static class RuntimeCompatibilityParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var (value, oldValue) in new[] { ("𐐨x𐐀", "\udc28"), ("𐐨x𐐀", "\ud801"), ("x\udc28𐐨", "\udc28"), ("𐐨𐐀", "\udc00") }) {
            var result = RuntimeCompatibility.ReplaceOrdinalIgnoreCase(value, oldValue, "!");
            yield return new { kind = "runtimeReplaceUtf16", value = value.Select(c => (int)c).ToArray(), oldValue = oldValue.Select(c => (int)c).ToArray(),
                result = result.Select(c => (int)c).ToArray() };
        }
        foreach (var (value, oldValue, replacement) in new[] {
            ("aaaAA", "aa", "!"), ("&QuOt;A&QUOT;", "&quot;", "\""), ("ßSSﬀFF", "ss", "!"),
            ("İiıI", "i", "!"), ("KkK", "k", "!"), ("𐐀x𐐨", "𐐨", "!"), ("αΣςσ", "σ", "!"),
            ("ABCabc", "ab", (string)null), ("none", "missing", "!") })
            yield return new { kind = "runtimeReplace", value, oldValue, replacement, result = RuntimeCompatibility.ReplaceOrdinalIgnoreCase(value, oldValue, replacement) };
        foreach (var value in new[] { "", "00ffAB", "1", "gg", " f", "+f", "0x", "FF00", "\u0085f" }) {
            string hex = null; try { hex = RuntimeCompatibility.ToHexString(RuntimeCompatibility.FromHexString(value)); } catch { }
            yield return new { kind = "runtimeHex", value, hex };
        }
        foreach (var value in new[] { "", ",,", " a ,, b , ", "\u0085,\ufeff,\u00a0", " a,b,a " })
            yield return new { kind = "runtimeSplit", value, result = RuntimeCompatibility.SplitAndTrim(value, ',') };
        foreach (var size in new[] { 0, 1, 31, 32, 35 }) {
            var bytes = Enumerable.Range(0, size).Select(i => (byte)i).ToArray(); var destination = Enumerable.Repeat((byte)0xcc, size).ToArray(); bool rejected = false;
            try { RuntimeCompatibility.HmacSha256(new byte[] { 1, 2, 3 }, bytes, destination); } catch { rejected = true; }
            yield return new { kind = "runtimeCrypto", size, hash = RuntimeCompatibility.ToHexString(RuntimeCompatibility.Sha256(bytes)), rejected,
                destination = RuntimeCompatibility.ToHexString(destination) };
        }
        foreach (var size in new[] { 0, 1, 2, 4 }) {
            int[][] chunks = null; try { chunks = RuntimeCompatibility.Chunk(Enumerable.Range(0, 7), size).ToArray(); } catch { }
            yield return new { kind = "runtimeChunk", size, chunks };
        }
        foreach (var completed in new[] { false, true }) foreach (var canceled in new[] { false, true }) {
            using var cancellation = new CancellationTokenSource(); if (canceled) cancellation.Cancel();
            var task = completed ? Task.FromResult(42) : new TaskCompletionSource<int>().Task;
            string result; try { result = RuntimeCompatibility.WaitAsync(task, TimeSpan.Zero, cancellation.Token).GetAwaiter().GetResult().ToString(); }
            catch (OperationCanceledException) { result = "abort"; } catch (TimeoutException) { result = "timeout"; }
            yield return new { kind = "runtimeWait", completed, canceled, result };
        }
    }
}
