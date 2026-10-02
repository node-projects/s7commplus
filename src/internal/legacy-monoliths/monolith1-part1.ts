// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[51] = src[0xb];
locals[64] = src[9];
locals[26] = src[8];
locals[28] = src[10];
locals[27] = src[6];
locals[67] = locals[28] >>> 0x1f;
locals[2] = ~(~(locals[51] >>> 0x1f) & locals[64] >>> 0x1f) & locals[67];
locals[85] = src[7];
locals[98] = src[0xe];
locals[68] = ~(~locals[67] & ~(locals[64] >>> 0x1f) & locals[51] >>> 0x1f) & 1;
locals[99] = src[0xd];
locals[34] = (((locals[26] ^ 0xa408) & locals[85] & 0xebe5eee9 ^ src[8] & 0xd8fd4bf4 ^ 0xc8000704) & locals[27] ^
                  (src[8] & 0xc403b6ce ^ 0xd85ca3dc) & src[7] ^ src[8] & 0xe7058307) * 2;
locals[115] = src[0xc];
locals[29] = (locals[99] & 0x3c17b98b ^ locals[98] & 0xfd66ffcf ^ 0x401e9c6) & locals[115];
locals[7] = (locals[98] & 0xdd735ecf ^ 0xd565bf02) & locals[99];
locals[3] = src[9] & 0xed17d0cb;
locals[6] = src[9] * 2;
locals[69] = src[8];
locals[13] = src[7];
locals[88] = (((src[0xe] & 0xd1050141 ^ locals[3] ^ 0x391011ca) & src[0xb] ^
                   (src[9] & 0xd0050151 ^ 0xf0101294) & src[0xe] ^ src[9] & 0x2960ae8e ^ locals[7] ^ locals[29] ^
                   0xf113190a) & src[10] ^ (src[0xe] & 0xddff5fbe ^ 0xd7edbf12) & src[0xd]) * 2 ^
                 (~((src[0xe] & 0x10050111) * 2) & (src[0xd] & 0x3e9fb9bb) * 2 ^
                  (src[0xe] & 0x2e6bffde ^ 0x409e9f6) * 2) & locals[115] * 2 ^
                 (((src[0xb] & 0xeffffeff) * 2 & (locals[6] ^ 0xfdffff5f) ^ src[9] * 2) & 0xa20a02a2 ^
                  0xe3222788) & src[0xe] * 2 ^ 0xd5c1cf83;
locals[116] = src[5];
locals[36] = (((locals[69] & 0xebe5eee9 ^ 0x23004025) & locals[13] ^ locals[69] & 0xdc5a53f6 ^ 0x1c1ab1de) &
                     src[6] ^ (locals[69] & 0x8e4c820 ^ 0xd8f9abdc) & locals[13] ^ locals[69] & 0xefe35a21 ^ 0xe7e35e21)
                 * 2;
locals[89] = (src[6] ^ locals[69]) >>> 0x1f;
locals[8] = ~locals[89];
locals[66] = src[4];
locals[87] = src[3];
locals[101] = locals[13] >>> 0x1f & locals[8];
locals[69] = locals[69] >>> 0x1f;
locals[30] = (locals[66] ^ src[5]) >>> 0x1f;
locals[52] = locals[87] >>> 0x1f;
locals[70] = locals[66] >>> 0x1f;
locals[71] = locals[116] >>> 0x1f;
locals[31] = ((~(locals[30] & locals[8]) & 1 ^ locals[89]) & locals[13] >>> 0x1f ^ ~locals[30] & locals[69]) & locals[52] ^
                 (locals[70] & (locals[101] ^ locals[69]) ^ 1) & locals[71] ^ locals[101] ^ locals[69];
locals[65] = src[1];
locals[100] = src[2];
locals[1] = src[0];
locals[4] = (locals[100] & 0xfbf5f7db ^ 0x32e8cce7) & locals[65];
locals[8] = (locals[100] & 0xdeeefaaf ^ locals[65] & 0xfddf4ff6 ^ 0xa15070fa) & locals[1] ^ locals[100] & 0x9683a508 ^
                locals[4];
locals[30] = locals[8] ^ 0x8ecdfaef;
locals[32] = ((locals[100] & 8 ^ 0x26) & locals[65] ^ locals[100] & 8) & locals[1] ^
                 ~(~(locals[100] & 2) & locals[65] & 0xfffffff7) & 0x2e;
locals[89] = (locals[100] & 10 ^ locals[1]) & 0x2e;
locals[53] = ~((((locals[116] ^ locals[26]) >>> 0x1f ^ locals[101]) & locals[70] ^ ~locals[71] & (locals[101] ^ locals[69])) &
                   locals[52]) ^ ~((~locals[69] ^ locals[101]) & locals[70]) & locals[71];
locals[54] = ((locals[64] & 0xef0ed0db ^ 0xc466ee05) & locals[98] ^ (locals[64] & 0x2e9f90bb ^ 0x487a801) & locals[99]
                                                              ^ locals[64] & 0x409c0f2 ^ 0x401e804) & locals[115] ^
                 ((locals[64] & 0xcd9b50fb ^ 0xc4e34e05) & locals[98] ^ locals[64] & 0xc78d9012 ^ 0xc4e5ae00) & locals[99]
                 ^ (locals[64] & 0x21951091 ^ 0x850205) & locals[98];
locals[29] = locals[98] & 0x21151385 ^ locals[7] ^ locals[3] ^ locals[29];
locals[90] = ((((locals[64] & 0xfa6cafdf ^ 0xfb6c259b) & locals[98] ^ locals[64] & 0x9a9f6) << 1 ^
                   ((locals[6] ^ 0xfefeefff) & locals[99] * 2 ^ 0x124364) & 0x751b5376) & locals[115] * 2 ^
                  (((locals[64] & 0xd8e90eff ^ 0xd96904bb) & locals[98] ^ locals[64] & 0xd2edaf12 ^ 0xd36d2512) &
                   locals[99] ^ (locals[29] ^ 0x2c0709c4) & locals[51] ^ (locals[64] & 0x20850395 ^ 0xf00000d0) & locals[98] ^
                   locals[64] & 0x396da6b0 ^ 0x87efef1) * 2) & locals[28] * 2 ^
                 ((((locals[98] ^ locals[64]) & 0x10050111 ^ 0x1c8920ab) & locals[99] ^
                   (locals[64] & 0xd1040151 ^ 0xcc6d248e) & locals[98] ^ locals[64] & 0x10150 ^ 0x40920a6) & locals[115] ^
                  ((locals[64] & 0xd1010051 ^ 0x1ded05ee) & locals[98] ^ locals[64] & 0xd1050110 ^ 0x15e92402) &
                  locals[99] ^ (locals[64] & 0x51f103a ^ locals[54] ^ 0x4070804) & locals[51] ^
                  (locals[64] & 0x1050111 ^ 0xc08400d5) & locals[98] ^ locals[64] & 0x11050010) * 2 ^ 0xd5edffa3;
locals[63] = src[0x11];
locals[84] = src[0x10];
locals[86] = src[0xf];
locals[6] = (locals[89] ^ locals[32]) * 2;
locals[55] = ~locals[70] & ~locals[71] & locals[52] ^ (~locals[69] ^ locals[101]) & locals[71] ^ 0xfffffffe;
locals[13] = (((locals[26] & 0x23a58805 ^ 0xd01802d0) & locals[85] ^ locals[26] & 0xd0bd8ad0 ^ 0xfb58e7fd) &
            locals[27] ^ (locals[26] & 0x4031106 ^ 0xe3e1ee2d) & locals[85] ^ locals[26] & 0x10ba18d0) * 2;
locals[9] = ~(((locals[63] & 0xfee7ffd9 ^ 0x7200321a) & locals[84] ^ locals[63] & 0x7bbd6f78 ^ 0x8e9ff50) & locals[86]
            ) ^ (locals[84] & 0x84428003 ^ 0x504090a8) & locals[63];
locals[69] = (locals[53] ^ locals[31]) & locals[55];
locals[3] = ~locals[13] & locals[36];
locals[56] = ~locals[31] & locals[53];
locals[7] = ~locals[69] ^ locals[56];
locals[69] = ~((locals[3] ^ locals[56] ^ locals[69] ^ locals[31]) & locals[34]) ^ (locals[7] ^ locals[31]) & locals[13] ^ locals[36];
locals[3] = (locals[7] ^ locals[13] ^ locals[31]) & locals[36] ^ (locals[7] ^ locals[3] ^ locals[31]) & locals[34] ^ locals[13];
locals[10] = locals[63] & 0xd442b2ab;
locals[7] = locals[86] & 0x7fffff7a ^ locals[10];
locals[33] = ((((locals[64] & 0x3a8da9bb ^ 0x61a9830) & locals[99] ^
                    (locals[64] & 0xfa6cafdf ^ 0x60ada54) & locals[98] ^ locals[64] & 0x9a9f6 ^ 0x408c874) & locals[115] ^
                   ((locals[64] & 0xd8e90eff ^ 0x41a5a74) & locals[98] ^ locals[64] & 0xd2edaf12 ^ 0x6089a10) & locals[99]
                   ^ (locals[29] ^ 0xd170f60b) & locals[51] ^ (locals[64] & 0x20850395 ^ 0x101214) & locals[98] ^
                   locals[64] & 0xc380094f ^ 0xe604c344) & locals[28] ^
                  ((locals[64] & 0x10050111 ^ 0x1c8920ab) & locals[99] ^
                   (locals[64] & 0xd1040151 ^ 0x1d68248f) & locals[98] ^ locals[64] & 0x10150 ^ 0x40920a6) & locals[115] ^
                  ((locals[64] & 0xd1010051 ^ 0x1de904af) & locals[98] ^ locals[64] & 0xd1050110 ^ 0x15e92402) &
                  locals[99] ^ (locals[64] & 0xea80c0c1 ^ locals[54] ^ 0xc0e0e601) & locals[51] ^
                  (locals[64] & 0x1050111 ^ 0xd08401d4) & locals[98] ^ locals[64] & 0xc0000141) * 2 ^ 0x11c04903;
locals[29] = ~locals[55] ^ locals[31];
locals[34] = (~(locals[29] & locals[13]) ^ locals[29] & locals[36] ^ locals[55] ^ locals[31]) & locals[53] ^
                 (~((~locals[13] ^ locals[36]) & locals[55]) ^ locals[13] ^ locals[36]) & locals[31] ^ locals[36] ^ locals[34];
locals[11] = locals[84] & 0xb9181aef ^ locals[63] & 0x7fffff7a;
locals[35] = (locals[63] & 0xeee7edf7 ^ 0x4b1828f4) & locals[84];
locals[12] = (locals[11] ^ 0xdffdd46) & locals[86] ^ locals[35] ^ locals[10] ^ 0x85162217;
locals[29] = ~locals[33];
locals[57] = (~((locals[29] ^ locals[90] ^ locals[68]) & locals[2]) ^ locals[29] & locals[90] ^ ~locals[67] & locals[68] ^ locals[67]) &
            locals[88] ^ (~(~locals[90] & locals[33]) ^ ~locals[68] & locals[67]) & locals[2] ^ locals[33];
locals[52] = locals[26] & 0x29002;
locals[13] = ((locals[26] & 0x98fd0910 ^ 0x50bdaed8) & locals[85] ^ locals[26] & 0x8c439002 ^ 0x44e3be0a) & locals[27];
locals[36] = (locals[26] & 0x141ab41a ^ 0x501802d0) & locals[85];
locals[14] = ~((((((locals[85] & 0xfbfdeffd ^ ~(locals[26] & 0xffffdbf7)) & locals[27] ^ locals[52] ^ 0xefe75f25) &
                        0x541ab6da ^ locals[36]) & locals[3] ^ locals[13] ^ locals[36] ^ locals[52] ^ 0x44021600) & locals[69] ^
                    (locals[13] ^ locals[36] ^ locals[52] ^ 0x141a14d0) & locals[3] ^ locals[26] & 0x541a92d2) & locals[34]) ^
                 ((((locals[26] ^ 0xa50800) & locals[85] & 0x98fd0910 ^ locals[26] & 0xd85902d0 ^ 0x10f908d0) & locals[69]
                   ^ 0xd8fd0bd0) & locals[27] ^ 0xd8fd0bd0) & locals[3] ^
                 ~(locals[27] & 0xd8fd6ff8) & locals[26] & 0x77bf9bd7;
locals[37] = ~(~(locals[32] * 2) & locals[89] * 2) & locals[30] * 2 ^ locals[32] * 2;
locals[13] = locals[55] ^ locals[90] ^ locals[53];
locals[91] = (~((locals[13] ^ locals[88]) & locals[31]) ^ locals[55] ^ locals[90] ^ locals[53]) & locals[33] ^ locals[13] & locals[31] ^
                 locals[90] ^ locals[53];
locals[15] = locals[116] & 0xe7ff3947;
locals[52] = (locals[66] & 0xdbbfffff ^ locals[15] ^ 0x24fec13e) & locals[87];
locals[70] = (locals[66] & 0x3cf7dfbf ^ 0xdea23fc5) & locals[116] ^ locals[52];
locals[54] = locals[70] ^ 0x1ba069ee;
locals[16] = locals[116] & 0xdea23fc5;
locals[52] = locals[16] ^ locals[52];
locals[36] = (locals[116] & 0x3cf7dfbf) * 2;
locals[101] = ~(locals[7] * 2);
locals[13] = ((((locals[116] & 0x11c1803 ^ locals[7] ^ 0x11001e81) & locals[87] ^ 0x110048aa) & 0xdbbfffff ^
                   (locals[7] ^ 0x14c02a) & locals[116] & 0x3cf7dfbf) & locals[66] ^
                  ((locals[15] ^ 0x24fec13e) & locals[87] ^ locals[16] ^ 0xe45f9611) & locals[7]) * 2 ^
                 ~(((locals[36] & locals[101] ^ 0x2239bd56) & locals[66] * 2 ^ (locals[52] ^ 0xe45f9611) * 2 & locals[101] ^
                    (locals[54] & locals[12]) * 2) & locals[9] * 2);
locals[71] = ~(locals[30] * 2) & locals[89] * 2 ^ locals[32] * 2;
locals[5] = locals[66] & 0x111cdeab;
locals[52] = (~(locals[5] * 2) & locals[12] * 2 ^ 0x3740d3dc ^ (locals[101] & 0x2239bd56 ^ locals[36]) & locals[66] * 2 ^
                  locals[52] * 2) & locals[9] * 2 ^
                 (((locals[7] ^ 0xffe369fe) & 0x111cdeab ^ locals[116] & 0x3ce31f95) & locals[66] ^
                  ((locals[116] & 0x11c1803 ^ 0xcabfe17e) & locals[66] ^ locals[15] ^ 0x24fec13e) & locals[87] ^ locals[16]) *
                 2 ^ 0x3740d3dd;
locals[102] = locals[26] & 0x50bd0bd0;
locals[101] = ((locals[26] & 0x731883d5 ^ 0xd85803d0) & locals[85] ^ (locals[26] ^ 0xdcfffffa) & 0x731802d5) &
                  locals[27];
locals[36] = (locals[26] ^ 0xd8fd6ffc) & locals[85];
locals[17] = ((((~(locals[26] & 0xbffffd3f) & locals[85] ^ locals[26] & 0xafe6fd2f ^ 0x40e10a00) & 0xd8fd0bd0 ^
                    ((locals[85] ^ 0x501802d0) & 0xd85803d0 ^ locals[102]) & locals[27]) & locals[69] ^
                   (locals[36] ^ 0x10f908d0) & 0xffff9bd3 ^ locals[26] & 0xefe18a07 ^ locals[101]) & locals[3] ^
                  (((locals[85] & 0x731883d5 ^ 0x23a50905) & locals[27] ^ locals[85] & 0x670292c3 ^ 0x67058307) &
                      locals[69] ^ 0x541a92d2) & locals[26] ^ 0x541ab6da) & locals[34] ^
                 (((locals[36] ^ 0x40e10a00) & 0xffff9bd3 ^ locals[26] & 0xefe18a07 ^ locals[101]) & locals[69] ^
                  ~locals[27] & 0xd8fd0bd0) & locals[3] ^ ~locals[102] & locals[27] & 0xd8fd0bd0 ^ locals[26] & 0x77bf9bd7;
locals[54] = locals[54] & locals[7];
locals[18] = ~(((~((locals[70] ^ 0xe45f9611) & locals[12]) ^ locals[54]) & locals[9]) * 2) ^ (locals[54] ^ locals[5]) * 2;
locals[36] = ~locals[67] ^ locals[2];
locals[54] = locals[36] & locals[68];
locals[58] = ((locals[8] ^ 0x8ecdfaee) & locals[37] ^ (locals[6] ^ 0xfffffffe) & locals[30]) & locals[71] ^
                 (locals[6] ^ locals[89] ^ locals[32] ^ 1) & locals[30] ^ locals[89] ^ locals[32];
locals[101] = ~((locals[54] ^ locals[33] ^ locals[90] ^ locals[67] ^ locals[2]) & locals[88]) ^
                  (locals[54] ^ locals[90] ^ locals[67] ^ locals[2]) & locals[33] ^ locals[2];
locals[8] = ~((locals[90] ^ locals[88]) & locals[33]);
locals[56] = (locals[56] ^ locals[8] ^ locals[90] ^ locals[31]) & locals[55] ^ (locals[8] ^ locals[90]) & locals[31] ^ locals[33];
locals[8] = locals[26] & 0xebe58ac5;
  }
}
