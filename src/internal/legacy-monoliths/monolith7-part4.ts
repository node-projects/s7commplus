// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[43] = (locals[17] & locals[3]) >>> 1;
locals[32] = ((~((~((locals[87] ^ locals[31]) & locals[86]) ^ locals[31]) & locals[56]) ^ locals[31]) & (locals[1] ^ locals[37]) ^
                  locals[31] ^ locals[56]) * 2;
locals[2] = ~locals[32] & locals[49] & locals[7];
locals[3] = ~(locals[54] << 0x1f) & ~(locals[42] << 0x1f) & 0x80000000;
locals[81] = ~((locals[54] & locals[42]) << 0x1f) & 0x80000000;
locals[60] = ~locals[49] & locals[32] & locals[7] ^ 1;
locals[18] = locals[18] << 0x1f;
locals[6] = locals[6] << 0x1f;
locals[47] = locals[47] << 0x1f;
locals[17] = ~(~(~locals[18] & locals[6]) & locals[47]) ^ (locals[14] & locals[22]) << 0x1f;
locals[4] = locals[40] << 0x1f & locals[4];
locals[5] = ~((locals[11] ^ locals[22]) << 0x1f) & 0x80000000;
locals[36] = ~(((locals[81] ^ locals[9]) & (locals[46] ^ locals[55]) ^ locals[46] ^ locals[55]) & locals[3]) ^
                 ((locals[46] ^ locals[55]) & locals[9] ^ locals[46] ^ locals[55]) & locals[81] ^ locals[46] & locals[55] ^ locals[8];
locals[12] = (locals[50] ^ locals[79]) & locals[12];
locals[79] = ~((~locals[10] & locals[35] ^ locals[12]) & locals[13]) ^ ~locals[12] & locals[10] ^ locals[79];
locals[40] = ~(((locals[23] ^ locals[73]) & locals[39] ^ (locals[53] ^ locals[66]) & locals[73] ^ locals[23] ^ locals[66]) & locals[19]) ^
                 ~((locals[19] ^ locals[73]) & locals[41]) & locals[66] ^ locals[39] & locals[53] & locals[73];
locals[21] = locals[101] & locals[79] ^ locals[94];
locals[33] = locals[21] & 0xfffffffd;
locals[10] = ~(~locals[101] & locals[94] & 0xfffffffd) ^ (locals[101] ^ locals[79]) & 0xfffffffd;
locals[32] = locals[48] & (~locals[57] ^ locals[45]);
locals[49] = (locals[57] ^ locals[45]) & locals[48];
locals[42] = (~locals[32] ^ locals[45] ^ locals[100]) & locals[44] ^ (locals[45] ^ locals[32] ^ locals[100]) & locals[82] ^ locals[45] ^
                 locals[49] ^ locals[100];
locals[7] = ~(locals[101] >>> 1) & locals[94] >>> 1;
locals[75] = (locals[101] ^ locals[79]) >>> 1 ^ ~locals[7];
locals[50] = ((locals[101] ^ locals[94]) & locals[79]) * 2;
locals[9] = (~locals[46] ^ locals[55]) & locals[9];
locals[35] = (~((~locals[46] ^ locals[55]) & locals[81]) ^ locals[46] ^ locals[9] ^ locals[55]) & locals[3] ^
                 (~locals[9] ^ locals[46] ^ locals[55]) & locals[81] ^ locals[46] ^ locals[8];
locals[68] = locals[68] << 0x1f;
locals[73] = ~(((locals[39] ^ locals[23] ^ locals[41] ^ locals[73]) & locals[19] ^ locals[41] ^ locals[39] & locals[53] ^ locals[73]) &
                   locals[66]) ^ ~(~locals[39] & locals[23]) & locals[19] ^ locals[73];
locals[39] = (~locals[49] ^ locals[45]) & locals[44] ^ ~((locals[45] ^ locals[49]) & locals[82]) ^ locals[48];
locals[49] = (locals[4] ^ locals[83]) & locals[68];
locals[81] = ((locals[4] ^ locals[70]) & locals[43] ^ locals[4] & locals[70] ^ locals[49] ^ locals[83]) & locals[67] ^
                 (~locals[83] & locals[68] ^ ~locals[70] & locals[43] ^ locals[83] ^ locals[70]) & locals[4];
locals[82] = ~(((~locals[57] ^ locals[45] ^ locals[100]) & locals[48] ^ (locals[48] ^ locals[100]) & locals[82] ^ locals[45]) & locals[44]
            ) ^ (~locals[100] & locals[82] ^ locals[57] ^ locals[100]) & locals[48] ^ locals[82];
locals[23] = ~locals[4] ^ locals[67];
locals[55] = (~(~locals[8] & locals[55]) ^ locals[8]) & locals[46] ^ locals[8] ^ locals[55];
locals[18] = ~(~(~locals[47] & locals[18]) & locals[6]) ^ locals[18];
locals[32] = locals[94] * 2 & ~(locals[101] * 2) ^ locals[101] * 2;
locals[41] = (~locals[51] ^ locals[24]) & (locals[5] ^ locals[17]) & locals[52] ^ locals[17] ^ locals[24];
locals[70] = (locals[43] ^ locals[70]) & locals[67] ^ ~locals[49] ^ ~locals[70] & locals[43] ^ locals[83] ^ locals[70];
locals[8] = (~locals[79] & locals[101] ^ locals[94]) & 0xfffffffd;
locals[100] = (locals[101] ^ locals[94]) * 2;
locals[44] = (((locals[55] ^ locals[35]) & locals[26] ^ locals[55] ^ locals[35]) & locals[36] ^ ~locals[55] & locals[26] ^ locals[55]) &
            locals[25] ^ locals[26];
locals[21] = locals[21] >>> 1;
locals[67] = (locals[80] ^ locals[15]) & locals[23];
locals[68] = locals[67] ^ locals[80] ^ locals[15];
locals[6] = locals[29] & locals[68];
locals[43] = ~locals[23] & locals[80];
locals[49] = (~locals[6] ^ locals[43] ^ locals[23]) & locals[81];
locals[72] = ((locals[81] ^ locals[80]) & locals[23] ^ locals[6] ^ locals[81] ^ locals[80]) & locals[70] ^
                 locals[29] & (locals[80] ^ locals[15]) ^ locals[49] ^ locals[80];
locals[7] = locals[79] >>> 1 ^ locals[7];
locals[61] = (~((locals[7] ^ locals[93] ^ locals[69]) & locals[75]) ^ ~locals[7] & locals[21] ^ locals[69]) & locals[20] ^
                 (~locals[21] & locals[7] ^ locals[21] ^ locals[93]) & locals[75] ^ locals[69];
locals[9] = ~locals[17];
locals[14] = locals[14] >>> 1;
locals[45] = ((locals[5] ^ locals[52]) & locals[24] ^ locals[5] ^ locals[52]) & locals[17] ^
                 ((locals[17] ^ locals[24]) & locals[5] ^ locals[9] & locals[24]) & locals[18] ^
                 (locals[17] ^ locals[24]) & locals[52] & locals[51] ^ locals[5] ^ locals[24];
locals[22] = locals[22] >>> 1;
locals[11] = locals[11] >>> 1;
locals[3] = ~(~locals[14] & locals[11] & ~locals[22]);
locals[4] = (locals[9] ^ locals[52]) & locals[24];
locals[4] = (~((locals[9] ^ locals[24]) & locals[5]) ^ locals[9] & locals[24] ^ locals[17]) & locals[18] ^
                ~((~locals[5] ^ locals[24]) & locals[51]) & locals[52] ^ (locals[17] ^ locals[52] ^ locals[4]) & locals[5] ^ locals[4];
locals[24] = locals[26] ^ ~locals[25];
locals[62] = (~(locals[36] & locals[24]) ^ locals[25] ^ locals[26]) & locals[55] ^ (locals[35] & locals[36] ^ locals[27]) & locals[24] ^
                 locals[25] ^ locals[26];
locals[11] = ~locals[11];
locals[47] = locals[11] ^ locals[22];
locals[83] = ~locals[4];
locals[5] = (~(~locals[22] & locals[14]) ^ locals[11] & locals[22]) & 0x7fffffff;
locals[11] = ~locals[74];
locals[19] = (~((locals[4] ^ locals[11]) & locals[41]) ^ locals[74] & locals[83] ^ locals[4]) & locals[45];
locals[94] = ((locals[98] ^ locals[83]) & locals[74] ^ locals[4]) & locals[41] ^ (locals[41] ^ locals[11]) & locals[34] & locals[98] ^
                 locals[4] & locals[11] ^ locals[19];
locals[51] = locals[25] ^ locals[26] ^ locals[27] & locals[24];
locals[17] = (locals[36] & locals[51] ^ locals[25] ^ locals[26] ^ locals[27] & locals[24]) & locals[55] ^ locals[35] & locals[36] & locals[51]
            ^ locals[25] & ~locals[26];
locals[101] = ~((((locals[98] & locals[83] ^ locals[4]) & locals[74] ^ (locals[74] ^ locals[4]) & locals[34] & locals[98] ^ locals[4]) &
                      locals[41] ^ (~(locals[34] & locals[83]) ^ locals[4]) & locals[74] & locals[98]) & locals[45]) ^
                  ~((~(~locals[34] & locals[41]) ^ locals[34]) & locals[4] & locals[98]) & locals[74] ^ locals[41];
locals[9] = (~((~locals[75] ^ locals[20]) & locals[7]) ^ locals[75] ^ locals[20]) & locals[21] ^
                (~((~locals[7] ^ locals[93] ^ locals[69]) & locals[75]) ^ locals[93] ^ locals[69]) & locals[20] ^
                (locals[93] ^ locals[69]) & locals[75] ^ locals[93];
locals[24] = ~((locals[5] ^ locals[3]) & locals[47]);
locals[12] = (locals[28] & ~locals[71] ^ locals[3] ^ locals[24]) & locals[95] ^ (locals[71] ^ locals[3] ^ locals[24]) & locals[28] ^
                 locals[47];
locals[13] = ((~locals[5] ^ locals[3]) & locals[47] ^ (locals[47] ^ ~locals[71]) & locals[28] ^ locals[3]) & locals[95] ^
                 (locals[28] & locals[71] ^ locals[5]) & locals[47] ^ locals[28];
locals[24] = locals[8] ^ locals[33] ^ locals[10];
locals[51] = ~locals[8];
locals[22] = ~(((locals[50] ^ locals[33] ^ locals[10] ^ locals[51]) & locals[100] ^ (~locals[33] ^ locals[10]) & locals[8] ^
                    locals[50] & locals[24] ^ locals[33]) & locals[32]) ^
                 (locals[100] & locals[24] ^ locals[8] ^ locals[33] ^ locals[10]) & locals[50] ^ (locals[33] ^ locals[51]) & locals[10] ^
                 locals[8];
locals[79] = ~(((locals[68] & locals[70] ^ locals[67] ^ locals[80] ^ locals[15]) & locals[29] ^
                    (~(~locals[23] & locals[70]) ^ locals[23]) & locals[80]) & locals[81]) ^ locals[70] ^ locals[23];
locals[7] = (locals[21] ^ locals[75]) & locals[7];
locals[75] = (~locals[93] & locals[69] ^ locals[21] ^ locals[75] ^ locals[7]) & locals[20] ^
                 (locals[21] ^ locals[75] ^ locals[93] ^ locals[7]) & locals[69] ^ locals[75];
locals[18] = (locals[49] ^ locals[43] ^ locals[6] ^ locals[23]) & locals[70] ^ locals[23];
locals[14] = (locals[75] ^ locals[9]) & locals[61];
locals[77] = (~(((~locals[14] ^ locals[9]) & locals[39] ^ locals[9] ^ locals[14]) & locals[82]) ^ locals[39]) & locals[42] ^ locals[9] ^
                 locals[39] ^ locals[14];
locals[49] = (locals[32] ^ locals[50]) & locals[100];
locals[49] = (~locals[49] ^ locals[10] ^ ~locals[32] & locals[50]) & locals[33] ^ (~locals[32] & locals[50] ^ locals[49]) & locals[10] ^
                 locals[8] ^ locals[32];
locals[67] = ~locals[98];
locals[21] = ~(~((locals[82] & (locals[9] ^ locals[14]) ^ locals[9] ^ locals[14]) & locals[42]) & locals[39]) ^ locals[42];
locals[46] = ((~(locals[4] & locals[67]) & locals[74] ^ locals[4]) & locals[45] ^ locals[74] & locals[4]) & locals[41] ^
                 ((~(locals[41] & locals[11]) ^ locals[74]) & locals[4] ^ ~locals[19]) & locals[34] & locals[98] ^
                 (~(locals[45] & locals[83]) ^ locals[4] ^ locals[98]) & locals[74];
locals[95] = (~((~locals[95] ^ locals[71] ^ locals[5] ^ locals[3]) & locals[47]) ^ locals[3]) & locals[28] ^ ~locals[47] & locals[3] ^
                 locals[95];
locals[63] = (locals[82] & locals[42] ^ locals[9] ^ locals[14]) & locals[39] ^ (locals[82] ^ locals[9] ^ locals[14]) & locals[42];
locals[6] = ~locals[95];
locals[28] = (~((~(locals[103] & (locals[13] ^ locals[6])) ^ locals[95] ^ locals[13]) & locals[12]) ^
                  (~(locals[103] & ~locals[13]) ^ locals[13]) & locals[95] ^ locals[103]) & locals[40];
locals[24] = (~(locals[103] & ~locals[12]) ^ locals[12]) & locals[95] & locals[13];
locals[69] = ~(locals[12] & ~locals[40]) ^ locals[40];
locals[64] = (~(locals[95] & locals[13] & locals[69]) ^ locals[40]) & locals[103] ^ (~locals[28] ^ locals[103] ^ locals[24]) & locals[73]
                                                                  ^ (locals[95] ^ locals[12]) & locals[13] ^ locals[12] & locals[6] ^
                                                                  locals[95];
locals[33] = ((locals[8] ^ locals[50]) & locals[32] ^ locals[50] & locals[51]) & locals[100] ^
                 ((~locals[50] ^ locals[33] ^ locals[10]) & locals[8] ^ locals[50] ^ locals[10]) & locals[32] ^
                 (locals[50] ^ locals[10]) & locals[8] ^ locals[50] ^ locals[33];
locals[50] = ~locals[73] ^ locals[40];
locals[100] = ~(locals[103] & locals[50]) ^ locals[73];
locals[32] = (~((~(locals[95] & locals[50]) ^ locals[73] ^ locals[40]) & locals[12]) ^ locals[73] & ~locals[40] ^ locals[40]) &
                 locals[103] ^ ~(((locals[95] ^ locals[73] ^ locals[40] ^ locals[103] & locals[50]) & locals[12] ^
                              (locals[40] ^ locals[100]) & locals[95]) & locals[13]) ^
                 ((locals[73] ^ locals[40]) & locals[95] ^ locals[73] ^ locals[40]) & locals[12] ^ (locals[73] ^ locals[6]) & locals[40] ^
                 locals[73];
  }
}
