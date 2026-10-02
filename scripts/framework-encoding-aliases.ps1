# Test-only inventory reader. Windows PowerShell uses the driver's Framework runtime.
function Get-FrameworkEncodingAliases {
    if ($PSVersionTable.PSEdition -ne 'Desktop') { throw 'Use powershell.exe for Framework alias discovery.' }
    if (-not ('FrameworkEncodingAliasInventory' -as [type])) {
        $compiler = New-Object System.CodeDom.Compiler.CompilerParameters
        $compiler.CompilerOptions = '/unsafe'
        Add-Type -CompilerParameters $compiler -TypeDefinition @'
using System;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
public static class FrameworkEncodingAliasInventory {
    public static string[] IsciiHashes(int codePage) {
        var encoding = Encoding.GetEncoding(codePage);
        var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
        using (var encode = new System.IO.MemoryStream())
        using (var sha = System.Security.Cryptography.SHA256.Create()) {
            for (var unit = 0; unit < 65536; unit++) {
                var bytes = encoding.GetBytes(new[] { (char)unit }); encode.Write(bytes, 0, bytes.Length);
                var decoded = encoding.GetString(new[] { (byte)(unit >> 8), (byte)unit }); lengths[unit] = (byte)decoded.Length;
                for (var i = 0; i < decoded.Length; i++) { pairs[unit * 4 + i * 2] = (byte)decoded[i]; pairs[unit * 4 + i * 2 + 1] = (byte)(decoded[i] >> 8); }
            }
            return new[] { Convert.ToBase64String(sha.ComputeHash(encode.ToArray())), Convert.ToBase64String(sha.ComputeHash(pairs)), Convert.ToBase64String(sha.ComputeHash(lengths)) };
        }
    }
    public static string[] StatefulHashes(int codePage) {
        var encoding = Encoding.GetEncoding(codePage); var hashes = new System.Collections.Generic.List<string>();
        using (var sha = System.Security.Cryptography.SHA256.Create())
        using (var encode = new System.IO.MemoryStream()) {
            for (var unit = 0; unit < 65536; unit++) {
                var bytes = encoding.GetBytes(new[] { (char)unit }); encode.Write(bytes, 0, bytes.Length);
            }
            hashes.Add(Convert.ToBase64String(sha.ComputeHash(encode.ToArray())));
            var prefixes = codePage >= 50220 && codePage <= 50222
                ? new[] { new byte[0], new byte[] { 0x1b, 0x24, 0x42 }, new byte[] { 0x1b, 0x28, 0x49 } }
                : new[] { new byte[0], codePage == 52936 ? new byte[] { (byte)'~', (byte)'{' } : new byte[] { 0x0e } };
            foreach (var prefix in prefixes) {
                var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
                for (var pair = 0; pair < 65536; pair++) {
                    var bytes = new byte[prefix.Length + 2]; Array.Copy(prefix, bytes, prefix.Length);
                    bytes[prefix.Length] = (byte)(pair >> 8); bytes[prefix.Length + 1] = (byte)pair;
                    var decoded = encoding.GetString(bytes);
                    lengths[pair] = (byte)decoded.Length;
                    for (var i = 0; i < decoded.Length; i++) { pairs[pair * 4 + i * 2] = (byte)decoded[i]; pairs[pair * 4 + i * 2 + 1] = (byte)(decoded[i] >> 8); }
                }
                hashes.Add(Convert.ToBase64String(sha.ComputeHash(pairs))); hashes.Add(Convert.ToBase64String(sha.ComputeHash(lengths)));
            }
        }
        return hashes.ToArray();
    }
    public static string[] Gb18030Hashes() {
        var encoding = Encoding.GetEncoding(54936);
        var encode = new byte[65536 * 4]; var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
        for (var unit = 0; unit < 65536; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit }); uint packed = 0;
            foreach (var value in bytes) packed = (packed << 8) | value;
            for (var i = 0; i < 4; i++) encode[unit * 4 + i] = (byte)(packed >> (i * 8));
            var decoded = encoding.GetString(new[] { (byte)(unit >> 8), (byte)unit });
            lengths[unit] = (byte)decoded.Length;
            for (var i = 0; i < decoded.Length; i++) { pairs[unit * 4 + i * 2] = (byte)decoded[i]; pairs[unit * 4 + i * 2 + 1] = (byte)(decoded[i] >> 8); }
        }
        using (var four = new System.IO.MemoryStream())
        using (var supplementary = new System.IO.MemoryStream())
        using (var sha = System.Security.Cryptography.SHA256.Create()) {
            // Enumerate every four-byte sequence independently in byte order.
            for (var a = 0x81; a <= 0xfe; a++) for (var b = 0x30; b <= 0x39; b++)
            for (var c = 0x81; c <= 0xfe; c++) for (var d = 0x30; d <= 0x39; d++) {
                var text = encoding.GetString(new[] { (byte)a, (byte)b, (byte)c, (byte)d });
                foreach (var ch in text) { four.WriteByte((byte)ch); four.WriteByte((byte)(ch >> 8)); }
            }
            for (var scalar = 0x10000; scalar <= 0x10ffff; scalar++) {
                var bytes = encoding.GetBytes(char.ConvertFromUtf32(scalar)); supplementary.Write(bytes, 0, bytes.Length);
            }
            return new[] { Convert.ToBase64String(sha.ComputeHash(encode)), Convert.ToBase64String(sha.ComputeHash(pairs)),
                Convert.ToBase64String(sha.ComputeHash(lengths)), Convert.ToBase64String(sha.ComputeHash(four.ToArray())),
                Convert.ToBase64String(sha.ComputeHash(supplementary.ToArray())) };
        }
    }
    public static string[] DbcsHashes(int codePage) {
        var encoding = Encoding.GetEncoding(codePage);
        var encode = new byte[65536 * 2]; var pairs = new byte[65536 * 4]; var lengths = new byte[65536];
        for (var unit = 0; unit < 65536; unit++) {
            var bytes = encoding.GetBytes(new[] { (char)unit });
            if (bytes.Length < 1 || bytes.Length > 2) throw new InvalidOperationException("Changed Framework DBCS width.");
            var packed = bytes.Length == 1 ? bytes[0] : (bytes[0] << 8) | bytes[1];
            encode[unit * 2] = (byte)packed; encode[unit * 2 + 1] = (byte)(packed >> 8);
            var decoded = encoding.GetString(new[] { (byte)(unit >> 8), (byte)unit });
            if (decoded.Length < 1 || decoded.Length > 2) throw new InvalidOperationException("Changed Framework DBCS pair width.");
            lengths[unit] = (byte)decoded.Length;
            pairs[unit * 4] = (byte)decoded[0]; pairs[unit * 4 + 1] = (byte)(decoded[0] >> 8);
            if (decoded.Length == 2) { pairs[unit * 4 + 2] = (byte)decoded[1]; pairs[unit * 4 + 3] = (byte)(decoded[1] >> 8); }
        }
        using (var sha = System.Security.Cryptography.SHA256.Create()) {
            return new[] { Convert.ToBase64String(sha.ComputeHash(encode)), Convert.ToBase64String(sha.ComputeHash(pairs)), Convert.ToBase64String(sha.ComputeHash(lengths)) };
        }
    }
    public static unsafe string[] ReadNames() {
        var flags = BindingFlags.Static | BindingFlags.NonPublic | BindingFlags.Public;
        var table = typeof(Encoding).Assembly.GetType("System.Globalization.EncodingTable", true);
        var field = table.GetField("encodingDataPtr", flags);
        var item = field.FieldType.GetElementType();
        var stride = Marshal.SizeOf(item);
        var nameOffset = Marshal.OffsetOf(item, "webName").ToInt32();
        var count = (int)table.GetMethod("GetNumEncodingItems", flags).Invoke(null, null);
        var start = new IntPtr(Pointer.Unbox(field.GetValue(null)));
        var names = new string[count];
        for (var i = 0; i < count; i++) {
            var pointer = Marshal.ReadIntPtr(start, i * stride + nameOffset);
            names[i] = Marshal.PtrToStringAnsi(pointer);
            if (String.IsNullOrEmpty(names[i])) throw new InvalidOperationException("Review changed Framework encoding table layout.");
        }
        return names;
    }
}
'@
    }
    foreach ($name in [FrameworkEncodingAliasInventory]::ReadNames()) {
        $encoding = [System.Text.Encoding]::GetEncoding($name)
        [pscustomobject]@{ name = $name.ToLowerInvariant(); codePage = $encoding.CodePage; singleByte = $encoding.IsSingleByte }
    }
}
