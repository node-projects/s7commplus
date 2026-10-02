// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[10] = ~((~((locals[10] ^ locals[19] ^ locals[3]) & locals[62]) ^ (locals[17] ^ locals[62]) & locals[44] ^ locals[17]) & locals[26])
                 ^ (locals[44] & locals[3] ^ locals[19] ^ locals[10]) & locals[62] ^ locals[44] ^ locals[10];
locals[26] = ~((~(locals[23] & locals[103]) ^ locals[78]) & locals[73]);
locals[19] = ~((locals[78] & locals[85] ^ locals[55] ^ locals[49]) & locals[40]) & locals[103] ^
                 (locals[78] ^ locals[26] ^ locals[23] & locals[103]) & locals[55] & locals[49] ^ locals[78];
locals[42] = ~((~(((~(locals[55] & locals[50]) ^ locals[73]) & locals[78] ^ locals[40] & locals[55] ^ locals[73]) & locals[103]) ^
                    (locals[73] & locals[89] ^ locals[55]) & locals[78] ^ locals[73]) & locals[49]) ^
                 (locals[78] & locals[103] ^ locals[26]) & locals[55];
locals[23] = (((~((locals[23] ^ locals[55]) & locals[12]) ^ locals[55] ^ locals[27]) & locals[13] ^
                   ~(locals[55] & ~locals[12]) & locals[78] ^ locals[55]) & locals[49] ^
                  (~((~(locals[23] & locals[12]) ^ locals[78]) & locals[13]) ^ locals[78]) & locals[55] ^ locals[78]) & locals[95] ^
                 ~(~(locals[12] & locals[55] & ~locals[13]) & locals[78]) & locals[49];
locals[12] = ((locals[94] ^ locals[20]) & locals[88] ^ (locals[101] ^ locals[20]) & locals[94] ^ locals[20]) & locals[52] ^
                 (~(locals[52] & locals[67]) ^ locals[101] & locals[5] ^ locals[94]) & locals[46] ^
                 (~(locals[88] & locals[5]) ^ locals[94]) & locals[20] ^ locals[101] ^ locals[94];
locals[68] = locals[68] & locals[65];
locals[50] = ~((~locals[68] ^ locals[45] ^ locals[41]) & locals[4]);
locals[20] = (~(~locals[45] & locals[41]) & locals[22] ^ locals[41] ^ locals[50] ^ locals[68]) & locals[24] ^
                 (locals[45] ^ locals[50] ^ locals[68]) & locals[22] ^ locals[45] & locals[41];
locals[50] = ~locals[77];
locals[26] = locals[77] ^ ~locals[63];
locals[103] = (~((locals[70] ^ locals[50]) & locals[100]) ^ locals[21] & locals[26] ^ locals[63] ^ locals[70]) & locals[36] ^
                  (~locals[100] & locals[70] ^ ~locals[21] & locals[63]) & locals[77] ^ locals[63];
locals[67] = (locals[63] ^ locals[77]) & locals[100];
locals[40] = (~locals[67] ^ locals[63] ^ locals[77]) & locals[36] ^ (locals[63] ^ locals[77] ^ locals[67]) & locals[70] ^ locals[77];
locals[68] = (locals[64] ^ ~locals[32]) & locals[25];
locals[73] = (~((locals[32] ^ ~locals[19]) & locals[25]) ^ locals[19] ^ locals[32]) & locals[64] ^
                 ((locals[64] ^ locals[25]) & locals[19] ^ locals[64] ^ locals[25]) & locals[42] ^
                 (locals[32] & locals[64] ^ ~locals[68]) & locals[69] ^ locals[25];
locals[82] = locals[19] & (~locals[42] ^ locals[25]);
locals[27] = (~(locals[64] & (~locals[42] ^ locals[25])) ^ locals[42] ^ locals[25]) & locals[19] ^
                 (~locals[82] ^ locals[42] ^ locals[25]) & locals[69] ^ (locals[42] ^ locals[25]) & locals[64] ^ locals[42];
locals[67] = locals[66] ^ ~locals[58];
locals[52] = locals[58] ^ locals[47];
locals[95] = ~((~(locals[67] & locals[93]) ^ locals[76] & locals[67] ^ locals[58] ^ locals[66]) & locals[10]) ^
                 ((~locals[76] ^ locals[93]) & locals[58] ^ locals[76] ^ locals[93]) & locals[66] ^
                 (~locals[47] & locals[93] ^ locals[58] ^ locals[47]) & locals[76] ^ locals[52] & locals[93] ^ locals[58];
locals[29] = (~(((~(~locals[29] & locals[22]) ^ locals[29]) & locals[65] ^ locals[29]) & locals[24]) ^ locals[29]) & locals[80] ^
                 (~(locals[8] & locals[15] & locals[22]) ^ locals[24]) & locals[29] ^ locals[24];
locals[8] = (locals[57] ^ ~locals[29]) & locals[48];
locals[61] = (((~((locals[4] ^ locals[65]) & locals[22]) ^ locals[11] & locals[4] ^ locals[65]) & locals[41] ^
                   (~(locals[22] & locals[83]) ^ locals[4]) & locals[65] ^ locals[4]) & locals[45] ^
                  (~((~(locals[28] & locals[41]) ^ locals[22]) & locals[4]) ^ locals[41] ^ locals[22]) & locals[65] ^
                  (locals[22] ^ locals[83]) & locals[41] ^ locals[4] ^ locals[22]) & locals[24] ^
                 (~((locals[45] & locals[11] & locals[4] ^ locals[65]) & locals[22]) ^ locals[45]) & locals[41] ^ locals[45] ^ locals[22];
locals[67] = (~locals[72] & locals[18] ^ locals[57] ^ locals[8]) & locals[79] ^ (~locals[8] ^ locals[57]) & locals[72] ^ locals[48];
locals[13] = ~(((locals[58] ^ locals[76] ^ locals[47] ^ locals[93]) & locals[66] ^ (locals[76] ^ locals[47] ^ locals[93]) & locals[58] ^
                    locals[76] ^ locals[47] ^ locals[93]) & locals[10]) ^
                 ((locals[47] ^ locals[93]) & locals[66] ^ locals[47] ^ locals[93]) & locals[58] ^
                 ((locals[52] ^ locals[93]) & locals[66] ^ locals[58]) & locals[76] ^ locals[66] ^ locals[47];
locals[80] = ~locals[64] & locals[32];
locals[41] = ~((~((~locals[18] ^ locals[72]) & locals[79]) ^ (locals[29] ^ locals[57]) & locals[72] ^ locals[29]) & locals[48]) ^
                 (locals[18] & locals[79] ^ locals[57]) & locals[72] ^ locals[79];
locals[19] = (locals[42] & ~locals[19] ^ locals[64] & ~locals[32]) & locals[25] ^
                 (locals[42] ^ locals[80] ^ locals[82] ^ locals[68]) & locals[69] ^ locals[64];
locals[42] = ~(((~locals[34] ^ locals[54] ^ locals[51]) & locals[61] ^ locals[34] ^ locals[54] ^ locals[51]) & locals[12]) ^
                 ((locals[61] ^ locals[12]) & locals[51] ^ locals[61] ^ locals[12]) & locals[20] ^ locals[34];
locals[28] = (~(locals[36] & locals[26]) ^ locals[63] & locals[50] ^ locals[77]) & locals[21] ^
                 (~((locals[77] ^ locals[70]) & locals[100]) ^ locals[77] ^ locals[70]) & locals[36] ^
                 (~(locals[100] & locals[50]) ^ locals[77]) & locals[70] ^ locals[63];
locals[8] = ~locals[19];
locals[15] = locals[19] & ~locals[73];
locals[15] = (~((locals[23] ^ locals[8]) & locals[53]) ^ locals[19] ^ locals[23]) & locals[74] ^
                 ~((~(locals[23] & (locals[73] ^ locals[8])) ^ locals[73] ^ locals[15]) & locals[27]) ^
                 ((locals[73] ^ locals[53]) & locals[19] ^ locals[73]) & locals[23] ^ locals[15];
locals[76] = (locals[66] & locals[52] ^ locals[47] & ~locals[58]) & locals[10] ^
                 ((locals[58] ^ locals[76]) & locals[66] ^ locals[58] ^ locals[76]) & locals[47] ^
                 ~((locals[66] ^ locals[47]) & locals[76]) & locals[93] ^ locals[76];
locals[4] = (~(locals[75] & locals[59]) ^ locals[78] & locals[55]) & locals[9] ^ ~(locals[78] & locals[14]) & locals[55];
locals[50] = ~((~((locals[40] ^ locals[103] ^ locals[39] ^ locals[35]) & locals[4]) ^ locals[40] ^ locals[103] ^ locals[39]) & locals[28])
                 ^ locals[4] & locals[35] ^ locals[40];
locals[70] = (~((~locals[40] ^ locals[103] ^ locals[39] ^ locals[35]) & locals[4]) ^ locals[40] ^ locals[39]) & locals[28] ^
                 (locals[40] ^ locals[39]) & locals[4] ^ locals[39];
locals[26] = ((locals[61] ^ locals[54]) & locals[12] ^ (locals[20] ^ ~locals[61]) & locals[51] ^ locals[20]) & locals[34] ^
                 (~(~locals[54] & locals[12]) ^ ~locals[51] & locals[20]) & locals[61] ^ locals[12];
locals[25] = locals[76] >>> 0x1f;
locals[45] = ~locals[25] & locals[95] >>> 0x1f ^ ~(locals[13] >>> 0x1f) & locals[25];
locals[29] = ((locals[18] ^ locals[72] ^ locals[57] ^ ~locals[29]) & locals[79] ^ locals[57]) & locals[48] ^ ~locals[79] & locals[57] ^
                 locals[79] ^ locals[72];
locals[100] = (locals[19] ^ locals[73]) & locals[53];
locals[100] = ~((locals[19] ^ locals[73] ^ locals[100]) & locals[74]) ^ (~locals[100] ^ locals[19] ^ locals[73]) & locals[23] ^ locals[19];
locals[68] = ~(locals[95] >>> 0x1f) & locals[25] ^ locals[13] >>> 0x1f;
locals[83] = ((~locals[67] ^ locals[29]) & locals[71] ^ locals[67] & ~locals[29] ^ locals[29]) & locals[41] ^
                 ~((locals[81] ^ locals[29]) & locals[67]) & locals[71] ^ ~((~locals[67] ^ locals[71]) & locals[81]) & locals[33] ^ locals[67];
locals[51] = ~(((locals[34] ^ locals[54] ^ locals[51]) & locals[61] ^ locals[34] ^ locals[51]) & locals[12]) ^
                 (~((locals[12] ^ ~locals[61]) & locals[51]) ^ locals[61] ^ locals[12]) & locals[20] ^ (~locals[34] ^ locals[51]) & locals[61]
                 ^ locals[51];
locals[19] = (~((~locals[73] ^ locals[74]) & locals[53]) ^ locals[27] & (locals[73] ^ locals[8]) ^ locals[73] & locals[8] ^ locals[74]) &
            locals[23] ^ (~(~locals[27] & locals[19]) ^ ~locals[53] & locals[74]) & locals[73] ^ locals[19];
locals[27] = locals[51] * 2;
locals[25] = locals[26] * 2;
locals[20] = ~locals[25] ^ locals[27];
locals[27] = ~(~locals[27] & locals[25]) & locals[42] * 2 ^ locals[27];
locals[23] = locals[95] * 2;
locals[93] = ~((locals[76] & locals[13]) * 2) ^ locals[23];
locals[4] = ((locals[28] ^ locals[39] ^ locals[35]) & locals[4] ^ locals[39]) & locals[40] ^
                ~((locals[40] ^ ~locals[4]) & locals[103]) & locals[28] ^ locals[39] & ~locals[4] ^ locals[4];
locals[74] = (locals[50] ^ locals[4]) >>> 0x1f;
locals[47] = ~(~(locals[100] * 2) & locals[19] * 2) ^ (locals[15] & locals[100]) * 2;
locals[28] = (~locals[81] ^ locals[29]) & locals[41];
locals[8] = ((~locals[29] ^ locals[33]) & locals[41] ^ ~locals[33] & locals[29] ^ locals[33]) & locals[67] ^
                ((~locals[41] ^ locals[33]) & locals[81] ^ locals[41] ^ locals[33]) & locals[71] ^ locals[28] & locals[33];
locals[9] = ~((locals[42] & locals[51]) * 2) & locals[25] ^ ~(locals[42] * 2);
locals[39] = (locals[70] >>> 0x1f & ~locals[74] ^ ~(locals[50] >>> 0x1f)) & 1;
locals[10] = ~(locals[13] * 2) & locals[23] ^ locals[76] * 2;
locals[67] = (locals[41] ^ locals[81] ^ locals[29]) & locals[67];
locals[41] = ~((~locals[67] ^ locals[28]) & locals[33]) ^ (locals[67] ^ locals[28]) & locals[71] ^ locals[41];
locals[33] = (locals[26] ^ locals[51]) >>> 0x1f;
locals[95] = (locals[76] & locals[95] ^ locals[13]) >>> 0x1f;
locals[34] = ~(locals[4] >>> 0x1f) & locals[50] >>> 0x1f;
locals[25] = ~((locals[51] & locals[42]) >>> 0x1f) & locals[26] >>> 0x1f ^ locals[42] >>> 0x1f;
locals[35] = ~(~(~(locals[51] >>> 0x1f) & locals[26] >>> 0x1f) & locals[42] >>> 0x1f) ^ locals[51] >>> 0x1f;
locals[28] = locals[25] ^ 0xfffffffe;
locals[26] = ~(locals[83] >>> 0x1f) & locals[8] >>> 0x1f ^ locals[41] >>> 0x1f ^ 0xfffffffe;
locals[29] = (locals[19] & locals[100] ^ locals[15]) * 2;
locals[71] = ~(locals[19] * 2) & locals[100] * 2 ^ locals[15] * 2;
locals[51] = ~(locals[41] * 2) & locals[8] * 2 ^ locals[83] * 2;
locals[12] = locals[51] ^ 1;
locals[23] = ~(locals[76] * 2) & locals[13] * 2 ^ locals[23];
locals[13] = (locals[15] & locals[19] ^ locals[100]) >>> 0x1f;
locals[67] = ~(locals[19] >>> 0x1f) & locals[15] >>> 0x1f ^ (locals[100] & locals[19]) >>> 0x1f;
locals[100] = ~(~(locals[15] >>> 0x1f) & locals[19] >>> 0x1f) ^ locals[100] >>> 0x1f;
locals[14] = ~(locals[83] * 2) & locals[41] * 2 ^ locals[8] * 2 ^ 1;
locals[15] = ((locals[8] ^ locals[83]) & locals[41] ^ locals[83]) * 2 ^ 1;
locals[36] = locals[77] & ~locals[63];
locals[19] = locals[55] & 0x9bd093c0;
dst[0] = ((locals[63] & 0xf66ffcff ^ locals[49] & 0x6dbf6f3f ^ 0xfbf5f7db) & locals[78] ^
                (locals[19] ^ locals[77] & 0x6dbf6f3f ^ 0x7b28b2ef) & locals[63] ^
                (locals[49] & 0x6dbf6f3f ^ 0x964a98e4) & locals[55] ^ locals[77] & 0x6dbf6f3f ^ 0xa4e02313) & locals[21] ^
               ((locals[55] & 0x6dbf6f3f ^ 0xe0f8212f) & locals[49] ^ locals[36] & 0xf66ffcff ^ locals[55] & 0xd9a0b24 ^
                0xb92f7e67) & locals[78] ^ ((locals[19] ^ 0x1697ddd0) & locals[63] ^ locals[19] ^ 0x1697ddd0) & locals[77] ^
               (locals[49] & 0x8d474e10 ^ 0x6b7de4bf) & locals[55] ^ 0xc790ab19;
locals[40] = locals[55] & 0xcc26622f;
locals[19] = locals[55] & 0x70cd4c92;
dst[1] = ((locals[63] & 0x3bdddfdf ^ locals[49] & 0xf7fbbdf0 ^ 0xdeeefaaf) & locals[78] ^
                  (locals[77] & 0xf7fbbdf0 ^ locals[40] ^ 0x19c58f5c) & locals[63] ^
                  (locals[49] & 0xf7fbbdf0 ^ 0x2915475f) & locals[55] ^ locals[77] & 0xf7fbbdf0 ^ 0xe152d913) & locals[21]
                 ^ ((locals[55] & 0xf7fbbdf0 ^ 0xd5e3ed73) & locals[49] ^ (locals[36] ^ 0x2498ecc) & 0x3bdddfdf ^
                    locals[55] & 0xe5332570) & locals[78] ^
                 ((locals[40] ^ 0xee3e32ac) & locals[63] ^ locals[40] ^ 0xee3e32ac) & locals[77] ^
                 (locals[49] & 0x22185083 ^ 0x1fedfdf3) & locals[55] ^ 0xf163ad26;
locals[3] = locals[62] & locals[3];
dst[2] = (((locals[77] ^ 0xfe9b5e10) & 0x9f76ffff ^ locals[19]) & locals[63] ^
                  (locals[63] & 0xefbbb36d ^ locals[49] & 0x9f76ffff ^ 0xfddf4ff6) & locals[78] ^
                  (locals[49] & 0x9f76ffff ^ 0x62a9b009) & locals[55] ^ locals[77] & 0x9f76ffff ^ 0x7fbd64ed) & locals[21]
                 ^ ((locals[55] & 0x9f76ffff ^ 0xeedf1282) & locals[49] ^ locals[36] & 0xefbbb36d ^
                    locals[55] & 0x1264fc9b ^ 0x5c90dd10) & locals[78] ^
                 ((locals[19] ^ 0x164a1ef) & locals[63] ^ locals[19] ^ 0x164a1ef) & locals[77] ^
                 (locals[49] & 0x71a9ed7d ^ 0xaf5b1b76) & locals[55] ^ 0xfc2a1d4;
locals[21] = locals[84] & locals[24] ^ locals[65];
locals[19] = locals[65] & 0x8c739bb0 ^ 0x8f191b20;
dst[3] = (locals[22] & 0x8f191b20 ^ locals[65] & 0x36a8090 ^ locals[3] & 0x8c739bb0 ^ 0x74c5fe6f) & locals[24] ^
                 (locals[19] & locals[62] ^ locals[21] & 0x8c739bb0 ^ 0x8f191b20) & locals[44] ^
                 (locals[19] & locals[17] ^ locals[65] & 0x8c739bb0 ^ 0x8f191b20) & locals[62] ^ locals[43] & 0x8f191b20 ^
                 locals[65] & 0x77af7eff ^ 0xc7f9ec49;
locals[19] = locals[65] & 0xe39c1007 ^ 0x5eb066de;
dst[4] = (locals[3] & 0xe39c1007 ^ locals[65] & 0xbd2c76d9 ^ locals[22] & 0x5eb066de ^ 0x66f7b961) & locals[24] ^
                 (locals[62] & locals[19] ^ locals[21] & 0xe39c1007 ^ 0x5eb066de) & locals[44] ^
                 (locals[17] & locals[19] ^ locals[65] & 0xe39c1007 ^ 0x5eb066de) & locals[62] ^ locals[65] & 0xdbdbcfb8 ^
                 locals[43] & 0x5eb066de ^ 0xe1b4db1d;
locals[19] = locals[65] & 0x10a76d4f ^ 0x60568029;
dst[5] = (locals[3] & 0x10a76d4f ^ locals[22] & 0x60568029 ^ locals[65] & 0x70f1ed66 ^ 0xdfbdfeb9) & locals[24] ^
                 (locals[62] & locals[19] ^ locals[21] & 0x10a76d4f ^ 0x60568029) & locals[44] ^
                 (locals[17] & locals[19] ^ locals[65] & 0x10a76d4f ^ 0x60568029) & locals[62] ^ locals[65] & 0xaf4c13df ^
                 locals[43] & 0x60568029 ^ 0xe203457d;
locals[43] = locals[18] ^ locals[72];
locals[3] = locals[79] ^ locals[65];
locals[17] = (locals[79] & 0x4f56d2ef ^ locals[43] & 0xf4eb3ffd ^ 0xe2646c22) & locals[11];
dst[6] = ((locals[72] & 0xbbbded12 ^ 0xf0a92fd4) & locals[18] ^
                  (locals[65] & 0x4f56d2ef ^ 0xe6267c0b) & locals[72] ^ 0x5e8953f1) & locals[79] ^
                 ((locals[65] & 0x4f56d2ef ^ 0x168f53df) & locals[72] ^ locals[65] & 0xf0a92fd4 ^ 0xab5eeada) & locals[18]
                 ^ ((locals[3] & 0x4f56d2ef ^ locals[43] & 0xf4eb3ffd ^ 0xe2646c22) & locals[22] ^ locals[17]) & locals[24] ^
                 (locals[65] & 0xbffffd3b ^ 0xbdd1b905) & locals[72] ^ locals[22] & locals[17] ^ locals[65] & 0x5e8953f1 ^
                 0xb38646a4;
  }
}
