// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[18] = ~((~locals[43] ^ locals[18] ^ locals[32] ^ locals[36]) & locals[22]) ^ (locals[18] ^ locals[43] ^ locals[36]) & locals[32] ^
                 locals[88] ^ locals[18];
locals[15] = locals[65] & locals[84];
locals[74] = locals[74] & (locals[65] ^ locals[84]);
locals[57] = (~locals[53] & locals[41] ^ locals[15] ^ locals[74]) & locals[17] ^ (~locals[74] ^ locals[15]) & locals[53] ^ locals[41];
locals[84] = ((locals[66] ^ locals[35]) & locals[44] ^ (locals[59] ^ locals[26]) & locals[66] ^ locals[26]) & locals[78] ^
                 (~(~locals[35] & locals[44]) ^ locals[59]) & locals[66] ^ locals[35];
locals[2] = (locals[47] ^ locals[52]) & locals[2];
locals[43] = locals[72] ^ locals[2];
locals[36] = locals[45] & locals[43];
locals[9] = ~locals[36] & locals[60] ^ (locals[60] ^ locals[45]) & locals[16];
locals[22] = locals[50] ^ locals[34];
locals[32] = locals[27] & locals[22];
locals[59] = ((locals[50] ^ locals[27] ^ locals[34]) & locals[3] ^ locals[50] ^ locals[27] ^ locals[34]) & locals[4] ^
                 (locals[50] ^ locals[34] ^ locals[32]) & locals[75] ^ (locals[27] ^ locals[75]) & locals[3] & locals[22] ^ locals[50] ^
                 locals[27];
locals[53] = (locals[15] ^ locals[74]) & (locals[17] ^ locals[41]) ^ locals[17] ^ locals[53];
locals[15] = ~(locals[60] & locals[43]) & locals[45] ^ (locals[60] ^ locals[36]) & locals[16];
locals[41] = ((locals[53] ^ locals[57]) & locals[51]) * 2;
locals[52] = ~((~locals[2] ^ locals[72]) & locals[60]) & locals[16] ^ locals[45];
locals[26] = ~((locals[53] & locals[51]) * 2 & ~(locals[57] * 2));
locals[28] = locals[51] * 2 ^ ~(locals[57] * 2);
locals[51] = locals[51] >>> 0x1f;
locals[72] = ~(locals[53] >>> 0x1f) & locals[51] & locals[57] >>> 0x1f;
locals[74] = locals[55] & (~locals[52] ^ locals[64]);
locals[78] = ~((~((locals[55] ^ ~locals[52] ^ locals[64]) & locals[18]) ^ (~locals[15] ^ locals[64]) & locals[52] ^ locals[15] ^
                    locals[74]) & locals[9]) ^
                 ((locals[18] ^ locals[64] ^ locals[55]) & locals[52] ^ locals[18] ^ locals[64] ^ locals[55]) & locals[15] ^
                 (~locals[55] & locals[18] ^ locals[55]) & locals[64] ^ locals[18];
locals[30] = ~(((~locals[39] ^ locals[7]) & locals[31] ^ (locals[58] ^ locals[39]) & locals[30] ^ (locals[31] ^ locals[7]) & locals[13]) &
                   locals[21]) ^ (~locals[30] & locals[39] ^ locals[13] & ~locals[7] ^ locals[7]) & locals[31] ^ locals[30];
locals[43] = (locals[30] ^ ~locals[89]) & locals[8];
locals[2] = (~((locals[30] ^ ~locals[40]) & locals[11]) ^ locals[40] ^ locals[43]) & locals[1] ^
                (locals[89] & locals[8] ^ ~locals[11] & locals[40]) & locals[30] ^ locals[8];
locals[17] = ((locals[8] ^ ~locals[40]) & locals[11] ^ locals[40] ^ locals[43]) & locals[1] ^
                 (locals[89] ^ locals[30] ^ ~locals[11] & locals[40]) & locals[8] ^ locals[30];
locals[43] = ~((locals[84] ^ locals[5]) & locals[49]);
locals[39] = ((locals[84] ^ locals[5]) & locals[61] ^ locals[43] ^ locals[84] ^ locals[5]) & locals[67] ^
                 (locals[43] ^ locals[84] ^ locals[5]) & locals[61] ^ ~locals[84] & locals[5];
locals[58] = ~locals[84] ^ locals[85];
locals[43] = locals[58] ^ locals[49];
locals[31] = ((locals[85] ^ locals[49] ^ locals[61]) & locals[84] ^ (locals[43] ^ locals[61]) & locals[5] ^ locals[85] ^ locals[49]) &
                 locals[67] ^ ((locals[85] ^ locals[49]) & locals[84] ^ locals[43] & locals[5] ^ locals[85] ^ locals[49]) & locals[61] ^
                 ~locals[5] & locals[84];
locals[36] = ~locals[50];
locals[61] = (~((~locals[67] ^ locals[61]) & locals[84]) ^ locals[67] ^ locals[61]) & locals[85] ^
                 ((locals[67] ^ locals[61]) & locals[58] ^ locals[84] ^ locals[85]) & locals[5] ^ ~locals[61] & locals[67] ^ locals[84] ^
                 locals[61];
locals[3] = (~((locals[27] ^ locals[36] ^ locals[34]) & locals[3]) ^ locals[50] ^ locals[27] ^ locals[34]) & locals[4] ^
                (locals[75] & locals[22] ^ ~locals[32] ^ locals[50]) & locals[3] ^ (locals[27] ^ locals[36]) & locals[34] ^
                locals[75] & locals[32];
locals[84] = ~(locals[39] >>> 0x1f) & locals[61] >>> 0x1f ^ locals[31] >>> 0x1f;
locals[85] = locals[61] & locals[39] ^ locals[31];
locals[5] = locals[85] * 2;
locals[85] = locals[85] >>> 0x1f;
locals[27] = locals[61] * 2;
locals[43] = ~locals[27] & locals[39] * 2 ^ ~(locals[31] * 2) & locals[27];
locals[32] = ~(locals[39] * 2) & locals[27] ^ locals[31] * 2;
locals[27] = ~((locals[79] ^ locals[59]) & locals[3]);
locals[58] = ~((locals[12] & locals[73] ^ locals[79] ^ locals[27] ^ locals[59]) & locals[23]) ^
                 (locals[12] ^ locals[79] ^ locals[27] ^ locals[59]) & locals[73] ^ locals[3] ^ locals[59];
locals[11] = (~locals[30] ^ locals[8]) & locals[11];
locals[22] = ~((~locals[11] ^ locals[30] ^ locals[8]) & locals[40]) ^ ~(locals[30] & ~locals[89]) & locals[8] ^
                 (locals[11] ^ locals[30] ^ locals[8]) & locals[1];
locals[27] = (~locals[12] ^ locals[73]) & locals[23];
locals[40] = ~locals[27];
locals[61] = ~(locals[31] >>> 0x1f) & locals[61] >>> 0x1f ^ (locals[31] ^ locals[39]) >>> 0x1f;
locals[11] = (~locals[3] & locals[79] ^ locals[12] ^ locals[73] ^ locals[40]) & locals[59] ^
                 (locals[12] ^ locals[79] ^ locals[73] ^ locals[40]) & locals[3] ^ (locals[12] ^ locals[73]) & locals[23] ^ locals[12] ^
                 locals[79];
locals[40] = ~(locals[57] >>> 0x1f);
locals[57] = locals[40] ^ locals[51];
locals[39] = ~(locals[40] & locals[51] & locals[53] >>> 0x1f);
locals[8] = (~((locals[12] ^ locals[79] ^ locals[73]) & locals[23]) ^ locals[79] & locals[73] ^ locals[12]) & locals[3] ^
                ((locals[79] ^ locals[73] ^ ~locals[23]) & locals[3] ^ locals[12] ^ locals[79] ^ locals[73] ^ locals[27]) & locals[59] ^
                (locals[23] ^ locals[73]) & locals[79] ^ locals[12] & locals[73] & ~locals[23];
locals[73] = locals[11] ^ locals[58];
locals[23] = locals[73] >>> 0x1f;
locals[3] = (~((~locals[9] ^ locals[55]) & locals[52]) ^ locals[9] ^ locals[55]) & locals[15] ^
                ((~locals[64] ^ locals[55]) & locals[18] ^ locals[74]) & locals[9] ^ (~locals[64] & locals[55] ^ locals[64]) & locals[18] ^
                locals[64];
locals[53] = locals[11] >>> 0x1f & ~(locals[58] >>> 0x1f) ^ locals[58] >>> 0x1f ^ 0xfffffffe;
locals[40] = (locals[17] & locals[2] ^ locals[22]) * 2;
locals[1] = (locals[8] & locals[73]) >>> 0x1f;
locals[51] = ~((locals[17] & locals[22]) >>> 0x1f) ^ locals[2] >>> 0x1f;
locals[4] = (locals[17] >>> 0x1f & ~(locals[22] >>> 0x1f) ^ ~(locals[2] >>> 0x1f)) & 1;
locals[52] = (locals[15] ^ locals[9]) & locals[52];
locals[55] = (~locals[52] ^ locals[15] ^ locals[9] ^ locals[55]) & locals[64] ^
                 (locals[52] ^ locals[15] ^ locals[9] ^ locals[64] ^ locals[55]) & locals[18] ^ locals[9] ^ locals[55];
locals[27] = (locals[8] & locals[11] ^ locals[58]) * 2;
locals[73] = (locals[8] & locals[73] ^ locals[11]) * 2 ^ 1;
locals[64] = (locals[55] ^ locals[3]) >>> 0x1f;
locals[9] = (((locals[22] ^ locals[2]) & locals[17]) >>> 0x1f ^ ~(locals[22] >>> 0x1f)) & 1;
locals[52] = (locals[78] & (locals[55] ^ locals[3])) >>> 0x1f;
locals[11] = ~(locals[11] * 2) & locals[8] * 2 ^ locals[58] * 2 ^ 1;
locals[58] = ~(locals[55] >>> 0x1f) & ~(locals[3] >>> 0x1f) & 1;
locals[12] = (locals[17] & (locals[22] ^ locals[2]) ^ locals[2]) * 2 ^ 1;
locals[8] = ~(locals[2] * 2) & locals[17] * 2 ^ locals[22] * 2 ^ 1;
locals[74] = locals[45] & 0xf66ffcff;
locals[22] = ~locals[87] & locals[6] ^ locals[87];
locals[2] = (locals[74] ^ 0x1697ddd0) & locals[87];
dst[0] = (((locals[45] & 0x9fda9be4 ^ ~(locals[60] & 0x9fda9be4)) & 0xfbf5f7db ^ locals[6] & 0x6dbf6f3f) &
                locals[16] ^ (locals[45] & ~(locals[60] & 0x9fda9be4) ^ locals[87] & 0x9fda9be4) & 0xfbf5f7db ^
                (locals[87] & 0x9bd093c0 ^ locals[74] ^ 0x1697ddd0) & locals[6] ^ 0x7dea396f) & locals[88] ^
               ((locals[45] & 0x9bd093c0 ^ 0x7b28b2ef) & locals[60] ^ locals[22] & 0x6dbf6f3f ^ locals[45] & 0x76b2b9cb ^
                0xc95f4c2c) & locals[16] ^ (locals[60] & 0xe0f8212f ^ 0x4f408298) & locals[45] ^
               (locals[2] ^ locals[74] ^ 0x1697ddd0) & locals[6] ^ locals[2] ^ 0xd10776c9;
locals[2] = locals[45] & 0x3bdddfdf;
locals[74] = (locals[2] ^ 0xee3e32ac) & locals[87];
dst[1] = (((locals[45] & 0xed37677f ^ ~(locals[60] & 0xed37677f)) & 0xdeeefaaf ^ locals[6] & 0xf7fbbdf0) &
                  locals[16] ^ (locals[45] & ~(locals[60] & 0xed37677f) ^ locals[87] & 0xed37677f) & 0xdeeefaaf ^
                  (locals[87] & 0xcc26622f ^ locals[2] ^ 0xee3e32ac) & locals[6] ^ 0xf1d3cf5f) & locals[88] ^
                 ((locals[45] & 0xcc26622f ^ 0x19c58f5c) & locals[60] ^ locals[45] & 0xfcf6aa2c ^ locals[22] & 0xf7fbbdf0
                  ^ 0x16a964e3) & locals[16] ^ (locals[74] ^ locals[2] ^ 0xee3e32ac) & locals[6] ^
                 (locals[60] & 0xd5e3ed73 ^ 0x39945113) & locals[45] ^ locals[74] ^ 0x1f5d9f8a;
locals[22] = locals[45] & 0xefbbb36d;
locals[74] = (locals[22] ^ 0x164a1ef) & locals[87];
dst[2] = (((locals[45] & 0x70cd4c92 ^ ~(locals[60] & 0x70cd4c92)) & 0xfddf4ff6 ^ locals[6] & 0x9f76ffff) &
                  locals[16] ^ (locals[45] & ~(locals[60] & 0x70cd4c92) ^ locals[87] & 0x70cd4c92) & 0xfddf4ff6 ^
                  (locals[22] ^ locals[87] & 0x70cd4c92 ^ 0x164a1ef) & locals[6] ^ 0xae3fba99) & locals[88] ^
                 ((locals[45] & 0xecffa28b ^ ~locals[87] & locals[6] ^ locals[87]) & 0x9f76ffff ^
                  (locals[45] & 0x70cd4c92 ^ 0x9e125e10) & locals[60] ^ 0xe0cb9b12) & locals[16] ^
                 (locals[60] & 0xeedf1282 ^ 0xb32b6e7d) & locals[45] ^ (locals[74] ^ locals[22] ^ 0x164a1ef) & locals[6] ^
                 locals[74] ^ 0xea6003b;
locals[22] = ~locals[33] & locals[14];
locals[74] = locals[22] ^ locals[48];
dst[3] = (((locals[48] ^ 0x3084440f) & 0x7bdde4ff ^ locals[46] & 0x8c739bb0) & locals[29] ^
                  ((locals[46] ^ 0x3084440f) & 0xf7ae7f4f ^ locals[48] & 0x7bdde4ff) & locals[10] ^
                  (locals[33] & 0x7bdde4ff ^ 0x8f191b20) & locals[14] ^ locals[33] & 0xf4c4ffdf ^ locals[48] & 0x7bdde4ff
                  ^ 0x8e7a9b06) & locals[62] ^
                 ((locals[48] ^ 0x3084440f) & locals[10] & 0x7bdde4ff ^ locals[22] & 0x8c739bb0 ^ locals[48] & 0x8f191b20
                  ^ 0x77af7eff) & locals[29] ^
                 (locals[22] & 0xf7ae7f4f ^ locals[48] & 0x8f191b20 ^ 0xc951a1f6) & locals[10] ^ locals[74] & 0x8f191b20 ^
                 0xc7f9ec49;
locals[87] = (locals[48] ^ 0x4632940) & 0xbeeffff8;
dst[4] = ((locals[46] & 0xe39c1007 ^ locals[87]) & locals[29] ^ (locals[46] & 0x5d73efff ^ locals[87]) & locals[10] ^
                  (locals[33] & 0xbeeffff8 ^ 0x5eb066de) & locals[14] ^ locals[33] & 0xe05f9926 ^ locals[48] & 0xbeeffff8
                  ^ 0x613631f7) & locals[62] ^
                 ((locals[48] ^ 0x4632940) & locals[10] & 0xbeeffff8 ^ locals[22] & 0xe39c1007 ^ locals[48] & 0x5eb066de ^
                  0xdbdbcfb8) & locals[29] ^ (locals[22] & 0x5d73efff ^ locals[48] & 0x5eb066de ^ 0xbe8ed70f) & locals[10]
                 ^ locals[74] & 0x5eb066de ^ 0xe1b4db1d;
locals[87] = (locals[48] ^ 0xcb9d92f8) & 0xff7affb7;
dst[5] = ((locals[46] & 0x10a76d4f ^ locals[87]) & locals[29] ^ (locals[46] & 0xefdd92f8 ^ locals[87]) & locals[10] ^
                  (locals[33] & 0xff7affb7 ^ 0x60568029) & locals[14] ^ locals[33] & 0x9f2c7f9e ^ locals[48] & 0xff7affb7
                  ^ 0x99afecf8) & locals[62] ^
                 ((locals[48] ^ 0xcb9d92f8) & locals[10] & 0xff7affb7 ^ locals[22] & 0x10a76d4f ^ locals[48] & 0x60568029
                  ^ 0xaf4c13df) & locals[29] ^
                 (locals[22] & 0xefdd92f8 ^ locals[48] & 0x60568029 ^ 0xfdfb6d97) & locals[10] ^ locals[74] & 0x60568029 ^
                 0xe203457d;
locals[87] = locals[7] ^ locals[21];
locals[74] = locals[48] & 0x4f56d2ef;
locals[22] = locals[56] ^ locals[21];
locals[56] = locals[56] ^ locals[48];
locals[2] = (locals[74] ^ 0xe2646c22) & locals[21];
dst[6] = ((locals[87] & 0xf4eb3ffd ^ locals[74] ^ 0xbffffd3b) & locals[29] ^
                  (locals[21] & 0xf4eb3ffd ^ locals[74] ^ 0xe6267c0b) & locals[7] ^ locals[56] & 0x4f56d2ef ^ locals[2] ^
                  0x5e8953f1) & locals[13] ^
                 ((locals[7] & 0xf4eb3ffd ^ 0x12cd43f6) & locals[48] ^ locals[22] & 0xf4eb3ffd ^ 0xbdd1b905) & locals[29]
                 ^ (locals[48] & 0x4b14c2c6 ^ locals[21] & 0xf4eb3ffd ^ 0xbdd1b905) & locals[7] ^
                 (locals[7] & 0xf4eb3ffd ^ 0xe2646c22) & locals[54] & locals[10] ^ locals[48] & 0xf3bbed3c ^ locals[2] ^
                 0xb38646a4;
locals[74] = locals[48] & 0xf9ef7d3f;
locals[2] = (locals[74] ^ 0xb53a104d) & locals[21];
dst[7] = ((locals[87] & 0xfffdeefe ^ locals[74] ^ 0x77bf9bd7) & locals[29] ^
                  (locals[21] & 0xfffdeefe ^ locals[74] ^ 0xc497185b) & locals[7] ^ locals[56] & 0xf9ef7d3f ^ locals[2] ^
                  0xb306c692) & locals[13] ^
                 ((locals[7] & 0xfffdeefe ^ 0x3b6af6a5) & locals[48] ^ locals[22] & 0xfffdeefe ^ 0xa6ca3be) & locals[29] ^
                 (locals[48] & 0x88427529 ^ locals[21] & 0xfffdeefe ^ 0xa6ca3be) & locals[7] ^
                 (locals[7] & 0xfffdeefe ^ 0xb53a104d) & locals[54] & locals[10] ^ locals[48] & 0xffd3abe0 ^ locals[2] ^
                 0x65e54891;
locals[74] = locals[48] & 0xfebfffd2;
locals[2] = (locals[74] ^ 0x2c87fff2) & locals[21];
  }
}
