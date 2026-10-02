// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[28] = src[0xf];
locals[89] = src[0x10];
locals[104] = src[0x11];
locals[11] = ((locals[104] & 0xd552b02d ^ 0x2d5a9846) & locals[89] ^ (locals[104] ^ 0xdffdd46) & 0x7fffdd6e) &
         locals[28] ^ (locals[104] & 0x7bf1fffc ^ 0x8f1a2a57) & locals[89] ^ locals[104] & 0xd556b2bf ^ 0x7ae9dde8;
locals[27] = src[4];
locals[47] = src[5];
locals[1] = (locals[27] ^ locals[47]) >>> 0x1f;
locals[12] = ~locals[1];
locals[74] = src[3];
locals[2] = locals[74] >>> 0x1f;
locals[92] = locals[47] >>> 0x1f;
locals[62] = ~(locals[27] >>> 0x1f);
locals[105] = src[0xd];
locals[48] = src[0xe];
locals[61] = src[0xc];
locals[75] = locals[105] >>> 0x1f;
locals[13] = locals[48] >>> 0x1f;
locals[78] = locals[92] & locals[62] ^ locals[2] & locals[12];
locals[8] = src[2];
locals[14] = ~(locals[89] & 0xd442b2ab) ^ locals[104] & 0x85162217;
locals[9] = src[0];
locals[63] = ((~(locals[92] & locals[62]) ^ locals[2] & locals[12]) & locals[75] ^ ~(~locals[13] & locals[92] & locals[62]) ^
                  ~locals[13] & locals[2] & locals[12]) & locals[61] >>> 0x1f ^ ~(~locals[75] & locals[13]) & locals[78];
locals[10] = src[1];
locals[15] = ((locals[8] & 0xdeeefaaf ^ 0xa15175dc) & locals[10] ^ locals[8] & 0xdeeefa81 ^ 0xa15070d0) & locals[9] ^
                 (locals[8] & 0xb793a55a ^ 0x70220466) & locals[10] ^ locals[8] & 0x9683a508 ^ 0x8ecdfac1;
locals[58] = src[7];
locals[59] = src[8];
locals[60] = src[6];
locals[16] = (locals[59] & 0xd3bf9bd7 ^ locals[58] & 0xdb18e7fd ^ 0xd01ab6da) & locals[60] ^
                 (locals[59] & 0x1bbffd3b ^ 0xd8bd0bd0) & locals[58];
locals[3] = locals[59] & 0x8a6d926 ^ locals[16];
locals[17] = (locals[59] & 0xe7bf1947 ^ locals[58] & 0xe3582145 ^ 0xc41a3042) & locals[60] ^
                 (locals[59] & 0x27ff3903 ^ 0xc0fd0940) & locals[58] ^ locals[59] & 0xe61906;
locals[18] = (locals[59] & 0xf7011ac1 ^ locals[58] & 0xfb4026c1 ^ 0xd40036c0) & locals[60];
locals[29] = (locals[58] & 0x3850c7bd ^ locals[59] & 0x34b79b97 ^ 0x1412969a) & locals[60] ^
                 (locals[59] & 0x3cf7dd3b ^ 0x18f50b90) & locals[58] ^ locals[59] & 0x8e6d926;
locals[19] = (locals[59] & 0x3f413c01 ^ 0xd8410ac0) & locals[58];
locals[64] = (locals[59] & 0xe2041956 ^ locals[58] & 0xea402154 ^ 0xc0003052) & locals[60];
locals[76] = (locals[59] & 0x2a443912 ^ 0xc8440950) & locals[58];
locals[93] = ((locals[58] & 0xda0027c5 ^ locals[59] & 0xd6a21bc5 ^ 0xd40236c0) & locals[60] ^
                  (locals[59] & 0x1ea23d01 ^ 0xd8a00bc0) & locals[58] ^ locals[59] & 0x8a21904 ^ 0x180021c4) & locals[47];
locals[20] = (((locals[3] ^ 0x181ca1de) & locals[27] ^ (locals[17] ^ 0x1c2146) & locals[47] ^ locals[59] & 0x8401800 ^
                   locals[19] ^ locals[18] ^ 0xc3bfdf3f) & locals[74] ^
                  (locals[59] & 0xe41f9211 ^ locals[58] & 0xe0588611 ^ 0xc41a9610) & locals[60] ^
                  ((locals[29] ^ 0x1814819e) & locals[47] ^ locals[59] & 0x8441906 ^ locals[76] ^ locals[64] ^ 0xf35cc6ab) &
                  locals[27] ^ (locals[59] & 0x245f9411 ^ 0xc05d0210) & locals[58] ^ locals[59] & 0x469000 ^ locals[93]) * 2 ^
                 0xffc6ffdf;
locals[30] = locals[58] >>> 0x1f;
locals[88] = src[9];
locals[90] = src[0xb];
locals[4] = src[6] >>> 0x1f;
locals[5] = locals[59] >>> 0x1f;
locals[91] = src[10];
locals[21] = locals[91] >>> 0x1f;
locals[6] = locals[88] >>> 0x1f;
locals[7] = ~locals[6];
locals[77] = locals[90] >>> 0x1f;
locals[49] = (((locals[47] & 0xfbeffefa ^ locals[3] ^ 0x29ffa64b) & locals[27] ^ (locals[17] ^ 0x190127c4) & locals[47] ^
                   locals[59] & 0x8401800 ^ locals[19] ^ locals[18] ^ 0x31e8810) & locals[74] ^
                  (locals[59] & 0x13a009c6 ^ locals[58] & 0x1b0061ec ^ 0x100020ca) & locals[60] ^
                  ((locals[29] ^ 0xfa4461e6) & locals[47] ^ locals[59] & 0x8441906 ^ locals[76] ^ locals[64] ^ 0x21c8613) &
                  locals[27] ^ (locals[59] & 0x1ba0692a ^ 0x18a009c0) & locals[58] ^ locals[59] & 0x8a04926 ^ locals[93]) * 2
                 ^ 0x3000439d;
locals[18] = ~locals[30];
locals[19] = ~locals[5];
locals[3] = (~((locals[88] ^ locals[60]) >>> 0x1f) & locals[77] ^ ~((locals[88] ^ locals[58]) >>> 0x1f) & locals[4] ^
                 locals[30] & locals[19] ^ locals[5]) & locals[21] ^
                (~locals[4] & locals[7] & locals[77] ^ ~(locals[18] & locals[5] & locals[4])) & 1;
locals[29] = locals[47] & 0xdea23fc5;
locals[64] = ((((locals[59] & 0xf7bf9bd7 ^ locals[58]) * 2 ^ 0xa97f7db5) & locals[60] * 2 ^
                   (locals[59] & 0x840c124) * 2) & 0xf6b1cffa ^
                  ((locals[59] & 0x3b58e539 ^ 0xd85803d0) & locals[58] ^ locals[47] & 0xdea73fc7 ^ 0xf8443fcf) * 2) &
                 locals[27] * 2 ^
                 (((locals[47] & 0xfbeffefa ^ 0xea5cf86a) & locals[27] ^ locals[47] & 0xfee23fc5 ^ locals[59] & 0x8a6d926
                   ^ locals[16] ^ 0xfc4337cf) & locals[74] ^ locals[29]) * 2 ^ 0x3740d3dd;
locals[16] = (locals[48] ^ locals[105]) >>> 0x1f;
locals[76] = ((locals[104] & 0xd552b02d ^ 0x944282a9) & locals[28] ^ locals[104] & 0x9516120b ^ 0xc40202a3) &
         locals[89] ^ (locals[28] & 0x2214 ^ 0x1140014) & locals[104];
locals[75] = ((~(locals[16] & locals[62]) & 1 ^ locals[27] >>> 0x1f) & locals[92] ^
                  (~(locals[16] & locals[12]) & 1 ^ locals[1]) & locals[2] ^ 1) & locals[61] >>> 0x1f ^
                 ~locals[75] & locals[78] & locals[13] ^ locals[75] ^ 0xfffffffe;
locals[17] = (((locals[48] & 0xc2774668 ^ 0x2d09a933) & locals[61] ^ locals[48] & 0xd892b309 ^ 0x150d1812) &
         locals[105] ^ (locals[61] & 0xfe791ef7 ^ 0xf090f3c0) & locals[48]) * 2 ^ 0xd5c1cf83;
locals[93] = (locals[61] ^ locals[105]) >>> 0x1f & (locals[78] ^ locals[13]) ^ ~locals[48] >>> 0x1f;
locals[78] = ~(locals[7] & locals[77]);
locals[31] = ~(((locals[18] & locals[4] ^ locals[30] & locals[19] ^ (locals[88] ^ locals[59]) >>> 0x1f) & locals[77] ^
                    ~(locals[18] & locals[6]) & locals[4] ^ locals[18] & locals[6] & locals[19]) & locals[21]) ^
                 (locals[19] ^ locals[7] & locals[77]) & locals[18] & locals[4] ^ locals[30] & locals[19] & locals[78] ^ locals[5] & locals[78];
locals[92] = locals[48] & 0xf4991a36;
locals[13] = (((locals[48] & 0x1112b18c ^ 0x2a80a181) & locals[105] ^ locals[48] & 0xfe781e13 ^ 0x1116f1c8) &
         locals[61] ^ (locals[48] & 0xd9f21609 ^ 0xd7edbf12) & locals[105] ^ locals[92]) * 2 ^ 0xd5c1cf83;
locals[22] = ~((locals[8] ^ 0xfffffffb) & ~locals[10] & locals[9]) & 0x2e ^ locals[10] & 0xdeeefa81;
locals[78] = (locals[60] ^ locals[59]) >>> 0x1f;
locals[1] = ~locals[78];
locals[79] = ~((((~(locals[7] & locals[78]) ^ locals[21] & locals[1]) & 1 ^ locals[6]) & locals[30] ^
                    ~((locals[91] ^ locals[88]) >>> 0x1f) & locals[5]) & locals[77]) ^
                 ((locals[30] & locals[1] ^ locals[5]) & locals[6] ^ 1) & locals[21] ^ ~(locals[18] & locals[5]) & locals[4];
locals[65] = (((locals[8] ^ 0x5c8e3a00) & locals[9] ^ locals[8] & 0x4c665281) & 0xdeeefa81 ^ 0x42cac8af) & locals[10]
                 ^ locals[8] & 8;
locals[18] = locals[64] ^ locals[63];
locals[21] = ~locals[64];
locals[50] = ~(((locals[93] ^ locals[64]) & locals[63] ^ ~locals[93] & locals[64]) & locals[75]) ^
                 (locals[18] & locals[49] ^ locals[21] & locals[63]) & locals[20];
locals[7] = (locals[22] ^ locals[15]) & locals[65];
locals[1] = locals[11] * 2;
locals[66] = ~locals[65] ^ locals[15];
locals[2] = locals[65] * 2;
locals[5] = ~(locals[22] * 2);
locals[78] = (((locals[76] ^ locals[15]) & locals[22]) * 2 ^ ~(locals[76] * 2)) & locals[1] ^ locals[2] & ~locals[1] & locals[5] ^
                 ((locals[22] ^ locals[11]) & locals[76] & locals[14]) * 2;
locals[16] = (~locals[93] ^ locals[63]) & locals[75];
locals[30] = (locals[21] ^ locals[49]) & locals[20] ^ ~locals[16];
locals[32] = (locals[14] ^ locals[11]) & locals[76];
locals[6] = ~(locals[32] * 2);
locals[51] = (~((locals[2] & locals[5] ^ ~locals[1]) & (locals[76] & locals[14]) * 2) ^ (locals[22] & locals[15]) * 2 & locals[6]) &
         0xfffffffe ^ ~((locals[65] & locals[76]) * 2) & locals[5] & locals[1];
locals[1] = (((locals[48] & 0xc2774668 ^ 0x69b089a) & locals[105] ^ locals[48] & 0x51e08de ^ 0x4090836) & locals[61] ^
                 (locals[48] & 0x16044e4 ^ 0x150d1812) & locals[105] ^ locals[48] & 0xe104) * 2;
locals[77] = ~locals[31];
locals[12] = locals[77] ^ locals[3];
locals[80] = locals[77] & locals[3];
locals[52] = (~((locals[79] ^ locals[13]) & locals[17]) ^ locals[12] & locals[79] ^ locals[80]) & locals[1] ^
                 (~(~locals[13] & locals[17]) ^ ~locals[3] & locals[31]) & locals[79] ^ locals[17];
locals[4] = (locals[31] ^ locals[3]) & locals[79];
locals[19] = (locals[13] & locals[17] ^ locals[4] ^ locals[80]) & locals[1] ^ (~locals[4] ^ locals[80] ^ locals[13]) & locals[17] ^ locals[79];
locals[23] = ~locals[15] & locals[65] & locals[22];
locals[24] = ~locals[23];
locals[62] = ~(~(locals[15] * 2) & locals[32] * 2) & locals[22] * 2 ^ locals[6] & locals[2] & locals[5] ^ locals[11] * 2;
locals[6] = locals[24] & locals[66] ^ locals[7];
locals[5] = locals[6] >>> 0x1f;
locals[53] = ~(locals[24] >>> 0x1f) ^ locals[7] >>> 0x1f;
locals[94] = ~(~(locals[66] >>> 0x1f) & locals[24] >>> 0x1f) & locals[7] >>> 0x1f ^ locals[66] >>> 0x1f;
locals[77] = ((locals[1] ^ locals[13] ^ locals[31] ^ locals[3]) & locals[79] ^ locals[80]) & locals[17] ^
                 (~(locals[77] & locals[79]) ^ locals[31]) & locals[3] ^ locals[1] ^ locals[79];
locals[4] = (locals[64] ^ locals[20]) & locals[49];
locals[1] = ((~locals[5] ^ locals[64]) & locals[20] ^ locals[4]) & locals[53] ^ ~((locals[53] ^ locals[20]) & locals[5]) & locals[94] ^
                (locals[21] & locals[49] ^ locals[5] ^ locals[64]) & locals[20];
locals[2] = ~(~(locals[7] * 2) & locals[24] * 2) & locals[66] * 2 ^ (locals[24] & locals[7]) * 2;
locals[4] = locals[64] & locals[20] ^ ~locals[4];
  }
}
