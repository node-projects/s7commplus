using System.Security.Cryptography;
using System.Text;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class FloatingPointBehaviorParity
{
    private class ShadowReal : ValueReal {
        public ShadowReal() : base(0.1f) {}
        public float Value => throw new InvalidOperationException("Shadow getter failed.");
    }
    private class ShadowLReal : ValueLReal {
        public ShadowLReal() : base(0.1) {}
        public double Value => throw new InvalidOperationException("Shadow getter failed.");
    }
    private class ShadowRealArray : ValueRealArray {
        public ShadowRealArray() : base(new[] { 0.1f }) {}
        public float[] Value => throw new InvalidOperationException("Shadow getter failed.");
    }
    private class ShadowLRealArray : ValueLRealArray {
        public ShadowLRealArray() : base(new[] { 0.1 }) {}
        public double[] Value => throw new InvalidOperationException("Shadow getter failed.");
    }
    private static readonly string[] SingleBits = "00000000 80000000 00000001 00000002 007fffff 00800000 3dcccccd 3eaaaaab 3f7fffff 3f800000 3f800001 4b000001 4e6e6b28 4f000000 7f7fffff 7f800000 ff800000 7f800001 7fc00001 7fffffff ff800001 ffc12345".Split(' ');
    private static readonly string[] DoubleBits = "0000000000000000 8000000000000000 0000000000000001 0000000000000002 000fffffffffffff 0010000000000000 3fb999999999999a 3fd5555555555555 3fefffffffffffff 3ff0000000000000 3ff0000000000001 4340000000000001 4376345785d8a000 4415af1d78b58c40 7fefffffffffffff 7ff0000000000000 fff0000000000000 7ff0000000000001 7ff8000000000001 7fffffffffffffff fff0000000000001 fff8123456789abc".Split(' ');
    private static object Fault(Exception error) => error == null ? null : new { type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static string Bits(float value) => unchecked((uint)BitConverter.SingleToInt32Bits(value)).ToString("x8");
    private static string Bits(double value) => unchecked((ulong)BitConverter.DoubleToInt64Bits(value)).ToString("x16");
    private static float Single(string bits) => BitConverter.Int32BitsToSingle(unchecked((int)Convert.ToUInt32(bits, 16)));
    private static double Double(string bits) => BitConverter.Int64BitsToDouble(unchecked((long)Convert.ToUInt64(bits, 16)));
    private static object Wire(PValue value)
    {
        using var buffer = new MemoryStream(); buffer.WriteByte(99); int? length = null; Exception error = null;
        try { length = value.Serialize(buffer); } catch (Exception failure) { error = failure; }
        return new { length, hex = Convert.ToHexString(buffer.ToArray()).ToLowerInvariant(), error = Fault(error) };
    }
    private static object Diagnostic(object value)
    {
        try { return new { value = value.ToString(), error = (object)null }; }
        catch (Exception error) { return new { value = (string)null, error = Fault(error) }; }
    }
    private static object Tag(PlcTag tag) => new {
        bits = tag switch { PlcTagReal single => Bits(single.Value), PlcTagLReal number => Bits(number.Value), PlcTagRealArray array => array.Value?.Select(Bits).ToArray(), _ => (object)null },
        quality = tag.Quality, lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString(),
        diagnostic = Diagnostic(tag), write = Wire(tag.GetWriteValue())
    };
    private static IEnumerable<string> BulkBits(bool single)
    {
        var fractions = single ? new ulong[] { 0, 1, 2, 0x3fffff, 0x400000, 0x400001, 0x7ffffe, 0x7fffff }
            : new ulong[] { 0, 1, 2, 0x7ffffffffffff, 0x8000000000000, 0x8000000000001, 0xffffffffffffe, 0xfffffffffffff };
        var shift = single ? 23 : 52; var signs = single ? new ulong[] { 0, 0x80000000 } : new ulong[] { 0, 0x8000000000000000 };
        foreach (var sign in signs) for (ulong exponent = 0; exponent < (single ? 256UL : 2048UL); exponent++) foreach (var fraction in fractions)
            yield return (sign | (exponent << shift) | fraction).ToString(single ? "x8" : "x16");
        ulong state = 0x123456789abcdef0;
        for (var index = 0; index < 4096; index++) {
            state ^= state << 13; state ^= state >> 7; state ^= state << 17;
            yield return (single ? state & uint.MaxValue : state).ToString(single ? "x8" : "x16");
        }
    }
    private static object Bulk(bool single)
    {
        var names = new[] { "scalarDiagnostic", "arrayDiagnostic", "tagSetDiagnostic", "tagReadDiagnostic", "scalarWire", "arrayWire", "tagWire", "storedBits" };
        var hashes = names.ToDictionary(name => name, _ => IncrementalHash.CreateHash(HashAlgorithmName.SHA256)); var count = 0;
        var diagnostics = new List<string>();
        void Add(string name, string value) => hashes[name].AppendData(Encoding.UTF8.GetBytes(value + "\n"));
        string Encoded(PValue value) { using var bytes = new MemoryStream(); value.Serialize(bytes); return Convert.ToHexString(bytes.ToArray()).ToLowerInvariant(); }
        foreach (var bits in BulkBits(single)) {
            PValue scalar, array; PlcTag tag;
            if (single) {
                var value = Single(bits); scalar = new ValueReal(value, 128); array = new ValueRealArray(new[] { value, value }, 144);
                var typed = new PlcTagReal("Float", new ItemAddress(), 123) { Value = value, Quality = 128 }; tag = typed;
                Add("storedBits", Bits(((ValueReal)scalar).GetValue()) + ":" + Bits(typed.Value));
            } else {
                var value = Double(bits); scalar = new ValueLReal(value, 128); array = new ValueLRealArray(new[] { value, value }, 144);
                var typed = new PlcTagLReal("Float", new ItemAddress(), 123) { Value = value, Quality = 128 }; tag = typed;
                Add("storedBits", Bits(((ValueLReal)scalar).GetValue()) + ":" + Bits(typed.Value));
            }
            var diagnostic = scalar.ToString(); diagnostics.Add(diagnostic);
            Add("scalarDiagnostic", diagnostic); Add("arrayDiagnostic", array.ToString()); Add("tagSetDiagnostic", tag.ToString());
            tag.ProcessReadResult(scalar, 0); Add("tagReadDiagnostic", tag.ToString());
            Add("scalarWire", Encoded(scalar)); Add("arrayWire", Encoded(array)); Add("tagWire", Encoded(tag.GetWriteValue())); count++;
        }
        var results = hashes.ToDictionary(pair => pair.Key, pair => Convert.ToHexString(pair.Value.GetHashAndReset()).ToLowerInvariant());
        foreach (var hash in hashes.Values) hash.Dispose();
        return new { kind = "floatingPointBulk", type = single ? "Real" : "LReal", recipe = "all-exponents-eight-fractions-4096-xorshift", count, hashes = results, diagnostics };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var single in new[] { true, false }) {
            foreach (var bits in single ? SingleBits : DoubleBits) foreach (var flags in new byte[] { 0, 128 }) {
                var scalar = single ? (PValue)new ValueReal(Single(bits), flags) : new ValueLReal(Double(bits), flags);
                PlcTag tag = single ? new PlcTagReal("Float", new ItemAddress(), 123) { Value = 7 } : new PlcTagLReal("Float", new ItemAddress(), 123) { Value = 7 };
                tag.Quality = 128; tag.LastReadError = 55; tag.LastWriteError = 77;
                var states = new List<object>(); var errors = new List<object>();
                foreach (var mode in new[] { "read", "itemError", "wrongType", "nullRead" }) {
                    Exception error = null;
                    try { tag.ProcessReadResult(mode == "wrongType" ? new ValueDInt(7) : mode == "nullRead" ? null : scalar, mode == "itemError" ? 99UL : 0); }
                    catch (Exception failure) { error = failure; }
                    errors.Add(Fault(error)); states.Add(Tag(tag));
                }
                yield return new { kind = "floatingPointScalarBehavior", type = single ? "Real" : "LReal", bits, flags,
                    storedBits = single ? Bits(((ValueReal)scalar).GetValue()) : Bits(((ValueLReal)scalar).GetValue()),
                    diagnostic = Diagnostic(scalar), wire = Wire(scalar), errors, states };
            }
            foreach (var input in new[] { 0.1, -0.1, 1.0 / 3.0, -0.0, double.Epsilon, double.MaxValue, -double.MaxValue, 16777217.0, 1e-5, 1e9, 1e16, 1e17 }) {
                PlcTag tag = single ? new PlcTagReal("Float", new ItemAddress(), 123) { Value = (float)input } : new PlcTagLReal("Float", new ItemAddress(), 123) { Value = input };
                yield return new { kind = "floatingPointSetter", type = single ? "Real" : "LReal", inputBits = Bits(input), snapshot = Tag(tag) };
            }
            foreach (var count in new[] { -1, 0, 3 }) foreach (var mutation in new[] { "none", "source", "getter" }) foreach (var flags in new byte[] { 16, 144, 32, 160 }) {
                float[] singles = count < 0 ? null : Enumerable.Range(0, count).Select(i => i == 0 ? Single("7f800001") : i == 1 ? 0.1f : -0.0f).ToArray();
                double[] doubles = count < 0 ? null : Enumerable.Range(0, count).Select(i => i == 0 ? Double("7ff0000000000001") : i == 1 ? 0.1 : -0.0).ToArray();
                PValue value = single ? new ValueRealArray(singles, flags) : new ValueLRealArray(doubles, flags);
                var getter = single ? (Array)((ValueRealArray)value).GetValue() : ((ValueLRealArray)value).GetValue();
                if (count > 0) {
                    if (mutation == "source") { if (single) singles[0] = 0.1f; else doubles[0] = 0.1; }
                    if (mutation == "getter") { if (single) ((float[])getter)[0] = 0.1f; else ((double[])getter)[0] = 0.1; }
                }
                yield return new { kind = "floatingPointArrayBehavior", type = single ? "Real" : "LReal", count, mutation, flags,
                    copied = getter != null && !ReferenceEquals(getter, single ? singles : (Array)doubles),
                    sameGetter = ReferenceEquals(getter, single ? ((ValueRealArray)value).GetValue() : (Array)((ValueLRealArray)value).GetValue()),
                    bits = single ? ((ValueRealArray)value).GetValue()?.Select(Bits).ToArray() : ((ValueLRealArray)value).GetValue()?.Select(Bits).ToArray(),
                    diagnostic = Diagnostic(value), wire = Wire(value) };
            }
            yield return Bulk(single);
        }
        foreach (var count in new[] { -1, 0, 3 }) foreach (var mode in new[] { "assign", "source", "read", "itemError", "wrongType", "nullRead" }) {
            var source = count < 0 ? null : Enumerable.Range(0, count).Select(i => i == 0 ? Single("7f800001") : i == 1 ? 0.1f : -0.0f).ToArray();
            var tag = new PlcTagRealArray("Float", new ItemAddress(), 123) { Value = source, Quality = 128, LastReadError = 55, LastWriteError = 77 };
            var value = new ValueRealArray(source, 144); Exception error = null;
            try {
                if (mode == "source" && count > 0) source[0] = 0.1f;
                if (mode is "read" or "itemError" or "wrongType" or "nullRead") tag.ProcessReadResult(mode == "wrongType" ? new ValueDInt(7) : mode == "nullRead" ? null : value, mode == "itemError" ? 99UL : 0);
            } catch (Exception failure) { error = failure; }
            yield return new { kind = "floatingPointArrayTag", count, mode, retainedSource = ReferenceEquals(tag.Value, source),
                retainedRead = ReferenceEquals(tag.Value, value.GetValue()), error = Fault(error), snapshot = Tag(tag) };
        }
        var initial = new PlcTagRealArray("Float", new ItemAddress(), 123); initial.Value[0] = 0.1f;
        yield return new { kind = "floatingPointArrayTagDefault", snapshot = Tag(initial) };
        foreach (var type in new[] { "Real", "LReal", "RealArray", "LRealArray" }) {
            PValue value = type switch { "Real" => new ShadowReal(), "LReal" => new ShadowLReal(), "RealArray" => new ShadowRealArray(), _ => new ShadowLRealArray() };
            object bits = value switch { ValueReal scalar => Bits(scalar.GetValue()), ValueLReal scalar => Bits(scalar.GetValue()),
                ValueRealArray array => array.GetValue().Select(Bits).ToArray(), ValueLRealArray array => array.GetValue().Select(Bits).ToArray(), _ => null };
            yield return new { kind = "floatingPointPrivateStorage", type, bits, diagnostic = Diagnostic(value), wire = Wire(value) };
        }
    }
}
