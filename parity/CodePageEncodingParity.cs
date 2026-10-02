using System.Text;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class CodePageEncodingParity
{
    internal static IEnumerable<object> Generate()
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
        var allAliases = EncodingAliasParity.ReadAliases();
        // The Framework target includes Windows code pages. The .NET oracle uses
        // the official provider to exercise the same encoding without changing the driver.
        var encodings = Encoding.GetEncodings().Select(info => info.GetEncoding()).Append(Encoding.GetEncoding(38598))
            .DistinctBy(encoding => encoding.CodePage).OrderBy(encoding => encoding.CodePage);
        foreach (var encoding in encodings) {
        if (!encoding.IsSingleByte && encoding.CodePage != 38598) continue;
        var aliases = new List<string>();
        aliases.AddRange(allAliases.Where(pair => pair.Value == encoding.CodePage).Select(pair => pair.Key));
        foreach (var alias in new[] { encoding.WebName, encoding.BodyName, encoding.HeaderName,
            $"cp{encoding.CodePage}", $"ibm{encoding.CodePage}", $"windows-{encoding.CodePage}", $"x-cp{encoding.CodePage}",
            "latin1", "latin2", "latin3", "latin4", "latin5", "latin6", "latin7", "latin8", "latin9", "latin10" }) {
            try { if (Encoding.GetEncoding(alias).CodePage == encoding.CodePage) aliases.Add(alias.ToLowerInvariant()); }
            catch (ArgumentException) { }
            catch (NotSupportedException) { }
        }
        var encode = new byte[65536];
        for (var unit = 0; unit < encode.Length; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit });
            if (bytes.Length != 1) throw new Exception("Unexpected single-byte character width");
            encode[unit] = bytes[0];
        }
        var decode = encoding.GetString(Enumerable.Range(0, 256).Select(i => (byte)i).ToArray());
        yield return new { kind = "codePageTable", name = encoding.WebName.ToLowerInvariant(), codePage = encoding.CodePage, aliases = aliases.Distinct().ToArray(),
            encodeBase64 = Convert.ToBase64String(encode), decodeUnits = decode.Select(c => (int)c).ToArray() };
        foreach (var input in new[] { "", "Grüße 測試", "ŒŁĀ’€", "😀", "\ud800", "\udc00", "\ud800A", "\ud800\ud800", "\udc00\ud800", "\u0000\u0081\u008d\u008f\u0090\u009d" }) {
            var bytes = encoding.GetBytes(input);
            yield return new { kind = "codePageEncoding", name = encoding.WebName.ToLowerInvariant(), units = input.Select(c => (int)c).ToArray(),
                hex = Convert.ToHexString(bytes).ToLowerInvariant(), decodedUnits = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
        string Serialize(PValue value) { using var stream = new MemoryStream(); value.Serialize(stream); return Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); }
        var scalar = new PlcTagString("Test", new ItemAddress(), 123, 32); scalar.SetStringEncoding(encoding.WebName); scalar.Value = "Grüße ΩЖאع€";
        var scalarWire = scalar.GetWriteValue(); var scalarHex = Serialize(scalarWire); scalar.ProcessReadResult(scalarWire, 0);
        yield return new { kind = "codePageStringTag", name = encoding.WebName.ToLowerInvariant(), hex = scalarHex, value = scalar.Value, quality = scalar.Quality, diagnostic = scalar.ToString() };
        var array = new PlcTagStringArray("Test", new ItemAddress(), 123, 8); array.SetStringEncoding(encoding.WebName); array.Value = new[] { "A", "Grüße", "ΩЖאع€" };
        var arrayWire = array.GetWriteValue(); var arrayHex = Serialize(arrayWire); array.ProcessReadResult(arrayWire, 0);
        yield return new { kind = "codePageStringArrayTag", name = encoding.WebName.ToLowerInvariant(), hex = arrayHex, value = array.Value, quality = array.Quality, diagnostic = array.ToString() };
        var character = new PlcTagChar("Test", new ItemAddress(), 123); character.SetCharEncoding(encoding.WebName); var threw = false;
        try { character.Value = '€'; } catch (ArgumentOutOfRangeException) { threw = true; }
        yield return new { kind = "codePageCharTag", name = encoding.WebName.ToLowerInvariant(), threw,
            value = (int)character.Value, encoded = ((ValueUSInt)character.GetWriteValue()).GetValue() };
        }
    }
}
