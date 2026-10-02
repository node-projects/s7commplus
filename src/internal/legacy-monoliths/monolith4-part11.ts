// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part11 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[28] = (~(locals[76] >>> 0x10) & locals[144] >>> 0x10 ^ ~(locals[147] >>> 0x10)) & 0xffff;
locals[161] = (locals[111] & locals[142] ^ locals[186] ^ locals[26]) & locals[75] ^ locals[111] ^ locals[186] ^ locals[26] ^ locals[142];
locals[168] = (locals[50] ^ locals[49]) & locals[113];
locals[109] = (~((locals[113] ^ locals[49]) & locals[101]) ^ ~locals[49] & locals[113]) & locals[171] ^
                  (~((~locals[171] ^ locals[49]) & locals[113]) ^ locals[171] ^ locals[49]) & locals[50] ^
                  ((locals[113] ^ locals[101] ^ locals[49]) & locals[171] ^ locals[50] ^ locals[168] ^ locals[49]) & locals[21] ^ locals[113];
locals[111] = locals[74] ^ ~locals[108];
locals[87] = (~(locals[73] & locals[111]) ^ locals[183] & locals[111] ^ locals[108] ^ locals[74]) & locals[107] ^
                 (~(locals[108] & ~locals[74]) ^ locals[74]) & locals[150] ^ locals[74] ^ locals[183];
locals[111] = (locals[90] ^ locals[46]) << 0x10;
locals[93] = ~(locals[160] << 0x10) ^ locals[103] << 0x10;
locals[37] = (locals[160] & locals[187] ^ locals[103]) << 0x10;
locals[34] = locals[138] ^ ~locals[61];
locals[168] = (~locals[113] & locals[50] ^ ~locals[101] & locals[171] ^ locals[113]) & locals[49] ^
                  ((locals[101] ^ locals[49]) & locals[171] ^ ~locals[168] ^ locals[50] ^ locals[49]) & locals[21] ^ locals[113] ^ locals[171];
locals[138] = (~(locals[34] & locals[125]) ^ locals[61] ^ locals[138]) & locals[178] ^ ~(locals[45] & locals[34]) & locals[125] ^
                  ~(locals[61] & locals[138]) & locals[174] ^ locals[61] ^ locals[138];
locals[34] = ((locals[104] ^ locals[158]) & locals[129] ^ ~locals[158] & locals[104]) & locals[36] ^
                 (~((locals[151] ^ locals[89]) & locals[104]) ^ locals[151] ^ locals[89]) & locals[129] ^ locals[89];
locals[49] = (~((~locals[50] ^ locals[101] ^ locals[21] ^ locals[49]) & locals[113]) ^ locals[50] ^ locals[101] ^ locals[21] ^ locals[49])
            & locals[171] ^ locals[21] ^ locals[49];
locals[21] = (locals[120] ^ locals[39]) & locals[180];
locals[120] = (~(((locals[120] ^ locals[21] ^ locals[39]) & locals[136] ^ locals[120] ^ locals[21] ^ locals[39]) & locals[79]) ^
                   ~(locals[179] & locals[39]) & locals[120] ^ locals[136] & locals[62]) & locals[84] ^
                  (locals[180] ^ locals[120]) & locals[136] ^ locals[180] ^ locals[120];
locals[84] = (~locals[129] ^ locals[158]) & locals[36];
locals[39] = ~((~locals[104] & locals[151] ^ locals[129] ^ locals[84]) & locals[89]) ^ (~locals[84] ^ locals[129]) & locals[104] ^
                 locals[129];
locals[180] = ~locals[168] & locals[147] & locals[76];
locals[50] = ~locals[147];
locals[21] = locals[50] & locals[109];
locals[84] = (~locals[21] ^ locals[147]) & locals[168];
locals[65] = locals[65] >>> 0x10;
locals[174] = ((~((~((~locals[109] ^ locals[147]) & locals[168]) ^ locals[21] ^ locals[147]) & locals[76]) ^
                    (~(~locals[109] & locals[168]) ^ locals[109]) & locals[147] ^ locals[168] ^ locals[109]) & locals[49] ^
                   (~locals[180] ^ locals[168]) & locals[109]) & locals[144] ^
                  ((~locals[84] ^ locals[21] ^ locals[147]) & locals[76] ^ locals[84] ^ locals[21] ^ locals[147]) & locals[49] ^ locals[109];
locals[35] = (((~(locals[181] & locals[66]) ^ locals[122]) & locals[27] ^ ~((~locals[149] ^ locals[27] & locals[181]) & locals[145]) ^
                   locals[66]) & locals[133] ^ locals[66] ^ locals[145]) & locals[175] ^
                 ((~(locals[94] & locals[133]) ^ locals[27]) & locals[122] & locals[66] ^ locals[27]) & locals[145] ^ locals[35];
locals[84] = ~(~locals[126] & locals[140]) ^ locals[126];
locals[101] = (~((locals[70] ^ locals[140]) & locals[126]) ^ locals[99] ^ locals[140]) & locals[33] ^ locals[99] & locals[84];
locals[113] = ~(locals[70] & locals[140]) ^ locals[99];
locals[45] = (~(locals[126] & locals[113]) & locals[33] ^ locals[119] & locals[101] ^ locals[140]) & locals[146] ^
                 (~(locals[119] & locals[84]) & locals[33] ^ locals[140]) & locals[99] ^ locals[33] ^ locals[140];
locals[142] = (((~locals[26] ^ locals[186]) & locals[142] ^ locals[186] ^ locals[26]) & locals[170] ^ locals[142]) & locals[75] ^
                  (~((locals[186] ^ locals[26]) & locals[142]) ^ locals[186] ^ locals[26]) & locals[170] ^ locals[142];
locals[170] = ((~(locals[72] & locals[33]) ^ locals[72] & locals[140] ^ locals[99] ^ locals[119]) & locals[126] ^
                   (~locals[33] ^ locals[140]) & locals[119] ^ locals[33] ^ locals[140]) & locals[146] ^
                  (locals[33] ^ locals[140]) & locals[99];
locals[75] = ~locals[115] ^ locals[105];
locals[21] = locals[75] & locals[80];
locals[84] = (~locals[21] ^ locals[115] ^ locals[105]) & locals[173];
locals[136] = ~locals[80] & locals[105];
locals[72] = (~locals[136] ^ locals[80]) & locals[173];
locals[61] = (~((~locals[84] ^ locals[115] ^ locals[21] ^ locals[105]) & locals[82]) ^ locals[115] ^ locals[84] ^ locals[21] ^ locals[105]
                 ) & locals[138] ^
                 ((~locals[72] ^ locals[136] ^ locals[80]) & locals[82] ^ locals[72] ^ locals[136] ^ locals[80]) & locals[115] ^ locals[173];
locals[27] = ~((~((~((locals[122] ^ locals[94]) & locals[175]) ^ locals[27] ^ locals[94] & locals[133]) & locals[66]) ^
                    (~(locals[181] & locals[175]) ^ locals[133]) & locals[27] ^ locals[175] ^ locals[133]) & locals[145]) ^
                 ~((~locals[23] ^ locals[27]) & locals[133]) & locals[175] ^ locals[27];
locals[26] = locals[96] >>> 0x10 ^ ~locals[159];
locals[62] = (locals[142] ^ locals[161]) >>> 0x10 ^ 0xffff0000;
locals[84] = (~locals[132] ^ locals[157]) & locals[44];
locals[133] = ~locals[44];
locals[84] = (~((~locals[84] ^ locals[132] ^ locals[157]) & locals[127]) ^ locals[84] ^ locals[132] ^ locals[157]) & locals[111] ^
                 ((~(locals[133] & locals[127]) ^ locals[44]) & locals[132] ^ locals[133] & locals[127] ^ locals[44]) & locals[157] ^
                 locals[127];
locals[146] = ~(((~((~(locals[70] & locals[126]) ^ locals[99]) & locals[140]) ^ locals[99] ^ locals[70] & locals[126]) & locals[33] ^
                     locals[101] & locals[146]) & locals[119]) ^
                  ((~(locals[113] & locals[146]) ^ locals[99] ^ locals[70] & locals[140]) & locals[126] ^ locals[99] ^ locals[146]) &
                  locals[33] ^ (locals[99] ^ locals[146]) & locals[140] ^ locals[99] ^ locals[146];
locals[33] = (~((~((~(locals[75] & locals[173]) ^ locals[115] ^ locals[105]) & locals[80]) ^ locals[115] ^ locals[105]) & locals[138])
                  ^ ((~(~locals[105] & locals[173]) ^ locals[105]) & locals[80] ^ locals[105]) & locals[115] ^ locals[173]) & locals[82] ^
                 (~(locals[75] & locals[138]) ^ locals[115] & locals[105]) & locals[173] ^ locals[115];
locals[119] = ~((locals[142] & locals[161]) << 0x10 & ~(locals[116] << 0x10));
locals[75] = ~((~locals[52] ^ locals[67]) & locals[172]);
locals[94] = ((locals[52] ^ locals[75]) & locals[169] ^ locals[67] & locals[172]) & locals[120] & locals[71] ^
                 ~((~(~locals[71] & locals[169]) ^ locals[71]) & locals[67]) & locals[172] ^ locals[169];
locals[171] = (~((~((~(locals[47] & locals[105]) ^ locals[80]) & locals[173]) ^ locals[136] ^ locals[80]) & locals[115]) ^ locals[72]
                      ^ locals[136] ^ locals[80]) & locals[138] ^
                  (~((locals[82] & ~locals[105] ^ locals[105]) & locals[173]) ^ locals[82]) & locals[115] ^ locals[82] & locals[173];
locals[66] = ~(locals[161] << 0x10) ^ locals[116] << 0x10;
locals[23] = ~locals[130] & locals[166];
locals[113] = (~((~((~locals[166] ^ locals[130]) & locals[35]) ^ locals[23] ^ locals[130]) & locals[27]) ^ locals[166] & locals[130])
                  & locals[110] & locals[106] ^ (~(~locals[106] & locals[130]) & locals[166] ^ locals[130]) & locals[27] & locals[35] ^
                  ((locals[106] ^ locals[27]) & locals[130] ^ locals[106] ^ locals[27]) & locals[166];
locals[21] = (locals[171] & locals[32] ^ locals[97] ^ locals[81]) & locals[41];
locals[47] = ~locals[171] & locals[97] & locals[81];
locals[79] = ~(((locals[166] ^ locals[130]) & locals[110] ^ locals[23]) & locals[106]) ^
                 ((locals[166] ^ locals[130]) & locals[35] ^ locals[23]) & locals[27] ^ locals[166] ^ locals[130];
locals[101] = ~((~locals[21] ^ locals[47] ^ locals[171]) & locals[33]) & locals[61] ^ locals[171];
locals[75] = ((~(locals[52] & locals[71]) ^ locals[67]) & locals[172] ^ locals[52]) & locals[169] ^
                 ((locals[75] ^ locals[67]) & locals[169] ^ ~locals[67] & locals[172] ^ locals[67]) & locals[120] & locals[71] ^
                 (locals[67] ^ locals[71]) & locals[172];
locals[104] = ~((~((~locals[89] ^ locals[104]) & locals[158]) ^ locals[129] & (~locals[89] ^ locals[104]) ^ locals[89] ^ locals[104])
                    & locals[36]) ^ (~(~locals[104] & locals[89]) ^ locals[104]) & locals[151] ^ locals[129] ^ locals[104];
locals[67] = (~((locals[52] ^ locals[67] ^ locals[71]) & locals[172]) ^ locals[67]) & locals[169] ^
                 (~locals[169] ^ locals[172]) & locals[120] & locals[71] ^ ~locals[67] & locals[172] ^ locals[67];
locals[136] = (~locals[94] & locals[75] ^ locals[94]) & locals[67] ^ locals[94];
locals[169] = (~((((locals[133] ^ locals[157]) & locals[77] ^ locals[133] & locals[157]) & locals[132] ^
                      (~(locals[133] & locals[157]) ^ locals[44]) & locals[77]) & locals[111]) ^
                   ((~(~locals[77] & locals[132]) ^ locals[77]) & locals[44] ^ locals[132]) & locals[157] ^ locals[44]) & locals[127] ^
                  ((~((~(~locals[77] & locals[111]) ^ locals[77]) & locals[44]) ^ locals[111]) & locals[132] ^ locals[44] & locals[77]) &
                  locals[157] ^ locals[44];
locals[94] = ~(~locals[94] & locals[67] & locals[75]) ^ locals[67] ^ locals[94];
locals[111] = (~((locals[114] & locals[132] ^ locals[127] ^ locals[44]) & locals[77]) ^ locals[127] ^ locals[44]) & locals[157] ^
                  ((locals[132] ^ locals[157]) & locals[114] ^ locals[127] ^ locals[44]) & locals[111] & locals[77] ^ locals[127] & locals[44];
locals[108] = (~((locals[74] ^ locals[73]) & locals[107]) ^ (~locals[74] ^ locals[150]) & locals[108] ^ locals[150]) & locals[183] ^
                  (~locals[108] & locals[150] ^ ~locals[73] & locals[107]) & locals[74] ^ locals[108];
locals[114] = ~locals[146];
locals[133] = ~locals[91];
locals[89] = locals[114] & locals[91];
locals[36] = ~((~((locals[133] ^ locals[146]) & locals[45]) ^ locals[89] ^ locals[146]) & locals[170]) ^
                 (~((locals[69] ^ locals[88] ^ locals[45]) & locals[146]) ^ locals[69] ^ locals[45]) & locals[91] ^
                 (~locals[69] ^ locals[45]) & locals[146] ^ locals[69] ^ locals[45];
locals[73] = ~locals[111] ^ locals[169];
locals[23] = locals[73] & locals[96];
locals[74] = (~((~locals[111] & locals[96] ^ locals[111]) & locals[46]) ^ ~locals[96] & locals[111]) & locals[90] ^
                 (~((~((~locals[23] ^ locals[111] ^ locals[169]) & locals[46]) ^ locals[23] ^ locals[111] ^ locals[169]) & locals[90]) ^
                  locals[111] ^ locals[169]) & locals[84] ^ locals[46] ^ locals[111];
locals[23] = ~locals[35];
locals[73] = locals[73] & locals[84];
locals[166] = ((~((locals[23] & locals[106] ^ locals[35]) & locals[166]) ^ locals[35]) & locals[27] ^
                   (~((locals[166] ^ locals[35]) & locals[27]) ^ locals[166]) & locals[110] & locals[106] ^ locals[166]) & locals[130] ^
                  (~((~(locals[23] & locals[110]) ^ locals[35]) & locals[27]) & locals[166] ^ locals[110]) & locals[106] ^
                  locals[23] & locals[27] ^ locals[166];
locals[106] = ~(locals[142] >>> 0x10);
locals[110] = locals[116] >>> 0x10;
locals[84] = ~(locals[110] & locals[106]) & locals[161] >>> 0x10 ^ locals[110];
locals[169] = ~(((locals[142] ^ locals[116]) & locals[161]) << 0x10) & 0xffff0000;
locals[72] = ~((locals[73] ^ locals[111]) & locals[90] & locals[96]) & locals[46] ^ locals[90];
locals[67] = locals[67] ^ locals[75];
locals[35] = ~((((~((locals[69] ^ locals[88]) & locals[146]) ^ locals[69]) & locals[91] ^ locals[114] & locals[69] ^ locals[146]) &
                     locals[45] ^ (~locals[89] ^ locals[146]) & locals[69] ^ locals[89]) & locals[170]) ^
                 ((~locals[89] ^ locals[146]) & locals[45] ^ locals[133] & locals[146]) & locals[69] ^
                 (~((locals[88] ^ locals[45]) & locals[146]) ^ locals[88] ^ locals[45]) & locals[91] ^ locals[146];
locals[89] = ~locals[166] ^ locals[79];
locals[27] = (locals[108] ^ locals[87]) & locals[22];
locals[44] = (~(~locals[22] & locals[124]) ^ locals[22]) & locals[118];
locals[150] = ~locals[118];
locals[44] = ~((((locals[27] ^ locals[108] ^ locals[87]) & locals[124] ^ locals[27] ^ locals[108] ^ locals[87]) & locals[118] ^
                    locals[124] ^ locals[22]) & locals[143]) ^ (locals[44] & locals[108] ^ locals[124] ^ locals[22]) & locals[87] ^ locals[44];
locals[27] = (locals[150] ^ locals[22]) & locals[108] ^ locals[118] ^ locals[22];
locals[70] = (locals[108] & (locals[87] ^ locals[143]) ^ locals[87] ^ locals[143]) & locals[118];
locals[27] = (~(locals[27] & locals[87]) ^ locals[27] & locals[143]) & locals[124] ^ (~locals[87] ^ locals[143]) & locals[22] ^ locals[70];
locals[120] = ~((~locals[166] & locals[113] ^ locals[166]) & locals[79]) ^ locals[113];
locals[111] = (~locals[96] & locals[90] ^ locals[73] ^ locals[111]) & locals[46] ^ (~locals[73] ^ locals[111] ^ locals[96]) & locals[90];
locals[70] = ~((~((~((locals[150] & locals[124] ^ locals[118]) & locals[87]) ^ locals[124]) & locals[143]) ^
                    ~((locals[124] & (locals[87] ^ locals[143]) ^ locals[87] ^ locals[143]) & locals[108]) & locals[118] ^
                    (locals[150] ^ locals[87]) & locals[124] ^ locals[87]) & locals[22]) ^
                 (locals[87] & locals[143] ^ locals[70]) & locals[124] ^ locals[87] ^ locals[143] ^ locals[70];
locals[75] = ~locals[104];
locals[108] = locals[156] ^ locals[75];
locals[91] = ~(((~(locals[114] & locals[45]) ^ locals[146]) & locals[170] ^ locals[114] & locals[45]) & locals[91] & locals[88]) ^
                 ~(locals[133] & locals[69] & locals[170] & locals[45]) & locals[146] ^ locals[91];
locals[133] = ~locals[49];
locals[88] = locals[72] ^ locals[74];
locals[73] = ~(((~((~((locals[133] ^ locals[147]) & locals[168]) ^ locals[133] & locals[147]) & locals[144]) ^
                     (~(locals[50] & locals[49]) ^ locals[147]) & locals[168] ^ locals[147]) & locals[76] ^
                    (~((~(locals[133] & locals[144]) ^ locals[49]) & locals[147]) ^ locals[49] ^ locals[144]) & locals[168] ^
                    (locals[49] ^ locals[147]) & locals[144] ^ locals[49] ^ locals[147]) & locals[109]) ^
                 ~((locals[180] ^ locals[168]) & locals[49]) & locals[144] ^ locals[49];
locals[170] = locals[67] << 8;
locals[138] = ~(~(locals[136] << 8) & locals[170]) & locals[94] << 8 ^ locals[170];
  }
}
