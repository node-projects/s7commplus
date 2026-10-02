// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[62] = ~locals[180];
locals[179] = ~(locals[136] & locals[62]) ^ locals[180];
locals[184] = ~((~(~locals[153] & locals[95]) ^ locals[153]) & locals[84]) & locals[136] ^ locals[101] & locals[153] & locals[179] ^
                  locals[180];
locals[174] = ~locals[143];
locals[79] = locals[151] ^ locals[174];
locals[177] = (~(locals[155] & locals[79]) ^ locals[143]) & locals[116];
locals[104] = locals[155] & locals[174];
locals[109] = locals[116] & (locals[143] ^ locals[104]);
locals[135] = ((~locals[177] ^ ~locals[155] & locals[151]) & locals[105] ^ locals[109]) & locals[69] ^
                  (~(locals[105] & (locals[143] ^ locals[104])) ^ locals[143] ^ locals[104]) & locals[116] ^ locals[105];
locals[99] = (~((~(locals[70] & locals[99]) ^ locals[118]) & locals[51]) ^ locals[99]) & locals[149] ^
                 (~(((locals[118] ^ locals[102]) & locals[99] ^ locals[51] ^ locals[118]) & locals[149]) ^ locals[99]) & locals[117] ^
                 locals[99];
locals[31] = ~(locals[99] << 4);
locals[175] = locals[119] << 4;
locals[34] = (locals[99] ^ locals[119]) >>> 0x1c;
locals[167] = ~((locals[119] & locals[126]) << 4 & locals[31]) ^ ~locals[175] & locals[99] << 4;
locals[42] = (~(locals[153] & locals[62]) ^ locals[180]) & locals[95];
locals[42] = ((locals[101] & locals[84] ^ locals[180]) & locals[153] ^ locals[42]) & locals[136] ^ locals[180] ^ locals[153] ^ locals[42];
locals[94] = ~locals[27];
locals[23] = locals[94] & locals[66];
locals[149] = locals[144] ^ locals[92];
locals[21] = ~locals[140] ^ locals[124];
locals[102] = (~((locals[149] & locals[66] ^ locals[144] ^ locals[92]) & locals[40]) ^ ~locals[66] & locals[144] & locals[92] ^ locals[27]
                   ^ locals[66]) & locals[122] ^ locals[27] ^ locals[23];
locals[21] = ~((~(locals[50] & locals[21]) ^ locals[43] & locals[140] ^ locals[124]) & locals[141]) ^
                 (locals[72] & locals[21] ^ locals[140] & locals[124]) & locals[30] ^ ~locals[72] & locals[140] & locals[124];
locals[172] = ~((~((~((locals[63] ^ locals[108]) & locals[112]) ^ ~locals[142] & locals[108] ^ locals[142]) & locals[22]) ^
                     (~(~locals[108] & locals[112]) ^ locals[108]) & locals[142]) & locals[138]) ^
                  ~(locals[39] & locals[142] & locals[22]) & locals[112];
locals[52] = locals[52] ^ locals[139];
locals[139] = ((locals[144] ^ locals[92] ^ locals[27] & locals[149]) & locals[66] ^ locals[144] ^ locals[92] ^ locals[27] & locals[149]) &
            locals[40] ^ locals[144] & locals[92] & (~locals[23] ^ locals[27]) ^ locals[122] ^ locals[66];
locals[22] = ~(locals[172] & locals[61]) ^ locals[166];
locals[147] = (locals[28] & (locals[24] ^ locals[134]) ^ locals[24] ^ locals[134]) & locals[146] ^
                  ((locals[146] ^ locals[28]) & (locals[24] ^ locals[134]) ^ locals[24] ^ locals[134]) & locals[64] ^
                  ~locals[134] & locals[24] ^ locals[134] ^ locals[147];
locals[185] = (~((locals[143] ^ locals[104] ^ locals[177]) & locals[105]) ^ ~(~locals[155] & locals[151]) & locals[116]) & locals[69]
                  ^ (~locals[109] ^ locals[143] ^ locals[104]) & locals[105];
locals[24] = (locals[99] ^ locals[126]) << 4;
locals[63] = locals[145] & (locals[91] ^ locals[137]);
locals[104] = (locals[145] ^ locals[154]) & locals[90];
locals[39] = (~((~locals[63] ^ locals[148] ^ locals[91]) & locals[154]) ^ locals[63] ^ locals[148] ^ locals[91]) & locals[152] ^
                 (~((locals[145] ^ locals[154] ^ locals[104]) & locals[148]) ^ locals[145] ^ locals[154] ^ locals[104]) & locals[91] ^
                 locals[148];
locals[112] = (~(locals[40] & locals[111] & locals[149]) ^ locals[144] & locals[92] & locals[111] ^ locals[27] ^ locals[66]) & locals[122]
                  ^ locals[35];
locals[155] = ~(((locals[69] & locals[79] ^ locals[143]) & locals[116] ^ locals[69]) & locals[105]) ^ ~locals[69] & locals[116];
locals[138] = (~(((~(locals[147] & locals[115]) ^ locals[117] ^ locals[118]) & locals[51] ^
                      (~(locals[147] & locals[70]) ^ locals[118]) & locals[117]) & locals[85]) ^ locals[117] ^ locals[51]) & locals[74] ^
                  (locals[51] ^ ~locals[117]) & locals[147] ^ locals[117] ^ locals[51];
locals[142] = locals[112] << 8;
locals[109] = ~(~(locals[139] << 8 & ~locals[142]) & locals[102] << 8) ^ locals[142];
locals[152] = (~(locals[90] & (locals[91] ^ locals[137])) ^ locals[148] ^ locals[91]) & locals[152];
locals[105] = ((locals[145] & locals[137] ^ locals[148]) & locals[91] ^ locals[152] ^ locals[148]) & locals[154] ^
                  (~locals[91] & locals[148] ^ locals[152]) & locals[145] ^ locals[91] & locals[137];
locals[64] = ~(~(~(locals[102] >>> 0x18) & locals[139] >>> 0x18) & locals[112] >>> 0x18) ^ locals[102] >>> 0x18;
locals[175] = ~(~(locals[175] & locals[31]) & locals[126] << 4) ^ locals[175];
locals[144] = ~locals[105];
locals[124] = (((locals[72] ^ locals[124]) & locals[30] ^ locals[72] & locals[124]) & locals[141] & locals[50] ^
                   ~((~(locals[43] & locals[141]) ^ locals[124]) & locals[72]) & locals[30] ^ locals[72]) & locals[140] ^
                  (locals[103] & locals[141] ^ locals[124]) & locals[72] & locals[30] ^ (~locals[50] ^ locals[124]) & locals[141] ^
                  locals[124];
locals[172] = ~(~(~locals[172] & locals[61]) & locals[166]) ^ locals[172];
locals[43] = ~((locals[181] ^ locals[144]) & locals[87]) ^ locals[105] ^ locals[181];
locals[63] = ~(locals[112] >>> 0x18) ^ locals[139] >>> 0x18;
locals[30] = ~locals[21] ^ locals[113];
locals[61] = ~locals[166] ^ locals[61];
locals[123] = ~(((~((~((~locals[101] ^ locals[95]) & locals[180]) ^ locals[101] ^ locals[95]) & locals[153]) ^ locals[95] & locals[62]
            ^ locals[180]) & locals[84] ^ locals[180] ^ locals[153]) & locals[136]) ^ locals[153] & locals[62];
locals[116] = locals[67] << 4;
locals[166] = ~(locals[52] << 4);
locals[150] = (locals[67] & locals[169]) << 4 & locals[166] ^ ~locals[116] & locals[52] << 4;
locals[101] = (locals[155] & locals[135] ^ locals[185]) >>> 0x18;
locals[137] = locals[169] << 4 ^ locals[166];
locals[140] = (locals[185] & locals[135] ^ locals[155]) << 8;
locals[116] = ~(~(locals[116] & locals[166]) & locals[169] << 4) ^ locals[116];
locals[95] = locals[155] << 8 & ~(locals[135] << 8) ^ locals[185] << 8;
locals[104] = (locals[112] & locals[102] ^ locals[139]) >>> 0x18;
locals[92] = ~(locals[22] >>> 0x18);
locals[177] = (locals[61] ^ locals[172]) >>> 0x18 & locals[92] ^ locals[22] >>> 0x18 ^ 0xffffff00;
locals[166] = (locals[175] ^ locals[24]) & locals[167];
locals[50] = (~((locals[123] & locals[184]) << 8) & locals[42] << 8 ^ ~(locals[184] << 8)) & 0xffffff00;
locals[134] = ~locals[175];
locals[28] = ~((~locals[166] ^ locals[37] ^ locals[33] ^ locals[24] & locals[134]) & locals[75]) ^
                 (locals[33] ^ locals[24] & locals[134] ^ locals[166]) & locals[37] ^ locals[167] ^ locals[33];
locals[166] = locals[61] << 8;
locals[141] = locals[22] << 8;
locals[90] = ~(~(~locals[141] & locals[166]) & locals[172] << 8) ^ locals[166];
locals[108] = ~(~((locals[155] ^ locals[185]) << 8) & locals[135] << 8) ^ locals[185] << 8;
locals[72] = (locals[75] ^ locals[175] ^ locals[37]) & locals[33];
locals[146] = ((locals[33] ^ locals[75] ^ locals[175] ^ locals[37]) & locals[24] ^ (locals[37] ^ locals[134]) & locals[75] ^
                   locals[175] & ~locals[37] ^ locals[72]) & locals[167] ^
                  ((locals[37] ^ locals[33] ^ locals[75]) & locals[175] ^ locals[37] ^ locals[33] ^ locals[75]) & locals[24] ^
                  (locals[33] & ~locals[37] ^ locals[37]) & locals[75] ^ locals[37];
locals[75] = ~(((locals[33] ^ locals[134]) & locals[24] ^ ~locals[75] & locals[37] ^ locals[72]) & locals[167]) ^
                 (~(locals[33] & locals[134]) ^ locals[175]) & locals[24] ^ (~locals[75] & locals[33] ^ locals[75]) & locals[37] ^ locals[75];
locals[37] = locals[123] << 8 & ~(locals[42] << 8) ^ locals[184] << 8 ^ 0xff;
locals[24] = (locals[172] ^ locals[22]) >>> 0x18;
locals[145] = locals[126] >>> 0x1c & ~locals[34] ^ locals[99] >>> 0x1c;
locals[91] = locals[119] >>> 0x1c & ~(locals[99] >>> 0x1c);
locals[167] = ~(~locals[124] & locals[21] & locals[113]);
locals[92] = (locals[61] & locals[172]) >>> 0x18 & locals[92];
locals[148] = ~((((~(locals[115] & locals[85]) ^ locals[118]) & locals[147] ^ locals[117] & locals[85] ^ locals[118]) & locals[51] ^
                     ((~(locals[70] & locals[85]) ^ locals[118]) & locals[147] ^ locals[118]) & locals[117]) & locals[74]) ^
                  (locals[147] & (locals[117] ^ locals[51]) ^ locals[117] ^ locals[51]) & locals[118] ^ locals[117] ^ locals[51];
locals[70] = ~locals[99];
locals[72] = locals[70] ^ locals[119];
locals[175] = locals[70] & locals[75];
locals[134] = (~((~((locals[72] & locals[75] ^ locals[119]) & locals[28]) ^ locals[175]) & locals[146]) ^
                   (locals[99] ^ ~(locals[70] & locals[28]) ^ locals[119]) & locals[75]) & locals[126] ^
                  (~locals[75] & locals[119] & locals[28] ^ locals[75]) & locals[146] ^ locals[119] ^ locals[75];
locals[40] = (locals[123] ^ locals[184]) << 8;
locals[33] = (~locals[91] & locals[96] ^ locals[34] & (locals[96] ^ locals[91])) & locals[145] ^
                 (~locals[96] & locals[91] ^ (locals[96] ^ locals[91]) & locals[86]) & locals[48] ^ locals[91] ^ locals[86];
locals[31] = ~locals[96] ^ locals[91];
locals[115] = (locals[139] & locals[102]) << 8 & ~locals[142] ^ ~(locals[102] << 8) & locals[142];
locals[103] = ((locals[34] ^ locals[91]) & (locals[96] ^ locals[86]) ^ locals[96] ^ locals[86]) & locals[145] ^ locals[96] ^ locals[91];
locals[48] = (~((~locals[145] ^ locals[48]) & locals[91]) ^ locals[145] ^ locals[48]) & locals[96] ^
                 (locals[31] & locals[48] ^ locals[96] ^ locals[91]) & locals[86] ^ ~(locals[34] & locals[31]) & locals[145] ^
                 (locals[145] ^ locals[48]) & locals[91] ^ locals[48];
locals[96] = ~(locals[135] >>> 0x18) & locals[155] >>> 0x18 ^ locals[185] >>> 0x18;
locals[154] = ~locals[75] & locals[146];
locals[153] = (((~((locals[75] ^ locals[28]) & locals[99]) ^ locals[28]) & locals[146] ^ ~(locals[70] & locals[28]) & locals[75] ^
                    locals[99]) & locals[119] ^ (locals[99] ^ ~locals[175]) & locals[146] ^ locals[99] ^ locals[175]) & locals[126] ^
                  (~locals[154] ^ locals[75]) & locals[119] ^ locals[75];
locals[113] = (locals[124] ^ locals[21]) & locals[113];
locals[186] = (~(((~locals[82] ^ locals[103]) & locals[80] ^ ~(locals[173] & locals[47]) & locals[103] ^ locals[82]) & locals[48]) ^
                   (~(locals[82] & ~locals[80]) ^ locals[80]) & locals[103] ^ locals[80]) & locals[33] ^
                  (~(~locals[48] & locals[82]) ^ locals[48]) & locals[80] ^ locals[82];
locals[31] = ~(((locals[48] & locals[47] ^ locals[82] ^ locals[80]) & locals[173] ^ (locals[82] ^ locals[48]) & locals[80] ^ locals[82] ^
                    locals[48]) & locals[103] & locals[33]) ^
                 ((~((~locals[173] ^ locals[80]) & locals[33]) ^ locals[173] ^ locals[80]) & locals[82] ^
                  ~locals[33] & locals[173] & locals[80]) & locals[48] ^ locals[82] ^ locals[33];
locals[166] = ~((locals[172] & locals[22]) << 8) & locals[166] ^ locals[141] ^ 0xff;
locals[147] = ~((locals[118] & (locals[117] ^ locals[51]) ^ locals[147] & locals[120] ^ locals[117] ^ locals[51]) & locals[85]) &
            locals[74] ^ (~(~locals[147] & locals[74]) ^ locals[147]) & locals[117] & locals[51] ^ locals[147];
locals[21] = ~locals[110];
locals[34] = ~locals[147];
locals[91] = ~((~((~(((locals[138] ^ locals[148]) & locals[110] ^ locals[148]) & locals[147]) ^ locals[21] & locals[148]) & locals[89]
                     ) ^ (~(locals[21] & locals[147]) ^ locals[110]) & locals[148] ^ locals[110]) & locals[88]) ^
                 (~((~(locals[34] & locals[89]) ^ locals[147]) & locals[148]) ^ locals[89]) & locals[110] ^
                 (locals[138] ^ locals[148]) & locals[147] ^ locals[148];
locals[74] = (~((locals[138] ^ locals[110] ^ locals[148]) & locals[147]) ^ locals[110] ^ locals[148]) & locals[89] ^
                 (~((locals[34] ^ locals[110]) & locals[89]) ^ locals[21] & locals[147] ^ locals[110]) & locals[88] ^
                 (locals[21] ^ locals[148]) & locals[147] ^ locals[110] ^ locals[148];
  }
}
