// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[95] = ~locals[106];
locals[39] = (~((((~locals[101] ^ locals[78]) & locals[24] ^ locals[78]) & locals[106] ^
                     (~(locals[101] & locals[6]) ^ locals[78]) & locals[24]) & locals[54]) ^
                  (~(locals[101] & locals[95]) ^ locals[106]) & locals[24] & locals[78] ^ locals[101] ^ locals[106]) & locals[74] ^
                 (~(~(locals[24] & locals[101]) & locals[78] & locals[54]) ^ locals[101]) & locals[106] ^ locals[101];
locals[68] = ~((~((locals[82] ^ locals[104]) & locals[10]) & locals[107] ^ (locals[3] ^ locals[107]) & locals[82] ^ locals[104]) &
                   locals[81]) ^ (~(locals[20] & locals[107]) & locals[104] ^ locals[107]) & locals[82];
locals[97] = ~(~(locals[72] >>> 0x10 & ~(locals[71] >>> 0x10)) & locals[68] >>> 0x10) ^ locals[71] >>> 0x10;
locals[52] = locals[71] << 0x10;
locals[21] = ~(locals[68] << 0x10);
locals[10] = ~locals[38];
locals[98] = ~((locals[72] & locals[71]) << 0x10 & locals[21]) ^ ~locals[52] & locals[68] << 0x10;
locals[2] = locals[57] ^ locals[69];
locals[3] = locals[2] & 0x80000000;
locals[36] = locals[106] ^ locals[6];
locals[70] = ~((~(((locals[88] ^ locals[10]) & locals[103] ^ locals[88] & locals[10]) & locals[78]) ^ locals[103] ^ locals[106]) &
                   locals[54]) ^ (~locals[103] ^ locals[106]) & locals[78];
locals[15] = ~(locals[57] & locals[69]) & 0x80000000;
locals[13] = locals[74] & locals[36];
locals[20] = ((~((~locals[24] ^ locals[74]) & locals[106]) ^ locals[24] ^ locals[74]) & locals[78] ^
                  (~(locals[24] & locals[36]) ^ locals[78] ^ locals[106] ^ locals[13]) & locals[54] ^ locals[74] ^ locals[106]) & locals[101]
                 ^ ((locals[78] & locals[95] ^ locals[54] & locals[36]) & locals[24] ^ locals[106]) & locals[74] ^ locals[106];
locals[19] = (locals[68] & locals[71] ^ locals[72]) >>> 0x10;
locals[34] = (locals[93] ^ locals[60]) << 8 ^ 0xff;
locals[36] = ~((((~((locals[58] ^ locals[30]) & locals[67]) ^ locals[58] ^ ~locals[58] & locals[28]) & locals[59] ^
                     (~(~locals[58] & locals[28]) ^ locals[58]) & locals[67]) & locals[66] ^
                    ~(locals[59] & locals[67] & locals[58]) & locals[28] ^ locals[58]) & locals[31]) ^
                 (~(locals[67] & locals[58] & locals[66]) & locals[28] ^ locals[58]) & locals[59];
locals[17] = ~locals[88];
locals[18] = locals[29] ^ locals[14];
locals[41] = (((~((locals[78] ^ locals[17]) & locals[38]) ^ locals[78] & locals[17]) & locals[106] ^
                   (locals[78] ^ locals[38] & locals[6]) & locals[88] ^ locals[38]) & locals[103] ^
                  (~(locals[106] & locals[10]) ^ locals[38]) & locals[88] & locals[78] ^ locals[106]) & locals[54] ^
                 (((~(locals[17] & locals[106]) ^ locals[88]) & locals[38] ^ locals[106]) & locals[103] ^ locals[106]) & locals[78] ^
                 locals[103] ^ locals[106];
locals[17] = (~(locals[52] & locals[21]) & locals[72] << 0x10 ^ locals[21]) & 0xffff0000;
locals[45] = ~((~((~locals[55] ^ locals[94]) & locals[18] & locals[40]) ^ locals[29] ^ locals[14]) & locals[37]) ^
                 (~((locals[94] & locals[18] ^ locals[29] ^ locals[14]) & locals[40]) ^ locals[29] ^ locals[14]) & locals[55];
locals[13] = ~((~((~locals[13] ^ locals[78] ^ locals[106]) & locals[101]) ^ locals[78] ^ locals[106] ^ locals[13]) & locals[54]) ^
                 (~((~(locals[74] & locals[95]) ^ locals[106]) & locals[101]) ^ locals[74] & locals[95] ^ locals[106]) & locals[78] ^
                 locals[74] ^ locals[106];
locals[99] = (~locals[20] ^ locals[39]) & locals[13];
locals[95] = ((~locals[99] ^ locals[39]) & locals[76] ^ locals[39] ^ locals[99]) & locals[77] ^ locals[76];
locals[74] = locals[76] ^ ~locals[77];
locals[20] = (~(locals[20] & locals[74]) ^ locals[77] ^ locals[76]) & locals[13];
locals[13] = (~(locals[74] & locals[13]) ^ locals[77] ^ locals[76]) & locals[39];
locals[52] = ~((locals[68] ^ locals[71]) << 0x10) & locals[72] << 0x10 ^ locals[52];
locals[99] = ~((~locals[20] ^ locals[77] ^ locals[76] ^ locals[13]) & locals[35]) ^ locals[76] & ~locals[77] ^ locals[39] ^ locals[99];
locals[21] = (locals[61] ^ ~locals[43]) & locals[100];
locals[23] = locals[100] & ~locals[43];
locals[24] = (locals[43] ^ locals[61]) & locals[100];
locals[39] = (locals[27] ^ locals[100]) & locals[62];
locals[53] = ~((~((~((~locals[21] ^ locals[43]) & locals[27]) ^ locals[43] ^ locals[61] ^ locals[23]) & locals[62]) ^
                    (locals[43] ^ locals[61] ^ locals[23]) & locals[27] ^ locals[43] ^ locals[24]) & locals[79]) ^
                 (~(locals[27] & locals[100]) & locals[62] ^ locals[27] ^ locals[100]) & locals[61] ^ locals[39];
locals[74] = ~((locals[68] ^ locals[72]) >>> 0x10) & 0xffff;
locals[76] = (locals[13] ^ locals[20]) & locals[35] ^ locals[77] ^ locals[76];
locals[20] = (~(locals[27] & ~locals[100]) ^ locals[100]) & locals[61];
locals[35] = ~(((~((locals[61] ^ locals[21]) & locals[27]) ^ locals[61] & ~locals[100] ^ locals[43]) & locals[62] ^
                    ~locals[23] & locals[27] ^ locals[100] ^ locals[43]) & locals[79]) ^ (~locals[20] ^ locals[27] ^ locals[100]) & locals[62]
                                                                   ^ locals[27] ^ locals[100];
locals[39] = (~((locals[43] ^ locals[61] ^ locals[21]) & locals[27]) ^ locals[43] ^ locals[61] ^ locals[24]) & locals[79] ^ locals[27] ^
                 locals[100] ^ locals[20] ^ locals[39];
locals[13] = ~(locals[53] << 0x10) & locals[39] << 0x10 ^ locals[35] << 0x10;
locals[23] = ((~((~locals[40] ^ locals[29]) & locals[14]) ^ ~locals[40] & locals[29]) & locals[55] ^ locals[29] ^ locals[14]) & locals[37]
                 ^ locals[55] & locals[18];
locals[20] = (locals[37] ^ locals[55]) & locals[29];
locals[94] = (locals[37] ^ locals[55] ^ locals[20]) & locals[94];
locals[29] = (~locals[94] ^ locals[20]) & locals[14] ^ locals[37] & locals[55] & locals[18] & locals[40] ^ locals[94] ^ locals[29];
locals[14] = (locals[29] & locals[45]) << 0x10 ^ 0xffff;
locals[83] = (~((((locals[88] ^ locals[78]) & locals[38] ^ locals[78] ^ locals[88] & locals[6]) & locals[106] ^
                     (locals[78] ^ locals[88] & locals[6]) & locals[38] ^ locals[88] ^ locals[78]) & locals[103]) ^
                  (~((~(locals[38] & locals[6]) ^ locals[78]) & locals[106]) ^ locals[38]) & locals[88]) & locals[54] ^
                 ~((~((~(locals[103] & locals[10]) ^ locals[38]) & locals[106]) ^ locals[38] ^ locals[103] & locals[10]) & locals[88]) &
                 locals[78];
locals[37] = (locals[29] ^ locals[45]) << 0x10;
locals[38] = locals[23] >>> 0x10 ^ ~(locals[29] >>> 0x10);
locals[6] = ~(locals[41] << 0x10);
locals[78] = (~((locals[29] & locals[23]) << 0x10) ^ ((locals[29] ^ locals[23]) & locals[45]) << 0x10) & 0xffff0000;
locals[43] = (~(locals[83] << 0x10 & locals[6]) & locals[70] << 0x10 ^ locals[6]) & 0xffff0000;
locals[81] = (~locals[99] & locals[76] ^ locals[99]) & locals[95] ^ locals[76];
locals[86] = ~(~(locals[83] << 0x10) & locals[70] << 0x10) & locals[41] << 0x10 ^ (locals[70] & locals[83]) << 0x10;
locals[76] = ~(locals[76] & locals[99]) & locals[95] ^ locals[76];
locals[54] = ~(locals[35] >>> 0x10) & locals[53] >>> 0x10;
locals[6] = locals[23] >>> 0x10 & ~(locals[29] >>> 0x10);
locals[99] = locals[99] ^ locals[95];
locals[58] = ((locals[28] & (locals[31] ^ locals[58]) ^ locals[31] ^ locals[58]) & locals[66] ^ locals[28] ^ locals[58]) & locals[59] ^
                 (~(locals[67] & (locals[59] ^ locals[30])) & locals[58] ^ locals[28]) & locals[31] ^ locals[28] ^ locals[58];
locals[79] = ~(locals[58] >>> 0x10) & locals[36] >>> 0x10 & ~(locals[85] >>> 0x10);
locals[24] = ~(~((locals[29] ^ locals[23]) >>> 0x10) & locals[45] >>> 0x10) & 0xffff;
locals[66] = (locals[35] ^ locals[53]) >>> 0x10;
locals[100] = ~(locals[60] << 8 & ~(locals[73] << 8)) & locals[93] << 8 ^ locals[73] << 8;
locals[61] = ~((locals[41] ^ locals[83]) << 0x10) & 0xffff0000;
locals[55] = ~locals[19] & locals[74];
locals[27] = ~((~((locals[19] ^ locals[61] ^ locals[86]) & locals[97]) ^ locals[19] ^ locals[55] ^ locals[61]) & locals[43]) ^
                 (locals[55] ^ locals[86]) & locals[97] ^ locals[86];
locals[30] = locals[85] << 0x10 ^ ~(locals[36] << 0x10);
locals[31] = (locals[36] ^ locals[85]) >>> 0x10;
locals[67] = (locals[93] & locals[73] ^ locals[60]) << 8;
locals[77] = ~(locals[76] << 0x10);
locals[40] = locals[99] << 0x10 & locals[77];
locals[10] = ((locals[39] ^ locals[53]) << 0x10 ^ ~(locals[39] << 0x10) & locals[35] << 0x10 ^ locals[13]) &
                 (locals[39] & locals[53] ^ locals[35]) << 0x10;
locals[82] = (locals[36] ^ locals[58]) >>> 0x10 & ~(locals[85] >>> 0x10);
locals[21] = ~locals[10] ^ locals[38] ^ locals[13];
locals[59] = (~locals[10] ^ locals[13]) & locals[38] ^ locals[21] & locals[6] ^ locals[24];
locals[62] = (~((locals[31] ^ locals[37] ^ locals[14]) & locals[79]) ^ (locals[37] ^ locals[14]) & locals[31] ^ locals[37] ^ locals[14]) &
               locals[82] ^ locals[37];
locals[20] = locals[39] >>> 0x10 & ~locals[66];
locals[18] = (~((locals[66] ^ locals[54]) & locals[98]) ^ locals[66] ^ locals[54]) & locals[17] ^ 0xffffffff ^ locals[66];
locals[28] = locals[10] ^ locals[38] ^ locals[13];
locals[95] = ((~locals[79] ^ locals[14]) & locals[82] ^ (locals[37] ^ locals[14]) & locals[78] ^ locals[37]) & locals[31] ^
                 (~locals[37] & locals[78] ^ locals[82] & locals[79] ^ locals[37]) & locals[14] ^ locals[82] ^ locals[37];
locals[94] = locals[28] & locals[6] ^ locals[21] & locals[24] ^ locals[10] ^ locals[13];
locals[21] = (~locals[34] ^ locals[100]) & locals[67] ^ locals[34];
locals[55] = (~((locals[86] ^ locals[74]) & locals[19]) ^ (~locals[61] ^ locals[86]) & locals[43] ^ locals[74]) & locals[97] ^
                 (locals[61] & locals[43] ^ locals[19] ^ locals[55]) & locals[86] ^ locals[43];
locals[6] = (locals[10] ^ locals[13]) & locals[38] ^ locals[28] & locals[24] ^ locals[6];
locals[86] = (~((~locals[97] ^ locals[43]) & locals[19]) ^ locals[97] ^ locals[43]) & locals[74] ^
                 (~((~locals[19] ^ locals[61] ^ locals[86]) & locals[97]) ^ locals[19]) & locals[43] ^ locals[19] & ~locals[97] ^ locals[86];
locals[13] = ~((locals[36] & locals[58]) << 0x10) ^ locals[85] << 0x10;
locals[24] = ~((locals[36] & locals[85]) << 0x10 & ~(locals[58] << 0x10)) ^ locals[58] << 0x10 & ~(locals[36] << 0x10);
locals[14] = ~(((~locals[82] ^ locals[14]) & locals[37] ^ locals[82] & locals[14]) & locals[78]) ^
                 (~((~locals[31] ^ locals[79]) & locals[37]) ^ locals[31] ^ locals[79]) & locals[82] ^ locals[31] ^ locals[14];
locals[38] = ~locals[84];
locals[10] = (locals[24] ^ locals[30]) & locals[13];
locals[74] = (~((locals[38] ^ locals[24] ^ locals[30]) & locals[26]) ^ locals[84] ^ locals[10] ^ locals[24]) & locals[96] ^
                 ((locals[84] ^ locals[13]) & locals[26] ^ locals[84] ^ locals[24]) & locals[30] ^
                 ((locals[38] ^ locals[13]) & locals[26] ^ locals[84]) & locals[24] ^ locals[26] & locals[38] ^ locals[84];
locals[79] = (~((locals[99] ^ locals[76]) << 0x10) & locals[81] << 0x10 ^ locals[77]) & 0xffff0000;
locals[28] = ~((locals[100] ^ 0xffffff7f) & locals[67]) & locals[34] ^ locals[100];
locals[37] = ~locals[41] ^ locals[70];
locals[19] = locals[86] ^ locals[55];
locals[31] = ~((~((~(locals[37] & locals[86]) ^ locals[41] ^ locals[70]) & locals[27]) ^
                    (~(locals[37] & locals[27]) ^ locals[41] ^ locals[70]) & locals[55] ^ locals[41] ^ locals[70]) & locals[83]) ^
                 (~((~locals[86] ^ locals[55]) & locals[70]) ^ locals[86] ^ locals[55]) & locals[27] ^ ~locals[55] & locals[70] ^ locals[86];
locals[55] = ~(((~(locals[37] & locals[55]) ^ locals[41] ^ locals[70]) & locals[83] ^ ~locals[70] & locals[55] ^ locals[70]) & locals[86])
                 ^ locals[55];
locals[38] = (locals[38] ^ locals[96]) & locals[26];
locals[38] = (~locals[38] ^ locals[84] ^ locals[96] ^ locals[13]) & locals[24] ^
                 (locals[38] ^ locals[84] ^ locals[96] ^ locals[24] ^ locals[13]) & locals[30] ^ locals[26] ^ locals[96];
  }
}
