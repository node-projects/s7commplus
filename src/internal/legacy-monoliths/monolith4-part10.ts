// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part10 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[46] = locals[170] ^ locals[90];
locals[152] = ~(~(locals[143] & locals[152]) & locals[49]) ^ locals[152];
locals[91] = ~((locals[75] ^ locals[91]) & locals[74]) ^ locals[91];
locals[141] = locals[115] ^ locals[65];
locals[117] = locals[65] & ~locals[115];
locals[171] = ((locals[65] ^ ~locals[115] ^ locals[108] ^ locals[95]) & locals[133] ^ (~locals[108] ^ locals[95]) & locals[115] ^
                   locals[95]) & locals[140] ^ ((locals[141] ^ locals[108]) & locals[95] ^ locals[117] ^ locals[108]) & locals[133] ^
                  locals[115] & ~locals[95] & locals[108] ^ locals[95];
locals[167] = locals[36] ^ ~locals[64];
locals[147] = ((~locals[76] ^ locals[104]) & locals[64] ^ locals[76]) & locals[36] ^
                  (~(locals[167] & locals[104]) ^ locals[64] ^ locals[36]) & locals[63] ^
                  (~(locals[76] & locals[167]) ^ locals[64] ^ locals[36]) & locals[51] ^ locals[76] & ~locals[64] ^ locals[64] ^ locals[104];
locals[74] = (locals[124] ^ locals[22]) << 0x10;
locals[49] = ~(locals[48] << 8) ^ locals[186] << 8;
locals[113] = ~(~(locals[22] >>> 0x10) & locals[118] >>> 0x10) & locals[124] >>> 0x10;
locals[50] = locals[113] ^ locals[118] >>> 0x10;
locals[87] = ~((locals[91] & locals[88]) << 4) & locals[69] << 4 ^ locals[91] << 4;
locals[148] = ~((~((locals[51] ^ locals[104]) & locals[76]) ^ (locals[63] ^ locals[64]) & locals[104] ^ locals[63] ^ locals[64] ^
                     locals[51]) & locals[36]) ^ (locals[138] & locals[76] ^ locals[51]) & locals[104] ^ locals[64];
locals[75] = ((~locals[71] ^ locals[21] ^ locals[28]) & locals[49] ^ (locals[71] ^ locals[21] ^ locals[149]) & locals[28]) & locals[142] ^
                 (~locals[49] ^ locals[71] ^ locals[21]) & locals[28] & locals[149] ^ locals[49] ^ locals[21];
locals[138] = (locals[91] ^ locals[69]) >>> 0x1c;
locals[172] = ~((~(locals[141] & locals[95]) ^ locals[141] & locals[140] ^ locals[115] ^ locals[65]) & locals[133]) ^
                  (~locals[95] ^ locals[140]) & locals[108] ^ locals[115];
locals[141] = (locals[152] ^ locals[43]) >>> 0x18;
locals[167] = ~((locals[39] ^ locals[34]) & locals[137]);
locals[120] = (locals[167] ^ locals[39] ^ locals[34]) & locals[116] ^ (locals[167] ^ locals[39] ^ locals[34]) & locals[150] ^
                  ~locals[34] & locals[39];
locals[61] = ~(~(locals[88] >>> 0x1c) & locals[69] >>> 0x1c) ^ locals[91] >>> 0x1c;
locals[76] = (~locals[36] ^ locals[51]) & locals[76];
locals[36] = (locals[63] & locals[64] ^ ~locals[76] ^ locals[36] ^ locals[51]) & locals[104] ^
                 (locals[63] ^ locals[76] ^ locals[36] ^ locals[51]) & locals[64] ^ locals[36];
locals[167] = (locals[133] ^ locals[115]) & locals[140];
locals[140] = ~((~((locals[133] ^ locals[115]) & locals[108]) ^ locals[167] ^ locals[133] ^ locals[115]) & locals[95]) ^
                  (locals[167] ^ locals[133] ^ locals[115]) & locals[108] ^ ~locals[117] & locals[133] ^ locals[115] ^ locals[140];
locals[65] = locals[85] << 8;
locals[167] = locals[152] << 8;
locals[113] = (locals[118] & locals[22]) >>> 0x10 ^ locals[113];
locals[137] = (~((locals[152] & locals[43]) << 8) & locals[65] ^ ~locals[167]) & 0xffffff00;
locals[64] = (locals[152] ^ locals[43]) & locals[85];
locals[90] = ~((~locals[103] ^ locals[90]) & locals[170]) ^ locals[90];
locals[95] = locals[152] ^ locals[64];
locals[63] = locals[95] >>> 0x18 ^ 0xffffff00;
locals[174] = ~(~((locals[91] & locals[88]) >>> 0x1c) & locals[69] >>> 0x1c) ^ locals[88] >>> 0x1c;
locals[129] = (locals[156] & locals[182]) << 0x10 ^ ~(locals[156] << 0x10) & locals[128] << 0x10 ^ 0xffff;
locals[104] = (locals[91] ^ locals[88]) << 4;
locals[115] = ((locals[174] ^ locals[61] ^ locals[138]) & locals[125] ^ locals[174] ^ locals[61] ^ locals[138]) & locals[178] ^
                  (~((locals[138] ^ ~locals[174]) & locals[125]) ^ locals[174] ^ locals[138]) & locals[61] ^
                  ~((locals[61] ^ locals[138] ^ ~locals[174]) & locals[45]) & locals[125] ^ locals[174];
locals[108] = (locals[124] ^ locals[118] & locals[22]) << 0x10;
locals[170] = ~(((locals[71] ^ locals[21] ^ locals[28]) & locals[49] ^ (~locals[71] ^ locals[21] ^ locals[149]) & locals[28] ^ locals[21])
                    & locals[142]) ^ (locals[49] ^ locals[71] ^ locals[21]) & locals[28] & locals[149] ^ (locals[49] ^ locals[71]) & locals[21]
                  ^ locals[49];
locals[51] = ~locals[155];
locals[103] = (~(((locals[155] ^ locals[135]) & (locals[140] ^ locals[171]) ^ locals[140] ^ locals[171]) & locals[172]) ^
                   (locals[135] ^ locals[51]) & locals[140] & locals[171] ^ locals[155] ^ locals[135]) & locals[185] ^ locals[155] ^
                  locals[172];
locals[143] = ~(~(~(locals[91] << 4) & locals[88] << 4) & locals[69] << 4) ^ locals[88] << 4;
locals[133] = locals[138] & ~locals[61];
locals[105] = ((locals[61] ^ locals[45] ^ locals[178]) & locals[125] ^ locals[61] ^ locals[133] ^ locals[178]) & locals[174] ^
                  (locals[133] ^ locals[45]) & locals[125] ^ locals[61] ^ locals[138];
locals[157] = ~((locals[90] & locals[96]) << 0x10) & locals[46] << 0x10 ^ locals[96] << 0x10;
locals[117] = locals[106] & (locals[110] ^ locals[166]) ^ locals[166];
locals[176] = ~((locals[152] & locals[43]) >>> 0x18) & 0xff;
locals[168] = (locals[110] & locals[166]) << 4;
locals[175] = locals[117] << 4;
locals[144] = ((((locals[148] ^ locals[134]) & locals[147] ^ locals[148] & locals[134]) & locals[36] ^
                    ~locals[134] & locals[148] & locals[147]) & locals[153] ^ locals[36] ^ locals[134]) & locals[154] ^
                  (((~locals[148] & locals[147] ^ locals[148]) & locals[153] ^ ~locals[148] & locals[147] ^ locals[148]) & locals[134] ^
                   locals[153]) & locals[36] ^ locals[153] & locals[134];
locals[133] = locals[93] & (locals[121] ^ locals[26]);
locals[133] = ((locals[117] & locals[110] & locals[166]) << 4 ^ locals[133] ^ locals[26]) & locals[89] ^
                  (~locals[133] ^ locals[26] ^ locals[168]) & locals[175] ^ locals[26];
locals[145] = (locals[121] ^ locals[26]) & locals[93] ^ (~(~locals[175] & locals[89]) ^ locals[175]) & locals[168] ^ locals[26] ^
                  locals[175];
locals[109] = ~locals[33] ^ locals[37];
locals[146] = ~((~(locals[109] & locals[104]) ^ locals[109] & locals[87] ^ locals[33] ^ locals[37]) & locals[143]) ^
                  ~(locals[109] & locals[87]) & locals[104] ^ locals[33] & locals[37] ^ locals[101];
locals[117] = ~(locals[43] << 8) ^ locals[65];
locals[158] = (~(locals[128] << 0x10) & locals[156] << 0x10 ^ ~(locals[182] << 0x10)) & 0xffff0000;
locals[76] = ~(((~(((locals[148] ^ locals[147]) & locals[153] ^ locals[148] ^ locals[147]) & locals[36]) ^
                     ~locals[153] & locals[148] & locals[147]) & locals[134] ^ locals[36]) & locals[154]) ^
                 (locals[36] ^ locals[134]) & locals[153] ^ locals[36] ^ locals[134];
locals[167] = ~(~locals[65] & locals[167]) & locals[43] << 8 ^ locals[167];
locals[147] = (~(((locals[148] & locals[40] ^ locals[154]) & locals[153] ^ (locals[148] ^ locals[154]) & locals[134]) & locals[147]) ^
                   ~((locals[153] ^ locals[134]) & locals[148]) & locals[154] ^ locals[153]) & locals[36] ^
                  (~((~locals[154] ^ locals[153]) & locals[148] & locals[147]) ^ locals[154] ^ locals[153]) & locals[134] ^ locals[154] ^
                  locals[153];
locals[159] = locals[90] >>> 0x10;
locals[36] = (locals[128] & locals[156] ^ locals[182]) << 0x10;
locals[148] = ~(~(locals[96] >>> 0x10 & ~locals[159]) & locals[46] >>> 0x10) ^ locals[159];
locals[142] = (locals[49] & locals[71] ^ (locals[149] ^ locals[142]) & locals[28]) & locals[21] ^
                  ((locals[149] ^ locals[142]) & locals[49] ^ locals[149] ^ locals[142]) & locals[28] ^ locals[71] ^ locals[142];
locals[39] = (~((~locals[116] ^ locals[150]) & locals[39]) ^ locals[116] ^ locals[150]) & locals[30] ^
                 ((locals[116] ^ locals[150]) & (~locals[39] ^ locals[30]) ^ locals[39] ^ locals[30]) & locals[34] ^ locals[116] & locals[150]
                 ^ locals[39];
locals[34] = locals[140] & locals[171] & locals[51];
locals[30] = ~(~((locals[96] & locals[90]) >>> 0x10) & locals[46] >>> 0x10) ^ locals[159];
locals[160] = locals[172] & locals[51];
locals[28] = (locals[84] ^ locals[62]) & locals[136];
locals[187] = ((~(locals[155] & (locals[140] ^ locals[171])) ^ locals[140] ^ locals[171]) & locals[172] ^ locals[34]) & locals[135] ^
                  locals[160] ^ locals[155];
locals[151] = locals[136] ^ locals[62];
locals[65] = (~locals[84] ^ locals[136]) & locals[180];
locals[21] = (locals[124] ^ locals[22]) >>> 0x10;
locals[71] = (~((~((~locals[28] ^ locals[180]) & locals[39]) ^ locals[65] ^ locals[84] ^ locals[136]) & locals[79]) ^
                  (~locals[65] ^ locals[84] ^ locals[136]) & locals[39] ^ locals[28] ^ locals[180]) & locals[120] ^
                 (locals[151] & locals[79] & locals[39] ^ locals[180] ^ locals[136]) & locals[84] ^ locals[136];
locals[65] = locals[147] & locals[76] ^ locals[144];
locals[175] = ~(((locals[93] ^ locals[175] ^ locals[168]) & locals[89] ^ locals[93] ^ locals[175] ^ locals[168]) & locals[26]) ^
                  (locals[89] ^ locals[26]) & locals[93] & locals[121] ^ locals[89] ^ locals[175];
locals[49] = locals[65] << 0x10;
locals[26] = (locals[48] ^ locals[186]) & locals[31];
locals[116] = ((~(locals[31] & (~locals[170] ^ locals[75])) ^ locals[170] ^ locals[75]) & locals[186] ^
                   locals[48] & locals[31] & (~locals[170] ^ locals[75])) & locals[142] ^
                  ~(locals[170] & (locals[186] ^ locals[26])) & locals[75] ^ locals[170];
locals[149] = (locals[122] ^ locals[94]) & locals[66];
locals[181] = ~locals[122];
locals[130] = ~(((locals[111] & locals[133] ^ locals[27] ^ locals[66]) & locals[122] ^
                     ~((locals[27] & locals[181] ^ locals[149]) & locals[175]) ^ locals[27]) & locals[145]) ^
                  (locals[111] & locals[122] & locals[133] ^ locals[66]) & locals[175] ^ locals[23];
locals[89] = (~locals[160] ^ locals[155]) & locals[140] & locals[171];
locals[121] = (locals[76] >>> 0x10 & ~(locals[147] >>> 0x10) ^ ~(locals[144] >>> 0x10)) & 0xffff;
locals[160] = (~((~((~((locals[155] ^ locals[171]) & locals[140]) ^ locals[155] & locals[171]) & locals[172]) ^ locals[34] ^
                      locals[155]) & locals[185]) ^ locals[155] & locals[172] ^ locals[89]) & locals[135] ^
                  (~locals[89] ^ locals[160] ^ locals[155]) & locals[185] ^ locals[160];
locals[150] = ~(locals[22] << 0x10 & ~(locals[118] << 0x10)) & locals[124] << 0x10 ^ locals[118] << 0x10;
locals[171] = (~(locals[147] << 0x10) & locals[76] << 0x10 ^ ~(locals[144] << 0x10)) & 0xffff0000;
locals[89] = ~(locals[187] << 0x10) & locals[160] << 0x10;
locals[131] = ~locals[89] & locals[103] << 0x10 ^ locals[89] ^ locals[187] << 0x10;
locals[140] = (~((locals[87] ^ locals[33] ^ locals[37]) & locals[101]) ^ (locals[87] ^ locals[101]) & locals[143] ^ locals[87] ^
                   locals[33]) & locals[104] ^ (~(~locals[87] & locals[143]) ^ locals[37]) & locals[101] ^ locals[33] ^ locals[37];
locals[172] = ~(((~((~((locals[84] ^ locals[62]) & locals[120]) ^ locals[180]) & locals[136]) ^
                      (~locals[120] ^ locals[84]) & locals[180] ^ locals[120] ^ locals[84]) & locals[39] ^
                     locals[151] & locals[120] & locals[84]) & locals[79]) ^
                  ((locals[180] ^ locals[84]) & locals[136] ^ ~(locals[151] & locals[84] & locals[39]) ^ locals[180] ^ locals[84]) &
                  locals[120] ^ locals[180];
locals[33] = ((locals[104] ^ locals[33] ^ locals[37] ^ locals[101]) & locals[87] ^ locals[33] ^ locals[37] ^ locals[101]) & locals[143] ^
                 ((locals[109] ^ locals[101]) & locals[87] ^ locals[101] & (locals[33] ^ locals[37]) ^ locals[37]) & locals[104] ^
                 (locals[33] ^ locals[101]) & locals[37] ^ locals[33];
locals[101] = ~(locals[76] << 0x10) & locals[144] << 0x10 ^ locals[147] << 0x10 ^ 0xffff;
locals[151] = locals[103] >>> 0x10;
locals[104] = ~((locals[187] & locals[160]) >>> 0x10) ^ locals[151];
locals[132] = ~(~(locals[90] << 0x10) & locals[46] << 0x10) & locals[96] << 0x10 ^ locals[90] << 0x10;
locals[89] = ~(~(~(locals[160] >>> 0x10) & locals[187] >>> 0x10) & locals[151]) ^ locals[160] >>> 0x10;
locals[151] = ~(locals[187] >>> 0x10) ^ locals[151];
locals[143] = ~(((locals[74] ^ locals[107] ^ locals[150]) & locals[108] ^ locals[73] & locals[107] ^ locals[74] ^ locals[150]) &
                    locals[183]) ^ ~(~locals[73] & locals[107]) & locals[108] ^ locals[74];
locals[111] = locals[170] & (~locals[26] ^ locals[186]);
  }
}
