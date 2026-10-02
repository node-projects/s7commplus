// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part9 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[86] = locals[75] ^ locals[146];
locals[154] = (((locals[86] & locals[119] ^ locals[75] ^ locals[146]) & locals[99] ^ locals[75] ^ locals[146]) & locals[28] ^
                   (~locals[175] & locals[146] ^ locals[99] ^ locals[75]) & locals[119] ^ locals[99] & locals[86] ^ locals[75]) & locals[126]
                  ^ (~(locals[86] & locals[28]) ^ locals[146]) & locals[119] ^ locals[154];
locals[86] = (locals[30] ^ locals[167]) << 4;
locals[28] = locals[153] >>> 0x18;
locals[75] = ~(((~(locals[21] & locals[89]) ^ locals[110]) & locals[88] ^ ~locals[89] & locals[110]) & locals[138]) & locals[147] ^
                 ~(locals[34] & locals[110] & locals[88] & locals[148]) & locals[89];
locals[142] = locals[134] >>> 0x18 ^ ~locals[28];
locals[21] = (locals[48] ^ locals[103]) & locals[80];
locals[141] = ~(locals[172] << 8) ^ locals[141];
locals[48] = ~((((locals[21] ^ locals[103]) & locals[173] ^ locals[21] ^ locals[48] ^ locals[103]) & locals[33] ^
                    ~(~locals[173] & locals[48]) & locals[80]) & locals[82]) ^
                 ((~(~locals[33] & locals[173]) ^ locals[33]) & locals[48] ^ locals[33]) & locals[80] ^ locals[48];
locals[21] = ~locals[141];
locals[85] = (locals[21] ^ locals[90]) & locals[166];
locals[33] = ((locals[49] & locals[141] ^ locals[46] ^ locals[133]) & locals[171] ^ locals[21] ^ locals[46]) & locals[90] ^
                 (~((locals[85] ^ locals[141] ^ locals[90]) & locals[46]) ^ locals[141]) & locals[133];
locals[88] = ~locals[90] & locals[133];
locals[110] = ~(locals[141] & locals[166]) & locals[90];
locals[145] = ~(((~((~((~locals[90] ^ locals[133]) & locals[166]) ^ locals[88] ^ locals[90]) & locals[141]) ^
                      (~locals[88] ^ locals[90]) & locals[166] ^ locals[90] ^ locals[133]) & locals[46] ^ locals[110] & locals[133]) &
                    locals[171]) ^ (~locals[110] & locals[46] ^ locals[141]) & locals[133] ^ (locals[141] ^ locals[46]) & locals[90];
locals[34] = (locals[30] & locals[167]) << 4 ^ 0xf;
locals[138] = ((locals[30] ^ locals[167]) & locals[113] ^ locals[167]) << 4 ^ 0xf;
locals[166] = (~locals[87] ^ locals[65]) & locals[105];
locals[110] = ~((~(((~locals[87] ^ locals[65]) & locals[181] ^ ~locals[166] ^ locals[87] ^ locals[65]) & locals[39]) ^ locals[166] ^
                     locals[87] ^ locals[65]) & locals[106]) ^
                  (~(locals[39] & (locals[181] ^ locals[144])) ^ locals[105] ^ locals[65]) & locals[87] ^ locals[65];
locals[89] = locals[34] ^ locals[86];
locals[146] = (~((locals[89] ^ locals[36]) & locals[170]) ^ locals[89] & locals[138] ^ locals[34] ^ locals[36]) & locals[71] ^
                  (~((~locals[138] ^ locals[36]) & locals[170]) ^ locals[138] ^ locals[86] ^ locals[36]) & locals[34] ^
                  ((locals[138] ^ locals[36]) & locals[170] ^ locals[138] ^ locals[36]) & locals[86] ^ locals[170];
locals[166] = (~locals[36] ^ locals[71]) & locals[170];
locals[148] = (~locals[166] ^ locals[138] ^ locals[36] ^ locals[71]) & locals[86] ^
                  (locals[166] ^ locals[138] ^ locals[86] ^ locals[36] ^ locals[71]) & locals[34] ^ locals[71] ^ locals[170];
locals[166] = ~((~(locals[43] & locals[65]) ^ locals[105] ^ locals[181]) & locals[39] ^
                    (locals[144] & locals[65] ^ locals[106]) & locals[87] ^ (locals[105] ^ locals[106]) & locals[65] ^ locals[105] ^
                    locals[106]);
locals[106] = locals[166] & (~((locals[39] & locals[43] ^ locals[144] & locals[87] ^ locals[105]) & locals[65]) ^ locals[87]);
locals[88] = locals[74] ^ locals[91];
locals[117] = (locals[112] ^ locals[139]) << 8;
locals[36] = (~locals[71] & locals[36] ^ locals[34] ^ locals[71]) & locals[170] ^
                 ~((~locals[71] ^ locals[170]) & locals[89] & locals[138]) ^ (locals[34] ^ locals[36]) & locals[71] ^ locals[86] ^ locals[36];
locals[86] = (locals[109] ^ locals[117]) & locals[115];
locals[39] = ~locals[109];
locals[147] = ~((~((~locals[117] ^ locals[176] ^ locals[115]) & locals[76]) ^ locals[86] ^ locals[117] ^ locals[176]) & locals[168]) ^
                  ((locals[176] ^ locals[115]) & locals[76] ^ locals[176] ^ locals[115] & locals[39]) & locals[117] ^
                  ((locals[176] ^ locals[39]) & locals[76] ^ locals[109] ^ locals[176]) & locals[115] ^ locals[76];
locals[65] = ~(~(locals[155] >>> 0x18) & locals[185] >>> 0x18) ^ locals[135] >>> 0x18;
locals[138] = (locals[154] & locals[134]) << 8 & ~(locals[153] << 8);
locals[51] = ~locals[138];
locals[34] = (~((~(locals[36] & locals[79]) ^ locals[143] ^ locals[151]) & locals[69]) ^ locals[36] & locals[174] ^ locals[143]) &
            locals[148] ^ locals[143] ^ locals[36];
locals[141] = (~locals[85] ^ locals[141] ^ locals[90]) & locals[49] & locals[171] ^ ~(locals[21] & locals[90] & locals[133]) & locals[46]
                                                                  ^ locals[141];
locals[85] = ~(((~((locals[146] ^ ~locals[148]) & locals[36]) ^ locals[146] & ~locals[148]) & locals[69] & locals[151] ^
                    ~((~(locals[69] & ~locals[146]) ^ locals[146]) & locals[148]) & locals[36] ^ locals[148]) & locals[143]) ^
                 ~(((~(locals[151] & ~locals[146]) ^ locals[146]) & locals[69] ^ locals[146]) & locals[36]) & locals[148];
locals[124] = ~(((locals[117] ^ locals[176]) & locals[76] ^ locals[86] ^ locals[117] ^ locals[176]) & locals[168]) ^
                  (~locals[176] & locals[76] ^ ~(locals[115] & locals[39]) ^ locals[176]) & locals[117] ^ locals[115] ^ locals[76];
locals[149] = ~(locals[134] >>> 0x18 & ~locals[28]) & locals[154] >>> 0x18 ^ locals[28];
locals[28] = ~((locals[134] & locals[153]) >>> 0x18) & locals[154] >>> 0x18 ^ locals[28];
locals[21] = (locals[48] & locals[186]) << 8 ^ 0xff;
locals[133] = ~locals[145] ^ locals[33];
locals[171] = (~((~locals[65] ^ locals[96] ^ locals[40] ^ locals[50]) & locals[101]) ^ locals[65] ^ locals[50]) & locals[37] ^
                  (locals[65] ^ locals[50]) & locals[101] ^ locals[65];
locals[170] = locals[141] & locals[133];
locals[71] = (locals[145] ^ locals[170]) & locals[61];
locals[90] = ~((locals[22] ^ locals[71]) & locals[172]) ^ locals[61] & ~locals[22] ^ locals[145] ^ locals[170];
locals[86] = (locals[65] ^ locals[96]) & locals[101];
locals[79] = ~((~locals[50] & locals[40] ^ ~locals[86] ^ locals[65]) & locals[37]) ^ (locals[65] ^ locals[86]) & locals[50] ^ locals[101];
locals[50] = ((locals[65] ^ locals[96] ^ locals[40] ^ locals[50]) & locals[101] ^ locals[65] ^ locals[40] ^ locals[50]) & locals[37] ^
                 ~locals[96] & locals[101] ^ locals[50];
locals[86] = ~locals[184];
locals[43] = ~(locals[171] & locals[86]) ^ locals[184];
locals[40] = (~(locals[79] & locals[86]) ^ locals[184]) & locals[42];
locals[166] = locals[166] ^ locals[110];
locals[182] = ~((~((~((locals[50] ^ ~locals[42]) & locals[184]) ^ locals[42]) & locals[79]) & locals[171] ^
                     ~((~(locals[50] & locals[43]) ^ locals[184]) & locals[42]) ^ (locals[171] ^ locals[86]) & locals[50]) & locals[123])
                  ^ ((locals[79] ^ locals[40]) & locals[171] ^ locals[184]) & locals[50] ^ locals[184] ^ locals[171];
locals[46] = locals[48] >>> 0x18;
locals[65] = (~((locals[31] & locals[48]) >>> 0x18) & locals[186] >>> 0x18 ^ ~locals[46]) & 0xff;
locals[110] = locals[106] & locals[110];
locals[101] = locals[148] ^ ~locals[36];
locals[89] = locals[143] & locals[101];
locals[49] = (~locals[89] ^ locals[36] ^ locals[148]) & locals[146];
locals[103] = ~locals[71] & locals[172] ^ locals[61];
locals[49] = ((~(locals[146] & locals[101]) ^ locals[36] ^ locals[148]) & locals[151] ^ ~locals[49] ^ locals[36] ^ locals[148] ^
                  locals[89]) & locals[69] ^ locals[148] & ~locals[36] ^ locals[143] ^ locals[49];
locals[37] = locals[106] >>> 0x1c;
locals[156] = (~((~locals[50] & locals[171] ^ locals[50]) & locals[184]) ^ locals[171]) & locals[123] ^
                  ~(((locals[50] ^ locals[79]) & locals[184] ^ locals[50] ^ locals[79] ^ locals[40]) & locals[171]) ^ locals[50];
locals[101] = ~(~locals[37] & locals[110] >>> 0x1c) & locals[166] >>> 0x1c ^ locals[37];
locals[96] = locals[49] & ~locals[34];
locals[152] = ~((~((locals[30] ^ locals[34] ^ locals[167]) & locals[85]) ^ locals[96] ^ locals[167]) & locals[113]) ^
                  (~locals[96] ^ locals[30] ^ locals[34]) & locals[85];
locals[89] = locals[85] & ~locals[34];
locals[36] = ~locals[89] ^ locals[34];
locals[40] = (locals[34] ^ locals[96]) & locals[113];
locals[143] = ~((~(locals[36] & locals[113]) ^ locals[34] ^ locals[89]) & locals[30] & locals[49]) ^
                  ~(locals[40] & locals[167]) & locals[85] ^ locals[113];
locals[170] = ((~(locals[22] & locals[133]) ^ locals[145] ^ locals[33]) & locals[141] ^ locals[145] & ~locals[22] ^ locals[61]) &
            locals[172] ^ locals[22] & locals[71] ^ locals[145] ^ locals[170];
locals[89] = (locals[110] ^ locals[166]) << 4;
locals[49] = ~((~((locals[34] ^ locals[40] ^ locals[96]) & locals[85]) ^ locals[113]) & locals[30]) ^
                 ~(locals[49] & locals[36]) & locals[113] & locals[167] ^ (locals[49] ^ locals[85]) & locals[34] ^ locals[49];
locals[40] = locals[154] ^ locals[134];
locals[85] = (locals[49] ^ locals[143]) & locals[152] ^ locals[143];
locals[36] = (locals[40] & locals[153] ^ locals[134]) << 8;
locals[37] = ~((locals[166] & locals[110]) >>> 0x1c) & locals[37] ^ locals[166] >>> 0x1c;
locals[71] = (~(locals[31] << 8) & locals[186] << 8 ^ ~((locals[48] & locals[31]) << 8)) & 0xffffff00;
locals[33] = (locals[110] ^ locals[106]) >>> 0x1c;
locals[96] = ~(~locals[90] & locals[170]) & locals[103] ^ locals[90];
locals[141] = locals[30] >>> 0x1c;
locals[34] = ~(~(locals[113] >>> 0x1c) & locals[141]) & locals[167] >>> 0x1c ^ locals[141];
locals[176] = ((locals[117] ^ locals[168] ^ locals[176] ^ locals[39]) & locals[115] ^ locals[168] ^ locals[176]) & locals[76] ^
                  locals[117] ^ locals[176];
locals[61] = ~locals[176];
locals[133] = ~(locals[31] >>> 0x18);
locals[22] = ~(((~((~(locals[176] & (~locals[112] ^ locals[102])) ^ locals[102]) & locals[124]) ^ locals[102] & locals[61] ^
                     locals[176]) & locals[147] ^ (locals[102] & ~locals[124] ^ locals[124]) & locals[176] ^ locals[124]) & locals[139]) ^
                 ~(~(locals[112] & locals[147]) & locals[124]) & locals[176];
locals[115] = ~(~(locals[133] & locals[186] >>> 0x18) & locals[46]) ^ locals[31] >>> 0x18;
locals[30] = (~((locals[167] & locals[30]) >>> 0x1c) & locals[113] >>> 0x1c ^ ~locals[141]) & 0xf;
locals[128] = (~((~((locals[42] ^ locals[50]) & locals[184]) ^ locals[42]) & locals[79]) & locals[171] ^
                   (~(locals[42] & locals[43]) ^ locals[184] ^ locals[171]) & locals[50] ^ (locals[42] ^ locals[171]) & locals[184] ^
                   locals[42]) & locals[123] ^
                  (~((~(locals[42] & locals[79] & locals[86]) ^ locals[184] ^ locals[79]) & locals[50]) ^
                   (locals[42] ^ locals[79]) & locals[184] ^ locals[42]) & locals[171] ^
                  (~(locals[50] & locals[86]) ^ locals[184]) & locals[42] ^ locals[184];
locals[133] = (~((locals[186] & locals[31]) >>> 0x18) & locals[46] ^ locals[133]) & 0xff;
locals[39] = (locals[113] ^ locals[167]) >>> 0x1c;
locals[76] = ~(locals[154] << 8) ^ locals[153] << 8;
locals[69] = ~((~locals[91] & locals[75] ^ locals[91]) & locals[74]) ^ locals[75];
locals[167] = locals[112] & (locals[61] ^ locals[124]);
locals[118] = ((locals[102] & (locals[61] ^ locals[124]) ^ ~locals[167] ^ locals[176] ^ locals[124]) & locals[147] ^ locals[176] ^
                   locals[124]) & locals[139] ^ locals[61] & locals[124] ^ locals[167] & locals[147];
locals[167] = ~locals[39] ^ locals[30] ^ locals[137];
locals[79] = ~((~((locals[167] ^ locals[150]) & locals[34]) ^ (locals[30] ^ locals[137] ^ locals[150]) & locals[39] ^ locals[30] ^
                    locals[137]) & locals[116]) ^ (~(locals[39] & (locals[30] ^ locals[137])) ^ locals[30] ^ locals[137]) & locals[150] ^
                 (~(locals[167] & locals[150]) ^ locals[39]) & locals[34];
locals[124] = ((~((~locals[112] ^ locals[102]) & locals[124]) ^ locals[112] ^ locals[102]) & locals[139] ^ locals[112] & ~locals[124])
            & locals[176] ^ locals[139] ^ locals[124];
locals[43] = locals[143] ^ locals[152];
  }
}
