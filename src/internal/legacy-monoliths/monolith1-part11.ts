// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part11 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[68] = (~(locals[66] & locals[54] & 0xa4fec13e) ^ locals[54] & locals[13] ^ locals[105] ^ locals[7]) & locals[22] ^
                 (~(locals[66] & locals[4] & 0xa4fec13e) ^ locals[4] & locals[13] ^ locals[7]) & locals[105] ^
                 ((locals[116] & 0x5a143ec3 ^ 0xdba33fd5) & locals[66] ^ locals[116] & 0x215d0002 ^ 0xa45e8010) &
                 locals[87] ^ (locals[116] & 0x30491e91 ^ 0x11a05faf) & locals[66] ^ locals[116] & 0xc4a2572f ^ 0xe45f9611;
locals[32] = locals[105] & locals[4] ^ locals[54] & locals[22];
locals[14] = ((locals[116] & 0x2440c038 ^ 0x80bec13e) & locals[66] ^ ~(locals[116] & 0xffff3fc7) & 0xa4fec13e) &
                 locals[87] ^ (locals[116] & 0x1cc02a ^ locals[32] ^ 0xff437efb) & locals[66] & 0xa4fec13e ^
                 (locals[32] & 0xa4fec13e ^ 0x7afcbfd5) & locals[116];
locals[54] = (locals[17] ^ locals[2]) >>> 0x1f ^ 0xfffffffe;
locals[70] = ~locals[6] ^ locals[70];
locals[13] = (~(locals[21] & locals[31]) & locals[69] ^ locals[21]) * 2;
locals[6] = (locals[21] ^ locals[31]) * 2;
locals[69] = locals[5] * 2;
locals[71] = ~locals[6] & locals[69] ^ locals[13];
locals[21] = ~((locals[5] & (locals[21] ^ locals[31])) * 2) ^ locals[13];
locals[88] = (locals[53] & locals[17] ^ locals[2]) >>> 0x1f;
locals[5] = ~locals[89];
locals[6] = ~(~locals[69] & locals[13]) ^ locals[6];
locals[91] = locals[89] & ~locals[56];
locals[9] = ~((locals[3] ^ locals[56] ^ locals[21]) & locals[89]);
locals[16] = ((locals[56] ^ locals[21]) & locals[89] ^ locals[56] ^ locals[21]) & locals[3];
locals[31] = (~((locals[56] ^ locals[5]) & locals[6]) ^ locals[56] ^ locals[91]) & locals[21] ^
                 ~(((~locals[56] ^ locals[6]) & locals[21] ^ locals[3] ^ locals[9]) & locals[71]) ^ locals[89] ^ locals[16];
locals[69] = (locals[53] ^ locals[2]) * 2;
locals[17] = locals[17] * 2 & ~(locals[2] * 2) ^ locals[2] * 2 & ~(locals[53] * 2) ^ 1;
locals[13] = ~locals[36] ^ locals[15];
locals[53] = (~locals[69] & locals[102] ^ locals[15] ^ locals[103] & locals[13] ^ locals[69]) & locals[17] ^ locals[103];
locals[3] = ~((locals[5] ^ locals[71]) & locals[6]) & locals[21] ^ (locals[3] ^ locals[56] ^ locals[9]) & locals[71] ^
                (~locals[3] ^ locals[56]) & locals[89] ^ locals[3];
locals[71] = ((locals[5] ^ locals[6] ^ locals[71]) & locals[56] ^ locals[6] ^ locals[71]) & locals[21] ^ locals[56] ^ locals[16] ^ locals[91]
                 ^ locals[71];
locals[2] = (locals[29] ^ locals[52]) >>> 0x1f;
locals[21] = ~(((locals[13] ^ locals[17] ^ locals[102]) & locals[69] ^ locals[15] ^ locals[17] ^ locals[102]) & locals[103]) ^
                 (~locals[15] ^ locals[17] ^ locals[102]) & locals[69] ^ locals[15] ^ locals[102];
locals[89] = ~locals[71] & locals[3] ^ locals[31];
locals[5] = (locals[71] ^ locals[31]) & locals[3] ^ locals[71];
locals[17] = (((locals[37] ^ locals[33]) >>> 0x1f ^ locals[17] ^ locals[102]) & locals[69] ^ locals[36] ^ locals[102]) & locals[103] ^
                 (~locals[15] ^ locals[17]) & locals[69] ^ locals[17];
locals[33] = ~(~(locals[52] >>> 0x1f) & locals[70] >>> 0x1f) & locals[29] >>> 0x1f;
locals[36] = locals[33] ^ locals[70] >>> 0x1f;
locals[15] = ~(locals[29] * 2);
locals[31] = locals[71] & locals[3] ^ locals[31];
locals[69] = ~(locals[70] * 2 & locals[15]) ^ locals[52] * 2 & locals[15];
locals[13] = (locals[26] & 0xbffffd3b ^ 0xd8fd0bd0) & locals[85];
locals[107] = locals[26] & 0x88e6d926;
locals[103] = (((locals[26] ^ locals[21]) & 0x77bf9bd7 ^ locals[85] & 0xfb58e7fd ^ 0x4446732c) & locals[27] ^
                   (locals[27] ^ 0x4a71802) & locals[53] & 0x77bf9bd7 ^ locals[107] ^ locals[13] ^ 0x67e35e21) & locals[17] ^
                  ((locals[26] & 0xff5966f9 ^ locals[21]) & 0x77bf9bd7 ^
                   (locals[26] & 0x37bf9913 ^ 0x23a58805) & locals[85] ^ 0x44465724) & locals[27] ^
                  ~(locals[27] & 0x731883d5) & locals[53] & 0xfb58e7fd;
locals[33] = (locals[70] & locals[52]) >>> 0x1f ^ locals[33];
locals[37] = (~(locals[63] & 0xfffffffb) ^ locals[84] & 0xfb183aff) & locals[86];
locals[56] = (locals[63] & 0xce7cd46 ^ locals[5] & 0xd442b2ab ^ 0x9180844) & locals[84];
locals[10] = ((locals[63] & 0xfbbd6ffd ^ locals[37] ^ 0x5160006) & 0xdffdd46 ^
                  (locals[84] & 0xd442b2ab ^ 0xfee7efff) & locals[89] ^ locals[56] ^ locals[5]) & locals[31] ^
                 ((locals[89] & 0xefffedf7 ^ locals[5]) & 0xd442b2ab ^ locals[63] & 0xfaa56ffd ^ 0x8f1a2a57) & locals[84]
                 ^ ((locals[63] & 0x5442b22a ^ 0x2d5a9846) & locals[84] ^ locals[63] & 0x7fffff7a ^ 0xdffdd46) &
                 locals[86] ^ locals[5] ^ locals[10];
locals[16] = locals[10] ^ 0x7ae9dde8;
locals[91] = locals[85] ^ locals[26] & 0x731883d5;
locals[3] = locals[26] & 0x8ce7d926;
locals[102] = (locals[26] & 0xbb58e539 ^ 0xd85803d0) & locals[85];
locals[23] = locals[21] & 0x105cc5f6;
locals[9] = locals[23] ^ locals[85] & 0xfb58e7fd ^ locals[26] & 0x77bf9bd7;
locals[71] = (((locals[91] ^ 0x5018a6d8) & 0xfb58e7fd ^ locals[17] & 0x105cc5f6) & locals[27] ^
                  (~locals[17] & locals[21] ^ locals[3] ^ 0x63404621) & 0xfb58e7fd ^ locals[102]) & locals[53] ^
                 ((locals[26] & 0x105cc532 ^ 0xfb5c23d9) & locals[85] ^ ~locals[23] & 0x33fdedff ^ locals[26] & 0x67e7db27
                 ) & locals[27] ^
                 ((locals[9] ^ 0x4446732c) & locals[27] ^ locals[107] ^ locals[13] ^ locals[21] ^ 0x981ca1de) & locals[17] ^
                 locals[107] ^ locals[13] ^ locals[21] ^ 0x67e35e21;
locals[15] = ~(locals[52] * 2) & locals[70] * 2 & locals[15];
locals[6] = (locals[29] ^ locals[52]) * 2;
locals[53] = ((locals[21] & 0xfb58e7fd ^ locals[27] & 0x105cc5f6 ^ 0x4a71802) & locals[53] ^
                  (locals[9] ^ 0x23a52d0d) & locals[27] ^ locals[107] ^ locals[13] ^ 0x981ca1de) & locals[17] ^
                 (~(locals[26] & 0x105840f0) & 0x77fbdaf3 ^ (locals[26] & 0x105cc532 ^ 0x4c424) & locals[85] ^ locals[23])
                 & locals[27] ^
                 (((locals[91] ^ 0x2300250d) & locals[27] ^ locals[3] ^ locals[21] ^ 0x63404621) & 0xfb58e7fd ^ locals[102]) &
                 locals[53];
locals[29] = locals[30] & (locals[34] ^ locals[55]);
locals[23] = ((~locals[34] ^ locals[36] ^ locals[2]) & locals[55] ^ locals[34] ^ locals[29] ^ locals[2]) & locals[33] ^
                 (locals[30] & ~locals[34] ^ locals[36]) & locals[55] ^ locals[36];
locals[21] = (locals[54] ^ locals[73]) & locals[88];
locals[24] = (~((locals[6] ^ locals[54] ^ locals[73]) & locals[69]) ^ locals[21] ^ locals[54]) & locals[15] ^
                 ((~locals[6] ^ locals[88]) & locals[69] ^ locals[54]) & locals[73] ^ ~((locals[6] ^ locals[88]) & locals[54]) & locals[69];
locals[52] = ~locals[53];
locals[9] = (locals[52] ^ locals[103]) & locals[71];
locals[17] = ~(((locals[26] & 0xbfff5837 ^ locals[53] & 0x1058c5f4 ^ 0xaf425123) & locals[27] ^
                    (locals[53] & 0x105cc532 ^ 0xbffd2d19) & locals[26] ^ (locals[9] ^ 0xff1e57f5) & 0xbffffd3b ^
                    locals[53] & 0x981c65f8) & locals[85]) ^
                 ((locals[53] & 0xff5966f9 ^ locals[9] ^ 0xff1da7df) & 0x88e6d926 ^
                  (locals[53] & 0x101c81d6 ^ 0xa40904) & locals[27]) & locals[26] ^
                 ((locals[27] & 0xffbbbedb ^ locals[71] & locals[103]) & 0x105cc5f6 ^ 0x77bf9bd7) & locals[53];
locals[25] = ~(~locals[36] & locals[2]) & locals[33] ^ locals[30] & (locals[33] ^ locals[36]) & (locals[34] ^ locals[55]) ^ locals[55];
locals[13] = ~locals[6] ^ locals[15];
locals[102] = ~((locals[13] & locals[54] ^ locals[6] ^ locals[15]) & locals[69]) ^ (~(locals[13] & locals[69]) ^ locals[54]) & locals[73]
                                                                 ^ locals[15] ^ locals[54];
locals[91] = (locals[63] ^ 0x9f5a9a5f) & locals[84] ^ ~locals[31] & locals[5] ^ locals[63] & 0xd55ab2ab;
locals[70] = locals[63] & 0xdffdd46;
locals[88] = (locals[63] & 0x6ee7ed72 ^ locals[84] & 0xa80008e7 ^ 0xce7cd46) & locals[86];
locals[13] = ((~(locals[86] & 4) & 0x1549004 ^ locals[5]) & locals[63] ^ ~(~locals[5] & locals[63]) & locals[31]) & 0xdffdd46
                 ^ ((locals[70] ^ 0xe20020b1) & locals[31] ^ (locals[91] ^ 0x951e321f) & 0xeee7edf7 ^ locals[88]) & locals[89]
                 ^ ((locals[86] & 0x9181846 ^ 0x1bd5500) & locals[63] ^ 0xd442b2ab) & locals[84];
locals[56] = ((~locals[70] & 0xeffffdf7 ^ locals[84] & 0xd442b2ab) & locals[31] ^
                  (locals[91] ^ 0x6ae1cde0) & 0xeee7edf7 ^ locals[88]) & locals[89] ^
                 ((locals[63] & 0x5d5aaa6c ^ 0x944282a9) & locals[86] ^ (locals[5] ^ 0x1040b008) & 0xd442b2ab ^
                  locals[63] & 0x11bd4708) & locals[84] ^
                 (((locals[5] ^ 0xfbbd6ffd) & locals[63] ^ locals[37] ^ 0xfae9fff9) & 0xdffdd46 ^ locals[56]) & locals[31] ^
                 (locals[86] & 4 ^ locals[5] ^ 0xfeab6ffb) & locals[63] & 0xdffdd46;
locals[54] = (locals[6] & locals[69] ^ locals[21] ^ locals[73]) & locals[15] ^ (locals[21] ^ locals[73]) & locals[69] ^ locals[21] ^
                 locals[54];
locals[69] = ~locals[56];
locals[11] = locals[56] ^ locals[11];
locals[15] = ((locals[56] & 0xb4e7d70b ^ locals[86] ^ ~locals[70]) & locals[16] ^
                  (locals[56] & 0xdffdd46 ^ 0xd9bd6fed) & locals[63] ^ (locals[11] ^ 0xdffdd46) & locals[86] ^ locals[56] ^
                  locals[35] ^ 0x7ae9dde8) & locals[13] ^
                 ((~(locals[56] & 0x91808e4) & 0x4b1828f4 ^ locals[63] & 0xe7fff5b1) & locals[84] ^
                  (locals[10] ^ 0xc71602a7) & locals[56] ^ (locals[56] & 0x4b182870 ^ 0xd9bd6fe9) & locals[63] ^ locals[16] ^
                  0x7ae9dde8) & locals[86] ^
                 (~(locals[56] & 0x4a0028f4) & locals[63] ^ locals[69] & 0x4b1828f4) & locals[84] & 0xeb1828f5 ^
                 ((locals[69] & locals[16] & 0xdffdd46 ^ locals[56]) & 0x4dfffde6 ^ 0xd51622af) & locals[63] ^
                 (locals[10] ^ 0xcf1e2af7) & locals[56] ^ locals[16] ^ 0x85162217;
locals[6] = (locals[69] ^ locals[13]) & locals[16];
locals[5] = ~(((~(locals[53] & 0x27e35c21) & locals[26] ^ locals[9] ^ 0xe1a80a) & 0xbffffd3b ^
                   (locals[53] & 0x63404621 ^ locals[26] & 0x37bf9913 ^ 0xaf425123) & locals[27] ^ locals[53] & 0xc8a16e28
                    ) & locals[85]) ^
                ((locals[26] & 0x67a31a01 ^ 0x44021600) & locals[27] ^
                 ~(locals[71] & locals[103] & 0xefe37e29) & 0x77ffdff7) & locals[53] ^ locals[107];
locals[88] = (((locals[69] & locals[13] ^ locals[6] ^ 0xfeab6ffb) & 0xdffdd46 ^ locals[56]) & 0x4dfffde6 ^
                  (locals[84] & 0x9181846 ^ locals[56] & 0x4b182870 ^ 0xdffdd42) & locals[86] ^
                  (locals[56] & 0x4a0028f4 ^ 0x5ffc502) & locals[84]) & locals[63] ^
                 ((locals[84] & 0x91808e4 ^ 0x420020b0) & locals[86] ^
                  (locals[13] & locals[16] ^ locals[84] ^ 0x1102014) & 0x4b1828f4) & locals[56] ^ locals[86] ^ locals[13];
locals[31] = ((locals[53] & 0x731883d5 ^ ~locals[3]) & locals[85] & 0xfb58e7fd ^
                  ~(locals[53] & 0xffffdbf7) & 0x541ab6da ^ (locals[53] ^ 0xff5bf6fb) & locals[26] & 0x77bf9bd7) &
                 locals[27] ^ (~((locals[53] & 0x77bf9bd7 ^ ~locals[107]) & locals[103]) ^ locals[52] & locals[26] & 0x88e6d926 ^
                           locals[53]) & locals[71] ^
                 ((locals[53] & 0x37bf9913 ^ 0x371bf43b) & locals[26] ^ locals[53] & 0x670292c3 ^ 0xd8fd0bd0) & locals[85]
                 ^ (locals[53] & 0x88a21800 ^ 0x88048106) & locals[26] ^ locals[53] ^ 0x981ca1de;
locals[55] = ~(((locals[34] ^ locals[36] ^ locals[2]) & locals[55] ^ locals[34] ^ locals[29]) & locals[33]) ^
                 (~(~locals[55] & locals[30]) ^ locals[55]) & locals[34] ^ locals[36] ^ locals[55];
locals[34] = locals[102] ^ ~locals[54];
locals[69] = (locals[6] ^ locals[13]) & 0x80000000;
locals[33] = ((locals[64] & 0x17fa7f34 ^ 0x531d1b75) & locals[51] ^ locals[64] & 0x538d0171 ^ locals[102] & 0xf865afcf
                  ^ 0xe21edb70) & locals[28] ^
                 (~(locals[51] & locals[34] & 0xfaedafff) ^ locals[28] & locals[34] & 0xfd77ffcf ^ locals[54] ^ locals[102]) &
                 locals[24] ^ (~(locals[51] & ~locals[102] & 0xfaedafff) ^ locals[28] & ~locals[102] & 0xfd77ffcf ^ locals[102]) &
                 locals[54] ^ (locals[64] & 0x55175151 ^ locals[102] & 0xfaedafff ^ 0xc8b4bab) & locals[51] ^
                 locals[64] & 0x51050151 ^ 0x1de924af;
locals[6] = locals[24] & ~locals[54];
locals[70] = ((locals[11] ^ locals[16] ^ 0xdffdd46) & locals[86] ^ (locals[10] ^ 0x31f1f51c) & locals[56] ^
                  locals[63] & 0xd9bd6fed ^ locals[35] ^ 0x85162217) & locals[13] ^
                 ((locals[10] ^ 0xce0e0ae3) & locals[56] ^ (locals[63] & 0xeee7edf7 ^ 0xf200321b) & locals[84] ^
                  locals[63] & 0xa6429097 ^ locals[16] ^ 0x88e9ff51) & locals[86] ^ locals[56] & 0x4b1828f4 ^ locals[70];
locals[3] = locals[64] & 0xea8d80fb;
locals[84] = (((locals[51] & 0xfd77ffcf ^ locals[64] ^ 0x7a6d25bb) & locals[28] ^ locals[64] & 0x50050151 ^ 0xe716db50
                  ) & 0xfaedafff ^ ((locals[64] & 0xfaedafff ^ locals[54]) & 0xef9fd0fb ^ 0x3a0801fa) & locals[51] ^
                  (locals[54] & 0xfaedafff ^ locals[51] & 0xef9fd0fb) & locals[24]) & locals[102] ^
                 ((locals[64] & 0xbefaffae ^ locals[54] ^ locals[6]) & 0xef9fd0fb ^ 0x36f13f55) & locals[51] ^
                 ((locals[3] ^ 0x861ad070) & locals[51] ^ 0xfd77ffcf) & locals[28];
locals[85] = locals[13] >>> 1;
locals[34] = locals[16] >>> 1 & ~(locals[56] >>> 1) ^ locals[85] ^ 0x80000000;
locals[63] = ~((((locals[51] & 0xfaedafff ^ locals[54]) & 0xfd77ffcf ^ (locals[64] ^ 0x7a6d25bb) & 0xfaedafff) &
                     locals[28] ^ ((locals[51] & 0x15727f04 ^ locals[28]) & 0xfd77ffcf ^ locals[54] & 0xfaedafff) & locals[24]
                            ^ (locals[54] & 0x15727f04 ^ locals[3] ^ 0x3a0801fa) & locals[51] ^ locals[64] & 0x50050151 ^
                            0x18e924af) & locals[102]) ^
                 ((locals[64] ^ 0xc7efe431) & locals[51] ^ locals[64] & 0xabe8aebe ^ locals[54] ^ locals[6] ^ 0x9bfbfefb) &
                 locals[28] & 0xfd77ffcf ^
                 ((locals[64] & 0xfe9fd1fb ^ locals[54] ^ locals[6]) & 0x15727f04 ^ 0xfb8fcafb) & locals[51];
locals[30] = locals[33] ^ locals[84];
locals[6] = ~locals[33];
locals[29] = locals[6] & locals[84];
locals[26] = ~((((locals[30] ^ 0x4810a01) & 0xc4e7ee05 ^ locals[64] & 0xd8900ab) & locals[51] ^
                    (locals[64] & 0x18e924af ^ locals[51] & 0x1d61248f ^ 0x4080024) & locals[28] ^
                    ~(~locals[84] & locals[33] & 0x1de924af) & 0xfffff4ff) & locals[63]) ^
                 ((locals[64] ^ 0x40652401) & locals[28] & 0xfbfdbfff ^ locals[64] & 0xff9fd1fb ^ locals[29] ^ 0x4e12405)
                 & locals[51] & 0xc4e7ee05 ^ locals[64] & 0x51050151;
locals[36] = ~((locals[16] & locals[56]) >>> 1) ^ locals[85];
locals[2] = locals[99] & 0xbe9fb9bb ^ locals[98] ^ 0xf499fb32;
locals[89] = (locals[55] & 0xd7edbf12 ^ 0xf00012c4) & locals[98];
locals[37] = (locals[98] & 0xdd6a5edf ^ 0xd76cbf12) & locals[99];
locals[27] = ((locals[98] & 0xd7edbf12 ^ 0x41604644) & locals[23] ^ ~(locals[98] & 0xd7edff56) & 0xbe9fb9bb) &
                 locals[25] ^ ((locals[115] & locals[2] ^ 0x959f183e) & 0xff6effdf ^ locals[89] ^ locals[37]) & locals[23] ^
                 ((locals[99] & 0x968db912 ^ 0x3e50400) & locals[98] ^ 0xf09012c4) & locals[115] ^
                 (locals[99] & 0x204a100 ^ locals[55] ^ 0x458d0a12) & locals[98] & 0xd7edbf12;
locals[101] = (~(((locals[30] ^ 0x1010101) & 0x51050151 ^ locals[51] & 0xef9fd0fb) & locals[64]) ^
                   (locals[51] & 0xed17d0cb ^ locals[3] ^ 0x861ad070) & locals[28] ^
                   (locals[84] & 0xef9fd0fb ^ 0x10602f04) & locals[33] ^ locals[84]) & locals[63] ^
                  (~(locals[64] & 0x51050141) & locals[51] & 0xfd77ffcf ^ locals[64] & 0xaae8aefe ^ 0x861ada74) &
                  locals[28] ^ (~(locals[64] & locals[6] & 0x51050151) ^ locals[33]) & locals[84] ^
                  (locals[64] & 0xae9ad0aa ^ 0xc4e7ee05) & locals[51] ^ locals[101];
locals[3] = locals[98] & 0xff6effdf ^ locals[99] ^ 0x409a9b2;
locals[9] = ((locals[51] & 0xf076f444 ^ locals[64] & 0xf264a454 ^ 0x8212d054) & locals[28] ^
                 ((locals[30] ^ 0xfb1edbfa) & 0xc4e7ee05 ^ locals[64] & 0xe216d050) & locals[51] ^
                 (locals[30] ^ 0x10000100) & locals[64] & 0x51050151 ^ ~locals[84] & locals[33] & 0xf276f454 ^ 0xef9fd0fb)
                & locals[63] ^
                ((locals[64] & 0x91e0af44 ^ 0x40652401) & locals[28] ^ (locals[29] ^ 0xfb1edbfa) & 0xc4e7ee05 ^
                 locals[64] & 0xc587c051) & locals[51] ^
                (locals[28] & 0xfeffffaf ^ locals[29] ^ 0xeefefffe) & locals[64] & 0x51050151;
locals[54] = (locals[98] & 0x9c9b18bb ^ 0x968db912) & locals[99];
locals[28] = ~(((locals[115] & locals[3] ^ locals[98] & 0x261da992 ^ ~locals[23] & locals[55] ^ 0x2a80a181) & 0xbe9fb9bb ^
                    (locals[115] & 0xf09012c4 ^ 0x910020) & locals[23] ^ locals[54]) & locals[25]) ^
                 ((locals[98] & 0xdf7fff3b ^ locals[55] ^ 0x60800204) & 0xf09012c4 ^
                  (locals[98] & 0xd09012c4 ^ 0x60100280) & locals[99]) & locals[115] ^
                 ((locals[55] ^ 0xff6fffff) & locals[115] & 0xf09012c4 ^ 0xff6effdf) & locals[23] ^
                 locals[98] & 0xd7edbf12;
locals[64] = (~locals[13] & locals[16] ^ locals[56]) & 0x80000000 ^ 0x7fffffff;
locals[30] = (locals[13] & locals[16] ^ locals[56]) & 0x80000000;
  }
}
