// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[71] = ~(locals[11] >>> 1);
locals[43] = locals[37] & locals[71] ^ (locals[26] & locals[11]) >>> 1;
locals[77] = ~(locals[113] >>> 1) & locals[78] ^ locals[77] >>> 1;
locals[38] = ~(((locals[128] ^ locals[116]) & (locals[25] ^ locals[56]) ^ locals[25] ^ locals[56]) & locals[100]) ^
                 (~locals[116] & locals[121] ^ locals[25] ^ locals[116]) & locals[128] ^ (locals[121] ^ locals[25]) & locals[116] ^
                 locals[121] ^ locals[56];
locals[59] = ~(locals[11] * 2) & locals[60] * 2 ^ locals[26] * 2;
locals[60] = (locals[126] ^ locals[36]) & locals[38];
locals[75] = locals[75] >>> 1;
locals[9] = (locals[54] ^ locals[36]) & locals[126];
locals[128] = ~locals[126];
locals[113] = locals[54] & locals[128];
locals[78] = ~(((locals[38] ^ locals[126] ^ locals[36] ^ locals[97]) & locals[54] ^ (locals[38] ^ locals[36] ^ locals[97]) & locals[126] ^
                    locals[38] ^ locals[36] ^ locals[97]) & locals[72]) ^ (locals[54] ^ locals[9] ^ locals[60]) & locals[97] ^
                 (~locals[9] ^ locals[54]) & locals[38] ^ ~locals[113] & locals[36];
locals[116] = locals[52] ^ locals[81];
locals[29] = locals[29] >>> 1;
locals[111] = locals[111] << 0x1f;
locals[21] = ((locals[27] ^ locals[81]) & locals[52] ^ ~locals[27] & locals[81]) & locals[90] ^
                 ((locals[103] ^ locals[27]) & locals[52] ^ locals[103] ^ locals[27]) & locals[81] ^
                 (locals[116] & locals[103] ^ locals[52] ^ locals[81]) & locals[125];
locals[39] = ~(~(locals[4] >>> 1) & locals[29]) ^ locals[120] >>> 1;
locals[76] = locals[76] << 0x1f;
locals[90] = ~(~locals[76] & locals[111]) ^ locals[114] << 0x1f;
locals[20] = ~locals[68];
locals[32] = (~((locals[20] ^ locals[3] ^ locals[98]) & locals[69]) ^ (locals[68] ^ locals[98]) & locals[3] ^ locals[98]) & locals[105] ^
                 ((locals[32] ^ locals[69] ^ locals[98]) & locals[3] ^ (locals[68] ^ locals[69] ^ locals[98]) & locals[105]) & locals[99] ^
                 (locals[68] ^ locals[69]) & locals[98] ^ locals[68];
locals[61] = ~(locals[108] >>> 1 & locals[61]) ^ locals[58];
locals[29] = ~locals[29] & locals[120] >>> 1 ^ locals[4] >>> 1;
locals[4] = ~(~locals[58] & locals[92] >>> 1) ^ locals[108] >>> 1;
locals[27] = ~locals[106] ^ locals[31];
locals[40] = ~((~((locals[106] ^ locals[31] ^ locals[96] ^ locals[85]) & locals[34]) ^
                    (locals[106] ^ locals[96] ^ locals[85]) & locals[31] ^ locals[106] ^ locals[96] ^ locals[85]) & locals[67]) ^
                 (~((locals[27] ^ locals[96]) & locals[34]) ^ (~locals[106] ^ locals[96]) & locals[31] ^ locals[106] ^ locals[96]) &
                 locals[85] ^ locals[31];
locals[79] = ((locals[49] ^ locals[80] ^ locals[41]) & locals[79] ^ locals[49] & ~locals[80] ^ locals[30]) & locals[109] ^
                 (~(~locals[79] & locals[82]) ^ locals[79]) & locals[41] ^ (~(~locals[80] & locals[79]) ^ locals[80]) & locals[49] ^
                 locals[80] ^ locals[79];
locals[58] = ~locals[37] & locals[11] >>> 1 ^ locals[26] >>> 1;
locals[49] = (locals[54] ^ locals[128]) & locals[72];
locals[30] = (locals[126] ^ locals[49] ^ locals[113]) & (locals[38] ^ locals[36]) ^ locals[126] ^ locals[97];
locals[12] = ((locals[42] ^ locals[22]) & locals[57] ^ locals[42] ^ locals[22]) & locals[7] ^
                 ~((~(locals[42] & (locals[57] ^ locals[7])) ^ locals[57] ^ locals[7]) & locals[8]) ^
                 ((locals[57] ^ locals[7]) & locals[22] ^ locals[57] ^ locals[7]) & locals[59] ^ locals[57];
locals[76] = ~locals[111] & locals[114] << 0x1f ^ locals[76];
locals[41] = locals[64] ^ locals[119];
locals[80] = ~(((locals[45] ^ locals[1]) & locals[41] ^ locals[64] ^ locals[119]) & locals[115]) ^
                 (~(locals[41] & locals[1]) ^ locals[64] ^ locals[119]) & locals[45] ^ locals[41] & locals[118] ^ locals[1];
locals[11] = ((locals[77] ^ locals[17]) & locals[44] ^ locals[130] ^ locals[17]) & locals[19] ^ locals[44];
locals[24] = ~(((locals[10] & 0xbe0eb99b ^ locals[102] & 0xdd6a5edf ^ 0x280240cd) & locals[5] ^
                    (locals[100] & 0xff6effdf ^ locals[89]) & locals[25] ^
                    (locals[10] & 0xff6effdf ^ 0xf409fb32) & locals[102] ^ 0x950e181e) & locals[56]) ^
                 ((locals[5] & 0x409a9b2 ^ 0x408e9d6) & locals[102] ^ 0x409e9f6) & locals[10] ^
                 (locals[5] & 0xffff1e1b ^ locals[101] ^ 0xe104) & locals[102] & 0x409e9f6 ^ locals[5];
locals[36] = ~((~locals[49] ^ locals[54] ^ locals[9] ^ locals[60]) & locals[97]) ^ ~(locals[128] & locals[36]) & locals[38] ^
                 (locals[126] ^ ~locals[113]) & locals[72] ^ locals[126] ^ locals[113] ^ locals[36];
locals[41] = (locals[118] ^ locals[119]) & locals[64];
locals[119] = ~((~locals[41] ^ locals[45] ^ locals[118] & locals[119]) & locals[1]) ^
                  (locals[118] & locals[119] ^ locals[41]) & locals[45] ^ locals[64] ^ locals[119];
locals[128] = (locals[80] ^ locals[18]) & locals[119];
locals[41] = ~locals[80] & locals[18] ^ locals[128];
locals[60] = (locals[127] & locals[50] ^ locals[41]) & locals[6] ^ (locals[127] ^ locals[41]) & locals[50] ^ locals[80] ^ locals[127];
locals[111] = (~locals[123] ^ locals[66]) & locals[124];
locals[41] = ~locals[66] & locals[123];
locals[97] = (~locals[111] ^ locals[41] ^ locals[14] ^ locals[66]) & locals[53] ^ (locals[41] ^ locals[111] ^ locals[66]) & locals[14] ^
                 locals[79] ^ locals[66];
locals[9] = ~(((locals[77] ^ locals[13] ^ locals[17]) & locals[130] ^ (~locals[13] ^ locals[130]) & locals[19] ^ locals[77] ^ locals[13])
                  & locals[44]) ^ (~(locals[13] & locals[19]) ^ locals[17]) & locals[130] ^ locals[19];
locals[17] = ((~locals[77] ^ locals[17]) & locals[44] ^ locals[13] ^ locals[130] ^ locals[17]) & locals[19] ^
                 ((~locals[77] ^ locals[17]) & locals[130] ^ locals[77] ^ locals[17]) & locals[44] ^ (~locals[13] ^ locals[17]) & locals[130]
                 ^ locals[13] ^ locals[17];
locals[77] = (locals[108] & locals[92] ^ locals[35]) << 0x1f;
locals[68] = ((locals[105] ^ locals[68] ^ locals[69] ^ locals[98]) & locals[3] ^ (locals[20] ^ locals[69] ^ locals[98]) & locals[105]) &
                 locals[99] ^ (~((locals[68] ^ locals[3] ^ locals[98]) & locals[69]) ^ (locals[20] ^ locals[98]) & locals[3]) & locals[105] ^
                 locals[68];
locals[49] = ~((~((~locals[79] ^ locals[66]) & locals[123]) ^ locals[79] & ~locals[66] ^ locals[66]) & locals[124]) ^
                 ((locals[14] ^ locals[53] ^ locals[123]) & locals[66] ^ locals[14] ^ locals[123]) & locals[79] ^
                 (locals[14] ^ locals[123]) & locals[66] ^ locals[53] ^ locals[123];
locals[1] = (~((locals[80] ^ locals[127]) & locals[50]) ^ locals[80] ^ locals[127]) & locals[6] ^
                ((locals[18] ^ locals[50]) & locals[80] ^ locals[128] ^ locals[18]) & locals[127] ^
                (~locals[18] & locals[119] ^ locals[50]) & locals[80] ^ locals[50];
locals[3] = ~((~locals[110] ^ locals[83]) & locals[70]);
locals[41] = locals[110] & ~locals[83];
locals[54] = (~locals[32] & locals[68] ^ locals[41] ^ locals[3] ^ locals[83]) & locals[46] ^
                 (locals[41] ^ locals[3] ^ locals[83]) & locals[32] ^ locals[68] ^ locals[83];
locals[111] = ~(~(locals[86] >>> 1) & locals[62] >>> 1) ^ locals[117] >>> 1;
locals[130] = ~((~((~locals[31] ^ locals[85]) & locals[34]) ^ ~locals[85] & locals[31] ^ locals[85]) & locals[96]) ^
                  (~((~locals[34] ^ locals[85]) & locals[106]) ^ locals[34] & locals[85]) & locals[67] ^
                  ~(locals[27] & locals[85]) & locals[34] ^ locals[31] ^ locals[85];
locals[41] = ~locals[83] & locals[68];
locals[38] = (~((~locals[68] ^ locals[83]) & locals[46]) ^ locals[68] & locals[83]) & locals[32] ^
                 (~(locals[110] & (~locals[68] ^ locals[83])) ^ locals[41] ^ locals[83]) & locals[70] ^
                 (~locals[41] ^ locals[83]) & locals[110] ^ locals[46];
locals[62] = ~locals[90];
locals[128] = ~locals[63] & locals[92] << 0x1f ^ locals[35] << 0x1f;
locals[20] = ~((~locals[76] ^ locals[90]) & locals[33]);
locals[35] = (~locals[33] & locals[76] ^ ~locals[111] & locals[51]) & locals[90] ^
                 ((locals[62] ^ locals[51]) & locals[111] ^ locals[76] ^ locals[20] ^ locals[51]) & locals[48] ^ locals[76];
locals[85] = ((~locals[34] ^ locals[31]) & locals[96] ^ (locals[34] ^ locals[85]) & locals[31] ^ locals[106] & (~locals[31] ^ locals[85])
                  ^ locals[34] ^ locals[85]) & locals[67] ^ (locals[106] & locals[85] ^ locals[34] & locals[96]) & locals[31] ^ locals[34] ^
                 locals[85];
locals[3] = locals[32] ^ locals[46] ^ locals[68];
locals[41] = locals[3] & locals[83];
locals[68] = ((locals[3] ^ locals[83]) & locals[110] ^ locals[41] ^ locals[32] ^ locals[46] ^ locals[68]) & locals[70] ^
                 ~((locals[46] ^ locals[68]) & locals[32]) & locals[83] ^ (locals[41] ^ locals[32] ^ locals[46] ^ locals[68]) & locals[110] ^
                 locals[68];
locals[19] = ~locals[129] ^ locals[87];
locals[34] = ~locals[129] & locals[87];
locals[96] = ~(((locals[21] ^ locals[28]) & locals[19] ^ locals[129] ^ locals[87]) & locals[104]) ^
                 (~((~locals[21] ^ locals[28]) & locals[129]) ^ locals[21] ^ locals[28]) & locals[87] ^
                 (locals[129] ^ locals[116]) & (~locals[21] ^ locals[28]) ^ locals[21];
locals[13] = (locals[28] ^ locals[104]) & locals[116];
locals[46] = ~(((locals[129] ^ locals[28]) & locals[87] ^ ~((locals[129] ^ locals[116]) & locals[28]) ^ locals[116]) & locals[104]) ^
                 (~locals[13] ^ locals[28] ^ locals[104]) & locals[21] ^ (locals[34] ^ locals[129]) & locals[28];
locals[32] = (((locals[5] & 0xbe9fb9bb ^ locals[102]) & 0xff6effdf ^ ~locals[25] & 0x409e9f6) & locals[10] ^
                  (locals[25] ^ locals[102] & 0xdd6a5edf ^ 0xd7fdbf32) & locals[5] ^
                  (locals[25] & 0x409e9f6 ^ 0xf409fb32) & locals[102] ^ locals[25] ^ 0x959f183e) & locals[56] ^
                 ~((locals[56] & 0xff6effdf ^ locals[10] & 0x409e9f6 ^ ~locals[89] ^ locals[5]) & locals[100]) & locals[25] ^
                 ((locals[102] & 0xff6e1e9b ^ 0x409e956) & locals[5] ^ (locals[25] ^ 0xe1c0) & 0x409e9f6 ^
                  locals[102] & 0xff6eff1b) & locals[10] ^ (locals[102] & 0xf4991ad6 ^ locals[25] ^ 0x6ae0e7c1) & locals[5] ^
                 (locals[25] & 0x409e9f6 ^ 0xf4991a36) & locals[102] ^ 0x6ae0e7c1;
locals[3] = (locals[24] & locals[47] ^ locals[32]) >>> 1;
locals[37] = locals[26] >>> 1 & locals[71] ^ locals[37];
locals[113] = (locals[58] ^ locals[43]) & locals[37];
locals[31] = ((locals[16] ^ locals[15] ^ locals[37]) & locals[43] ^ (locals[43] ^ locals[16] ^ locals[15] ^ locals[37]) & locals[58] ^
                  locals[16]) & locals[2] ^
                 ((locals[16] ^ locals[37]) & locals[43] ^ (locals[43] ^ locals[16] ^ locals[37]) & locals[58] ^ locals[16]) & locals[15] ^
                 locals[113] ^ locals[58] ^ locals[43];
locals[41] = locals[47] >>> 1;
locals[106] = ~locals[41] & locals[24] >>> 1 ^ ~(locals[32] >>> 1) & locals[41];
locals[28] = (~locals[28] & locals[116] ^ locals[129] & locals[87]) & locals[104] ^
                 (locals[19] & locals[104] ^ locals[34] ^ locals[13] ^ locals[129]) & locals[21] ^ locals[28];
locals[44] = ~(locals[24] >>> 1) & locals[41] ^ locals[32] >>> 1;
locals[6] = ~(((locals[127] ^ ~locals[80] ^ locals[50] ^ locals[6]) & locals[18] ^ (locals[127] ^ locals[50] ^ locals[6]) & locals[80]) &
                  locals[119]) ^ (~((~locals[127] ^ locals[50] ^ locals[6]) & locals[80]) ^ locals[127] ^ locals[50] ^ locals[6]) & locals[18]
                           ^ (~((locals[127] ^ locals[6]) & locals[80]) ^ locals[127] ^ locals[6]) & locals[50] ^ locals[6];
locals[119] = locals[79] ^ locals[14] ^ locals[53];
locals[41] = locals[119] & locals[66];
locals[21] = ~locals[9];
locals[66] = ~(((locals[119] ^ locals[66]) & locals[123] ^ locals[41] ^ locals[79] ^ locals[14] ^ locals[53]) & locals[124]) ^
                 (~((locals[14] ^ locals[53]) & locals[66]) ^ locals[14]) & locals[79] ^
                 (locals[41] ^ locals[79] ^ locals[14] ^ locals[53]) & locals[123] ^ (~locals[53] ^ locals[66]) & locals[14] ^ locals[66];
locals[34] = locals[11] & (locals[17] ^ locals[21]);
locals[116] = ~locals[54];
locals[25] = ~locals[68];
locals[71] = locals[44] ^ locals[128];
locals[34] = ~((~((~((~locals[34] ^ locals[17]) & locals[54]) ^ locals[9] & locals[11]) & locals[68]) ^
                    locals[9] & locals[11] & locals[116] ^ locals[54]) & locals[38]) ^
                 (~(locals[9] & locals[11] & locals[25]) ^ locals[68]) & locals[54] ^ locals[17] ^ locals[34];
locals[13] = ~locals[6];
locals[19] = (locals[13] & locals[1] ^ locals[60]) & 0x7fffffff ^ 0x80000000;
locals[18] = (~locals[128] & locals[44] ^ locals[112] & locals[71]) & locals[77] ^
                 (locals[71] & locals[106] ^ ~locals[44] & locals[128]) & locals[3] ^ locals[112] ^ locals[128];
locals[10] = ((locals[90] ^ locals[51]) & locals[111] ^ locals[90] ^ locals[20] ^ locals[51]) & locals[48] ^
                 (~(locals[62] & locals[111]) ^ locals[90]) & locals[51] ^ (~(locals[76] & locals[62]) ^ locals[90]) & locals[33] ^ locals[76];
locals[89] = ~locals[11];
locals[41] = ~((~((~((locals[54] & (locals[17] ^ locals[21]) ^ locals[17]) & locals[38]) ^ locals[17] & locals[116] ^ locals[9]) &
                      locals[11]) ^ (~(locals[38] & locals[116]) ^ locals[54]) & locals[17]) & locals[68]) ^
                 (~((~(locals[89] & locals[54]) ^ locals[11]) & locals[38]) ^ locals[11] ^ locals[89] & locals[54]) & locals[17] ^ locals[11];
locals[13] = ~locals[1] & locals[60] ^ locals[13];
locals[14] = locals[13] & 0x7fffffff;
locals[119] = ((locals[54] ^ locals[17] ^ locals[21]) & locals[11] ^ (locals[11] ^ locals[54]) & locals[38] ^ locals[17]) & locals[68] ^
                  (locals[9] ^ ~(locals[38] & locals[116]) ^ locals[54]) & locals[11];
locals[77] = (~((~locals[112] ^ locals[128]) & locals[44]) ^ (~locals[112] ^ locals[128]) & locals[106] ^ locals[112] ^ locals[128]) &
            locals[3] ^ (locals[71] ^ locals[77]) & locals[112] ^ (~locals[44] ^ locals[77]) & locals[128] ^ locals[77];
locals[71] = (locals[59] ^ locals[7]) & locals[22];
  }
}
