// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[32] = locals[97] ^ locals[81];
locals[115] = (((~(locals[102] & locals[95]) ^ locals[142]) & locals[135] ^ ~locals[22] ^ locals[95]) & locals[139] ^
                   (~((~(locals[102] & locals[115]) ^ locals[142]) & locals[135]) ^ locals[115]) & locals[95]) & locals[172] ^
                  ((~((~(~locals[139] & locals[135]) ^ locals[139]) & locals[115]) ^ ~locals[139] & locals[135] ^ locals[139]) &
                      locals[95] ^ locals[45] & locals[139]) & locals[142] ^ locals[135] ^ locals[115];
locals[71] = ~locals[36] & locals[41] >>> 0x1c ^ locals[32] >>> 0x1c;
locals[135] = ~(locals[69] << 4 & ~(locals[151] << 4)) & locals[143] << 4 ^ locals[151] << 4;
locals[22] = (~locals[138] ^ locals[74]) & locals[166];
locals[22] = (((locals[22] ^ locals[138]) & locals[116] ^ locals[22] ^ locals[138] ^ locals[74]) & locals[33] ^ locals[44] & locals[138] ^
                  locals[74]) & locals[167] ^ (~(locals[44] & locals[33]) ^ locals[43] & locals[116] ^ locals[166]) & locals[138] ^
                 locals[33] & ~locals[74];
locals[45] = locals[43] & locals[74];
locals[142] = (~((~((locals[43] ^ locals[33]) & locals[74]) ^ locals[166] ^ locals[33]) & locals[116]) ^ locals[166] ^ locals[45]) &
                  locals[138];
locals[142] = (~locals[142] ^ locals[33] ^ locals[74]) & locals[167] ^ locals[33] & locals[74] ^ locals[142];
locals[122] = ((((locals[42] ^ locals[152]) & locals[104] ^ locals[73] & locals[42] ^ locals[152]) & locals[90] ^
                    (~(locals[73] & locals[104]) ^ locals[152]) & locals[42]) & locals[148] ^
                   (~((~(locals[73] & locals[90]) ^ locals[152]) & locals[104]) ^ locals[152] ^ locals[73] & locals[90]) & locals[42]) &
            locals[91] ^ (~locals[107] ^ locals[148]) & locals[90] ^ locals[152] & locals[148];
locals[34] = locals[65] << 2;
locals[104] = ~locals[34];
locals[179] = (~(locals[87] << 2 & locals[104]) & locals[106] << 2 ^ locals[104]) & 0xfffffffc;
locals[176] = (locals[46] & locals[133] ^ locals[171]) >>> 0x18;
locals[123] = (locals[106] << 2 & locals[104] ^ locals[34]) & locals[87] << 2 ^ locals[34] ^ 3;
locals[70] = (~locals[94] ^ locals[61]) & locals[115];
locals[36] = ~((locals[81] & locals[41]) >>> 0x1c) ^ locals[36];
locals[139] = ((~((~locals[52] ^ locals[67]) & locals[94]) ^ locals[52] ^ locals[67]) & locals[115] ^
                   (~((~locals[52] ^ locals[67]) & locals[115]) ^ locals[52] ^ locals[67]) & locals[61]) & locals[37] ^
                  ~((locals[70] ^ locals[61]) & locals[52]) & locals[67] ^ locals[52];
locals[168] = ~(locals[46] >>> 0x18) & locals[133] >>> 0x18 ^ (locals[171] & locals[46]) >>> 0x18;
locals[104] = ~(~(locals[151] >>> 0x1c) & locals[143] >>> 0x1c);
locals[34] = (locals[106] ^ locals[87]) << 2 ^ 3;
locals[172] = ~locals[31];
locals[49] = locals[23] & locals[49];
locals[95] = ((locals[175] ^ locals[101]) & locals[137] ^ locals[175] & ~locals[101]) & locals[104] ^
                 ((locals[172] ^ locals[137] ^ locals[177]) & locals[101] ^ locals[31] ^ locals[137] ^ locals[177]) & locals[175] ^ locals[31];
locals[23] = ~((~locals[49] ^ locals[35]) & locals[40]) ^ (locals[35] ^ locals[49]) & locals[111] ^ locals[23];
locals[111] = locals[27] ^ locals[66];
locals[40] = locals[111] << 4;
locals[35] = locals[27] & locals[66];
locals[42] = locals[35] << 4 ^ 0xf;
locals[44] = (~locals[70] ^ locals[61]) & locals[52];
locals[49] = locals[46] ^ locals[133];
locals[182] = (~locals[44] ^ locals[37] ^ locals[70] ^ locals[61]) & locals[67] ^ ~locals[37] & locals[52] ^ locals[37] ^ locals[70] ^
                  locals[61];
locals[37] = (~locals[141] ^ locals[174]) & locals[120];
locals[73] = locals[49] & locals[171] ^ locals[46];
locals[124] = ~((~((~locals[23] ^ locals[113]) & locals[141]) ^ locals[23] ^ locals[113]) & locals[24]) & locals[174] ^
                  ((locals[37] ^ locals[141] ^ locals[174]) & locals[113] ^ locals[37] ^ locals[141]) & locals[23] ^
                  (~locals[174] ^ locals[113]) & locals[141] ^ locals[113];
locals[178] = ~(locals[81] << 4) & locals[41] << 4 ^ locals[32] << 4;
locals[125] = ~(~(locals[41] << 4) & locals[81] << 4) ^ locals[97] << 4;
locals[79] = ((locals[27] ^ locals[122]) & locals[66] ^ locals[27] & locals[122]) << 4 ^ 0xf;
locals[94] = (locals[143] & locals[151] ^ locals[69]) << 4;
locals[50] = ~locals[113] & locals[141] & locals[120];
locals[50] = (((~((locals[120] ^ locals[113]) & locals[141]) ^ locals[120] & locals[113]) & locals[24] ^ locals[50] ^ locals[113]) &
                     locals[23] ^ (~locals[50] ^ locals[113]) & locals[24] ^ locals[141]) & locals[174] ^
                 (~((~(locals[141] & locals[92]) ^ locals[120]) & locals[24]) & locals[23] ^ locals[141]) & locals[113] ^ locals[141] ^
                 locals[23];
locals[73] = ~((locals[73] ^ locals[171] & locals[46] ^ locals[133]) << 8 &
                   (~(locals[49] << 8) & locals[171] << 8 ^ locals[46] << 8)) ^ locals[73] << 8;
locals[75] = locals[73] & locals[46];
locals[77] = (~locals[75] ^ locals[133]) & locals[171] ^ locals[46] & locals[133];
locals[52] = (locals[44] ^ locals[70] ^ locals[61]) & locals[67] ^ locals[52];
locals[153] = ~((locals[31] ^ locals[101]) & locals[137]) & locals[175] ^
                  ~((locals[31] ^ locals[101]) & (locals[175] ^ locals[137]) & locals[104]) ^ ~locals[101] & locals[31] & locals[177] ^
                  locals[101];
locals[115] = locals[118] ^ ~locals[117];
locals[70] = ~locals[118];
locals[120] = locals[117] & locals[70] ^ locals[51] & locals[115];
locals[126] = ((~(locals[115] & locals[99]) ^ locals[115] & locals[149] ^ locals[117] ^ locals[118]) & locals[51] ^
                   (~((~locals[99] ^ locals[149]) & locals[118]) ^ locals[99] ^ locals[149]) & locals[117]) & locals[181] ^
                  ~(locals[120] & locals[99]) & locals[149] ^ locals[117];
locals[44] = ~(locals[75] & locals[133]) ^ locals[49] & locals[171] ^ locals[46];
locals[154] = ((locals[145] ^ locals[123]) & locals[34] ^ ~locals[145] & locals[123]) & locals[179] ^
                  ~((~locals[145] ^ locals[34]) & locals[63]) & locals[150] ^ locals[145] & (~locals[63] ^ locals[123]) & locals[34] ^
                  locals[123];
locals[61] = ~(locals[122] >>> 0x1c);
locals[67] = ~(locals[66] >>> 0x1c);
locals[75] = (locals[27] >>> 0x1c & locals[61] ^ locals[67]) & 0xf;
locals[127] = ~((locals[73] & locals[133] ^ locals[46]) & locals[171]) ^ ~locals[46] & locals[133];
locals[138] = (~((~((locals[43] ^ locals[74]) & locals[33]) ^ locals[166] ^ locals[45]) & locals[116]) ^
                   (locals[74] ^ locals[114]) & locals[166] ^ locals[33] ^ locals[74]) & locals[138];
locals[116] = (~locals[45] ^ locals[166]) & locals[116];
locals[138] = ((locals[116] ^ locals[166] ^ locals[45]) & locals[33] ^ locals[166] & ~locals[74] ^ ~locals[138] ^ locals[116]) &
            locals[167] ^ locals[74] & locals[114] ^ locals[138];
locals[45] = (locals[41] & locals[97] ^ locals[81]) << 4;
locals[33] = (~((locals[27] & locals[122]) >>> 0x1c) ^ locals[66] >>> 0x1c & locals[61]) & 0xf;
locals[134] = ~(~(locals[87] >>> 0x1e) & locals[134]) & locals[106] >>> 0x1e ^ locals[134];
locals[166] = ~locals[169];
locals[144] = locals[85] & locals[166];
locals[167] = locals[85] ^ locals[166] ^ locals[135];
locals[155] = ((~locals[85] ^ locals[135]) & locals[169] ^ ~(locals[105] & locals[167]) ^ locals[85] ^ locals[135]) & locals[94] ^
                  ((locals[169] ^ locals[105] ^ locals[135]) & locals[94] ^ locals[105] & (locals[85] ^ locals[166]) ^ locals[169] ^
                   locals[144]) & locals[21] ^ locals[169];
locals[102] = ~locals[51];
locals[119] = (((~(locals[181] & (locals[118] ^ locals[102])) ^ locals[51] ^ locals[118]) & locals[99] ^
                    (~(locals[181] & locals[102]) ^ locals[51]) & locals[118] ^ locals[181]) & locals[149] ^
                   (~((~(locals[102] & locals[99]) ^ locals[51]) & locals[118]) ^ locals[99]) & locals[181] ^ locals[99]) & locals[117] ^
                  ~(~((~(locals[181] & locals[70]) ^ locals[118]) & locals[51]) & locals[99]) & locals[149];
locals[107] = ((locals[44] ^ locals[77]) & locals[127] ^ locals[44] & locals[77]) >>> 0x10 ^ 0xffff0000;
locals[61] = locals[142] & locals[22];
locals[61] = ((~locals[39] ^ locals[108] ^ locals[142] ^ locals[22]) & locals[138] ^ locals[108] ^ locals[61]) & locals[112] ^
                 (locals[108] ^ locals[61]) & locals[138] ^ locals[108] ^ locals[61];
locals[90] = (~((~locals[123] ^ locals[150]) & locals[179]) ^ locals[123] & locals[150]) & locals[34] ^
                 (locals[63] & (~locals[123] ^ locals[150]) ^ locals[123] ^ locals[150]) & locals[145] ^
                 ~((locals[63] ^ locals[179]) & locals[123]) & locals[150] ^ locals[123];
locals[43] = ~locals[37] ^ locals[141] ^ locals[174];
locals[141] = ~(((~(~locals[113] & locals[141]) ^ locals[113]) & locals[174] ^ ~(locals[43] & locals[24])) & locals[23]) ^
                  (~(locals[43] & locals[113]) ^ locals[37] ^ locals[141] ^ locals[174]) & locals[24] ^ locals[141];
locals[24] = (locals[106] ^ locals[87]) >>> 0x1e ^ 0xfffffffc;
locals[116] = ((locals[167] ^ locals[21]) & locals[105] ^ locals[169] ^ locals[144] ^ locals[135] ^ locals[21]) & locals[94] ^
                  ~(locals[169] & locals[85]) & locals[105] ^ locals[169] ^ locals[21];
locals[37] = locals[67] & locals[122] >>> 0x1c ^ locals[27] >>> 0x1c ^ 0xfffffff0;
locals[92] = ~((~((~locals[98] ^ locals[79]) & locals[62]) ^ locals[98] ^ locals[79]) & locals[42]) ^
                 (locals[98] & (locals[42] ^ locals[62]) ^ locals[42] ^ locals[62]) & locals[109] ^
                 ~((locals[42] ^ locals[62]) & locals[79]) & locals[40] ^ locals[62];
locals[43] = ~locals[124];
locals[103] = ~(locals[43] & locals[50]) ^ locals[124];
locals[113] = ~(((~((~((~locals[50] ^ locals[124]) & locals[72]) ^ locals[43] & locals[50] ^ locals[124]) & locals[30]) ^
                      locals[103] & locals[72] ^ locals[50] ^ locals[124]) & locals[140] ^
                     ~(locals[72] & locals[30]) & locals[50] & locals[124]) & locals[141]) ^
                  (~locals[140] & locals[72] & locals[30] ^ locals[140]) & locals[124] ^ locals[140];
locals[167] = ~locals[24] ^ locals[134];
locals[23] = ~(locals[167] & locals[28]);
locals[74] = ~((locals[146] & locals[167] ^ locals[23] ^ locals[24] ^ locals[134]) & locals[64]) ^
                 (locals[23] ^ locals[24] ^ locals[134]) & locals[146] ^ ~locals[24] & locals[134] ^ locals[147];
locals[114] = locals[127] ^ locals[44];
locals[183] = locals[114] >>> 0x10;
locals[73] = (locals[77] & locals[114]) >>> 0x10;
locals[105] = ((locals[166] ^ locals[135]) & locals[94] ^ (locals[169] ^ locals[85]) & locals[105] ^ locals[169] ^ locals[144]) &
                  locals[21] ^ (~(locals[105] & locals[166]) ^ locals[169]) & locals[85] ^
                  (locals[166] & locals[135] ^ locals[169]) & locals[94] ^ locals[105];
locals[169] = (locals[52] ^ locals[182]) & locals[139] ^ locals[52];
locals[144] = (~((locals[98] ^ locals[79]) & locals[62]) ^ locals[98] ^ locals[79]) & locals[40] ^
                  (~((locals[40] ^ locals[62]) & locals[79]) ^ locals[40] ^ locals[62]) & locals[42] ^
                  ((locals[40] ^ locals[62]) & locals[98] ^ locals[40] ^ locals[62]) & locals[109];
locals[166] = ~locals[63] ^ locals[123] ^ locals[179];
locals[101] = ((locals[172] ^ locals[101]) & locals[137] ^ locals[31] ^ locals[101]) & locals[175] ^
                  (~(locals[172] & locals[101]) ^ locals[31]) & locals[177] ^
                  ~((locals[172] ^ locals[101]) & (locals[175] ^ locals[137]) & locals[104]) ^ locals[101];
locals[145] = (~(locals[166] & locals[150]) ^ locals[166] & locals[145]) & locals[34] ^
                  (locals[145] ^ locals[150]) & (locals[63] ^ locals[179]) & locals[123] ^ locals[145];
locals[85] = ((locals[146] ^ locals[28]) & (locals[24] ^ locals[147]) ^ locals[24] ^ locals[147]) & locals[64] ^
                 ((locals[24] ^ locals[147]) & locals[28] ^ locals[24] ^ locals[147]) & locals[146] ^ locals[24] & locals[147] ^ locals[134];
locals[63] = ~((~locals[39] ^ locals[108]) & locals[142]);
locals[166] = ~((~((~((locals[63] ^ locals[39]) & locals[22]) ^ ~locals[142] & locals[39] ^ locals[108] ^ locals[142]) & locals[138])
                     ^ locals[108] & locals[142] & locals[22] ^ locals[39]) & locals[112]) ^
                  (~(~locals[138] & locals[108]) & locals[142] ^ locals[138]) & locals[22] ^ (locals[108] ^ locals[142]) & locals[138];
locals[67] = ~(locals[52] & locals[139]) & locals[182] ^ locals[139];
locals[40] = (~(locals[98] & (~locals[42] ^ locals[40])) ^ locals[42] ^ locals[40]) & locals[109] ^
                 (~(locals[62] & (~locals[42] ^ locals[40])) ^ locals[42] ^ locals[40]) & locals[98] ^ (locals[42] ^ locals[40]) & locals[62]
                 ^ locals[40];
locals[137] = ~locals[148];
locals[181] = ((~((locals[145] ^ locals[90]) & locals[148]) ^ locals[145] ^ locals[90]) & locals[154] ^
                   ~(locals[90] & locals[137]) & locals[145] ^ locals[148]) & locals[91] ^ (~locals[145] ^ locals[154]) & locals[148] ^
                  locals[145] ^ locals[154];
  }
}
