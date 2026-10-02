// Native UTF7Encoding counterpart for the driver's Framework string-encoding API.
export class Utf7Encoding {
  getBytes(value: string): Buffer {
    let output = '', shifted = '';
    const flush = () => {
      if (shifted.length === 0) return;
      output += '+' + Buffer.from(shifted, 'utf16le').swap16().toString('base64').replace(/=+$/, '') + '-';
      shifted = '';
    };
    for (let i = 0; i < value.length; i++) {
      const character = value[i];
      if (/^[A-Za-z0-9'(),\-./:? \t\r\n]$/.test(character)) { flush(); output += character; }
      else if (character === '+' && shifted.length === 0) output += '+-';
      else shifted += character;
    }
    flush(); return Buffer.from(output, 'ascii');
  }

  getString(value: Uint8Array): string {
    let output = '', bits = 0, bitCount = -1, firstByte = false;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    for (const byte of value) {
      if (bitCount < 0) {
        if (byte === 43) { bitCount = 0; bits = 0; firstByte = true; }
        else output += String.fromCharCode(byte);
        continue;
      }
      const digit = byte < 128 ? alphabet.indexOf(String.fromCharCode(byte)) : -1;
      if (digit >= 0) {
        firstByte = false; bits = (bits << 6) | digit; bitCount += 6;
        if (bitCount >= 16) { bitCount -= 16; output += String.fromCharCode((bits >>> bitCount) & 0xffff); }
      } else {
        bitCount = -1;
        if (byte === 45) { if (firstByte) output += '+'; }
        else if (byte !== 0) output += String.fromCharCode(byte);
      }
    }
    return output;
  }
}
