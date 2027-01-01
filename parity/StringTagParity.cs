using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class StringTagParity
{
    internal static IEnumerable<object> GenerateEncodingLookup()
    {
        foreach (var name in new[] { null, "", "utf8", "latin-1", " UTF-8", "UTF-8", "Koi8-r", "ıso-8859-1" })
        foreach (var type in new[] { "char", "string", "array" }) {
            PlcTag tag = type switch {
                "char" => new PlcTagChar("Test", new ItemAddress(), 123),
                "string" => new PlcTagString("Test", new ItemAddress(), 123, 4),
                _ => new PlcTagStringArray("Test", new ItemAddress(), 123, 4)
            };
            PValue wire = type == "char" ? new ValueUSInt(65) : new ValueUSIntArray(new byte[] { 4, 1, 65, 0, 0, 0 });
            tag.ProcessReadResult(wire, 0);
            string setterError = null, writeError = null, readError = null;
            try {
                if (tag is PlcTagChar character) character.SetCharEncoding(name);
                else if (tag is PlcTagString scalar) scalar.SetStringEncoding(name);
                else ((PlcTagStringArray)tag).SetStringEncoding(name);
            } catch (Exception exception) { setterError = exception.GetType().Name; }
            try { tag.GetWriteValue(); } catch (Exception exception) { writeError = exception.GetType().Name; }
            try { tag.ProcessReadResult(wire, 0); } catch (Exception exception) { readError = exception.GetType().Name; }
            yield return new { kind = "tagEncodingLookup", name, type, setterError, writeError, readError,
                quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), diagnostic = tag.ToString() };
        }
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var encoding in new[] { "iso-8859-1", "us-ascii", "utf-8", "utf-16", "utf-16BE", "utf-32", "utf-32BE", "windows-1252" })
        foreach (var texts in new[] { Array.Empty<string>(), new[] { "" }, new[] { "A", "Grüße", "😀" }, new[] { "測試", "ŒŁĀ’€" } })
        {
            var tag = new PlcTagStringArray("Test", new ItemAddress(), 123, 8); tag.SetStringEncoding(encoding);
            bool setterThrew = false, readThrew = false; var hex = "";
            PValue wire = null;
            try { tag.Value = texts; } catch (ArgumentOutOfRangeException) { setterThrew = true; }
            if (!setterThrew) { wire = tag.GetWriteValue(); using var stream = new MemoryStream(); wire.Serialize(stream); hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); }
            if (wire != null) { try { tag.ProcessReadResult(wire, 0); } catch (Exception) { readThrew = true; } }
            yield return new { kind = "stringArrayTag", encoding, texts, setterThrew, readThrew, hex, value = tag.Value, quality = tag.Quality, diagnostic = setterThrew ? null : tag.ToString() };
        }
        foreach (var bytes in new byte[][] { Array.Empty<byte>(), new byte[] { 4 }, new byte[] { 4, 1, 65 }, new byte[] { 0, 0 }, new byte[] { 1, 2, 65, 0, 0 }, new byte[] { 1, 1, 65, 4 }, new byte[] { 2, 3, 65 }, new byte[] { 4, 0, 0, 0, 0, 0, 1, 1, 66 }, new byte[] { 9, 9, 65, 65, 65, 65, 65, 65, 65, 65, 65 } })
        {
            var tag = new PlcTagStringArray("Test", new ItemAddress(), 123, 8); tag.Value = new[] { "old" }; bool threw = false;
            try { tag.ProcessReadResult(new ValueUSIntArray(bytes), 0); } catch (Exception) { threw = true; }
            yield return new { kind = "stringArrayRead", bytes = bytes.Select(b => (int)b).ToArray(), threw, value = tag.Value, quality = tag.Quality, diagnostic = tag.ToString() };
        }
        foreach (var encoding in new[] { "iso-8859-1", "us-ascii", "utf-8", "utf-16", "utf-16BE", "utf-32", "utf-32BE", "windows-1252" })
        foreach (var text in new[] { "", "A", "Grüße", "測試", "😀", "ŒŁĀ’€" })
        {
            var tag = new PlcTagString("Test", new ItemAddress(), 123, 8); tag.SetStringEncoding(encoding);
            bool threw = false; var hex = "";
            try { tag.Value = text; } catch (ArgumentOutOfRangeException) { threw = true; }
            if (!threw) { var wire = tag.GetWriteValue(); using var stream = new MemoryStream(); wire.Serialize(stream); hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(); tag.ProcessReadResult(wire, 0); }
            yield return new { kind = "stringTag", encoding, text, threw, hex, value = tag.Value, quality = tag.Quality, diagnostic = tag.ToString() };
        }
        foreach (var encoding in new[] { "iso-8859-1", "us-ascii", "utf-8", "windows-1252" })
        foreach (var unit in new[] { 0, 65, 128, 255, 256, 0xd800 }) {
            var tag = new PlcTagChar("Test", new ItemAddress(), 123); tag.SetCharEncoding(encoding); bool threw = false;
            try { tag.Value = (char)unit; } catch (ArgumentOutOfRangeException) { threw = true; }
            yield return new { kind = "charTag", encoding, unit, threw, stored = (int)tag.Value, encoded = ((ValueUSInt)tag.GetWriteValue()).GetValue() };
        }
    }
}
