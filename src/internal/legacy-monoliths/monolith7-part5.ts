// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[69] = ~(locals[13] & locals[103] & locals[69]) & locals[95] ^ (locals[24] ^ locals[28]) & locals[73] ^ locals[40];
locals[24] = ~(locals[22] << 2) & locals[49] << 2 ^ locals[33] << 2;
locals[68] = (locals[33] & locals[49]) << 2 ^ ~(locals[49] << 2) & locals[22] << 2;
locals[5] = ~(locals[33] & 0xfffffff3) ^ locals[22] & 0xfffffff3;
locals[43] = (locals[33] ^ locals[22]) & locals[49] & 0xfffffff3;
locals[93] = ~((locals[49] & locals[22]) << 2) ^ locals[33] << 2;
locals[28] = ~locals[43];
locals[51] = (~locals[22] & locals[33] ^ locals[22]) & 0xfffffff3;
locals[3] = (locals[5] ^ locals[43]) & locals[51];
locals[49] = ~(((locals[5] ^ locals[93] ^ locals[68]) & locals[28] ^ locals[93] ^ locals[3]) & locals[24]) ^
                 (~(locals[5] & locals[43]) ^ locals[28]) & locals[51] ^ locals[93] & locals[43] ^ locals[28] ^ locals[5];
locals[8] = (locals[24] & (locals[28] ^ locals[5]) ^ locals[28] ^ locals[5]) & locals[93] ^
                ~(locals[68] & (locals[28] ^ locals[5])) & locals[24] ^ locals[5];
locals[28] = ~(((locals[93] ^ locals[68] ^ locals[43]) & locals[5] ^ locals[28] ^ locals[68] ^ locals[3]) & locals[24]) ^
                 (locals[28] & locals[51] ^ locals[93]) & locals[5] ^ locals[28];
locals[68] = ~(locals[28] << 4) ^ locals[8] << 4;
locals[51] = ((locals[28] ^ locals[49]) & locals[8] ^ locals[28] & locals[49]) << 4 ^ 0xf;
locals[3] = (~locals[49] & locals[28] ^ locals[8]) & 0xffffff0f ^ 0xf0;
locals[43] = (locals[28] & locals[8]) << 4 ^ 0xf;
locals[24] = (~locals[8] & locals[49] ^ ~locals[28]) & 0xffffff0f;
locals[49] = ~(locals[8] & locals[49] & 0xffffff0f) ^ locals[28] & 0xffffff0f;
locals[8] = (~locals[24] ^ locals[3]) & locals[49];
locals[8] = (~locals[68] & locals[43] ^ ~locals[8] ^ locals[24]) & locals[51] ^ (locals[8] ^ locals[24]) & locals[68] ^ locals[24];
locals[93] = ~(((~locals[68] ^ locals[49] ^ locals[43]) & locals[24] ^ locals[68] ^ locals[49] ^ locals[43]) & locals[51]) ^
                 (locals[51] ^ locals[24]) & locals[49] & locals[3] ^ locals[68];
locals[24] = (~((~locals[51] ^ locals[68]) & locals[24]) ^ (~locals[51] ^ locals[68]) & locals[3] ^ locals[51] ^ locals[68]) & locals[49]
                 ^ ~(locals[51] & locals[43]) & locals[68] ^ locals[24];
locals[28] = ~(locals[93] & 0xffff00ff) ^ locals[8] & 0xffff00ff;
locals[51] = (~locals[24] & locals[93] ^ locals[8]) & 0xffff00ff;
locals[3] = (locals[24] ^ locals[93]) << 8;
locals[68] = (~(locals[93] & locals[8]) & locals[24] ^ locals[8]) & 0xffff00ff;
locals[8] = ~(locals[8] << 8) & locals[24] << 8 ^ (locals[93] & locals[8]) << 8;
locals[43] = ~((locals[24] & locals[93]) << 8);
locals[24] = (~((~locals[51] ^ locals[3]) & locals[28]) ^ locals[51] ^ locals[3]) & locals[43] ^
                 ~(((locals[43] ^ locals[28]) & locals[51] ^ locals[43] ^ locals[28]) & locals[68]) ^
                 ~((locals[43] ^ locals[28]) & locals[8]) & locals[3] ^ locals[51];
locals[49] = ~locals[8] ^ locals[43];
locals[93] = ((locals[49] ^ locals[68] ^ locals[28]) & locals[3] ^ locals[68] ^ locals[28]) & locals[51] ^
                 (locals[68] ^ locals[28]) & locals[3] ^ locals[43] ^ locals[68];
locals[51] = ~(((~locals[8] ^ locals[28]) & locals[43] ^ (locals[49] ^ locals[28]) & locals[51] ^ ~locals[28] & locals[8]) & locals[3]) ^
                 ((locals[43] ^ locals[3] ^ locals[28]) & locals[51] ^ locals[43] ^ locals[3] ^ locals[28]) & locals[68] ^
                 (locals[43] ^ 0xffffffff) & locals[28] ^ locals[51];
locals[8] = locals[51] << 0x10;
locals[65] = ~(~locals[8] & locals[93] << 0x10) ^ ~(locals[24] << 0x10) & locals[8];
locals[49] = (locals[51] & locals[93] ^ locals[24]) << 0x10;
locals[68] = ((~locals[51] ^ locals[24]) & locals[93] ^ ~(~locals[24] & locals[51])) & 0xffff;
locals[28] = (~locals[49] ^ locals[65]) & locals[68];
locals[8] = ~(locals[93] << 0x10) & locals[8] ^ locals[24] << 0x10 ^ 0xffff;
locals[24] = ~locals[49] & locals[65] ^ locals[8] ^ locals[68];
locals[22] = ~((~locals[28] ^ locals[49]) & locals[8]) ^ (locals[49] ^ locals[68]) & locals[65] ^ locals[49];
locals[65] = ~((locals[28] ^ locals[49]) & locals[8]) ^ locals[65];
locals[8] = (~locals[70] ^ locals[81]) & locals[65];
locals[7] = (locals[23] ^ locals[81]) & locals[65];
locals[47] = (locals[70] ^ locals[23]) & locals[65] ^ locals[70] ^ locals[23];
locals[71] = (((locals[70] ^ locals[65]) & locals[81] ^ (locals[8] ^ locals[81]) & locals[23]) & locals[22] ^
                  (~locals[7] ^ locals[23] ^ locals[81]) & locals[70] ^ locals[7] ^ locals[23]) & locals[24] ^
                 ~(locals[47] & locals[22]) & locals[81] ^ (locals[70] ^ locals[81]) & locals[23] ^ locals[70];
locals[28] = ~locals[22];
locals[11] = ~locals[65];
locals[33] = ((~(locals[11] & locals[70]) ^ locals[65]) & locals[22] ^
                  ((locals[28] ^ locals[65]) & locals[70] ^ locals[22] ^ locals[65]) & locals[24] ^ locals[23]) & locals[81] ^
                 (locals[23] ^ locals[24]) & locals[70] ^ locals[23] ^ locals[24];
locals[10] = (~(locals[25] & (locals[11] ^ locals[24])) ^ locals[65] ^ locals[24]) & (locals[27] ^ locals[26]) & locals[22] ^
                 (~(~(locals[27] & locals[11]) & locals[26]) ^ locals[65]) & locals[24] ^ (locals[65] ^ ~locals[26]) & locals[27] ^ locals[26]
                 ^ locals[65];
locals[68] = ~locals[45] ^ locals[41];
locals[49] = ~(locals[11] & locals[45]) ^ locals[65];
locals[51] = (~((~(locals[68] & locals[4]) ^ locals[45] ^ locals[41]) & locals[22]) ^ locals[49] & locals[41]) & locals[24] ^
                 ~(locals[49] & locals[22]) & locals[41];
locals[93] = ~(((~((locals[55] ^ locals[35]) & locals[65]) ^ locals[55] ^ locals[35]) & locals[36] ^ locals[11] & locals[55] ^ locals[24])
                   & locals[22]) ^ (locals[36] ^ locals[24]) & locals[65] ^ locals[36] ^ locals[24];
locals[43] = locals[11] & locals[22];
locals[49] = (~((locals[65] & 0x80000000 ^ 0x16) & locals[22]) ^ locals[65]) & locals[24] ^ locals[43] & 0x16;
locals[5] = (~(locals[27] & locals[11]) ^ locals[65]) & locals[25];
locals[3] = (locals[28] ^ locals[65]) & locals[24] ^ locals[43];
locals[19] = (((~((locals[25] ^ locals[65]) & locals[27]) ^ locals[25] & locals[11] ^ locals[65]) & locals[22] ^ locals[5] ^ locals[65]) &
                     locals[24] ^ (~locals[5] ^ locals[65]) & locals[22] ^ locals[27]) & locals[26] ^
                 (~(locals[27] & locals[22] & ~locals[25]) & locals[24] ^ locals[27]) & locals[65] ^ locals[27] ^ locals[24];
locals[5] = locals[74] & locals[3];
locals[20] = ~((~locals[5] ^ locals[98] ^ locals[24]) & locals[34]) ^ (locals[67] ^ locals[24]) & locals[74];
locals[81] = ~((((~locals[8] ^ locals[70]) & locals[23] ^ (~locals[70] ^ locals[65]) & locals[81]) & locals[22] ^ locals[47] & locals[81])
                   & locals[24]) ^ ((locals[7] ^ locals[23] ^ locals[81]) & locals[70] ^ locals[7] ^ locals[23] ^ locals[81]) & locals[22] ^
                 locals[70] ^ locals[81];
locals[8] = (locals[28] & locals[24] ^ locals[22]) & locals[65];
locals[23] = locals[8] ^ locals[22] ^ locals[24];
locals[47] = (~((~(locals[11] & locals[36]) ^ locals[65]) & locals[55]) & locals[22] ^ locals[65]) & locals[24] ^
                 (locals[23] & locals[35] ^ locals[22] ^ locals[65]) & locals[36] ^ locals[22] ^ locals[65];
locals[76] = ~((locals[23] & locals[36] ^ locals[8] ^ locals[22] ^ locals[24]) & locals[55]) ^
                 ~(locals[11] & locals[35] & locals[36] & locals[24]) & locals[22] ^ locals[65];
locals[48] = (~((~(locals[29] & locals[11]) ^ locals[65]) & locals[24]) ^ locals[29] & locals[11] ^ locals[65]) & locals[80] & locals[22]
                 ^ locals[29] & ~(locals[28] & locals[65]) & locals[15] & locals[24] ^ locals[29] ^ locals[80];
locals[55] = ((locals[22] & 0x80000016 ^ 0x7fffffff) & locals[65] ^ locals[22] ^ 0x7fffffff) & locals[24] ^ locals[43];
locals[78] = ~(((locals[65] & 0x80000016 ^ 0x7fffffff) & locals[22] ^ locals[65] ^ 0x16) & locals[24]) ^
                 (locals[43] ^ locals[65]) & 0x7fffffff;
locals[57] = ~((~(locals[3] & locals[15]) & locals[80] ^ locals[24]) & locals[29]) ^ ~locals[24] & locals[80];
locals[8] = ~(locals[11] & locals[24]) ^ locals[65];
locals[23] = ~locals[78];
locals[52] = (((~(locals[67] & locals[22]) ^ locals[98]) & locals[65] ^ locals[98]) & locals[24] ^ locals[98]) & locals[74] ^
                 ~((~(locals[8] & locals[22]) & locals[98] ^ locals[5] ^ locals[24]) & locals[34]) ^ locals[98] ^ locals[24];
locals[67] = (locals[27] ^ locals[26]) & locals[65];
locals[53] = ((~(locals[78] & (locals[13] ^ locals[6])) ^ locals[95] ^ locals[13]) & locals[12] ^
                  (~(locals[23] & locals[13]) ^ locals[78]) & locals[95]) & locals[49] ^ locals[95] ^ locals[78];
locals[88] = ((~((~(locals[11] & locals[98]) ^ locals[65]) & locals[24]) ^ locals[11] & locals[98] ^ locals[65]) & locals[22] ^ locals[98]
            ^ locals[24]) & locals[74] ^ (~(~(locals[28] & locals[65]) & locals[98]) & locals[24] ^ locals[98]) & locals[34];
locals[54] = ((locals[101] ^ locals[94]) & locals[52] ^ locals[101] ^ locals[94]) & locals[20] ^
                 (locals[52] ^ locals[20]) & (locals[101] ^ locals[94]) & locals[88] ^ locals[101] ^ locals[52];
locals[26] = (~((locals[27] ^ locals[67] ^ locals[26]) & locals[25]) ^ locals[27] ^ locals[67] ^ locals[26]) & locals[24] ^
                 ~((locals[11] ^ locals[24]) & locals[26] & locals[22]) & locals[27];
locals[84] = ~locals[62];
locals[66] = (~((locals[84] ^ locals[10]) & locals[44]) ^ locals[84] & locals[10] ^ locals[62]) & locals[17] ^
                 (~((~locals[44] ^ locals[10]) & locals[26]) ^ locals[44] ^ locals[10]) & locals[19] ^
                 ((locals[84] ^ locals[26]) & locals[10] ^ locals[62]) & locals[44] ^ locals[62] & locals[10] ^ locals[26];
locals[36] = ~locals[49];
locals[25] = (~(locals[55] & locals[100]) ^ locals[78] ^ locals[103]) & locals[49] ^ (locals[23] ^ locals[103]) & locals[55];
locals[100] = (locals[23] ^ locals[49]) & locals[13];
locals[74] = ((~locals[100] ^ locals[78] ^ locals[49]) & locals[55] ^ locals[78] ^ locals[49]) & locals[95] ^
                 (~((locals[23] ^ locals[49]) & locals[95]) ^ locals[78] ^ locals[49] ^ locals[100]) & locals[12] & locals[55] ^
                 locals[78] & locals[36];
locals[3] = ~locals[17];
locals[58] = ((locals[19] ^ locals[10] ^ locals[62] ^ locals[3]) & locals[44] ^ (locals[62] ^ locals[19]) & locals[10] ^
                  locals[62] & (locals[19] ^ locals[3]) ^ locals[17]) & locals[26] ^
                 (~(locals[44] & (locals[62] ^ locals[3])) ^ locals[84] & locals[17] ^ locals[62] ^ locals[19]) & locals[10] ^
                 (locals[62] ^ locals[44]) & locals[19] ^ locals[62];
locals[5] = ~locals[94];
locals[67] = locals[94] ^ ~locals[101];
locals[34] = ~((~((locals[20] ^ locals[5]) & locals[88]) ^ (locals[20] ^ ~locals[101]) & locals[94] ^ locals[46] & locals[67] ^
                    locals[101]) & locals[52]) ^ (~(~locals[88] & locals[20]) ^ locals[46] & locals[101]) & locals[94] ^ locals[101];
locals[100] = (locals[78] ^ locals[55]) & locals[49];
locals[59] = locals[55] ^ locals[100];
locals[70] = ~((~((locals[39] & locals[59] ^ locals[55] ^ locals[100]) & locals[82]) ^ locals[39] ^ locals[78] ^ locals[55] ^ locals[100])
                   & locals[42]) ^ (~locals[100] ^ locals[78] ^ locals[55]) & locals[39] ^ locals[78];
locals[100] = ~((locals[82] & locals[59] ^ locals[55] ^ locals[100]) & locals[39] & locals[42]) ^ locals[42] ^ locals[78];
locals[6] = locals[55] ^ locals[49];
locals[7] = locals[55] & locals[36];
locals[89] = ~locals[55];
locals[27] = locals[78] & locals[89];
locals[35] = ~(((~(locals[61] & locals[6]) ^ locals[49] & ~locals[75] ^ locals[55]) & locals[78] ^
                    (~((locals[61] ^ ~locals[75]) & locals[49]) ^ locals[75] ^ locals[61]) & locals[55] ^ locals[75]) & locals[9]) ^
                 (~((locals[78] & locals[6] ^ locals[7]) & locals[61]) ^ locals[55]) & locals[75] ^ locals[27];
locals[85] = locals[55] ^ locals[49] & locals[89];
locals[36] = ((~((~(locals[42] & locals[36]) ^ locals[49]) & locals[78]) ^ locals[49] ^ locals[42] & locals[36]) & locals[55] ^ locals[42]
                ^ locals[78]) & locals[39] ^ ~((~(locals[82] & locals[85]) ^ locals[55] ^ locals[49] & locals[89]) & locals[42]) & locals[78];
locals[39] = ~(((locals[49] & locals[27] ^ locals[9] & locals[59]) & locals[61] ^ locals[9] ^ locals[55]) & locals[75]) ^
                 (~((~((~(~locals[61] & locals[78]) ^ locals[61]) & locals[49]) ^ locals[61]) & locals[55]) ^ locals[78]) & locals[9] ^
                 locals[23] & locals[55];
  }
}
