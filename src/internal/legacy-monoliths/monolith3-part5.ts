// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[62] = ((~(~locals[17] & locals[57]) ^ locals[17]) & locals[31] ^
                  ~((locals[31] ^ locals[57] ^ ~(locals[17] & locals[45])) & locals[11])) & locals[46] ^ locals[17];
locals[73] = (locals[27] ^ locals[85]) & 0xffffff0f;
locals[41] = ~(locals[85] << 4) & locals[27] << 4 ^ (locals[64] & locals[85]) << 4;
locals[40] = ~(locals[27] << 4) & locals[85] << 4 ^ locals[64] << 4;
locals[51] = ~(locals[39] & 0xffffff0f);
locals[54] = ~(locals[39] << 4) ^ locals[64] << 4;
locals[85] = (locals[64] & (locals[27] ^ locals[85]) ^ locals[39]) & 0xffffff0f;
locals[27] = ((locals[40] ^ locals[73]) & locals[41] ^ locals[40] ^ locals[73]) & locals[51] ^
                 (locals[40] & (locals[41] ^ locals[51]) ^ locals[41] ^ locals[51]) & locals[54] ^
                 ~(locals[85] & (locals[41] ^ locals[51])) & locals[73] ^ locals[41];
locals[74] = (~((locals[40] ^ locals[51] ^ locals[85]) & locals[41]) ^ locals[40] ^ locals[51] ^ locals[85]) & locals[73] ^
                 ((locals[41] ^ locals[73]) & locals[40] ^ locals[41] ^ locals[73]) & locals[54] ^ locals[51];
locals[54] = (locals[54] & (locals[39] & 0xffffff0f ^ locals[73]) ^ 0xffffffff ^ locals[51] ^ locals[73]) & locals[40] ^
                 (locals[85] & locals[73] ^ locals[41] ^ locals[54]) & locals[51] ^ (~locals[41] ^ locals[54]) & locals[73] ^ locals[54];
locals[64] = ~(~(locals[54] << 8) & locals[74] << 8) ^ (locals[54] ^ locals[27]) << 8;
locals[40] = (locals[74] & locals[27] ^ locals[54]) << 8;
locals[41] = ~(locals[27] << 8) & locals[74] << 8 ^ locals[54] << 8;
locals[73] = (~locals[27] & locals[74] ^ locals[54]) & 0xffff00ff;
locals[51] = (~locals[54] & locals[27] ^ locals[74]) & 0xffff00ff;
locals[74] = ((locals[54] ^ locals[74]) & locals[27] ^ locals[54]) & 0xffff00ff;
locals[85] = ~locals[41] ^ locals[64];
locals[27] = (~(locals[51] & locals[85]) ^ locals[73] & locals[85] ^ locals[41] ^ locals[64]) & locals[40] ^ locals[51] ^ locals[41];
locals[64] = ~((~((locals[74] ^ locals[41]) & locals[73]) ^ ~locals[74] & locals[41]) & locals[51]) ^
                 (~((locals[74] ^ locals[40]) & locals[41]) ^ locals[74] ^ locals[40]) & locals[73] ^
                 (locals[73] ^ locals[41]) & locals[40] & locals[64];
locals[41] = ~((~(locals[40] & locals[85]) ^ locals[74] ^ locals[41]) & locals[51]) ^
                 (locals[74] ^ locals[41] ^ locals[40] & locals[85]) & locals[73] ^ locals[41];
locals[10] = (locals[64] ^ locals[27]) & 0xffff;
locals[85] = locals[64] & locals[27] & 0xffff;
locals[40] = locals[41] << 0x10;
locals[51] = (locals[41] ^ locals[64]) << 0x10;
locals[73] = (locals[41] & (locals[64] ^ locals[27]) ^ locals[27]) & 0xffff;
locals[41] = ~(~(locals[27] << 0x10) & locals[64] << 0x10) ^ locals[40];
locals[40] = ~(~(~locals[40] & locals[64] << 0x10) & locals[27] << 0x10) ^ locals[40];
locals[29] = ~((locals[51] & (~locals[40] ^ locals[85]) ^ locals[40] & locals[85]) & locals[41]) ^
                 (locals[10] & (~locals[40] ^ locals[85]) ^ locals[40] & locals[85]) & locals[73] ^ locals[85] ^ locals[10];
locals[48] = ((~locals[51] ^ locals[85]) & locals[41] ^ locals[73] & (locals[85] ^ locals[10]) ^ locals[85] ^ locals[10]) & locals[40] ^
                 (~locals[10] & locals[73] ^ locals[41] & locals[51] ^ locals[10]) & locals[85] ^ locals[10];
locals[10] = ((locals[40] ^ locals[51]) & (locals[85] ^ locals[10]) ^ locals[40] ^ locals[51]) & locals[41] ^ locals[40] ^ locals[10];
locals[78] = (locals[56] ^ locals[4]) & locals[10];
locals[30] = (locals[5] ^ locals[4] ^ locals[78]) & locals[29] ^ (locals[5] ^ locals[56]) & locals[10] ^ locals[5] ^ locals[4];
locals[85] = ~locals[10];
locals[58] = locals[29] ^ locals[85];
locals[41] = locals[48] & locals[58];
locals[51] = locals[10] ^ locals[41];
locals[15] = (locals[11] & locals[51] ^ locals[10] ^ locals[29]) & locals[57] ^ (locals[29] ^ locals[41]) & locals[11] ^ locals[10] ^
                 locals[29];
locals[76] = ~locals[29];
locals[16] = ((~(locals[48] & 0xffffffe9) ^ locals[29] & 0x16) & locals[10] ^ locals[48] & locals[76] & 0xffffffe9) &
                 0x7fffffff;
locals[73] = ((locals[10] ^ locals[48]) & locals[12] ^ locals[10] ^ locals[48]) & locals[29] ^ locals[10] ^ locals[48];
locals[59] = locals[48] ^ locals[29];
locals[77] = ((locals[59] & locals[57] ^ locals[48] ^ locals[29]) & locals[31] ^
                  (locals[31] & locals[59] ^ locals[29] ^ locals[76] & locals[57]) & locals[11] ^ locals[57]) & locals[10] ^
                 (~((~locals[11] ^ locals[57]) & locals[29]) ^ locals[11] ^ locals[57]) & locals[31] & locals[48] ^
                 (locals[11] ^ locals[57]) & locals[29] ^ locals[11] ^ locals[57];
locals[64] = ~locals[1] & locals[70];
locals[74] = locals[29] & (~locals[64] ^ locals[1]);
locals[40] = ((~(locals[70] & locals[51]) ^ locals[10] ^ locals[41]) & locals[1] ^
                  (locals[36] & locals[29] ^ locals[70] ^ locals[10]) & locals[48] ^ locals[10]) & locals[43] ^
                 (~locals[74] ^ locals[64]) & locals[48] ^ locals[1];
locals[39] = ~((~(locals[5] & locals[51]) ^ locals[10] ^ locals[29]) & locals[4]) ^ (~locals[41] ^ locals[29]) & locals[5] ^ locals[10] ^
                 locals[29];
locals[57] = (~((~(locals[58] & locals[57]) ^ locals[10] ^ locals[29]) & locals[48]) ^ (locals[29] & locals[45] ^ locals[31]) & locals[10]
            ) & locals[11] ^ (~(locals[76] & locals[57]) ^ locals[29]) & locals[31] & locals[10] ^ locals[57];
locals[54] = ~locals[48];
locals[56] = locals[54] & locals[10];
locals[41] = ((~(locals[54] & locals[17]) ^ locals[48]) & locals[10] ^ (locals[51] & locals[17] ^ locals[56]) & locals[46]) & locals[9] ^
                 ~((~(locals[46] & locals[76]) ^ locals[10]) & locals[48]) & locals[17] ^ locals[10];
locals[27] = (~((locals[8] & locals[54] ^ locals[48]) & locals[3]) ^ locals[48]) & locals[10] ^
                 ((~(locals[3] & locals[76]) ^ locals[29]) & locals[32] ^ locals[3]) & locals[48];
locals[45] = (locals[10] & 0x7fffffff ^ locals[48]) & locals[29] ^ (locals[48] ^ 0x80000000) & locals[10] ^ locals[48];
locals[11] = locals[5] & locals[58];
locals[53] = ~((~((~(locals[29] & locals[23]) ^ locals[46] ^ locals[17]) & locals[9]) ^
                    (~(locals[46] & locals[76]) ^ locals[29]) & locals[17] ^ locals[29]) & locals[10] & locals[48]) ^ locals[48] ^ locals[17];
locals[31] = (~((~(locals[4] & locals[58]) ^ locals[11] ^ locals[10] ^ locals[29]) & locals[89]) ^
                  (~locals[11] ^ locals[10] ^ locals[29]) & locals[4] ^ locals[11] ^ locals[10] ^ locals[29]) & locals[48] ^
                 (~locals[78] ^ locals[5] ^ locals[4]) & locals[29] ^ ~(~locals[5] & locals[4]) & locals[10];
locals[17] = ~(((~((~(locals[10] & locals[23]) ^ locals[46] ^ locals[17]) & locals[29]) ^ locals[46] ^ locals[17]) & locals[9] ^
                    (~((~(locals[46] & locals[85]) ^ locals[10]) & locals[17]) ^ locals[10]) & locals[29] ^ locals[46] & locals[17] ^
                    locals[10]) & locals[48]) ^ ((locals[9] ^ locals[17]) & locals[46] ^ locals[9] & ~locals[17]) & locals[10] ^ locals[17];
locals[5] = ~locals[8] ^ locals[32];
locals[4] = (~(((~(locals[5] & locals[10]) ^ locals[8] ^ locals[32]) & locals[29] ^ locals[8] ^ locals[32]) & locals[3]) ^
                 ~(locals[29] & locals[85]) & locals[32] ^ locals[10]) & locals[48] ^
                (~((locals[8] ^ locals[32]) & locals[3]) ^ locals[32]) & locals[10] ^ locals[3];
locals[9] = locals[57] ^ locals[14] ^ locals[33];
locals[46] = locals[14] ^ locals[33];
locals[65] = ((~locals[15] ^ locals[14] ^ locals[33]) & locals[57] ^ ~(locals[77] & locals[9]) ^ locals[46] & locals[15] ^ locals[14]) &
            locals[62] ^ (~locals[57] ^ locals[77] ^ locals[15]) & locals[14] ^ locals[15];
locals[3] = ~(~(((~(locals[5] & locals[29]) ^ locals[8] ^ locals[32]) & locals[3] ^ locals[32] & locals[76]) & locals[48]) & locals[10]) ^
                locals[3];
locals[79] = ((~locals[27] ^ locals[34]) & locals[75] ^ (locals[4] ^ locals[27]) & locals[3] ^ locals[4]) & locals[50] ^
                 (~locals[3] & locals[4] ^ locals[75] & locals[34] ^ locals[3]) & locals[27] ^ locals[3] ^ locals[34];
locals[23] = ~(~(locals[12] & locals[59]) & locals[10]) ^ locals[48];
locals[60] = ~((locals[10] & 0x16 ^ locals[54]) & locals[29] & 0x7fffffff) ^
                 ((locals[48] ^ 0x16) & locals[10] ^ locals[48]) & 0x7fffffff;
locals[8] = ~locals[60];
locals[78] = (locals[60] ^ ~(locals[8] & locals[26])) & locals[49];
locals[59] = ~((~(((~(locals[60] & locals[67]) ^ locals[49] ^ locals[26]) & locals[61] ^ locals[60] ^ locals[78]) & locals[45]) ^
                    locals[61]) & locals[16]) ^ locals[45] & locals[61];
locals[12] = (~(locals[12] & locals[48] & locals[85]) ^ locals[10] ^ locals[48]) & locals[29] ^ locals[12];
locals[5] = (locals[8] ^ locals[16]) & locals[45];
locals[85] = locals[5] ^ locals[16];
locals[67] = ~((~((~(locals[1] & locals[85]) ^ locals[45] & locals[8]) & locals[70]) ^ (locals[1] & locals[8] ^ locals[60]) & locals[45])
                   & locals[43]) ^ (~((~(locals[8] & locals[70]) ^ locals[60]) & locals[1]) ^ locals[70]) & locals[45] ^ locals[70];
locals[11] = ((~((locals[1] & locals[58] ^ locals[10]) & locals[70]) ^ locals[1] & locals[58] ^ locals[10] ^ locals[29]) & locals[48] ^
                  locals[10] & (~locals[64] ^ locals[1])) & locals[43] ^
                 (~((~(locals[1] & locals[54]) ^ locals[48]) & locals[70]) ^ locals[1] & locals[54] ^ locals[48]) & locals[10] ^ locals[1] ^
                 locals[48];
locals[32] = ~locals[45];
locals[58] = (~locals[78] ^ locals[60]) & locals[45];
locals[22] = ~((~(locals[22] & locals[45]) ^ locals[18]) & locals[16]) ^ locals[45] & locals[18];
locals[78] = ((~(locals[32] & locals[49]) ^ locals[45]) & locals[26] & locals[16] ^ ~locals[58]) & locals[61] ^ locals[58] ^ locals[16];
locals[58] = ~locals[31];
locals[69] = ~locals[7] ^ locals[21];
locals[89] = (~((locals[58] ^ locals[21]) & locals[39]) ^ (locals[58] ^ locals[7]) & locals[21] ^ locals[13] & locals[69] ^ locals[7]) &
            locals[30] ^ (~(~locals[39] & locals[31]) ^ locals[13] & locals[7]) & locals[21] ^ locals[31];
locals[26] = ((locals[85] & locals[26] ^ locals[32] & locals[16]) & locals[49] ^ (~(locals[8] & locals[26]) ^ locals[16]) & locals[45]) &
            locals[61] ^ ~((~(locals[32] & locals[26]) ^ locals[45]) & locals[49]) & locals[16] ^ locals[45];
locals[61] = ((~locals[5] ^ locals[16]) & locals[70] ^ (locals[60] ^ locals[16]) & locals[45] ^ locals[16]) & locals[43] ^
                 locals[45] & locals[36];
locals[49] = (~(((~(locals[1] & locals[8]) ^ locals[60]) & locals[70] ^ locals[60]) & locals[45]) ^ locals[70]) & locals[43] ^
                 (~((~(locals[32] & locals[70]) ^ locals[45]) & locals[43]) ^ locals[32] & locals[70] ^ locals[45]) & locals[1] & locals[16] ^
                 locals[45] & locals[70];
locals[32] = ((((locals[60] ^ locals[45]) & locals[18] ^ locals[32] & locals[60] ^ locals[45]) & locals[84] ^
                   locals[60] & locals[45] & locals[18]) & locals[42] ^ ~(locals[60] & locals[45] & locals[84]) & locals[18] ^ locals[45]) &
            locals[16] ^ ~(~((~locals[84] & locals[42] ^ locals[84]) & locals[60]) & locals[18]) & locals[45];
locals[8] = (~((locals[31] ^ locals[21]) & locals[39]) ^ (locals[31] ^ locals[7]) & locals[21] ^ locals[7]) & locals[30] ^
                (~(locals[69] & locals[30]) ^ ~locals[21] & locals[7] ^ locals[21]) & locals[13] ^
                (locals[31] & locals[39] ^ locals[7]) & ~locals[21] ^ locals[31];
locals[5] = (locals[59] ^ locals[26]) & locals[78];
locals[5] = (~locals[5] ^ locals[44] ^ locals[59]) & locals[35] ^ (locals[5] ^ locals[44] ^ locals[59]) & locals[66] ^ locals[78];
locals[18] = (locals[28] ^ locals[55]) & (locals[45] ^ locals[16]) & locals[60] ^ locals[16] ^ locals[18];
locals[85] = ~(((~locals[78] ^ locals[35]) & locals[44] ^ locals[78] ^ locals[35]) & locals[66]) ^
                 ((~locals[44] ^ locals[59] ^ locals[26]) & locals[35] ^ locals[59]) & locals[78] ^ ~locals[35] & locals[59] ^ locals[35];
locals[84] = ~((locals[15] ^ locals[62]) & locals[57]) & locals[77] ^ (locals[9] & locals[15] ^ locals[57] ^ locals[33]) & locals[62] ^
                 locals[15] & locals[14] ^ locals[57];
locals[1] = ~((~((locals[1] & locals[51] ^ locals[48] & locals[76]) & locals[70]) ^ locals[1] ^ locals[48]) & locals[43]) ^
                (locals[74] ^ locals[64]) & locals[48] ^ locals[1];
locals[43] = (~locals[14] ^ locals[33]) & locals[62];
locals[36] = ~locals[22];
locals[74] = ~((locals[57] & ~locals[15] ^ locals[43] ^ locals[15] ^ locals[14]) & locals[77]) ^ (~locals[43] ^ locals[14]) & locals[57] ^
                 locals[15] ^ locals[62];
locals[43] = locals[6] ^ locals[87] ^ locals[32] ^ locals[36];
locals[55] = ~(((locals[87] ^ locals[32] ^ locals[36]) & locals[6] ^ (locals[32] ^ locals[36]) & locals[87] ^ ~(locals[18] & locals[43]) ^
                    locals[32]) & locals[88]) ^ (locals[22] ^ locals[18] ^ locals[32]) & locals[6] & locals[87] ^
                 (locals[18] ^ locals[32]) & locals[22] ^ locals[32];
locals[36] = locals[6] & locals[87];
locals[64] = (locals[88] & locals[43] ^ locals[32] ^ locals[36]) & locals[18] ^ (locals[32] ^ locals[36]) & locals[88] ^ locals[22] ^
                 locals[36];
locals[51] = ~(((locals[65] ^ locals[84]) & (locals[17] ^ locals[41]) ^ locals[65] ^ locals[84]) & locals[74]) ^
                 (~locals[17] ^ locals[41]) & locals[65] & locals[84] ^ ~locals[41] & locals[17] ^ locals[53];
locals[43] = (~locals[6] ^ locals[87]) & locals[88];
  }
}
