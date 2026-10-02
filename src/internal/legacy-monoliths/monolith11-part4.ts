// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith11Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[66] = locals[59] & locals[61];
locals[49] = ~locals[23] ^ locals[90];
locals[18] = ~(((locals[49] ^ locals[71]) & locals[48] ^ locals[71]) & locals[60]) ^
                 ~((locals[60] ^ locals[48]) & locals[97]) & locals[71] ^ locals[49] & locals[48] ^ locals[90];
locals[49] = ~locals[5];
locals[19] = ~((~(locals[81] & (locals[49] ^ locals[1])) ^ locals[49] & locals[1] ^ locals[5]) & locals[40]) ^
                 ((locals[5] ^ locals[10]) & locals[81] ^ locals[49] & locals[10]) & locals[57] ^ locals[5] ^ locals[10];
locals[7] = ~((~(~locals[78] & src[0xf]) & locals[27] ^ src[0xf]) & locals[7]) ^ src[0xf];
locals[27] = (locals[73] ^ 0xecb2d69e) & locals[51] & locals[91] ^ (locals[91] ^ 0xecb2d69e) & locals[73] ^ 0xecb2d69e;
locals[51] = ~((locals[54] ^ locals[4] ^ locals[30]) & locals[8]) ^ ~(locals[54] & (~locals[31] ^ locals[29])) & locals[30] ^
                 locals[31] & locals[74] ^ (~locals[31] ^ locals[29]) & locals[43];
locals[4] = locals[40] & (locals[49] ^ locals[1]);
locals[1] = ((locals[49] ^ locals[10]) & locals[57] ^ locals[4] ^ locals[5] ^ locals[10]) & locals[81] ^
                (locals[40] & locals[1] ^ locals[52]) & locals[5] ^ locals[10];
locals[49] = locals[106] ^ ~locals[6];
locals[36] = (locals[49] & locals[15] ^ locals[6] ^ locals[106]) & locals[77] ^
                 ((locals[15] ^ locals[77]) & locals[21] ^ locals[24]) & locals[49] ^ locals[106];
locals[5] = (~locals[4] ^ locals[57]) & locals[81] ^ (locals[4] ^ locals[57]) & locals[10] ^ locals[5];
locals[10] = ~(((~(locals[82] & ~locals[105]) ^ locals[105]) & src[7] ^ locals[32]) & locals[28]) ^
                 locals[92] & src[1];
locals[32] = (~locals[35] & locals[3] & src[0x12] ^ locals[35]) & locals[87] ^ src[0x12];
locals[87] = ~locals[54];
locals[20] = ((locals[87] ^ locals[29]) & locals[30] ^ locals[54] & locals[29]) & locals[8] ^
                 ((locals[87] ^ locals[43]) & locals[29] ^ locals[54] ^ locals[43]) & locals[30] ^ ~(locals[20] & locals[43]) & locals[31];
locals[4] = ~locals[10];
locals[3] = (locals[13] ^ locals[10] ^ locals[104] ^ locals[9]) & locals[12];
locals[52] = ~((locals[4] & locals[9] ^ locals[10] ^ locals[3]) & locals[53]) ^
                 (locals[10] & locals[9] ^ locals[13] ^ locals[104]) & locals[12] ^ locals[10] ^ locals[104];
locals[49] = (locals[4] ^ locals[104]) & locals[13];
locals[91] = locals[10] & ~locals[104];
locals[28] = ~locals[89] ^ locals[72];
locals[67] = ~(((locals[104] ^ locals[9]) & locals[10] ^ locals[49] ^ locals[3] ^ locals[104] ^ locals[9]) & locals[53]) ^
                 ((locals[10] ^ locals[9]) & locals[104] ^ locals[13] ^ locals[10] ^ locals[9]) & locals[12] ^
                 (~locals[91] ^ locals[104]) & locals[9] ^ locals[10] ^ locals[49] ^ locals[104];
locals[57] = ~((~(locals[44] & locals[28]) ^ locals[28] & locals[68] ^ locals[89] ^ locals[72]) & locals[32]) ^
                 (~locals[68] ^ locals[33] ^ locals[89]) & locals[72] ^ (locals[28] & locals[68] ^ locals[89] ^ locals[72]) & locals[44] ^
                 (locals[68] ^ locals[33]) & locals[89] ^ locals[68] ^ locals[33];
locals[95] = ((locals[95] ^ locals[79] ^ locals[26] ^ locals[83]) & locals[103] ^ (locals[26] ^ locals[95] ^ locals[79]) & locals[83] ^
                  locals[84] & (locals[46] ^ locals[79]) ^ locals[46] & locals[79]) & locals[80] ^
                 ((locals[79] ^ locals[84] ^ locals[83]) & locals[103] ^ locals[84] ^ locals[83] ^ locals[79]) & locals[95] ^
                 ~(locals[84] & locals[83]) & locals[79];
locals[49] = src[3];
locals[29] = (~locals[49] & locals[14] ^ locals[49]) & locals[27] ^ locals[14];
locals[31] = ~((~((~locals[37] & locals[14] ^ locals[37]) & locals[27]) ^ locals[14]) & locals[49]) ^ locals[27];
locals[26] = ~locals[50];
locals[87] = locals[87] ^ locals[8];
locals[35] = ~(((locals[54] ^ locals[8]) & (locals[26] ^ locals[22]) ^ locals[50] ^ locals[22]) & locals[94]) ^
                 (~(locals[87] & locals[50]) ^ locals[54] ^ locals[8]) & locals[22] ^ (locals[30] ^ locals[50]) & locals[87] ^ locals[54];
locals[3] = (~locals[65] ^ locals[55]) & locals[63] & 0xecb2d69e ^ locals[55];
locals[38] = ~locals[62] ^ locals[10];
locals[46] = ((locals[4] ^ locals[9]) & locals[12] ^ locals[62] & locals[10] ^ locals[38] & locals[96] ^ locals[9]) & locals[2] ^
                 (~locals[96] & locals[62] ^ ~locals[12] & locals[9]) & locals[10] ^ locals[62] ^ locals[12];
locals[4] = (locals[2] ^ locals[62]) & locals[96];
locals[80] = (~(~locals[55] & locals[65] & 0x134d2961) ^ locals[55]) & locals[63] ^ (locals[55] ^ 0x134d2961) & locals[65] ^
                 0x134d2961;
locals[40] = (~((locals[2] ^ locals[10] ^ locals[9]) & locals[62]) ^ locals[2] ^ locals[4]) & locals[12] ^
                 (~(locals[93] & locals[96]) ^ locals[10] ^ locals[9]) & locals[62] ^ locals[2] ^ locals[10];
locals[63] = ((locals[65] & 0x134d2961 ^ 0xecb2d69e) & locals[63] ^ ~locals[65] & 0xecb2d69e) & locals[55] ^
                 locals[65] & 0xecb2d69e;
locals[14] = (~(locals[49] & locals[37]) & locals[27] ^ locals[49]) & locals[14] ^ locals[27] & ~locals[49];
locals[27] = (~((~locals[3] ^ locals[63]) & locals[80]) ^ locals[3] ^ locals[63]) & src[0x18] ^ locals[3] ^ locals[80];
locals[49] = ~((locals[50] ^ locals[22]) & locals[94]) ^ locals[26] & locals[22];
locals[37] = (locals[49] ^ locals[54] ^ locals[50]) & locals[8] ^ (locals[49] ^ locals[50]) & locals[54] ^ locals[94];
locals[49] = (src[0x18] ^ locals[63]) & locals[80];
locals[43] = ~((~src[0x18] & locals[63] ^ src[0x18]) & locals[3]) ^ locals[49];
locals[53] = ((locals[53] ^ locals[9]) & locals[10] ^ locals[53] ^ locals[9]) & locals[104] ^
                 (~((locals[10] ^ locals[104]) & locals[9]) ^ locals[91]) & locals[12] ^
                 (locals[53] & (locals[10] ^ locals[104]) ^ locals[10] ^ locals[104]) & locals[13] ^ locals[53];
locals[8] = ((locals[54] ^ locals[50]) & locals[22] ^ locals[87] & locals[30] ^ locals[54] & locals[26]) & locals[94] ^
                (locals[30] & locals[8] ^ locals[26] & locals[22] ^ locals[50]) & locals[54] ^ locals[8];
locals[63] = ((locals[63] ^ locals[80]) & src[0x18] ^ locals[63]) & locals[3] ^ locals[49] ^ src[0x18] ^ locals[63];
locals[49] = ~((~locals[7] ^ locals[45]) & locals[17]);
locals[13] = ~(((~locals[7] ^ locals[45]) & locals[95] ^ locals[49] ^ locals[7] ^ locals[45]) & locals[58]) ^
                 (~(~locals[47] & locals[7]) ^ locals[47] ^ locals[17]) & locals[45] ^ (locals[49] ^ locals[7] ^ locals[45]) & locals[95] ^
                 (locals[47] ^ locals[17]) & locals[7] ^ locals[47];
locals[22] = (~((locals[31] ^ locals[19]) & locals[1]) ^ locals[31] ^ locals[19]) & locals[5] ^
                 (~((locals[29] ^ locals[1] ^ locals[14]) & locals[19]) ^ locals[14]) & locals[31] ^ (locals[29] ^ locals[1]) & locals[19];
locals[2] = ~(((locals[38] ^ locals[9] ^ locals[96]) & locals[2] ^ (locals[10] ^ locals[96]) & locals[62] ^ locals[38] & locals[9]) &
                  locals[12]) ^ (locals[62] & locals[93] ^ ~locals[4]) & locals[10] ^ (locals[62] ^ locals[10] ^ locals[93]) & locals[9] ^
                locals[2];
locals[62] = (~locals[63] ^ locals[43]) & locals[27];
locals[3] = ~locals[51] & locals[56] ^ locals[62] ^ locals[51];
locals[9] = (~((~locals[63] ^ locals[43]) & locals[51]) ^ locals[63] ^ locals[43]) & locals[27] ^
                (~locals[56] ^ locals[63] ^ locals[43]) & locals[51] ^ (locals[3] ^ locals[63] ^ locals[43]) & locals[20] ^ locals[56] ^
                locals[43];
locals[55] = (~locals[86] ^ locals[42]) & locals[16];
locals[4] = ((locals[35] ^ locals[16]) & locals[37] ^ locals[55] ^ locals[42]) & locals[8] ^
                (~locals[35] & locals[37] ^ locals[86]) & locals[16] ^ locals[35];
locals[49] = (locals[34] ^ locals[11]) & locals[2];
locals[30] = ~locals[34] & locals[101];
locals[38] = ~(((locals[34] ^ locals[11]) & locals[40] ^ ~locals[49] ^ locals[34] ^ locals[11]) & locals[46]) ^
                 (locals[49] ^ locals[34] ^ locals[11]) & locals[40] ^ ~locals[30] & locals[11] ^ locals[34] ^ locals[2];
locals[49] = (~locals[11] ^ locals[101]) & locals[34];
locals[55] = ~((~locals[55] ^ locals[42]) & locals[8]) ^ (locals[55] ^ locals[42]) & locals[35] ^ locals[16];
locals[12] = ~locals[67];
locals[10] = (locals[39] & (locals[67] ^ locals[52]) ^ locals[67] ^ locals[52]) & locals[98] ^
                 ~(locals[85] & (locals[67] ^ locals[52])) & locals[39] ^ locals[52];
locals[26] = (locals[52] ^ locals[12]) & locals[53];
locals[49] = ~(~((~locals[49] ^ locals[46] ^ locals[11] ^ locals[101]) & locals[2]) ^ (locals[49] ^ locals[11] ^ locals[101]) & locals[46]
                                                                    ^ locals[34] ^ locals[11]);
locals[12] = ((locals[85] ^ locals[52] ^ locals[98]) & locals[67] ^ locals[98] ^ locals[26]) & locals[39] ^
                 (~(locals[52] & locals[12]) ^ locals[67]) & locals[53] ^ locals[98] & locals[12] ^ locals[67] ^ locals[52];
dst[0] = ~((~((~((locals[95] ^ locals[7] ^ locals[47]) & locals[17]) ^ (~locals[95] ^ locals[17]) & locals[58] ^ locals[95]) &
                        locals[45]) ^ (locals[95] & locals[58] ^ locals[7] ^ locals[47]) & locals[17] ^ locals[7] ^ locals[13]) &
                     (((locals[95] ^ locals[17]) & (locals[7] ^ locals[45]) ^ locals[7] ^ locals[45]) & locals[58] ^
                      (locals[17] & (locals[7] ^ locals[45]) ^ locals[7] ^ locals[45]) & locals[95] ^
                      (~locals[47] & locals[45] ^ locals[47]) & locals[7] ^ locals[17])) ^
                   ((~((locals[46] ^ locals[34] ^ locals[40]) & locals[11]) ^ (locals[46] ^ locals[101] ^ locals[40]) & locals[34] ^
                     locals[101] ^ locals[40]) & locals[2] ^
                    (~((~locals[101] ^ locals[40]) & locals[34]) ^ (~locals[34] ^ locals[40]) & locals[11] ^ locals[101] ^ locals[40]) &
                    locals[46] ^ (locals[30] ^ locals[34] ^ locals[40]) & locals[11] ^ (locals[101] ^ locals[40]) & locals[34] ^ locals[101] ^
                    locals[40]) & (locals[38] ^ locals[49]) ^ locals[38] & locals[49] ^ locals[13];
locals[47] = ~(((~locals[31] ^ locals[19]) & locals[1] ^ (~locals[29] ^ locals[14]) & locals[31] ^ locals[29]) & locals[5] ^
                   (locals[1] & locals[19] ^ locals[14]) & locals[31] ^ locals[19]);
locals[49] = ~(~((~((~locals[60] ^ locals[23]) & locals[48]) ^ (locals[60] ^ locals[48]) & locals[71] ^ locals[60]) & locals[90]) ^
                   ((locals[60] ^ locals[23]) & locals[71] ^ locals[60] & ~locals[23]) & locals[48] ^
                   ~((locals[60] ^ locals[90] ^ locals[48]) & locals[97]) & locals[71]);
dst[1] = ~(((~((locals[68] ^ locals[89]) & locals[32]) ^ (locals[68] ^ locals[72]) & locals[89] ^ locals[28] & locals[33] ^
                         locals[72]) & locals[44] ^ (locals[33] & locals[72] ^ locals[32] & ~locals[68] ^ locals[68]) & locals[89] ^ locals[57]
                        ^ locals[72]) &
                       (((locals[44] ^ locals[68]) & (locals[89] ^ locals[72]) ^ locals[89] ^ locals[72]) & locals[32] ^
                        (locals[44] & (locals[89] ^ locals[72]) ^ locals[89] ^ locals[72]) & locals[68] ^ ~locals[89] & locals[72] ^ locals[44]
                        ^ locals[89])) ^
                     (~(((locals[5] ^ locals[19]) & (~locals[29] ^ locals[14]) ^ locals[29] ^ locals[14]) & locals[31]) ^
                      (~locals[5] ^ locals[19]) & locals[29] ^ locals[5]) & (locals[47] ^ locals[22]) ^ locals[47] & locals[22] ^ locals[57];
dst[2] = ~((~(((~locals[85] ^ locals[67] ^ locals[98]) & locals[52] ^ locals[85] ^ locals[67] ^ locals[26]) & locals[39]) ^
                        (locals[67] & locals[53] ^ locals[98]) & locals[52] ^ locals[67]) & (locals[12] ^ locals[10])) ^
                     ((~((locals[60] ^ locals[97] ^ locals[48]) & locals[90]) ^ locals[60] ^ locals[97] ^ locals[48]) & locals[71] ^
                      ~((locals[90] ^ locals[71]) & locals[23]) & locals[48] ^ locals[60] ^ locals[90]) & (locals[18] ^ locals[49]) ^
                     locals[12] & locals[10] ^ locals[18] & locals[49];
locals[48] = ~((~(locals[59] & locals[69]) ^ locals[88] ^ locals[64]) & locals[61] ^
                   ~((~locals[66] ^ locals[70] & locals[69]) & locals[25]) ^ locals[88]);
dst[3] = (((locals[20] ^ locals[56] ^ locals[27]) & locals[51] ^ locals[20] ^ locals[56]) & locals[63] ^
                      ((locals[51] ^ locals[63]) & locals[27] ^ locals[51] ^ locals[63]) & locals[43] ^ ~locals[27] & locals[51] ^ locals[20]
                      ^ locals[9]) & ((locals[3] ^ locals[43]) & locals[20] ^ (locals[62] ^ locals[43]) & locals[51] ^ locals[63]) ^
                     (~((~((locals[86] ^ locals[42] ^ locals[37]) & locals[35]) ^ locals[42] ^ locals[37]) & locals[16]) ^
                      ((~locals[35] ^ locals[16]) & locals[37] ^ locals[35] ^ locals[16]) & locals[8] ^ (locals[42] ^ locals[37]) & locals[35]
                      ^ locals[42] ^ locals[37]) & (locals[55] ^ locals[4]) ^ ~locals[55] & locals[4] ^ locals[55] ^ locals[9];
dst[4] = (~((locals[15] & (locals[6] ^ locals[77]) ^ ~locals[6] & locals[77]) & locals[21]) ^
                      (~((locals[24] ^ locals[15]) & locals[6]) ^ locals[24] ^ locals[15]) & locals[77] ^
                      (~(locals[24] & (locals[6] ^ locals[77])) ^ locals[6] ^ locals[77]) & locals[106] ^ locals[36]) &
                     (~(locals[15] & (locals[6] ^ locals[106])) & locals[77] ^
                      (locals[15] ^ locals[77]) & locals[21] & (locals[6] ^ locals[106]) ^ ~locals[106] & locals[6] ^ locals[106]) ^
                     ((~((~locals[88] ^ locals[70]) & locals[69]) ^ locals[66] ^ locals[88]) & locals[25] ^
                      (locals[61] & locals[64] ^ ~(locals[70] & locals[69])) & locals[88] ^ locals[69]) & (locals[41] ^ locals[48]) ^
                     locals[41] & locals[48] ^ locals[36];
  }
}
