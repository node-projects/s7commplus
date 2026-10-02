// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[102] = ~locals[142];
locals[90] = (locals[133] ^ locals[42]) & locals[43] ^ locals[133] ^ locals[36];
locals[34] = locals[135] ^ locals[102];
locals[84] = ((~((~locals[112] ^ locals[41]) & locals[135]) ^ locals[112] ^ locals[41]) & locals[142] ^
                  (~(locals[34] & locals[112]) ^ locals[142] ^ locals[135] ^ locals[34] & locals[41]) & locals[172]) & locals[171] ^
                 ((~(~locals[41] & locals[135]) ^ locals[41]) & locals[142] ^
                  (~(locals[34] & locals[41]) ^ locals[142] ^ locals[135]) & locals[172]) & locals[112];
locals[119] = (~((locals[108] ^ locals[180] ^ locals[87]) & locals[105]) ^ (locals[106] ^ locals[105]) & locals[109] ^ locals[180] ^
                   locals[87]) & locals[114] ^ (~(locals[87] & locals[109]) ^ locals[108]) & locals[105];
locals[87] = ~((~((~((~locals[111] ^ locals[180]) & locals[105]) ^ locals[106] & locals[180] ^ locals[87]) & locals[114]) ^
                    ~(~locals[108] & locals[87]) & locals[105] ^ locals[87]) & locals[109]) ^
                 (~((locals[104] ^ locals[87]) & locals[180]) ^ (locals[108] ^ locals[87]) & locals[105] ^ locals[108] ^ locals[87]) &
                 locals[114] ^ (~locals[108] ^ locals[87]) & locals[105] ^ locals[108] ^ locals[87];
locals[106] = ~(~locals[87] & locals[144]) & locals[119] ^ locals[87];
locals[107] = (locals[95] & (locals[166] ^ locals[94]) ^ locals[166] ^ locals[94]) & locals[107];
locals[166] = (~((~locals[107] ^ locals[95] ^ locals[93] & locals[94]) & locals[138]) ^ locals[95] ^ locals[166]) & locals[61] ^
                  (locals[166] ^ locals[93] & locals[94] ^ locals[107]) & locals[138] ^ locals[95] ^ locals[166];
locals[104] = ~((~((~locals[21] ^ locals[42]) & locals[48]) ^ (locals[46] ^ locals[42]) & locals[43] ^ locals[133] ^ locals[42]) &
                    locals[36]) ^ (locals[48] & locals[21] ^ ~locals[46] & locals[43]) & locals[42] ^ locals[48] ^ locals[43];
locals[47] = locals[166] << 4;
locals[114] = locals[116] << 4 & ~locals[47];
locals[108] = locals[39] ^ locals[74];
locals[133] = ~(locals[166] >>> 0x1c);
locals[138] = (locals[114] ^ locals[47]) & locals[33] << 4 ^ locals[47] ^ 0xf;
locals[109] = ~(locals[116] >>> 0x1c & locals[133]) & locals[33] >>> 0x1c ^ locals[166] >>> 0x1c ^ 0xfffffff0;
locals[111] = locals[142] & locals[172] & ~locals[41] & locals[135];
locals[180] = ~(((((locals[142] ^ locals[41]) & locals[135] ^ locals[102] & locals[41]) & locals[172] ^
                      locals[142] & locals[101] & locals[41]) & locals[112] ^ locals[111]) & locals[171]) ^ locals[111] & locals[112];
locals[112] = ~((~(((~(locals[24] & locals[143]) ^ locals[40] ^ locals[168]) & locals[147] ^
                        (~(locals[24] & locals[62]) ^ locals[40]) & locals[73]) & locals[77] & locals[22]) ^
                     ~(~locals[77] & locals[40] & locals[147] & locals[73]) & locals[24] ^ locals[40]) & (~locals[39] ^ locals[74])) ^
                  locals[74];
locals[82] = (~((~((~locals[96] ^ locals[175]) & locals[85]) ^ locals[96] ^ locals[175]) & locals[27]) ^
                  (~(locals[175] & locals[169]) ^ locals[85]) & locals[96] ^ locals[85] ^ locals[175]) & locals[139] ^ locals[85] ^
                 locals[175] & locals[169];
locals[22] = ~((~((locals[170] & locals[113] ^ locals[66] ^ locals[134]) & locals[86]) ^
                    (~(locals[86] & locals[170]) ^ locals[113]) & locals[71] ^ locals[113]) & locals[103]) ^
                 (locals[86] & locals[170] & locals[113] ^ locals[66]) & locals[71] ^ locals[86] & locals[134] & locals[45];
locals[140] = ~(locals[149] & ~locals[140]) & locals[44] ^ locals[140];
locals[39] = ~locals[74] & locals[39];
locals[24] = ~(locals[30] << 2) & locals[140] << 2 ^ locals[72] << 2;
locals[143] = ~((((locals[179] ^ locals[178]) & locals[120] ^ locals[179] ^ locals[178]) & locals[167] ^ locals[115]) & locals[174]) ^
                  locals[178] & locals[92];
locals[42] = ~(((~locals[21] ^ locals[43] ^ locals[42]) & locals[36] ^ (locals[21] ^ locals[46] ^ locals[42]) & locals[43] ^
                    (locals[21] ^ locals[46]) & locals[42] ^ locals[21] ^ locals[46]) & locals[48]) ^ locals[42];
locals[97] = ~locals[22] & locals[81] ^ locals[22];
locals[111] = locals[140] & locals[30] ^ locals[72];
locals[169] = locals[80] >>> 0x1c;
locals[27] = ~(locals[173] >>> 0x1c);
locals[85] = locals[169] ^ locals[27];
locals[94] = locals[111] >>> 0x1e;
locals[105] = ~(locals[169] & locals[27]) & locals[82] >>> 0x1c ^ locals[173] >>> 0x1c;
locals[95] = ~(locals[140] >>> 0x1e) & locals[30] >>> 0x1e ^ locals[72] >>> 0x1e;
locals[167] = ~((locals[116] ^ locals[33]) << 4) & 0xfffffff0;
locals[21] = ~(locals[143] >>> 0x1c);
locals[175] = locals[151] >>> 0x1c & locals[21];
locals[62] = (locals[166] ^ locals[116]) >>> 0x1c;
locals[98] = locals[33] >>> 0x1c & locals[133] ^ locals[62];
locals[99] = ~(locals[91] >>> 0x1e) & locals[148] >>> 0x1e;
locals[169] = ~((locals[80] & locals[173]) >>> 0x1c) & locals[82] >>> 0x1c ^ locals[169] ^ 0xfffffff0;
locals[111] = locals[111] << 2;
locals[40] = (locals[140] ^ locals[30]) << 2 ^ ~(locals[140] << 2) & locals[72] << 2;
locals[170] = ~locals[32];
locals[77] = (locals[79] ^ locals[76]) & locals[32];
locals[181] = ((locals[170] ^ locals[31]) & locals[79] ^ locals[170] & locals[31] ^ locals[32]) & locals[99] ^
                  ((locals[170] ^ locals[31]) & locals[76] ^ locals[32] & locals[31]) & locals[50] ^
                  (~((locals[70] ^ locals[76]) & locals[32]) ^ locals[79] ^ locals[76]) & locals[31] ^ locals[77] ^ locals[79] ^ locals[76];
locals[36] = ~locals[42];
locals[73] = ~locals[152];
locals[107] = ((~(locals[36] & locals[148]) ^ locals[42]) & locals[104] ^ locals[148]) & locals[152];
locals[27] = ~(((~((~((locals[36] ^ locals[152]) & locals[104]) ^ locals[36] & locals[152]) & locals[148]) ^
                     (~(locals[73] & locals[42]) ^ locals[152]) & locals[104] ^ locals[152]) & locals[91] ^ locals[107] ^ locals[148]) &
                   locals[90]) ^ ~(~(~locals[104] & locals[42] & locals[91]) & locals[148]) & locals[152];
locals[93] = ~((locals[108] & locals[39]) >>> 0x1c) ^ locals[112] >>> 0x1c;
locals[96] = locals[80] << 4 ^ ~(locals[173] << 4);
locals[41] = locals[22] & locals[81];
locals[47] = ~locals[114] & locals[33] << 4 ^ locals[47];
locals[43] = ~locals[166];
locals[44] = ~(locals[43] & locals[116]) ^ locals[166];
locals[133] = (((locals[138] ^ locals[166]) & locals[167] ^ ~locals[138] & locals[166]) & locals[116] & locals[33] ^
                   locals[44] & locals[167] & locals[138]) & locals[47] ^
                  (~((locals[43] & locals[33] ^ locals[166]) & locals[167]) ^ locals[166]) & locals[116] ^ locals[167];
locals[46] = ~((~((((locals[43] ^ locals[33]) & locals[138] ^ locals[33]) & locals[167] ^ ~locals[138] & locals[33]) & locals[47]) ^
                    ~locals[167] & locals[166]) & locals[116]) ^ locals[43] & locals[47] & locals[167] & locals[138] ^ locals[166];
locals[74] = (locals[112] ^ locals[108]) << 4;
locals[114] = ~locals[33];
locals[48] = ~locals[167] ^ locals[138];
locals[171] = ((~((~(locals[48] & locals[33]) ^ locals[167] ^ locals[138]) & locals[166]) ^ locals[167] ^ locals[138]) & locals[47] ^
                   ~(locals[167] & locals[114]) & locals[166]) & locals[116] ^
                  (~(locals[48] & locals[166]) ^ locals[167] ^ locals[138]) & locals[47] ^ locals[167] ^ locals[166];
locals[149] = locals[99] ^ locals[31];
locals[138] = (locals[140] ^ locals[72]) >>> 0x1e ^ ~(locals[72] >>> 0x1e) & locals[30] >>> 0x1e;
locals[47] = locals[82] ^ locals[80];
locals[48] = ~(locals[47] << 4) & locals[173] << 4 ^ 0xf;
locals[167] = ~(((locals[39] ^ locals[108]) & locals[112]) << 4) & 0xfffffff0;
locals[139] = ((locals[26] ^ locals[138]) & locals[94] ^ ~locals[138] & locals[26]) & locals[95] ^
                  ((locals[137] ^ locals[138]) & locals[26] ^ ~locals[137] & locals[138]) & locals[49] ^ locals[94] ^ locals[138];
locals[81] = (((~((locals[45] ^ locals[113]) & locals[71]) ^ locals[65] ^ locals[113]) & locals[103] ^ locals[65] & locals[71]) &
                  locals[86] & locals[134] ^
                  ~((~((~(locals[121] & locals[103]) ^ locals[86]) & locals[113]) ^ locals[86]) & locals[66]) & locals[71] ^ locals[66]) &
            (locals[22] ^ locals[81]) ^ locals[81];
locals[22] = locals[26] ^ ~locals[137];
locals[115] = (locals[94] ^ locals[138]) & locals[49] & locals[22] ^ locals[94] ^ locals[26];
locals[95] = ~((locals[49] & locals[22] ^ locals[95] ^ locals[26] ^ locals[138]) & locals[94]) ^
                 (~(locals[22] & locals[138]) ^ locals[137] ^ locals[26]) & locals[49] ^ (~locals[95] ^ locals[26]) & locals[138] ^ locals[95];
locals[65] = ~(locals[87] & locals[144]) & locals[119] ^ locals[87];
locals[86] = (locals[80] & locals[82] & locals[173]) << 4 ^ 0xf;
locals[66] = (~(((locals[36] ^ locals[104]) & locals[148] ^ locals[42] ^ locals[104]) & locals[152]) ^ locals[148]) & locals[90] ^
                 (~((~(~locals[104] & locals[148]) ^ locals[104]) & locals[42]) ^ locals[148]) & locals[152] ^ locals[148];
locals[49] = locals[75] ^ ~locals[35];
locals[113] = ~(((locals[24] ^ locals[49]) & locals[23] ^ locals[111] & locals[24] ^ locals[35]) & locals[40]) ^
                  (locals[24] & ~locals[111] ^ locals[75]) & locals[23] ^ locals[111];
locals[177] = ~(locals[84] << 4 & ~(locals[180] << 4)) & locals[136] << 4 ^ locals[180] << 4 ^ 0xf;
locals[26] = ~((locals[39] ^ locals[112]) >>> 0x1c) & 0xf;
locals[61] = (((~locals[115] ^ locals[139]) & locals[95] ^ locals[139]) & locals[142] ^ locals[135] ^ locals[115]) & locals[172] ^
                 (locals[135] ^ locals[115]) & locals[142];
locals[138] = (locals[39] & locals[112]) << 4 & ~(locals[108] << 4);
locals[137] = (~((locals[143] ^ locals[151]) >>> 0x1c) & locals[69] >>> 0x1c ^ locals[21]) & 0xf;
locals[21] = ~((locals[143] ^ locals[69]) << 4) & 0xfffffff0;
locals[45] = ~(locals[101] & locals[115]) ^ locals[135];
locals[134] = ~(locals[101] & locals[95]) ^ locals[135];
locals[22] = (~(locals[34] & locals[95]) ^ locals[142] ^ locals[135]) & locals[115];
locals[101] = ~(locals[108] >>> 0x1c);
locals[94] = ~((~((locals[142] & locals[134] ^ locals[22]) & locals[139]) ^ locals[142] & locals[45] & locals[95] ^ locals[135] ^
                    locals[115]) & locals[172]) ^ (~(~(locals[134] & locals[139]) & locals[115]) ^ locals[135]) & locals[142];
locals[121] = (locals[112] >>> 0x1c & locals[101] ^ locals[108] >>> 0x1c) & locals[39] >>> 0x1c ^ locals[101] & 0xf;
locals[99] = ((locals[32] ^ locals[79]) & locals[99] ^ (locals[170] ^ locals[76]) & locals[50] ^ locals[77] ^ locals[79]) & locals[31] ^
                 (~(~locals[50] & locals[76]) ^ locals[70] & locals[99]) & locals[32] ^ locals[99];
locals[76] = ~(locals[133] >>> 0x18) & locals[46] >>> 0x18 ^ locals[171] >>> 0x18;
locals[62] = ~locals[62] & 0xf;
locals[87] = locals[87] ^ locals[144];
locals[101] = (locals[180] & locals[84] ^ locals[136]) << 4;
locals[134] = locals[65] >>> 0x1e;
locals[147] = ~(~(~(locals[106] >>> 0x1e) & locals[134]) & locals[87] >>> 0x1e) ^ (locals[65] & locals[106]) >>> 0x1e;
locals[24] = ((locals[35] ^ locals[75] ^ locals[24]) & locals[23] ^ locals[35] ^ locals[24]) & locals[111] ^
                 ((locals[23] ^ ~locals[111]) & locals[24] ^ locals[111] ^ locals[23]) & locals[40] ^ (locals[24] ^ ~locals[35]) & locals[23]
                 ^ locals[35] ^ locals[24];
locals[36] = locals[97] >>> 0x1c;
locals[170] = ~(locals[41] >>> 0x1c) & locals[36] ^ locals[81] >>> 0x1c;
locals[31] = (locals[84] ^ locals[136]) << 4 ^ 0xf;
  }
}
