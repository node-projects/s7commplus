// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
dst[0x1e] = (((locals[59] ^ 0x99fa0cf5) & 0xfeedf73f ^ locals[18] & 0x45135acb) & locals[97] ^
                     (locals[21] & 0xfeedf73f ^ locals[39] & 0xbbfeadf4 ^ 0xa713f224) & locals[18] ^
                     (locals[91] ^ 0x99fa0cf4) & locals[39] & 0xfeedf73f ^ 0x21fe6dd8) & locals[128] ^
                    ((locals[91] ^ 0x84055be4) & locals[39] ^ 0xfafaec37) & locals[97] ^
                    (locals[97] ^ locals[39] & 0xbbfeadf4 ^ 0x59fe051b) & locals[18] & locals[21] ^
                    (locals[91] ^ 0x5f01da0b) & locals[39] ^ 0x1e65e625;
dst[0x1f] = ((locals[21] & 0xffdfffe0 ^ locals[39] & 0x67b7d3ff ^ 0x49f37c4) & locals[18] ^
                     locals[39] & 0x6706d3c0 ^ 0x7da957ff) & locals[128] ^
                    ((locals[91] ^ 0x42e37fb) & locals[39] ^ 0xe7dfdfc7) & locals[97] ^
                    (locals[97] ^ locals[39] & 0x67b7d3ff ^ 0xfb40c824) & locals[18] & locals[21] ^
                    (locals[91] ^ 0x9e58bfc3) & locals[39] ^ 0x6a57c73d;
dst[0x20] = ((locals[59] ^ 0x11280a ^ locals[18] & 0xbe8e91b0) & locals[97] ^
                     (locals[21] & 0x43736edf ^ locals[39] & 0xfdfdff6f ^ 0x7de2dd1b) & locals[18] ^
                     (locals[91] ^ 0x11280b) & locals[39] ^ 0xffce93b8) & locals[128] ^
                    (locals[39] & 0x800e0a7f ^ 0xd977ec3b) & locals[97] ^
                    (locals[39] & 0xfdfdff6f ^ 0x3e91b3c4) & locals[18] & locals[21] ^ (locals[91] ^ 0xa6b775fc) & locals[39]
                    ^ 0x6fa144d4;
locals[41] = locals[16] ^ locals[75];
locals[23] = locals[111] ^ locals[60];
locals[3] = ~locals[20] & locals[75];
locals[42] = (~locals[60] ^ locals[75]) & locals[16];
locals[119] = locals[60] ^ locals[3];
dst[0x21] = (((locals[75] ^ 0x4c054955) & 0xff7fdb7f ^ locals[16] & 0x5d9d7fdd) & locals[111] ^
                     (locals[23] & 0xff7fdb7f ^ locals[41] & 0x5d9d7fdd ^ 0x29fda399) & locals[20] ^
                     (locals[75] & 0xff7fdb7f ^ 0x11983688) & locals[60] ^ locals[42] & 0x5d9d7fdd ^
                     locals[75] & 0x7460dc44 ^ 0xabe7f963) & locals[77] ^
                    (locals[60] & 0x38659511 ^ locals[3] & 0x5d9d7fdd ^ 0x821a5afa) & locals[16] ^
                    (locals[16] & 0x65f8eacc ^ locals[119] & 0xff7fdb7f ^ 0xfc9fa7af) & locals[111] ^
                    (locals[3] & 0xff7fdb7f ^ 0x7780a094) & locals[60] ^ locals[3] & 0x7460dc44 ^ 0x39e9fdd8;
dst[0x22] = (((locals[75] ^ 0x2f2a42a) & 0xdaf2beaf ^ locals[16] & 0xa7ffe5ff) & locals[111] ^
                     (locals[41] & 0xa7ffe5ff ^ locals[23] & 0xdaf2beaf ^ 0x3b0ee196) & locals[20] ^
                     (locals[75] & 0xdaf2beaf ^ 0xa50d41d5) & locals[60] ^ locals[42] & 0xa7ffe5ff ^
                     locals[75] & 0x9cf10469 ^ 0xde99de99) & locals[77] ^
                    (locals[16] & 0x39fc45bc ^ locals[119] & 0xdaf2beaf ^ 0x6f6dd174) & locals[111] ^
                    (locals[60] & 0x9e03a043 ^ locals[3] & 0xa7ffe5ff ^ 0xe5973f0f) & locals[16] ^
                    (locals[3] & 0xdaf2beaf ^ 0x296e6bb2) & locals[60] ^ locals[3] & 0x9cf10469 ^ 0xdfad666d;
dst[0x23] = ((locals[41] & 0xffffffb7 ^ locals[23] & 0xf7eff7d8 ^ 0xfcf05c61) & locals[20] ^
                     ((locals[16] ^ 0xb10812c8) & 0xffffffb7 ^ locals[75] & 0xf7eff7d8) & locals[111] ^
                     (locals[75] & 0xf7eff7d8 ^ 0x4ef7ed37) & locals[60] ^ locals[75] & 0x30fa3d6 ^
                     locals[42] & 0xffffffb7 ^ 0x601e8f4c) & locals[77] ^
                    (locals[60] & 0xb207b156 ^ locals[3] & 0xffffffb7 ^ 0x9ceed32d) & locals[16] ^
                    (locals[16] & 0x4df84ee1 ^ locals[119] & 0xf7eff7d8 ^ 0x2ff168f7) & locals[111] ^
                    (locals[3] & 0xf7eff7d8 ^ 0xdb113cf9) & locals[60] ^ locals[3] & 0x30fa3d6 ^ 0xed90a085;
  }
}
