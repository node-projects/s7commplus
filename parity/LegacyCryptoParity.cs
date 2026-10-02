using HarpoS7.Integrity;
using HarpoS7.Keys;
using HarpoS7.Fingerprint;
using HarpoS7.Aes;
using HarpoS7.Utilities.Auth;
using HarpoS7.Family0.Transforms;
using HarpoS7.Family0.BitOperations;
using HarpoS7.Family0.Data;
using HarpoS7.Family0.Monoliths;
internal static class LegacyCryptoParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (string password in new[] { "", "päss🔑" }) yield return PlcSimSchemeVector(password);
        foreach (int seed in new[] { 0, 1, 127, 255 })
        {
            var prng1 = Enumerable.Range(0, 20).Select(i => (byte)(seed + i * 7)).ToArray();
            var prng2 = Enumerable.Range(0, 20).Select(i => (byte)(seed ^ i * 13)).ToArray();
            var destination = Enumerable.Repeat((byte)0xa5, 76).ToArray();
            Transform7.Execute(destination, prng1, prng2, Transform7Data.Data.Span[0xd8..]);
            var normalized = destination.ToArray(); int iterations = 0; uint result;
            do { result = Monolith1.Execute(normalized, normalized); iterations++; } while (result == 0 && iterations < 16);
            yield return new { kind = "legacyTransform7", seed, iterations, terminated = result != 0,
                destination = Convert.ToHexString(destination).ToLowerInvariant(), normalized = Convert.ToHexString(normalized).ToLowerInvariant() };
        }
        foreach (byte seed in new byte[] { 0x33, 0x55 }) yield return SeedVector(seed);
        foreach (int length in new[] { 0, 24, 32, 40 }) yield return AuthenticatorVector(length);
        foreach (var family in new[] { EPublicKeyFamily.S71500, EPublicKeyFamily.S71200 })
        foreach (var password in new[] { "", "päss🔑" }) yield return SchemeVector(family, password);
        for (int seed = 0; seed < 32; seed++)
        {
            var source = Enumerable.Range(0, 76).Select(i => (byte)(seed * 17 + i * 7)).ToArray();
            var destination = Enumerable.Repeat((byte)0xa5, 76).ToArray();
            uint result = Monolith1.Execute(destination, source);
            var loopSource = source.ToArray(); var loopDestination = Enumerable.Repeat((byte)0xa5, 76).ToArray();
            int iterations = 0; uint loopResult;
            do {
                if (iterations > 0) loopDestination.AsSpan(0, 72).CopyTo(loopSource);
                loopResult = Monolith1.Execute(loopDestination, loopSource); iterations++;
            } while (loopResult == 0 && iterations < 16);
            var inPlace = source.ToArray();
            for (int i = 0; i < iterations; i++) Monolith1.Execute(inPlace, inPlace);
            yield return new { kind = "legacyMonolithLoop", seed, result, iterations, terminated = loopResult != 0, destination = Convert.ToHexString(destination).ToLowerInvariant(), loopSource = Convert.ToHexString(loopSource).ToLowerInvariant(), loopDestination = Convert.ToHexString(loopDestination).ToLowerInvariant(), inPlace = Convert.ToHexString(inPlace).ToLowerInvariant() };
        }
        foreach (int number in new[] { 2, 3, 4, 5, 6, 7, 8, 11 })
        for (int seed = 0; seed < 16; seed++)
        {
            var source = Enumerable.Range(0, 220).Select(i => (byte)(seed * 17 + i * 7)).ToArray();
            var destination = Enumerable.Repeat((byte)0xa5, 148).ToArray();
            var inPlace = source.ToArray();
            switch (number)
            {
                case 2: Monolith2.Execute(destination, source); Monolith2.Execute(inPlace, inPlace); break;
                case 3: Monolith3.Execute(destination, source); Monolith3.Execute(inPlace, inPlace); break;
                case 4: Monolith4.Execute(destination, source); Monolith4.Execute(inPlace, inPlace); break;
                case 5: Monolith5.Execute(destination, source); Monolith5.Execute(inPlace, inPlace); break;
                case 6: Monolith6.Execute(destination, source); Monolith6.Execute(inPlace, inPlace); break;
                case 7: Monolith7.Execute(destination, source); Monolith7.Execute(inPlace, inPlace); break;
                case 8: Monolith8.Execute(destination, source); Monolith8.Execute(inPlace, inPlace); break;
                case 11: Monolith11.Execute(destination, source); Monolith11.Execute(inPlace, inPlace); break;
            }
            yield return new { kind = "legacySeedMonolith", number, seed, destination = Convert.ToHexString(destination).ToLowerInvariant(), inPlace = Convert.ToHexString(inPlace).ToLowerInvariant() };
        }
        foreach (int seed in new[] { 0, 1, 127, 255 })
        {
            var context = Enumerable.Range(0, Transform12.ContextSize + 4).Select(i => (byte)(seed + i * 17)).ToArray();
            var indexes = Transform7Data.Indexes.ToArray(); var counts = Transform7Data.Counts.ToArray();
            var ranges = Enumerable.Range(0, 249).Select(i => new[] { (int)indexes[i * 2 + (seed & 1)], (int)counts[i * 2 + (seed & 1)] }).ToArray();
            foreach (var range in ranges) Transform12.Execute(context, range[0], range[1]);
            yield return new { kind = "legacyTransform12", seed, ranges, context = Convert.ToHexString(context).ToLowerInvariant() };
        }
        for (int seed = 0; seed < 258; seed++)
        {
            var source = Enumerable.Range(0, 28).Select(i => seed == 256 ? (byte)0 : seed == 257 ? (byte)255 : (byte)(seed + i * 17)).ToArray();
            var prepared = Enumerable.Repeat((byte)0xa5, 24).ToArray();
            BigIntOperations.Prepare(prepared, source);
            var finalized = Enumerable.Repeat((byte)0xa5, 28).ToArray(); BigIntOperations.Finalize(finalized, prepared.AsSpan(0, 20));
            var combined = source.ToArray(); BigIntOperations.PrepareFinalize(combined);
            var right = source.ToArray(); BigIntOperations.RotateRight30(right);
            var left = source.ToArray(); BigIntOperations.RotateLeft31(left);
            var other = source.Reverse().ToArray();
            var added = new byte[24]; BigIntAddition.Execute(added, source, other);
            var subtracted = new byte[24]; BigIntSubtraction.Execute(subtracted, source, other);
            var multiplied = new byte[24]; BigIntMultiplication.Execute(multiplied, source, other);
            var squared = new byte[24]; BigIntSquare.Execute(squared, source);
            yield return new { kind = "legacyBigInt", seed, prepared = Convert.ToHexString(prepared).ToLowerInvariant(), finalized = Convert.ToHexString(finalized).ToLowerInvariant(), combined = Convert.ToHexString(combined).ToLowerInvariant(), right = Convert.ToHexString(right).ToLowerInvariant(), left = Convert.ToHexString(left).ToLowerInvariant(), added = Convert.ToHexString(added).ToLowerInvariant(), subtracted = Convert.ToHexString(subtracted).ToLowerInvariant(), multiplied = Convert.ToHexString(multiplied).ToLowerInvariant(), squared = Convert.ToHexString(squared).ToLowerInvariant() };
        }
        for (int seed = 0; seed < 16; seed++)
        {
            var source = Enumerable.Range(0, 24).Select(i => (byte)(seed * 17 + i * 7)).ToArray();
            var preSeed = Enumerable.Repeat((byte)0xa5, 64).ToArray();
            var derived = Enumerable.Repeat((byte)0xa5, 52).ToArray();
            PreSeedTransform.Execute(preSeed, source); KeyDerivationTransform.Execute(derived, preSeed);
            var transformed = Enumerable.Repeat((byte)0xa5, 64).ToArray(); Transform13.Execute(transformed, preSeed);
            yield return new { kind = "legacyFamily0KeyDerivation", seed, preSeed = Convert.ToHexString(preSeed).ToLowerInvariant(), derived = Convert.ToHexString(derived).ToLowerInvariant(), transformed = Convert.ToHexString(transformed).ToLowerInvariant() };
        }
        for (int seed = 0; seed < 32; seed++)
        {
            var source = Enumerable.Range(0, 16).Select(i => (byte)(seed * 17 + i * 7)).ToArray();
            var key = Enumerable.Range(0, 16).Select(i => (byte)(seed ^ i * 23)).ToArray();
            var lookup = Enumerable.Repeat((byte)0xa5, 4100).ToArray();
            var checksum = Enumerable.Repeat((byte)0xa5, 20).ToArray();
            LutGenerator.Execute(lookup, source); ChecksumTransform.Execute(checksum, key, lookup);
            yield return new { kind = "legacyFamily0Checksum", seed, lookup = Convert.ToHexString(lookup).ToLowerInvariant(), checksum = Convert.ToHexString(checksum).ToLowerInvariant() };
        }
        foreach (var family in new[] { EPublicKeyFamily.S71500, EPublicKeyFamily.S71200, EPublicKeyFamily.PlcSim })
        foreach (int seed in new[] { 0, 1, 127, 255 })
        {
            var publicKey = Enumerable.Range(0, 64).Select(i => (byte)(seed + i * 7)).ToArray();
            var symmetricKey = Enumerable.Range(0, 24).Select(i => (byte)(seed ^ i * 3)).ToArray();
            var metadata = Enumerable.Repeat((byte)0xa5, 72).ToArray();
            var beefMetadata = Enumerable.Repeat((byte)0xa5, 72).ToArray();
            int offset = BlobMetadataWriter.WriteMetadata(metadata, publicKey, symmetricKey, family);
            BlobMetadataWriter.WriteSeedBeefMetadata(beefMetadata, publicKey, family, symmetricKey);
            yield return new { kind = "legacyBlobMetadata", family = (int)family, seed, offset,
                metadata = Convert.ToHexString(metadata).ToLowerInvariant(), beefMetadata = Convert.ToHexString(beefMetadata).ToLowerInvariant(),
                name = SiemensCsiKeyFlags.GetSiemensFamilyName(family) };
        }
        foreach (int seed in new[] { 0, 1, 127, 255 })
        foreach (int ivLength in new[] { 0, 16, 32, 48 })
        foreach (var chunks in new[] { new[] { 0 }, new[] { 1 }, new[] { 15 }, new[] { 16 }, new[] { 17 }, new[] { 63 }, new[] { 16, 32, 8 }, new[] { 1, 16 }, new[] { 15, 32 } })
        {
            var key = Enumerable.Range(0, 16).Select(i => (byte)(seed + i * 7)).ToArray();
            var iv = Enumerable.Range(0, ivLength).Select(i => (byte)(seed ^ i * 3)).ToArray();
            using var aes = new HarpoAesCtr(key); aes.Init(iv);
            var encrypted = new List<string>();
            for (int chunk = 0; chunk < chunks.Length; chunk++)
            {
                var input = Enumerable.Range(0, chunks[chunk]).Select(i => (byte)(seed + chunk * 13 + i)).ToArray();
                var output = Enumerable.Repeat((byte)0xa5, input.Length + 16).ToArray();
                aes.EncryptCtr(input, output);
                encrypted.Add(Convert.ToHexString(output).ToLowerInvariant());
            }
            var checksum = new byte[16]; aes.CalculateChecksum(checksum);
            yield return new { kind = "legacyAesCtr", seed, ivLength, chunks, encrypted, checksum = Convert.ToHexString(checksum).ToLowerInvariant() };
        }
        foreach (var seed in new[] { 0, 1, 127, 255 })
        {
            var key = Enumerable.Range(0, 24).Select(i => (byte)(seed + i)).ToArray();
            var data = Enumerable.Range(0, 137).Select(i => (byte)(seed ^ i)).ToArray();
            var digest = new byte[40]; HarpoPacketDigest.CalculateDigest(digest, data, key);
            var challenge = new byte[20]; KeyUtilities.DeriveChallengeEncryptionKey(challenge, key);
            var legitimation = new byte[30]; KeyUtilities.DeriveLegitimationChallengeKey(legitimation, key);
            var seedKey = new byte[50]; KeyUtilities.DeriveSeedEncryptionKeyAndIv(seedKey, data, data.AsSpan(32));
            yield return new { kind = "legacyCrypto", seed, digest = Convert.ToHexString(digest).ToLowerInvariant(),
                challenge = Convert.ToHexString(challenge).ToLowerInvariant(), legitimation = Convert.ToHexString(legitimation).ToLowerInvariant(), seedKey = Convert.ToHexString(seedKey).ToLowerInvariant() };
        }
        for (int seed = 0; seed < 256; seed++)
        {
            var challenge = Enumerable.Range(0, 20).Select(i => (byte)(seed + i * 17)).ToArray();
            var key = Enumerable.Range(0, 28).Select(i => (byte)(seed ^ i)).ToArray();
            var fingerprint = Enumerable.Repeat((byte)0xa5, 12).ToArray();
            HarpoFingerprint.FingerprintChallenge(fingerprint, challenge);
            var sessionKey = new byte[28]; KeyUtilities.DeriveSessionKey(sessionKey, key, challenge);
            yield return new { kind = "legacyFingerprint", seed, fingerprint = Convert.ToHexString(fingerprint).ToLowerInvariant(), sessionKey = Convert.ToHexString(sessionKey).ToLowerInvariant() };
        }
    }
    private static object SeedVector(byte seed)
    {
        var property = typeof(HarpoS7.Utilities.Extensions.SpanExtensions).GetProperty("StaticFillSequence", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!;
        property.SetValue(null, new byte[] { seed, (byte)(seed + 1) });
        try {
            var input = Enumerable.Range(0, 24).Select(i => (byte)(seed + i)).ToArray();
            var preSeed = new byte[60]; PreSeedTransform.Execute(preSeed, input);
            var destination = Enumerable.Repeat((byte)0xa5, 64).ToArray();
            SeedTransform.Execute(destination, Transform7Data.Data.Span[0xd8..], preSeed);
            return new { kind = "legacySeedTransform", seed, destination = Convert.ToHexString(destination).ToLowerInvariant() };
        } finally { property.SetValue(null, null); }
    }
    private static object AuthenticatorVector(int length)
    {
        var property = typeof(HarpoS7.Utilities.Extensions.SpanExtensions).GetProperty("StaticFillSequence", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!;
        property.SetValue(null, new byte[] { 0x33, 0x44, 0x55, 0x66 });
        try {
            var key1 = length == 0 ? Array.Empty<byte>() : Enumerable.Range(0, 24).Select(i => (byte)i).ToArray();
            var key2 = Enumerable.Range(0, length).Select(i => (byte)(255 - i)).ToArray();
            using var auth = new HarpoS7.Family0.Auth.RealPlcAuthenticator(key1, key2);
            var blob = Enumerable.Repeat((byte)0xa5, 256).ToArray();
            var challenge = Enumerable.Range(0, 20).Select(i => (byte)(i * 7)).ToArray();
            int offset = auth.WriteMetadata(blob, Transform7Data.Data.Span[0xd8..], EPublicKeyFamily.S71500);
            offset += auth.WriteSeed(blob.AsSpan(offset), Transform7Data.Data.Span[0xd8..]);
            offset += auth.EncryptFullBlocks(blob.AsSpan(offset), challenge);
            offset += auth.EncryptFinalBlock(blob.AsSpan(offset));
            var extracted = new byte[Math.Max(length, 24)]; auth.ExtractKey2(extracted);
            return new { kind = "legacyAuthenticator", length, offset, blob = Convert.ToHexString(blob).ToLowerInvariant(), extracted = Convert.ToHexString(extracted).ToLowerInvariant() };
        } finally { property.SetValue(null, null); }
    }
    private static object PlcSimSchemeVector(string password)
    {
        var property = typeof(HarpoS7.Utilities.Extensions.SpanExtensions).GetProperty("StaticFillSequence", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!;
        property.SetValue(null, new byte[] { 0x33, 0x44, 0x55, 0x66 });
        try {
            var publicKey = HarpoS7.Seed.SeedConsts.Seed1.ToArray().Take(64).ToArray();
            Array.Reverse(publicKey, 0, 32); Array.Reverse(publicKey, 32, 32);
            var blob = Enumerable.Repeat((byte)0xa5, 220).ToArray();
            var sessionKey = new byte[24];
            var challenge = Enumerable.Range(0, 20).Select(i => (byte)(i * 7)).ToArray();
            HarpoS7.Auth.LegacyAuthenticationScheme.Authenticate(blob, sessionKey, challenge, publicKey, EPublicKeyFamily.PlcSim);
            property.SetValue(null, new byte[] { 0x33, 0x44, 0x55, 0x66 });
            var legitimation = Enumerable.Repeat((byte)0xa5, 288).ToArray();
            HarpoS7.Auth.LegitimateScheme.SolveLegitimateChallengePlcSim(legitimation, challenge, publicKey, sessionKey, password);
            return new { kind = "legacyPlcSimScheme", password, publicKey = Convert.ToHexString(publicKey).ToLowerInvariant(), blob = Convert.ToHexString(blob).ToLowerInvariant(), sessionKey = Convert.ToHexString(sessionKey).ToLowerInvariant(), legitimation = Convert.ToHexString(legitimation).ToLowerInvariant() };
        } finally { property.SetValue(null, null); }
    }
    private static object SchemeVector(EPublicKeyFamily family, string password)
    {
        var property = typeof(HarpoS7.Utilities.Extensions.SpanExtensions).GetProperty("StaticFillSequence", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!;
        property.SetValue(null, new byte[] { 0x33, 0x44, 0x55, 0x66 });
        try {
            var blob = Enumerable.Repeat((byte)0xa5, 184).ToArray();
            var sessionKey = new byte[24];
            var challenge = Enumerable.Range(0, 20).Select(i => (byte)(i * 7)).ToArray();
            HarpoS7.Auth.LegacyAuthenticationScheme.AuthenticateRealPlc(blob, sessionKey, challenge, Transform7Data.Data.Span[0xd8..], family);
            property.SetValue(null, new byte[] { 0x33, 0x44, 0x55, 0x66 });
            var legitimation = Enumerable.Repeat((byte)0xa5, 252).ToArray();
            HarpoS7.Auth.LegitimateScheme.SolveLegitimateChallengeRealPlc(legitimation, challenge, Transform7Data.Data.Span[0xd8..], family, sessionKey, password);
            return new { kind = "legacyRealPlcScheme", family = (int)family, password, blob = Convert.ToHexString(blob).ToLowerInvariant(), sessionKey = Convert.ToHexString(sessionKey).ToLowerInvariant(), legitimation = Convert.ToHexString(legitimation).ToLowerInvariant() };
        } finally { property.SetValue(null, null); }
    }
}
