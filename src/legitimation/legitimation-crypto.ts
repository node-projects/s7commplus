// Port of Legitimation/LegitimationCrypto.cs. LGPL-3.0-or-later.
import { createHash, createCipheriv } from 'node:crypto';
export class LegitimationCrypto {
  static sha256(data: Uint8Array): Buffer { return createHash('sha256').update(data).digest(); }
  static encryptAesCbc(plainBytes: Uint8Array, key: Uint8Array, iv: Uint8Array): Buffer {
    if (![16, 24, 32].includes(key.length)) throw new RangeError('Invalid AES key length');
    const encryptor = createCipheriv(`aes-${key.length * 8}-cbc`, key, iv);
    return Buffer.concat([encryptor.update(plainBytes), encryptor.final()]);
  }
}
