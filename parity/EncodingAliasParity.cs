using System.Reflection;
using System.Reflection.Emit;
using System.Text;

internal static class EncodingAliasParity
{
    private const BindingFlags Flags = BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic;
    private delegate ReadOnlySpan<int> IntSpanGetter();
    private delegate ReadOnlySpan<ushort> UShortSpanGetter();
    private static readonly Dictionary<short, OpCode> Opcodes = typeof(OpCodes).GetFields(Flags)
        .Where(field => field.FieldType == typeof(OpCode)).Select(field => (OpCode)field.GetValue(null))
        .ToDictionary(opcode => opcode.Value);

    private static IEnumerable<string> StringLiterals(MethodInfo method)
    {
        var bytes = method.GetMethodBody().GetILAsByteArray();
        for (var offset = 0; offset < bytes.Length;) {
            short code = bytes[offset++];
            if (code == 0xfe) code = unchecked((short)(0xfe00 | bytes[offset++]));
            var opcode = Opcodes[code];
            if (opcode.OperandType == OperandType.InlineString) yield return method.Module.ResolveString(BitConverter.ToInt32(bytes, offset));
            offset += opcode.OperandType switch {
                OperandType.InlineNone => 0,
                OperandType.ShortInlineBrTarget or OperandType.ShortInlineI or OperandType.ShortInlineVar => 1,
                OperandType.InlineVar => 2,
                OperandType.InlineI8 or OperandType.InlineR => 8,
                OperandType.InlineSwitch => 4 + BitConverter.ToInt32(bytes, offset) * 4,
                _ => 4
            };
        }
    }

    internal static IReadOnlyDictionary<string, int> ReadAliases()
    {
        var result = new SortedDictionary<string, int>(StringComparer.Ordinal);
        foreach (var assembly in new[] { typeof(Encoding).Assembly, typeof(CodePagesEncodingProvider).Assembly }) {
            var type = assembly.GetType("System.Text.EncodingTable", true);
            var indices = type.GetProperty("EncodingNameIndices", Flags).GetMethod.CreateDelegate<IntSpanGetter>()().ToArray();
            var pages = type.GetProperty("CodePagesByName", Flags).GetMethod.CreateDelegate<UShortSpanGetter>()().ToArray();
            var names = type.GetFields(Flags).Where(field => field.FieldType == typeof(string))
                .Select(field => (string)field.GetValue(null))
                .Concat(StringLiterals(type.GetMethod("InternalGetCodePageFromName", Flags)))
                .Where(value => value != null).MaxBy(value => value.Length);
            if (indices.Length != pages.Length + 1 || indices[^1] != names.Length)
                throw new InvalidOperationException("Review changed C# encoding-name table layout.");
            for (var i = 0; i < pages.Length; i++) {
                var name = names.Substring(indices[i], indices[i + 1] - indices[i]);
                if (result.TryGetValue(name, out var previous) && previous != pages[i]) throw new InvalidOperationException("Ambiguous C# encoding alias.");
                result[name] = pages[i];
            }
        }
        return result;
    }

    internal static IEnumerable<object> Generate()
    {
        foreach (var pair in ReadAliases()) {
            Encoding encoding;
#pragma warning disable SYSLIB0001
            try { encoding = pair.Value == 65000 ? new UTF7Encoding() : Encoding.GetEncoding(pair.Key); }
#pragma warning restore SYSLIB0001
            catch (NotSupportedException) { continue; }
            if (!encoding.IsSingleByte && !new[] { 1200, 1201, 12000, 12001, 65000, 65001 }.Contains(encoding.CodePage)
                && encoding.CodePage != 38598 && encoding.CodePage != 54936 && encoding.CodePage != 52936 && encoding.CodePage != 50225
                && !new[] { 50220, 50221, 50222 }.Contains(encoding.CodePage) && !(encoding.CodePage >= 57002 && encoding.CodePage <= 57011)
                && !DbcsEncodingParity.Supports(encoding.CodePage))
                throw new InvalidOperationException($"Unported supported C# encoding alias: {pair.Key} ({encoding.CodePage}).");
            if (encoding.CodePage != pair.Value) throw new InvalidOperationException("Encoding-name table disagrees with public lookup.");
            var input = "Grüße 😀"; var bytes = encoding.GetBytes(input);
            yield return new { kind = "encodingAlias", name = pair.Key, codePage = pair.Value,
                hex = Convert.ToHexString(bytes).ToLowerInvariant(), units = encoding.GetString(bytes).Select(c => (int)c).ToArray() };
        }
    }

    internal static IEnumerable<object> GenerateNameLookup()
    {
        // UTF-7 lookup is disabled by modern .NET policy; its Framework codec is
        // covered separately. These cases exercise actual public name lookup.
        var names = new HashSet<string>(StringComparer.Ordinal) {
            "", "utf8", "utf16le", "utf32", "latin-1", "bigendianunicode",
            "__proto__", "constructor", "toString", "65001", "cp65001",
            "utf\0-8", "utf-8\0", "utf－8", "ｕｔｆ-8", " UTF-8", "UTF-8\t"
        };
        foreach (var pair in ReadAliases().Where(pair => pair.Value != 65000)) {
            names.Add(pair.Key); names.Add(pair.Key.ToUpperInvariant());
            names.Add(" " + pair.Key); names.Add(pair.Key + " ");
            foreach (var (ascii, unicode) in new[] { ('s', 'ſ'), ('k', 'K'), ('i', 'ı'), ('i', 'İ') })
                for (var index = 0; index < pair.Key.Length; index++)
                    if (pair.Key[index] == ascii) names.Add(pair.Key[..index] + unicode + pair.Key[(index + 1)..]);
        }
        foreach (var name in names.Order(StringComparer.Ordinal).Prepend(null)) {
            Encoding encoding = null; string error = null;
            try { encoding = Encoding.GetEncoding(name); }
            catch (ArgumentException exception) { error = exception.GetType().Name; }
            yield return new { kind = "encodingNameLookup", name, error,
                hex = encoding == null ? null : Convert.ToHexString(encoding.GetBytes("Grüße 😀")).ToLowerInvariant() };
        }
    }
}
