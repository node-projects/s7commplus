using System.Reflection;
using HarpoS7.Seed;
internal static class LegacySeedParity
{
    private delegate uint Binary(Span<byte> destination, Span<byte> left, ReadOnlySpan<byte> right);
    private delegate uint Subtract(Span<byte> destination, ReadOnlySpan<byte> left, ReadOnlySpan<byte> right, int extra);
    private delegate uint Compare(ReadOnlySpan<byte> left, ReadOnlySpan<byte> right, int size);
    private delegate void Shift(Span<byte> destination, ulong carry);
    private delegate void Modular(Span<byte> destination, Span<byte> left, ReadOnlySpan<byte> right);
    private delegate ulong Multiply(Span<ulong> output, ulong a2, ReadOnlySpan<ulong> data, ulong a4, int size);
    private delegate void Product(Span<byte> destination, ReadOnlySpan<byte> left, ReadOnlySpan<byte> right);
    private delegate void Unary(Span<byte> destination, ReadOnlySpan<byte> source);
    private delegate void Inverse(Span<byte> destination, ReadOnlySpan<byte> mask1, ReadOnlySpan<byte> source, ReadOnlySpan<byte> mask2);
    private delegate void Curve3(Span<byte> a1, Span<byte> a2, Span<byte> a3, ReadOnlySpan<byte> a4, ReadOnlySpan<byte> a5, ReadOnlySpan<byte> a6, Span<byte> a7);
    private delegate void Curve5(Span<byte> a1, ReadOnlySpan<byte> a2, ReadOnlySpan<byte> a3, ReadOnlySpan<byte> a4);
    private delegate void Scalar(Span<byte> destination, ReadOnlySpan<byte> point, ReadOnlySpan<byte> scalar, int size);
    private static T Method<T>(string name) where T : Delegate => typeof(HarpoSeedUtilities).GetMethod(name, BindingFlags.NonPublic | BindingFlags.Static)!.CreateDelegate<T>();
    internal static IEnumerable<object> Generate()
    {
        var scalarMultiply = Method<Scalar>("SeedFunction2");
        foreach (int seed in new[] { 0, 1, 2, 7, 127, 255 }) {
            var scalar = Enumerable.Range(0, 32).Select(i => seed < 3 ? (byte)0 : (byte)(seed + i * 13)).ToArray();
            if (seed < 3) scalar[0] = (byte)seed;
            var destination = Enumerable.Repeat((byte)0xa5, 80).ToArray();
            scalarMultiply(destination, SeedConsts.Seed1.Span, scalar, 4);
            yield return new { kind = "legacySeedScalar", seed, destination = Convert.ToHexString(destination).ToLowerInvariant() };
        }
        foreach (byte seed in new byte[] { 0x33, 0x55 }) yield return EncryptedSeed(seed);
        var inverse = Method<Inverse>("PubKeyOp17"); var curve3 = Method<Curve3>("SeedFunction3"); var curve5 = Method<Curve5>("SeedFunction5");
        for (int seed = 1; seed <= 32; seed++) {
            var x = Enumerable.Range(0, 32).Select(i => (byte)(seed + i * 7)).ToArray();
            var y = Enumerable.Range(0, 32).Select(i => (byte)(seed ^ i * 13)).ToArray();
            var z = new byte[32]; z[0] = (byte)seed;
            var inverted = new byte[32]; inverse(inverted, SeedConsts.Mask4.Span, z, SeedConsts.Mask.Span);
            var a = x.ToArray(); var b = y.ToArray(); var c = z.ToArray(); var work = new byte[128];
            curve3(a, b, c, a, b, c, work);
            var normalized = Enumerable.Repeat((byte)0xa5, 80).ToArray(); curve5(normalized, a, b, c);
            yield return new { kind = "legacySeedCurve", seed, inverted = Convert.ToHexString(inverted).ToLowerInvariant(), a = Convert.ToHexString(a).ToLowerInvariant(), b = Convert.ToHexString(b).ToLowerInvariant(), c = Convert.ToHexString(c).ToLowerInvariant(), normalized = Convert.ToHexString(normalized).ToLowerInvariant() };
        }
        var add = Method<Binary>("PubKeyOp8"); var subtract = Method<Subtract>("PubKeyOp9");
        var compare = Method<Compare>("SeedMaskSub2"); var shift = Method<Shift>("PubKeyOp19");
        var modularAdd = Method<Modular>("PubKeyOp16"); var modularSubtract = Method<Modular>("PubKeyOp15");
        var multiply = Method<Multiply>("PubKeyOp5");
        var product = Method<Product>("PubKeyOp12"); var square = Method<Unary>("PubKeyOp4"); var reduce = Method<Unary>("PubKeyOp6");
        for (int seed = 0; seed < 258; seed++)
        {
            var left = Enumerable.Range(0, 64).Select(i => seed == 256 ? (byte)0 : seed == 257 ? (byte)255 : (byte)(seed + i * 17)).ToArray();
            var right = Enumerable.Range(0, 64).Select(i => (byte)(255 - seed - i * 7)).ToArray();
            var sum = left.ToArray(); uint carry = add(sum, sum, right);
            var difference = left.ToArray(); uint borrow = subtract(difference, difference, right, 3);
            uint comparison = compare(left, right, 4);
            var shifted = left.ToArray(); shift(shifted, (ulong)(seed & 1));
            var modSum = left.ToArray(); modularAdd(modSum, modSum, right);
            var modDifference = left.ToArray(); modularSubtract(modDifference, modDifference, right);
            var output = Enumerable.Range(0, 4).Select(i => BitConverter.ToUInt64(left, i * 8)).ToArray();
            var data = Enumerable.Range(0, 4).Select(i => BitConverter.ToUInt64(right, i * 8)).ToArray();
            ulong mulCarry = multiply(output, BitConverter.ToUInt64(left), data, ulong.MaxValue, 4);
            var productBytes = left.ToArray(); product(productBytes, productBytes, right);
            var squareBytes = left.ToArray(); square(squareBytes, squareBytes);
            var reduced = left.ToArray(); reduce(reduced, left);
            yield return new { kind = "legacySeedProduct", seed, product = Convert.ToHexString(productBytes).ToLowerInvariant(), square = Convert.ToHexString(squareBytes).ToLowerInvariant(), reduced = Convert.ToHexString(reduced).ToLowerInvariant() };
            yield return new { kind = "legacySeedArithmetic", seed, carry, borrow, comparison, sum = Convert.ToHexString(sum).ToLowerInvariant(), difference = Convert.ToHexString(difference).ToLowerInvariant(), shifted = Convert.ToHexString(shifted).ToLowerInvariant(), modSum = Convert.ToHexString(modSum).ToLowerInvariant(), modDifference = Convert.ToHexString(modDifference).ToLowerInvariant(), multiplied = output.Select(x => x.ToString()).ToArray(), mulCarry = mulCarry.ToString() };
        }
    }
    private static object EncryptedSeed(byte seed)
    {
        var property = typeof(HarpoS7.Utilities.Extensions.SpanExtensions).GetProperty("StaticFillSequence", BindingFlags.NonPublic | BindingFlags.Static)!;
        property.SetValue(null, new byte[] { seed });
        try {
            var publicKey = SeedConsts.Seed1.ToArray().Take(64).ToArray();
            Array.Reverse(publicKey, 0, 32); Array.Reverse(publicKey, 32, 32);
            var key = Enumerable.Range(0, 16).Select(i => (byte)(seed + i)).ToArray();
            var destination = Enumerable.Repeat((byte)0xa5, 104).ToArray();
            HarpoSeedUtilities.GenerateEncryptedSeed(destination, publicKey, key);
            return new { kind = "legacyPlcSimSeed", seed, destination = Convert.ToHexString(destination).ToLowerInvariant() };
        } finally { property.SetValue(null, null); }
    }
}
