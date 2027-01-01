using S7CommPlusDriver;

internal static class BlobDecodeParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var fixedWidth in new[] { false, true })
        {
            byte[] Count(uint value)
            {
                using var output = new MemoryStream();
                if (fixedWidth) S7p.EncodeUInt32(output, value);
                else S7p.EncodeUInt32Vlq(output, value);
                return output.ToArray();
            }
            byte[] Join(params byte[][] parts) => parts.SelectMany(part => part).ToArray();
            byte[] Blob(uint root, byte type, byte[] payload) => Join(Count(root),
                root > 1 ? Join(new byte[8], new[] { type }) : Array.Empty<byte>(),
                Count((uint)payload.Length), payload);
            var plain = Blob(1, 0, new byte[] { 0x11, 0x22, 0x33 });
            var typed = Blob(2, 2, new byte[] { 0xaa, 0xbb });
            var frames = new[]
            {
                ("plain", (byte)0, plain),
                ("empty", (byte)0, Blob(0, 0, Array.Empty<byte>())),
                ("typed2", (byte)0, typed),
                ("typed3", (byte)0, Blob(3, 3, new byte[] { 0x44 })),
                ("unsupported", (byte)0, Blob(2, 0xff, Array.Empty<byte>())),
                ("array", (byte)0x20, Join(Count(2), plain, typed)),
                ("emptyArray", (byte)0x20, Count(0)),
                ("sparse", (byte)0x40, Join(Count(1), Count(3), Count(3), new byte[] { 0x11, 0x22, 0x33 }, Count(0))),
                ("duplicate", (byte)0x40, Join(Count(1), Count(1), Count(0), Count(1), Count(1), Count(2), new byte[] { 0xaa, 0xbb }, Count(0)))
            }.ToList();
            var alarm = fixedWidth ? Blob(0x02000007, 0x83, Convert.FromHexString("00067932"))
                : Convert.FromHexString("90808007000000000000000081030400067932");
            frames.Add(("alarm", 0, alarm));
            frames.Add(("sparseAlarm", 0x40, Join(Count(1), alarm, Count(0))));
            frames.Add(("members", 0, Join(Count(2), new byte[9], Count(5),
                fixedWidth ? new byte[] { 0, 0, 0, Datatype.Blob } : new byte[] { 0, Datatype.Blob },
                plain, Count(0), new byte[] { 0xa3 })));
            foreach (var flags in new byte[] { 0x30, 0x50, 0x60, 0x70, 0xb0, 0xd0, 0xe0, 0xf0 })
                frames.Add(("conflicting", flags, Count(0)));
            frames.Add(("impossibleCount", 0xa0, Join(Count(uint.MaxValue), Count(0), Count(0))));
            foreach (var root in new uint[] { 2, 3, 128, uint.MaxValue })
            foreach (var type in new byte[] { 0, 1, 4, 0x7f, 0xff })
                frames.Add(($"unsupported-{root}-{type}", (byte)0, Blob(root, type, Array.Empty<byte>())));
            foreach (var key in new uint[] { 1, 128, uint.MaxValue })
            foreach (var flags in new byte[] { 0x40, 0xc0 })
                frames.Add(($"duplicate-{key}-{flags}", flags, Join(Count(key), Count(1), Count(1), new byte[] { 0x11 },
                    Count(key), Count(3), Count(2), new byte[] { 0xaa, 0xbb }, Count(0))));
            foreach (var (name, flags, payload) in frames)
            foreach (var length in Enumerable.Range(0, payload.Length + 1))
            {
                var header = fixedWidth ? new byte[] { 0, flags, 0, Datatype.Blob } : new byte[] { flags, Datatype.Blob };
                var bytes = Join(header, payload.Take(length).ToArray());
                using var input = new MemoryStream(bytes);
                string encoded = null, diagnostic = null, message = null, errorType = null;
                var rejected = false; bool? hasBlobType = null; uint? blobType = null;
                try
                {
                    var value = PValue.Deserialize(input, fixedWidth);
                    diagnostic = value.ToString();
                    if (value is ValueBlob blob) { hasBlobType = blob.HasBlobType; blobType = blob.BlobType; }
                    using var output = new MemoryStream(); value.Serialize(output);
                    encoded = Convert.ToHexString(output.ToArray()).ToLowerInvariant();
                }
                catch (Exception error) { rejected = true; message = error.Message; errorType = error.GetType().Name; }
                yield return new { kind = "blobDecode", name, fixedWidth, flags, hex = Convert.ToHexString(bytes).ToLowerInvariant(),
                    encoded, diagnostic, rejected, message, errorType, hasBlobType, blobType, position = input.Position };
            }
        }
    }
}
