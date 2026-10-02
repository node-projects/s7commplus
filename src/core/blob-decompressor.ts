// Port of Core/BlobDecompressor.cs. Copyright Thomas Wiens. LGPL-3.0-or-later.
import { constants, inflateSync } from 'node:zlib';
import { blobDictionaries } from './blob-dictionaries.js';
export class BlobDecompressor {
  decompress(compressedBlob: Uint8Array | null, startoffset: number): string {
    if (compressedBlob == null) throw Object.assign(new TypeError("Value cannot be null. (Parameter 'compressed_blob')"), { name: 'ArgumentNullException', paramName: 'compressed_blob' });
    if (!Number.isInteger(startoffset) || startoffset < 0 || startoffset >= compressedBlob.length) throw Object.assign(new RangeError("Specified argument was out of the range of valid values. (Parameter 'startoffset')"), { name: 'ArgumentOutOfRangeException', paramName: 'startoffset' });
    const input = Buffer.from(compressedBlob.buffer, compressedBlob.byteOffset + startoffset, compressedBlob.length - startoffset);
    const dictionary = input.length >= 6 && (input[1] & 0x20) !== 0 ? blobDictionaries.get(input.readUInt32BE(2)) : undefined;
    try { return inflateSync(input, { dictionary }).toString('utf8'); }
    catch (error) {
      // C# accepts truncated streams only when inflate has produced bytes.
      if ((error as NodeJS.ErrnoException).code !== 'Z_BUF_ERROR') throw error;
      const output = inflateSync(input, { dictionary, finishFlush: constants.Z_SYNC_FLUSH });
      if (output.length === 0) throw error;
      return output.toString('utf8');
    }
  }
}
