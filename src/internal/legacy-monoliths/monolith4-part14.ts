// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part14 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[167] = (locals[185] ^ locals[135]) & locals[155];
locals[170] = ~(((~locals[167] ^ locals[185] ^ locals[135]) & locals[68] ^ locals[167] ^ locals[185]) & locals[55]) ^
                  ((locals[185] ^ locals[135]) & locals[68] ^ locals[185] ^ locals[135]) & locals[155] ^
                  (~locals[185] ^ locals[68]) & locals[135] ^ locals[185] & locals[135] & (locals[55] ^ locals[68]) & locals[62] ^ locals[185];
locals[32] = ~(((~locals[32] ^ locals[54] ^ locals[105]) & locals[24] ^ locals[54] ^ locals[105]) & locals[63]) ^
                 (locals[24] ^ locals[63]) & locals[34] & locals[54] ^ ~locals[32] & locals[24];
locals[24] = ~locals[21];
locals[91] = ((~((locals[21] & (locals[121] ^ locals[84]) ^ locals[84]) & locals[87]) ^ locals[24] & locals[84]) & locals[108] ^
                  ((locals[121] ^ locals[84]) & locals[87] ^ locals[84]) & locals[21] ^ locals[84]) & locals[133] ^
                 (locals[108] ^ locals[45] ^ locals[84]) & locals[87] ^ locals[108] ^ locals[84];
locals[42] = ~(locals[77] & locals[140]) & locals[67] ^ locals[140];
locals[137] = (~(((locals[120] ^ locals[89]) & locals[53] ^ locals[66] ^ locals[111]) & locals[72]) ^
                   locals[111] & (~locals[120] ^ locals[89]) ^ locals[120] ^ locals[89]) & locals[166] ^
                  (~((locals[53] & locals[89] ^ locals[66] ^ locals[111]) & locals[72]) ^ ~locals[111] & locals[89] ^ locals[111]) &
                  locals[120];
locals[63] = ~locals[99] ^ locals[61];
locals[54] = locals[63] & locals[139];
locals[72] = ~locals[139];
locals[105] = (~((~((~locals[54] ^ locals[99]) & locals[91]) ^ locals[72] & locals[99] ^ locals[139]) & locals[117]) ^
                   (locals[91] & locals[61] ^ locals[99]) & locals[139]) & locals[52] ^
                  (~locals[117] & locals[91] & locals[61] ^ locals[99]) & locals[139] ^ locals[99];
locals[68] = ((~(((locals[155] ^ locals[62]) & locals[68] ^ locals[51] & locals[62] ^ locals[155]) & locals[135]) ^
                   (~(locals[51] & locals[62]) ^ locals[155]) & locals[68] ^ locals[155]) & locals[55] ^
                  ((~(~locals[62] & locals[135]) ^ locals[62]) & locals[155] ^ locals[62]) & locals[68] ^ locals[135] & locals[51] ^
                  locals[155]) & locals[185] ^
                 (~(~((~(locals[51] & locals[68]) ^ locals[155]) & locals[62]) & locals[135]) ^ locals[68]) & locals[55] ^ locals[135] ^
                 locals[68];
locals[23] = locals[170] ^ locals[68];
locals[55] = locals[23] & locals[134];
locals[140] = ~(~(~locals[140] & locals[77]) & locals[67]) ^ locals[140];
locals[66] = ~(locals[170] & locals[95] & locals[68]) ^ locals[55] ^ locals[152] ^ locals[64] ^ locals[68];
locals[62] = ~(~((locals[106] & locals[140]) << 0x10) & locals[42] << 0x10) ^ locals[106] << 0x10;
locals[53] = ~locals[175];
locals[112] = (locals[53] ^ locals[31]) & locals[33] ^ locals[31];
locals[89] = ~locals[91] ^ locals[139];
locals[92] = ~locals[91] & locals[139];
locals[111] = locals[89] & locals[117];
locals[166] = ~locals[111] ^ locals[92];
locals[167] = ~((((~(~locals[61] & locals[91]) ^ locals[61]) & locals[139] ^
                      (~(locals[89] & locals[61]) ^ locals[91] ^ locals[139]) & locals[117] ^ locals[61]) & locals[99] ^
                     locals[91] & locals[139] ^ locals[111]) & locals[52]) ^ (~(locals[61] & locals[166]) ^ locals[139]) & locals[99] ^
                  locals[139];
locals[35] = ((locals[23] & locals[85] ^ locals[170] ^ locals[68]) & locals[152] ^ locals[23] & locals[43] & locals[85] ^ locals[170] ^
                  locals[68]) & locals[134] ^ (locals[170] ^ locals[152] ^ locals[64]) & locals[68] ^ locals[170];
locals[43] = ~((~(locals[72] & locals[91]) ^ locals[139]) & locals[117]) ^ locals[139];
locals[44] = (~(((locals[54] ^ locals[61]) & locals[91] ^ locals[72] & locals[61]) & locals[117]) ^
                  (~locals[99] & locals[91] ^ locals[61]) & locals[139] ^ locals[61]) & locals[52] ^ locals[61] & locals[43] ^ locals[99];
locals[134] = ~locals[110] ^ locals[172];
locals[23] = (~locals[40] ^ locals[94]) & locals[32] ^ locals[40];
locals[39] = ~(locals[140] << 0x10 & ~(locals[106] << 0x10)) ^ locals[42] << 0x10;
locals[64] = ~(locals[95] & locals[68]) & locals[170] ^ locals[55] ^ locals[152] ^ locals[64];
locals[68] = (locals[140] ^ locals[42]) << 0x10;
locals[74] = ~((~locals[94] & locals[32] ^ locals[94]) & locals[40]) ^ locals[32];
locals[40] = locals[112] << 0x10 ^ ~(locals[104] << 0x10);
locals[175] = ~(locals[53] & locals[33]) & locals[31] ^ locals[175];
locals[170] = locals[110] & locals[173] & locals[172];
locals[77] = (locals[104] & locals[112]) << 0x10 & ~(locals[175] << 0x10);
locals[31] = locals[35] ^ locals[66];
locals[32] = locals[32] ^ locals[94];
locals[53] = (locals[175] & locals[112]) << 0x10 & ~(locals[104] << 0x10);
locals[173] = (locals[66] & ~locals[35] ^ locals[35]) & locals[64] ^ locals[35];
locals[172] = ~(~locals[172] & locals[88] & locals[110]) ^ locals[110] ^ locals[172];
locals[88] = (locals[104] ^ locals[175]) >>> 0x10;
locals[93] = locals[23] >>> 0x10;
locals[67] = (locals[74] >>> 0x10 & ~locals[93] ^ locals[93]) & locals[32] >>> 0x10 ^ ~locals[93] & 0xffff;
locals[85] = (locals[137] ^ ~locals[78]) & locals[98] ^ locals[37] & (locals[78] ^ locals[137]) ^ locals[137];
locals[110] = locals[23] << 0x10;
locals[49] = locals[74] << 0x10;
locals[54] = ~(~locals[49] & locals[110]) & locals[32] << 0x10 ^ locals[49] ^ 0xffff;
locals[55] = (locals[74] ^ locals[23]) << 0x10 ^ 0xffff;
locals[49] = (~locals[110] & locals[49] ^ locals[110]) & locals[32] << 0x10 ^ locals[49];
locals[102] = locals[78] & locals[137] ^ locals[98] & (locals[78] ^ locals[137]) ^ locals[37];
locals[110] = locals[102] ^ locals[85];
locals[45] = locals[110] >>> 0x10;
locals[33] = ~(locals[74] >>> 0x10);
locals[137] = (locals[37] ^ locals[78]) & locals[98] ^ locals[37] & ~locals[78] ^ locals[78] ^ locals[137];
locals[93] = (~(locals[33] & locals[93]) & locals[32] >>> 0x10 ^ locals[33]) & 0xffff;
locals[64] = (locals[64] & ~locals[35] ^ locals[35]) & locals[66] ^ locals[64];
locals[35] = (locals[74] ^ locals[23]) >>> 0x10 ^ 0xffff0000;
locals[141] = locals[102] >>> 0x10 & ~(locals[85] >>> 0x10) ^ locals[85] >>> 0x10;
locals[138] = (locals[137] & locals[110]) >>> 0x10;
locals[37] = ((~locals[53] ^ locals[40]) & locals[77] ^ (locals[45] ^ locals[40]) & locals[141] ^ (locals[53] ^ ~locals[45]) & locals[40]
                  ^ locals[45] ^ locals[53]) & locals[138] ^ (locals[53] & locals[77] ^ locals[141] & ~locals[45]) & locals[40] ^ locals[77];
locals[51] = ~(locals[104] >>> 0x10) & locals[175] >>> 0x10;
locals[69] = ~(locals[175] >>> 0x10) & locals[112] >>> 0x10 ^ ~(locals[112] >>> 0x10) & locals[104] >>> 0x10;
locals[33] = (locals[173] ^ locals[31]) << 0x10;
locals[70] = locals[69] ^ locals[51];
locals[66] = ((~locals[69] ^ locals[51] ^ locals[54] ^ locals[88]) & locals[55] ^ (locals[88] ^ locals[70]) & locals[54]) & locals[49] ^
                 (locals[88] & locals[70] ^ locals[69]) & locals[55] ^ (locals[51] ^ locals[88]) & locals[69] ^ locals[51];
locals[34] = ~((locals[64] & (locals[173] ^ locals[31])) << 0x10);
locals[94] = ~locals[77] ^ locals[40];
locals[94] = ~((~(locals[138] & locals[94]) ^ locals[77] ^ locals[40] ^ locals[45] & locals[94]) & locals[141]) ^
                 (locals[77] ^ locals[40] ^ locals[45] & locals[94]) & locals[138] ^ locals[53] & locals[94] ^ locals[40];
locals[40] = ((locals[137] & locals[110] ^ locals[110]) >>> 0x10 & (locals[77] ^ locals[40]) ^ locals[77] ^ locals[40]) & locals[141] ^
                 ~(locals[45] & (locals[77] ^ locals[40])) & locals[138] ^ locals[40];
locals[53] = ~(locals[40] & locals[50]);
locals[107] = locals[53] ^ locals[147];
locals[45] = (~(((~((locals[37] ^ ~locals[40]) & locals[147]) ^ locals[40]) & locals[94] ^ locals[37] & locals[147]) & locals[76]) ^
                  (locals[37] ^ locals[53] ^ locals[147]) & locals[94] ^ locals[147]) & locals[144] ^
                 (locals[107] & locals[76] ^ locals[37] ^ locals[40] & locals[50]) & locals[94] ^ locals[37] ^ locals[147];
locals[53] = (locals[55] ^ locals[54]) & locals[49];
locals[95] = ~((~locals[53] ^ locals[51] ^ locals[88]) & locals[69]) ^ (locals[88] ^ locals[53]) & locals[51] ^ locals[55] ^ locals[88];
locals[77] = ~((locals[173] & locals[64]) >>> 0x10) ^ locals[31] >>> 0x10;
locals[138] = ~(locals[137] << 0x10) ^ locals[85] << 0x10;
locals[53] = locals[40] & (locals[50] ^ locals[144]);
locals[141] = locals[37] & (locals[50] ^ locals[144]);
locals[78] = (~((~((~locals[40] & locals[144] ^ locals[40]) & locals[147]) ^ locals[40] ^ locals[144]) & locals[37]) ^ locals[53] ^
                  locals[144]) & locals[94] ^
                 ((~((~locals[141] ^ locals[147] ^ locals[144]) & locals[40]) ^ locals[147] ^ locals[144]) & locals[94] ^ locals[141]) &
                 locals[76] ^ (locals[37] ^ locals[144]) & locals[147] ^ locals[37];
locals[69] = ((locals[49] ^ locals[70]) & locals[88] ^ locals[51]) & locals[55] ^ (~locals[55] ^ locals[88]) & locals[49] & locals[54] ^
                 locals[51] & locals[88] ^ locals[69];
locals[54] = (locals[137] & locals[85]) << 0x10;
locals[55] = ~locals[54];
locals[88] = locals[66] & locals[109];
locals[135] = ~((~((~((~(locals[66] & locals[169]) ^ locals[116]) & locals[69]) ^ locals[88] ^ locals[116]) & locals[95]) ^
                     ~locals[69] & locals[66] & locals[142]) & locals[161]) ^
                  (~((~locals[88] ^ locals[116]) & locals[69]) ^ locals[88] ^ locals[116]) & locals[95] ^ locals[66];
locals[88] = (~((~(locals[95] & locals[109]) ^ locals[116]) & locals[69]) ^ locals[116]) & locals[66];
locals[70] = locals[64] ^ locals[31];
locals[88] = ((~(~locals[66] & locals[69]) ^ locals[66]) & locals[95] & locals[142] ^ locals[88]) & locals[161] ^ locals[88];
locals[69] = locals[173] << 0x10 & ~(locals[31] << 0x10) ^ locals[31] << 0x10 ^ 0xffff;
locals[49] = locals[137] & locals[110] ^ locals[102] & locals[85];
locals[169] = ~(locals[31] >>> 0x10);
locals[141] = ~(locals[169] & locals[173] >>> 0x10) ^ locals[70] >>> 0x10;
locals[142] = ~locals[69];
locals[145] = locals[49] << 0x10;
locals[116] = ((~locals[35] ^ locals[67]) & locals[93] ^ (locals[69] ^ locals[67]) & locals[34] ^ (locals[35] ^ locals[142]) & locals[67])
            & locals[33] ^ (~locals[93] & locals[35] ^ locals[34] & locals[142] ^ locals[69]) & locals[67] ^ locals[69];
locals[95] = (locals[145] ^ locals[55]) & locals[138];
locals[51] = ~((~locals[26] & locals[148] ^ locals[95] ^ locals[26]) & locals[30]) ^ ~locals[95] & locals[148] ^ locals[145] ^ locals[138];
locals[94] = ~(((~((~locals[53] ^ locals[147] ^ locals[144]) & locals[76]) ^ ~(~locals[144] & locals[147]) & locals[40] ^ locals[147]
                     ^ locals[144]) & locals[94] ^ locals[50] & locals[144]) & locals[37]) ^ ~(locals[94] & locals[107]) & locals[144] ^
                 locals[94];
locals[76] = ~locals[112] & locals[104];
  }
}
