using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Alarming;

internal static class BlobEntryParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var root in new uint[] { 0, 1, 128, uint.MaxValue })
        foreach (var flags in new byte[] { 64, 192 })
        foreach (var mode in new[] { "default", "null", "empty", "bytes" })
        foreach (var preceding in new[] { false, true }) {
            byte[] bytes = mode is "default" or "null" ? null : mode == "empty" ? Array.Empty<byte>() : new byte[] { 1, 2 };
            var entry = mode == "default" ? new ValueBlobSparseArray.BlobEntry()
                : new ValueBlobSparseArray.BlobEntry { blobRootId = root, value = bytes };
            var source = new Dictionary<uint, ValueBlobSparseArray.BlobEntry>();
            if (preceding) source.Add(7, new ValueBlobSparseArray.BlobEntry { blobRootId = 1, value = new byte[] { 0xaa } });
            source.Add(128, entry);
            var output = new ValueBlobSparseArray(source, flags);
            entry.blobRootId = 55; source[128] = entry;
            if (bytes?.Length > 0) bytes[0] = 55;
            var retained = output.GetValue()[128];
            using var stream = new MemoryStream(); stream.WriteByte(99);
            int? length = null; Exception error = null;
            try { length = output.Serialize(stream); } catch (Exception failure) { error = failure; }
            yield return new { kind = "blobEntry", root, flags, mode, preceding,
                retainedRoot = retained.blobRootId, payloadNull = retained.value == null,
                payloadHex = retained.value == null ? null : Convert.ToHexString(retained.value).ToLowerInvariant(),
                samePayload = ReferenceEquals(retained.value, bytes), sameGetter = ReferenceEquals(output.GetValue(), output.GetValue()),
                length, serialized = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(),
                errorType = error?.GetType().Name, message = error?.Message, diagnostic = output.ToString() };
        }
    }

    internal static IEnumerable<object> GenerateDecode()
    {
        foreach (var fixedWidth in new[] { false, true })
        foreach (var shape in new byte[] { 0, 16, 32, 64 })
        foreach (var extra in new byte[] { 0, 128 })
        foreach (var root in new uint[] { 0, 1, 128, uint.MaxValue })
        foreach (var size in new uint[] { 0, 3, 0x80000000, uint.MaxValue })
        foreach (var tailLength in new[] { 0, 1, 3 })
        foreach (var duplicate in shape == 64 ? new[] { false, true } : new[] { false }) {
            using var stream = new MemoryStream();
            var flags = (byte)(shape | extra);
            void Count(uint n) { if (fixedWidth) S7p.EncodeUInt32(stream, n); else S7p.EncodeUInt32Vlq(stream, n); }
            if (fixedWidth) stream.WriteByte(0); stream.WriteByte(flags);
            if (fixedWidth) stream.WriteByte(0); stream.WriteByte(Datatype.Blob);
            if (shape is 16 or 32) Count(1);
            if (shape == 64) {
                Count(128); Count(1); Count(1); stream.WriteByte(0xaa);
                Count(duplicate ? 128u : 129u);
            }
            Count(root);
            if (root > 1 && shape != 64) { S7p.EncodeUInt64(stream, 0); stream.WriteByte(3); }
            Count(size); stream.Write(new byte[tailLength]);
            if (shape == 64) Count(0);
            var input = stream.ToArray(); stream.Position = 0;
            PValue output = null; Exception error = null;
            try { output = PValue.Deserialize(stream, fixedWidth); } catch (Exception failure) { error = failure; }
            byte[][] payloads = output switch {
                ValueBlob blob => new[] { blob.GetValue() },
                ValueBlobArray array => array.GetValue().Select(blob => blob.GetValue()).ToArray(),
                ValueBlobSparseArray sparse => sparse.GetValue().Values.Select(entry => entry.value).ToArray(),
                _ => null
            };
            using var encoded = new MemoryStream(); output?.Serialize(encoded);
            yield return new { kind = "blobLength", fixedWidth, shape, flags, root, size, tailLength, duplicate,
                hex = Convert.ToHexString(input).ToLowerInvariant(), position = stream.Position,
                errorType = error?.GetType().Name, message = error?.Message,
                payloads = payloads?.Select(bytes => new { hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    sharedEmpty = ReferenceEquals(bytes, Array.Empty<byte>()) }).ToArray(),
                encoded = output == null ? null : Convert.ToHexString(encoded.ToArray()).ToLowerInvariant(), diagnostic = output?.ToString() };
        }
    }

    internal static IEnumerable<object> GenerateConsumers()
    {
        foreach (var mode in new[] { "nullCollection", "default", "null", "empty", "bytes" })
        foreach (var operation in new[] { "GetFirstBlobBytes", "DecompressFirstBlob", "TryDecompressFirstBlob", "DecompressFirstSparseBlob", "ReadSparseStrings", "alarmTexts", "memoryStream", "decompress" }) {
            byte[] bytes = mode is "default" or "null" ? null : mode == "bytes" ? new byte[] { 1, 2, 3 } : Array.Empty<byte>();
            var entry = mode == "default" ? new ValueBlobSparseArray.BlobEntry() : new ValueBlobSparseArray.BlobEntry { value = bytes };
            var value = new ValueBlobSparseArray(mode == "nullCollection" ? null : new Dictionary<uint, ValueBlobSparseArray.BlobEntry> { { 0x04090002, entry } });
            object result = null; Exception error = null;
            try {
                if (operation == "alarmTexts") result = S7CommPlusAlarmTexts.FromNotificationBlobAllLanguages(value).Count;
                else if (operation == "memoryStream") { using var input = new MemoryStream(bytes); result = input.Length; }
                else if (operation == "decompress") result = new BlobDecompressor().decompress(bytes, 4);
                else result = typeof(S7CommPlusMetadataService).GetMethod(operation, BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, new object[] { value });
            } catch (Exception failure) { error = failure is TargetInvocationException invocation ? invocation.InnerException : failure; }
            bool? sharedEmpty = result is byte[] data ? ReferenceEquals(data, Array.Empty<byte>()) : null;
            if (result is byte[] buffer) result = Convert.ToHexString(buffer).ToLowerInvariant();
            if (result is Dictionary<uint, string> dictionary) result = dictionary.Count;
            yield return new { kind = "blobEntryConsumer", mode, operation, result, sharedEmpty,
                errorType = error?.GetType().Name, message = error?.Message, parameter = (error as ArgumentException)?.ParamName };
        }
        foreach (var size in new[] { -1, 0, 1, 4, 5 })
        foreach (var offset in new[] { -1, 0, 4, 5 }) {
            if (size >= 0 && offset >= 0 && offset < size) continue;
            Exception error = null;
            try { new BlobDecompressor().decompress(size < 0 ? null : new byte[size], offset); }
            catch (Exception failure) { error = failure; }
            yield return new { kind = "blobArgument", size, offset, errorType = error?.GetType().Name,
                message = error?.Message, parameter = (error as ArgumentException)?.ParamName };
        }
    }
}
