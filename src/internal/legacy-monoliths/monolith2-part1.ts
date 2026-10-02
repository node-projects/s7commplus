// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[49] = src[0xc];
locals[92] = src[0xe];
locals[108] = src[0xd];
locals[20] = (((locals[92] & 0xcf6fef7f ^ 0xedfaaf1b) & locals[108] ^ locals[92] & 0xd60dfbf6 ^ 0x1106f1c8) &
               locals[49] ^ (locals[92] & 0x389250a9 ^ 0x292a128) & locals[108] ^ locals[92] & 0xf59b1afe) * 2;
locals[33] = src[9];
locals[47] = src[0xb];
locals[1] = locals[33] ^ locals[47];
locals[34] = (((locals[92] & 0xe9ea91b ^ 0x3a071029) & locals[108] ^ locals[92] & 0xff6eff1b ^ 0x409e9f6) & locals[49]
                  ^ (locals[92] & 0xed7b4ebb ^ 0xebe0a781) & locals[108] ^ locals[92] & 0x30101004) * 2 ^ 0xd5c1cf83;
locals[50] = ~(locals[33] >>> 0x1f);
locals[6] = src[0xc];
locals[74] = locals[108] ^ src[0xe];
locals[48] = src[10];
locals[9] = locals[108] >>> 0x1f;
locals[35] = src[0xe] >>> 0x1f;
locals[36] = locals[35] & ~locals[9];
locals[65] = locals[47] >>> 0x1f;
locals[51] = locals[48] >>> 0x1f;
locals[10] = ~((((locals[6] & locals[74]) >>> 0x1f & ~(locals[1] >>> 0x1f) ^ ~locals[36] & locals[65] ^ locals[50]) & 1 ^
                    locals[50] & locals[35] & ~locals[9]) & locals[51]) ^
                 (~((locals[6] & locals[74]) >>> 0x1f) ^ locals[36]) & locals[50] & locals[65] ^ locals[9];
locals[74] = (((locals[92] & 0xc1f14664 ^ 0xd76cbf12) & locals[108] ^ locals[92] & 0x260de9f6 ^ 0xee680e17) &
               locals[49] ^ (locals[92] & 0x14895856 ^ 0x3e9fb9bb) & locals[108] ^ locals[92] & 0x38705405) * 2;
locals[7] = src[2];
locals[8] = src[1];
locals[46] = src[0];
locals[11] = ((~(locals[7] & 0x8260f0a9) & locals[8] ^ 0xa370f0ff) & 0xfddf7ffe ^ locals[7] & 0xdeeefa89) & locals[46]
                 ^ (locals[7] & 0xdaa5a709 ^ 0x92e8fcef) & locals[8] ^ locals[7] & 0x9683a508;
locals[12] = locals[11] ^ 0x71320510;
locals[13] = ((locals[7] & 0x80407080 ^ 0x3026) & locals[8] ^ (locals[7] ^ 0xfffffffb) & 0x2e) & locals[46] ^
                 (locals[7] & 0x215050da ^ 0xa0003026) & locals[8] ^ ~(locals[7] & 8) & 0x2e;
locals[14] = locals[51] & ~(locals[1] >>> 0x1f);
locals[75] = ~(locals[6] >>> 0x1f);
locals[36] = locals[75] & locals[35];
locals[37] = locals[50] & locals[65];
locals[93] = (~locals[14] ^ locals[37] ^ locals[36]) & locals[9] ^ locals[36] ^ 0xfffffffe;
locals[32] = src[5];
locals[63] = src[4];
locals[64] = src[3];
locals[44] = (((locals[32] & 0xf6ffffef ^ 0xd31cfeeb) & locals[63] ^ locals[32] & 0x10081e91 ^ 0x2557c03a) &
                        locals[64] ^ (locals[32] & 0x14bfdfaf ^ 0x111cdeab) & locals[63] ^ locals[32] & 0x3efea9d4 ^ 0xe45f9611)
                 * 2;
locals[36] = ((locals[7] ^ 0x3000) & locals[8] & 0x80407080 ^ 0x26) & locals[46] ^
                 (locals[7] & 0x215050d0 ^ 0x15040fa) & locals[8];
locals[14] = locals[37] ^ locals[14];
locals[31] = (((locals[32] & 0x3c491e81 ^ 0x8a30114) & locals[63] ^ locals[32] & 0x24eb1915 ^ 0x3d5e8890) & locals[64]
                  ^ (locals[63] & 0x24ea0114 ^ 0xde027eeb) & locals[32]) << 1;
locals[94] = (~((~locals[35] ^ locals[14]) & locals[6] >>> 0x1f) & 1 ^ locals[14] & locals[35]) & locals[9] ^
                 ((locals[50] ^ locals[65]) & locals[51] ^ locals[37]) & locals[75] & locals[35] ^ 0xfffffffe;
locals[50] = src[6];
locals[51] = src[8];
locals[65] = src[7];
locals[76] = locals[51] & 0x3ffffd3b;
locals[15] = (locals[50] & 0xfb58e7fd ^ locals[76] ^ 0xd8fd0bd0) & locals[65];
locals[35] = (locals[50] & 0xf7bf9bd7 ^ 0x8e6d926) & locals[51];
locals[38] = locals[35] ^ locals[15];
locals[37] = locals[13] & 0xd8fd0bd0 ^ locals[38];
locals[66] = ~(locals[13] * 2);
locals[39] = (((((locals[11] ^ 0x56309517) & locals[13]) * 2 ^ 0xb8b0cdf1) & locals[51] * 2 ^
                   (locals[13] & 0xd85866f8) * 2) & 0xef7f37ae ^
                  ((((locals[11] ^ 0x5232e13d) & locals[13] ^ 0xa408) & 0xfb58e7fd ^ locals[51] & 0x141ab41a) & locals[65]
                   ^ 0xc4021600) * 2) & locals[50] * 2 ^
                 ((((locals[76] ^ 0xd8fd0bd0) & locals[65] ^ locals[51] & 0x8e6d926 ^ 0xc0e1aa0e) & locals[12] ^
                   (locals[65] & 0x2702f42b ^ 0x2d026) & locals[51] ^ 0xd8fdabde) & locals[13]) * 2 ^
                 ~((((locals[37] ^ 0x181ca1de) & locals[12]) * 2 ^ (locals[38] ^ 0x181ca1de) * 2 & locals[66]) &
                   locals[36] * 2);
locals[14] = (((locals[63] & 0xcab6e16e ^ 0xcfa2e16c) & locals[32] ^ 0x2ce3573f) & locals[64] ^
                  (locals[63] & 0xca20104 ^ 0x3afce9fe) & locals[32]) * 2;
locals[75] = src[0x11];
locals[90] = src[0xf];
locals[16] = locals[75] & 0xd442b2ab;
locals[2] = locals[90] & 0xeee7edf7 ^ ~locals[16];
locals[9] = locals[65] >>> 0x1f;
locals[3] = ~locals[9];
locals[4] = locals[50] >>> 0x1f;
locals[5] = locals[32] >>> 0x1f;
locals[52] = locals[51] >>> 0x1f;
locals[77] = locals[63] >>> 0x1f;
locals[67] = locals[64] >>> 0x1f;
locals[95] = ~locals[77];
locals[96] = locals[95] & locals[52] & locals[3];
locals[6] = (~((locals[50] & (locals[64] ^ locals[63])) >>> 0x1f) & locals[9] ^
                 ~(locals[52] & locals[3] & (locals[64] ^ locals[63]) >>> 0x1f) ^ ~locals[67] & locals[77]) & locals[5] ^
                ~(~(locals[95] & locals[67]) & locals[4]) & locals[9] ^ locals[96] & locals[67];
locals[17] = ~((((locals[50] ^ locals[51] ^ locals[64]) & locals[65] ^ locals[51]) >>> 0x1f ^
                    ~((locals[65] ^ locals[64]) >>> 0x1f) & locals[77]) & locals[5]) ^ (~locals[52] ^ locals[95] & locals[67]) & locals[9] ^
                 locals[52];
locals[91] = src[0x10];
locals[18] = (locals[91] & 0xb9181aef ^ locals[75] & 0x7fffff7a ^ 0xdffdd46) & locals[90] ^
                 (locals[75] & 0xeee7edf7 ^ 0x4b1828f4) & locals[91] ^ locals[16] ^ 0x85162217;
locals[19] = ~(locals[52] & locals[3]);
locals[53] = ((~((locals[63] ^ locals[32]) >>> 0x1f) & locals[4] & locals[9] ^ (~locals[5] ^ locals[52] & locals[3]) & locals[77] ^
                   locals[19]) & 1 ^ locals[19] & locals[5]) & locals[67] ^
                 ((~(locals[95] & locals[4] & locals[9]) ^ locals[96]) & locals[5] ^ locals[3]) & 1;
locals[4] = ~locals[74];
locals[54] = ~locals[10];
locals[9] = (locals[4] ^ locals[20]) & locals[34];
locals[96] = (locals[54] & locals[93] ^ ~locals[9] ^ locals[4] & locals[20] ^ locals[74]) & locals[94] ^
                 (locals[4] & locals[20] ^ locals[9] ^ locals[74]) & locals[10] ^ locals[20];
locals[95] = ((locals[75] & 0x7ee7ff5c ^ 0xe2002013) & locals[91] ^ locals[75] & 0xfaa56ff9 ^ 0x660600a6) & locals[90]
                 ^ (locals[91] & 0x84428003 ^ 0x84022203) & locals[75];
locals[19] = (~((locals[4] ^ locals[10]) & locals[20]) ^ locals[54] & locals[74] ^ locals[10]) & locals[34] ^
                 ((~locals[94] ^ locals[93] ^ locals[74]) & locals[10] ^ locals[93] ^ locals[74]) & locals[20] ^
                 (~locals[93] ^ locals[74]) & locals[10] ^ locals[94] ^ locals[93] ^ locals[74];
locals[9] = locals[36] * 2;
locals[40] = ((~((locals[13] ^ locals[12]) * 2) & locals[9] ^ ((locals[11] ^ 0x7530b11a) & locals[13]) * 2 ^ 0xdfcebe4b) &
                  0xa8356db4 ^
                  (~((locals[13] & 0xdcffbfda) * 2) & 0xf6b087ea ^ (locals[51] & 0x141ab41a) * 2) & locals[65] * 2 ^
                  ((locals[13] & 0xd0bd0bd0 ^ 0x23a79907) & locals[51]) * 2) & locals[50] * 2 ^
                 (~((locals[13] & 0x18fd0910) * 2) & locals[76] * 2 ^ locals[66] & 0xb1fa17a0) & locals[65] * 2 ^
                 (locals[12] * 2 & ~locals[9] ^ 0x303803a0) & (locals[13] & 0xd8fd0bd0) * 2 ^
                 ~((locals[13] & 0xfffd2fd9) * 2) & (locals[51] & 0x8e6d926) * 2 ^ 0x303943bd;
locals[3] = ~locals[2] & locals[18];
locals[34] = ((locals[94] ^ locals[93] ^ locals[74]) & locals[10] ^ (locals[74] ^ locals[10]) & locals[34] ^ locals[94] ^ locals[93]) &
               locals[20] ^ (~(locals[4] & locals[34]) ^ locals[74]) & locals[10] ^ locals[94];
locals[20] = (locals[95] ^ locals[12]) & locals[2];
locals[41] = (~((locals[3] ^ locals[2]) & locals[36]) ^ locals[95] ^ locals[12]) & locals[13] ^
                 (locals[20] ^ locals[95] ^ locals[12]) & locals[18] ^ locals[20] ^ locals[12];
locals[76] = (((locals[38] ^ 0x3f1e55f1) & locals[12] ^ locals[35] ^ locals[15] ^ 0xe7e35e21) & locals[13] ^
                  locals[50] & 0xd41ab6da) * 2 ^
                 (((locals[37] ^ 0xe7e35e21) & locals[12]) * 2 ^ (locals[38] ^ 0xe7e35e21) * 2 & locals[66]) & locals[9];
locals[4] = locals[92] & 0xf09012c4;
locals[9] = locals[92] & 0xe0e081b;
locals[20] = (locals[9] ^ 0x4579ef76) & locals[108] ^ locals[92] & 0xf00012c4;
locals[37] = locals[92] & 0xdc9b1adf;
locals[74] = (locals[37] ^ 0x950db936) & locals[108];
locals[35] = (locals[20] ^ 0x950f183e) & locals[49];
locals[21] = ((((locals[9] ^ 0xd3f45664) & locals[108] ^ locals[92] & 0x276cadd6 ^ 0x9106b12c) & locals[49] ^
                   (locals[92] & 0x97204cd ^ 0x42e00624) & locals[108] ^ locals[92] & 0x201000c4 ^ 0x12002c) & locals[96]
                  ^ (locals[20] ^ 0x4263a72c) & locals[49] ^ (locals[37] ^ 0x42e00624) & locals[108] ^ locals[4] ^ 0x42f2a72c)
                 & locals[19] ^
                 ((locals[4] ^ locals[74] ^ locals[35] ^ 0x951f183e) & locals[19] ^ locals[4] ^ locals[74] ^ locals[35] ^ 0x951f183e)
                 & locals[34] ^ ((locals[9] ^ 0x417106a0) & locals[108] ^ locals[92] & 0xf00012c4 ^ 0x950f183e) & locals[49] ^
                 (locals[37] ^ 0x950df9d2) & locals[108] ^ locals[4] ^ 0x951f183e;
locals[74] = ~(locals[95] * 2);
locals[38] = (locals[95] ^ 0xfffff5fb) & 0x61ada74;
locals[77] = locals[33] & 0xef9fd0fb;
locals[35] = (locals[77] ^ 0xc4e7ee05) & locals[47];
locals[9] = locals[33] & 0xd1050151;
locals[67] = locals[33] & 0x61ad070;
locals[66] = (((locals[47] & 0xed17d0cb ^ locals[38] ^ locals[33] & 0xea8d80fb) & locals[48] ^
                   (locals[48] & 0x61ada74 ^ locals[95] & 0xef9fd0fb) & locals[2]) * 2 ^
                  ((locals[33] * 2 ^ 0xa9cfde0b) & locals[47] * 2 ^ (locals[33] & 0xd1652f55 ^ 0xd8900ab) * 2) &
                  0xdf3fa1f6) & locals[18] * 2 ^
                 (((locals[67] ^ 0xfd67ef8f) & locals[47] ^ locals[33] & 0xf8e525db) * 2 ^
                  (locals[2] * 2 & locals[74] ^ locals[95] * 2 ^ 0xfbda4b5f) & 0xc35b4e8) & locals[48] * 2 ^
                 (locals[9] ^ locals[35]) * 2 ^ 0x3bd2495f;
locals[20] = (locals[40] ^ locals[39]) & locals[76];
locals[52] = locals[20] ^ locals[40] ^ locals[39];
locals[97] = ((~locals[20] ^ locals[40] ^ locals[39]) & locals[17] ^ (locals[52] ^ 1) & locals[6]) & locals[53] ^
                 ((locals[17] & 0xfffffffe ^ 1) & locals[39] ^ (locals[17] ^ 0xfffffffe) & locals[76] ^ locals[17] ^ 1) &
                 locals[40] ^ ((locals[39] ^ 0xfffffffe) & locals[17] ^ locals[39] & 0xfffffffe ^ 1) & locals[76] ^
                 (locals[17] ^ 0xfffffffe) & locals[39] ^ locals[17];
locals[5] = locals[92] & 0xd0801200;
locals[20] = locals[92] & 0x4094832;
  }
}
