// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part15 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[107] = ~locals[78];
locals[40] = ~(((~locals[76] ^ locals[112]) & locals[94] & locals[78] ^ locals[76] ^ locals[112]) & locals[45]) ^
                 ~((~(locals[45] & locals[107]) ^ locals[78]) & locals[94] & locals[175]) & locals[112];
locals[53] = (~locals[145] ^ locals[138]) & locals[148];
locals[147] = ((~locals[138] ^ locals[26]) & locals[148] ^ locals[55] & locals[138] ^ locals[26]) & locals[145] ^
                  (~((~locals[145] ^ locals[138] ^ locals[26]) & locals[148]) ^ locals[95] ^ locals[26]) & locals[30] ^
                  ((locals[54] ^ locals[26]) & locals[148] ^ locals[55] ^ locals[26]) & locals[138];
locals[148] = ~((~locals[53] ^ locals[145] ^ locals[138]) & locals[26]) ^ (locals[53] ^ locals[145] ^ locals[138]) & locals[30] ^
                  (locals[137] & locals[85] & locals[49]) << 0x10 & locals[138] ^ locals[148];
locals[50] = ((locals[35] ^ locals[67]) & (locals[69] ^ locals[33]) ^ locals[69] ^ locals[33]) & locals[93] ^
                 ~((locals[69] ^ locals[33]) & locals[35]) & locals[67] ^ locals[33];
locals[55] = (locals[22] & (locals[148] ^ locals[51]) ^ locals[148] ^ locals[51]) & locals[147];
locals[53] = ~locals[22] & locals[148] & locals[51];
locals[54] = locals[53] ^ locals[55];
locals[37] = ~(locals[118] & locals[54]) ^ (locals[150] ^ locals[22]) & locals[124] ^ locals[22];
locals[26] = ~((~((locals[22] ^ locals[54]) & locals[118]) ^ locals[22]) & locals[124]) ^ locals[118] & locals[22];
locals[138] = ((locals[104] ^ locals[94] ^ locals[175]) & locals[112] ^ locals[104] ^ locals[94]) & locals[45] ^
                  ~((~locals[45] ^ locals[112]) & locals[78]) & locals[94] ^ (locals[104] ^ locals[94]) & locals[112] ^ locals[104];
locals[54] = (~(locals[64] >>> 0x10) & locals[173] >>> 0x10 ^ locals[169]) & 0xffff;
locals[33] = ~((~((locals[142] ^ locals[67]) & locals[33]) ^ ~locals[67] & locals[69] ^ locals[67]) & locals[34]) ^
                 (~((locals[142] ^ locals[67]) & locals[35]) ^ ~locals[67] & locals[69] ^ locals[67]) & locals[93] ^
                 ~((locals[33] ^ locals[35]) & locals[67]) & locals[69] ^ locals[33];
locals[30] = locals[54] & (locals[141] ^ locals[77]);
locals[169] = (~(~locals[77] & locals[54]) ^ ~locals[39] & locals[68]) & locals[141] ^
                  ((~locals[141] ^ locals[68]) & locals[39] ^ locals[30] ^ locals[68]) & locals[62] ^ locals[54];
locals[93] = (~((~(((~locals[104] ^ locals[175]) & locals[78] ^ locals[104]) & locals[112]) ^ locals[104] & locals[107]) & locals[94])
                  ^ locals[76]) & locals[45] ^ (~((~(locals[107] & locals[112]) ^ locals[78]) & locals[104]) ^ locals[78]) & locals[94] ^
                 ~locals[175] & locals[112];
locals[104] = (~((~(~locals[33] & locals[50]) ^ locals[33]) & locals[116]) ^ locals[33]) & locals[160];
locals[104] = (~((~(locals[116] & locals[86]) ^ locals[187]) & locals[33]) & locals[50] ^ locals[104] ^ locals[116]) & locals[103] ^
                  (locals[50] ^ locals[116]) & locals[33] ^ locals[104];
locals[45] = locals[33] & ~locals[116];
locals[45] = ((~((~(locals[50] & locals[86]) ^ locals[187]) & locals[116]) ^ locals[187]) & locals[33] ^
                  (~locals[50] ^ locals[116]) & locals[187]) & locals[103] ^
                 ~((~((~locals[45] ^ locals[116]) & locals[103]) ^ locals[45] ^ locals[116]) & locals[160]) & locals[50] ^
                 locals[33] & (~locals[50] ^ locals[116]) ^ locals[116];
locals[103] = ((locals[116] & (~locals[160] ^ locals[187]) ^ locals[160] ^ locals[187]) & locals[103] ^ ~locals[116] & locals[160] ^
                   locals[33]) & locals[50] ^ (locals[33] ^ locals[103]) & locals[116] ^ locals[33] ^ locals[103];
locals[34] = (~(((locals[124] & (locals[148] ^ locals[51]) ^ locals[148] ^ locals[51]) & locals[147] ^
                     ~locals[124] & locals[148] & locals[51] ^ locals[124]) & locals[22]) ^ locals[124]) & locals[118] ^
                 (~locals[55] ^ locals[53]) & locals[124];
locals[86] = ~locals[138] ^ locals[40];
locals[55] = ~locals[45];
locals[53] = locals[104] ^ locals[55];
locals[22] = (~((locals[45] & locals[70] ^ locals[64] ^ locals[31]) & locals[173]) ^ locals[55] & locals[64] & locals[31] ^ locals[45]) &
            locals[104] ^ (~(locals[53] & locals[70] & locals[173]) ^ locals[53] & locals[64] & locals[31] ^ locals[45] ^ locals[104]) &
            locals[103];
locals[53] = ~(locals[70] & locals[173]) ^ locals[103] & locals[53] ^ locals[104] & locals[55] ^ locals[64] & locals[31];
locals[104] = (locals[26] ^ locals[37]) & locals[49] ^ ~locals[37] & locals[26];
locals[66] = locals[66] ^ locals[161];
locals[35] = ~locals[23];
locals[55] = ~locals[66];
locals[94] = ~(locals[35] & locals[88]) ^ locals[23];
locals[33] = (((~((locals[55] ^ locals[88]) & locals[23]) ^ locals[66] ^ locals[88]) & locals[135] ^ locals[94] & locals[66]) & locals[32]
                  ^ (~((~(locals[55] & locals[23]) ^ locals[66]) & locals[88]) ^ locals[55] & locals[23] ^ locals[66]) & locals[135]) &
            locals[74] ^ (~((~(locals[55] & locals[88]) ^ locals[66]) & locals[32]) ^ locals[55] & locals[88] ^ locals[66]) & locals[135]
            & locals[23] ^ locals[66] ^ locals[32];
locals[30] = ((locals[54] ^ locals[62]) & locals[39] ^ locals[54] ^ locals[62]) & locals[68] ^
                 (~((locals[141] ^ locals[77] ^ locals[39]) & locals[54]) ^ locals[39]) & locals[62] ^ locals[30] ^ locals[141];
locals[45] = (locals[53] ^ locals[114]) & locals[38] ^ locals[53] & locals[114] ^ locals[22];
locals[39] = (~locals[54] ^ locals[141]) & locals[39];
locals[31] = ~((locals[93] ^ locals[138]) & locals[40]) ^ locals[138];
locals[62] = (~locals[39] ^ locals[54] ^ locals[141]) & locals[68] ^ (locals[39] ^ locals[54] ^ locals[141]) & locals[62] ^
                 ~(locals[54] & locals[77]) & locals[141];
locals[54] = ~((~((~((~((~locals[88] ^ locals[135]) & locals[23]) ^ locals[88] ^ locals[135]) & locals[32]) ^
                       (~(locals[35] & locals[135]) ^ locals[23]) & locals[88] ^ locals[23]) & locals[74]) ^
                    (~((~(~locals[135] & locals[32]) ^ locals[135]) & locals[88]) ^ locals[32]) & locals[23] ^ locals[88] ^ locals[135]) &
                   locals[66]) ^ (~(locals[94] & locals[32] & locals[74]) ^ locals[88]) & locals[135] ^ (~locals[32] ^ locals[74]) & locals[23]
                 ^ locals[74];
locals[66] = ~(((~locals[88] ^ locals[23]) & locals[66] ^ ~((locals[55] ^ locals[88]) & locals[135]) ^ locals[35] & locals[74]) &
                   locals[32]) ^ (~locals[135] & locals[88] ^ locals[35] & locals[74] ^ locals[23]) & locals[66];
locals[23] = ~(~locals[33] & locals[66]) & locals[54] ^ locals[33];
locals[35] = (~locals[53] ^ locals[22]) & locals[114] ^ (locals[53] ^ locals[22]) & locals[38] ^ locals[53];
locals[94] = locals[54] & locals[33] ^ locals[66];
locals[68] = ~((~locals[26] ^ locals[37]) & locals[34] & locals[49]) ^ locals[26] ^ locals[37];
locals[114] = ~((locals[22] ^ locals[114]) & locals[53]) ^ (~locals[22] ^ locals[114]) & locals[38] ^ locals[114];
locals[54] = ~(~locals[54] & locals[33]) & locals[66] ^ locals[54];
locals[40] = locals[93] & locals[138] & locals[40];
locals[32] = ((~(~locals[30] & locals[182]) ^ locals[30]) & locals[128] ^ ~locals[30] & locals[182] ^ locals[30]) & locals[62] ^
                 (locals[128] ^ locals[182]) & (~locals[62] ^ locals[30]) & locals[169] & locals[156] ^ locals[30];
locals[22] = locals[24] & locals[45];
locals[39] = (~(((~(~locals[35] & locals[133]) ^ locals[35]) & locals[108] ^ locals[35]) & locals[21]) ^ locals[35]) & locals[45] ^
                 (locals[133] & locals[108] & locals[24] & locals[114] ^ locals[21]) & locals[35];
locals[24] = (~locals[62] ^ locals[30]) & locals[182];
locals[74] = (~((~(~locals[45] & locals[108]) ^ locals[45]) & locals[21] & locals[114]) ^ locals[21] ^ locals[45]) & locals[35] ^
                 (((locals[21] ^ locals[45]) & locals[114] ^ locals[22]) & locals[35] ^ locals[22]) & locals[133] & locals[108] ^ locals[22] ^
                 locals[21];
locals[22] = locals[40] & locals[46] ^ locals[151] ^ locals[71];
locals[66] = locals[22] & locals[31] ^ locals[86];
locals[88] = (locals[128] ^ locals[182]) & locals[30];
locals[53] = (~locals[94] ^ locals[23]) & locals[54];
locals[38] = ~locals[54];
locals[93] = (~(((locals[53] ^ locals[94]) & locals[87] ^ locals[53] ^ locals[94]) & locals[84]) ^ locals[54] ^ locals[87]) & locals[121]
                 ^ locals[54] ^ locals[38] & locals[87];
locals[55] = ~locals[40] ^ locals[31];
locals[47] = locals[55] & locals[47];
locals[33] = ~((~((~locals[47] ^ locals[40] ^ locals[31]) & locals[151]) ^ locals[47] & locals[75]) & locals[86]) ^
                 ~(locals[31] & (locals[151] ^ locals[71])) & locals[40];
locals[169] = ~((~((~locals[24] ^ locals[62] ^ locals[30]) & locals[128]) ^ locals[24] ^ locals[62] ^ locals[30]) & locals[169]) ^
                  (~((locals[88] ^ locals[128] ^ locals[182]) & locals[156]) ^ locals[128] ^ locals[182]) & locals[62] ^
                  (~locals[128] ^ locals[182]) & locals[30];
locals[24] = ~((~(locals[22] & locals[86]) ^ locals[40]) & locals[31]) ^ locals[40] & locals[86];
locals[182] = (~((locals[30] & locals[115] ^ locals[156] ^ locals[182]) & locals[128]) ^
                   (locals[30] & locals[90] ^ locals[156]) & locals[182] ^ locals[30]) & locals[62] ^ locals[88] ^ locals[128] ^ locals[182];
locals[133] = ~((~(((locals[21] ^ locals[133]) & locals[108] ^ locals[21]) & locals[114] & locals[45]) ^ locals[21] ^ locals[45]) &
                    locals[35]) ^ locals[21] & locals[45];
locals[21] = locals[54] & ~locals[94];
locals[62] = ~((~((~(~locals[106] & locals[182]) ^ locals[169] ^ locals[106]) & locals[32]) ^
                    ~(locals[140] & ~locals[32]) & locals[169]) & locals[42]) ^ (locals[106] ^ ~locals[106] & locals[182]) & locals[32];
locals[88] = locals[24] ^ locals[33];
locals[22] = (locals[24] ^ locals[94] ^ locals[21] ^ locals[66] & locals[88]) & locals[23] ^
                 (~(locals[66] & locals[88]) ^ locals[24]) & locals[54];
locals[108] = (((locals[24] ^ locals[33] ^ locals[94] & locals[88]) & locals[54] ^ locals[24] ^ locals[33] ^ locals[94] & locals[88]) &
                      locals[23] ^ locals[24] ^ locals[33]) & locals[66] ^ ~((~locals[21] ^ locals[94]) & locals[23]) & locals[24] ^ locals[53] ^
                  locals[94];
locals[30] = ~((~((~(locals[42] & ~locals[32]) ^ locals[32]) & locals[106]) ^ locals[32]) & locals[169]) ^
                 ((locals[182] & locals[140] ^ locals[106]) & locals[32] ^ locals[140]) & locals[42] ^
                 (locals[106] ^ ~locals[182]) & locals[32];
locals[37] = ((locals[37] & locals[110] ^ locals[102] ^ locals[85]) & locals[26] ^ locals[102] ^ locals[85]) & locals[137] ^
                 ~(~locals[37] & locals[26]) & locals[102] & locals[85] ^ (~locals[26] ^ locals[37]) & locals[34] ^ locals[26] ^ locals[37];
locals[53] = ~((~(((locals[24] ^ locals[33] ^ locals[54] & locals[88]) & locals[23] ^ locals[24] ^ locals[33] ^ locals[54] & locals[88]) &
                      locals[66]) ^ (~(locals[38] & locals[23]) ^ locals[54]) & locals[24] ^ locals[54] ^ locals[38] & locals[23]) & locals[94]
            ) ^ locals[54] ^ locals[23];
locals[21] = locals[53] ^ locals[108];
locals[66] = ~(~(locals[53] & locals[108]) & locals[22]) ^ locals[108];
locals[108] = ~(~locals[22] & locals[53]) ^ locals[108];
locals[106] = ((locals[169] ^ locals[106] ^ locals[140] ^ ~locals[182]) & locals[32] ^ locals[169] ^ locals[106]) & locals[42] ^
                  (locals[169] ^ locals[106]) & locals[32] ^ locals[169] ^ locals[106];
locals[22] = ~(locals[62] & ~locals[106]) & locals[30] ^ locals[106];
locals[33] = ~((~(locals[121] & ~locals[23]) & locals[54] ^ locals[121]) & locals[87]) ^
                 (~(locals[38] & locals[87]) ^ locals[54]) & locals[94] & locals[84] ^ locals[54] & ~locals[121];
locals[53] = (locals[30] ^ ~locals[106]) & locals[62] ^ locals[106];
locals[24] = ~locals[108];
locals[121] = (~(locals[87] & ~locals[23]) ^ locals[23]) & locals[54] & locals[84] ^ locals[38] & locals[94] & locals[121] & locals[87] ^
                  locals[54] ^ locals[121];
locals[169] = ~locals[121];
locals[26] = (~(((~(locals[108] & locals[89]) ^ locals[91] ^ locals[139]) & locals[117] ^
                     (~(locals[91] & locals[24]) ^ locals[108]) & locals[139] ^ locals[108]) & locals[21]) ^ locals[108] & locals[43] ^
                  locals[139]) & locals[66] ^
                 (~((~(locals[117] & locals[24]) ^ locals[108]) & locals[91] & locals[139]) ^ locals[139]) & locals[21] ^ locals[139];
locals[23] = ~locals[104] & locals[68] ^ locals[37];
locals[30] = (~locals[30] & locals[62] ^ locals[30]) & locals[106] ^ locals[30];
locals[106] = locals[33] & locals[169];
locals[89] = ((locals[121] ^ locals[114] ^ locals[45]) & locals[93] ^ locals[114] ^ locals[106]) & locals[35] ^
                 (locals[121] ^ locals[45] ^ locals[106]) & locals[93];
locals[54] = (locals[30] & locals[133] ^ locals[74] & (locals[30] ^ locals[133])) & locals[39];
locals[32] = ~locals[133];
locals[84] = (locals[133] ^ locals[74] & locals[32]) & locals[30];
locals[38] = ~locals[30];
locals[34] = locals[133] & locals[38];
locals[62] = locals[74] & locals[39] & locals[34];
locals[88] = ~(((locals[84] ^ locals[54]) & locals[53] ^ locals[62]) & locals[22]) ^
                 ~(locals[53] & locals[133] & locals[74] & locals[38]) & locals[39] ^ locals[30];
locals[110] = (~((~((locals[121] & (locals[114] ^ locals[45]) ^ locals[114] ^ locals[45]) & locals[93]) ^ locals[114] & locals[169] ^
                      locals[121]) & locals[35]) ^ (~(locals[45] & locals[169]) ^ locals[121]) & locals[93] ^ locals[121]) & locals[33] ^
                  (~locals[45] & locals[35] ^ locals[45]) & locals[121] & locals[93] ^ locals[35] & (locals[114] ^ locals[45]) ^ locals[45];
locals[45] = (~((~(locals[93] & locals[169]) ^ locals[121]) & locals[33]) ^ locals[93]) & locals[45];
locals[45] = ~(((~locals[106] ^ locals[121]) & locals[93] & locals[114] ^ ~locals[45]) & locals[35]) ^ locals[93] ^ locals[45];
locals[68] = ~((~locals[68] & locals[104] ^ locals[68]) & locals[37]) ^ locals[68];
  }
}
