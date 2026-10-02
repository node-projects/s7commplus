// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[77] = ~((~locals[23] & locals[35] ^ locals[23]) & locals[44]) ^ locals[23];
locals[18] = ~(locals[78] << 8) & locals[54] << 8 ^ locals[106] << 8;
locals[10] = ~(locals[10] & locals[72]) & locals[99] ^ locals[71];
locals[24] = locals[56] & locals[9] ^ locals[42] & (locals[56] ^ locals[9]);
locals[95] = locals[24] << 0x10;
locals[96] = locals[24] >>> 0x10;
locals[59] = (locals[38] ^ locals[85]) & locals[27];
locals[26] = (locals[103] ^ locals[36]) << 4;
locals[41] = (~locals[20] & locals[6] ^ locals[59] ^ locals[85]) & locals[93] ^ (locals[6] ^ locals[59] ^ locals[85]) & locals[20] ^ locals[6]
                 ^ locals[59] ^ locals[85];
locals[55] = locals[19] ^ ~locals[34];
locals[21] = ~(~(locals[54] << 8) & locals[106] << 8) ^ locals[78] << 8;
locals[53] = ((locals[68] ^ locals[15]) & locals[34] ^ (locals[15] ^ ~locals[34]) & locals[19] ^ (locals[15] ^ locals[55]) & locals[62]) &
               locals[26] ^ ~(locals[34] & locals[68]) & locals[19] ^ locals[34];
locals[44] = ((~locals[59] ^ locals[85]) & locals[20] ^ locals[59] ^ locals[85]) & locals[6];
locals[59] = (~locals[44] ^ locals[20]) & locals[93] ^ locals[44] ^ locals[59] ^ locals[85];
locals[44] = locals[42] & locals[9];
locals[57] = (~(locals[15] & locals[55]) ^ locals[62] & locals[55]) & locals[26] ^ locals[34] & locals[19] & locals[68] ^ locals[62];
locals[55] = locals[44] << 0x10;
locals[35] = locals[35] ^ locals[23];
locals[31] = (~(((~(locals[31] & locals[25]) ^ locals[22] & locals[69] ^ locals[52]) & locals[45] ^
                     (~(locals[31] & ~locals[69]) ^ locals[69]) & locals[52] ^ locals[31] ^ locals[69]) & locals[102]) ^
                  ~(~(locals[45] & locals[52]) & locals[31]) & locals[69]) & locals[70] ^
                 ~(locals[45] & ~locals[102] & locals[52]) & locals[69];
locals[82] = (~((~locals[67] ^ locals[74] & locals[94]) & locals[99]) ^ locals[72]) & locals[71] ^ locals[99] & locals[72];
locals[52] = locals[82] << 8;
locals[67] = ~locals[52] ^ locals[10] << 8;
locals[19] = ((locals[34] ^ locals[19] ^ locals[15]) & locals[62] ^ (locals[34] ^ locals[15]) & locals[19] ^
                  (locals[15] ^ ~locals[68]) & locals[34] ^ locals[15]) & locals[26] ^
                 ((~locals[19] ^ locals[68]) & locals[62] ^ locals[19] & ~locals[68] ^ locals[68]) & locals[34] ^ locals[19];
locals[15] = (locals[40] & locals[14] ^ locals[29]) << 8;
locals[99] = (locals[82] & locals[104]) >>> 0x18 & ~(locals[10] >>> 0x18);
locals[83] = (locals[58] ^ locals[66]) >>> 0x18 ^ ~(locals[66] >>> 0x18) & locals[31] >>> 0x18;
locals[84] = (locals[56] & locals[42]) >>> 0x10;
locals[34] = ~(locals[58] >>> 0x18) & locals[66] >>> 0x18 ^ locals[31] >>> 0x18;
locals[68] = ~locals[36];
locals[61] = ((~(locals[103] & ~locals[19]) ^ locals[19]) & locals[57] ^ locals[103] ^ locals[19]) & locals[79] ^
                 ((~(locals[68] & locals[53]) ^ locals[57]) & locals[19] ^ locals[57]) & locals[103] ^ locals[57] & ~locals[19] ^ locals[19];
locals[74] = ~((locals[35] ^ locals[77]) << 8) & locals[76] << 8 ^ locals[35] << 8;
locals[43] = ~(((~(((locals[57] ^ locals[53]) & locals[36] ^ locals[57]) & locals[19]) ^ locals[68] & locals[57]) & locals[103] ^
                    ~locals[53] & locals[19]) & locals[79]) ^ (~(locals[36] & locals[53]) & locals[103] ^ locals[53]) & locals[19] ^
                 locals[103];
locals[79] = ~((~(~locals[103] & locals[79]) ^ locals[103]) & locals[53]) & locals[19] ^
                 (~(locals[68] & locals[19]) ^ locals[36]) & locals[103] & locals[57] ^ locals[79];
locals[36] = locals[6] & (locals[38] ^ locals[85]);
locals[19] = ~locals[95];
locals[93] = (~(((locals[36] ^ locals[38] ^ locals[85]) & locals[93] ^ locals[36] ^ locals[38] ^ locals[85]) & locals[27]) ^
                  (~(~locals[6] & locals[93]) ^ locals[6]) & locals[85]) & locals[20] ^ locals[93];
locals[69] = ~((~(~(locals[13] & locals[24]) & locals[95]) ^ locals[42]) & locals[55]) ^ (locals[19] ^ locals[42]) & locals[13];
locals[26] = locals[61] >>> 0x18;
locals[36] = (locals[58] & locals[66] ^ locals[31]) >>> 0x18;
locals[6] = ~(~(~locals[26] & locals[79] >>> 0x18) & locals[43] >>> 0x18) ^ locals[26];
locals[62] = ~(locals[79] << 8);
locals[20] = locals[43] << 8;
locals[27] = locals[20] ^ locals[62];
locals[38] = (locals[82] ^ locals[104]) >>> 0x18;
locals[38] = ~(~locals[38] & locals[10] >>> 0x18) ^ locals[38];
locals[68] = (locals[10] ^ locals[104]) >>> 0x18;
locals[72] = ~((locals[82] & locals[10]) << 8) & locals[104] << 8 ^ locals[52];
locals[101] = ~((locals[35] & locals[76]) << 8) ^ locals[77] << 8;
locals[52] = ~(~(~(locals[10] << 8) & locals[52]) & locals[104] << 8) ^ locals[52];
locals[53] = (locals[31] & locals[58] ^ locals[66]) << 8;
locals[22] = ~locals[20] & locals[61] << 8 & locals[62];
locals[23] = locals[83] ^ ~locals[36];
locals[45] = locals[34] & locals[23];
locals[94] = (~(locals[15] & locals[23]) ^ locals[36] ^ locals[83]) & locals[34] ^ (~locals[15] & locals[37] ^ locals[15]) & locals[17] ^
                 (locals[15] ^ locals[45]) & locals[37] ^ locals[36];
locals[23] = (locals[79] ^ locals[61]) >>> 0x18;
locals[102] = (locals[19] ^ locals[13]) & locals[55];
locals[71] = (locals[44] ^ locals[24]) << 0x10 & locals[9];
locals[44] = locals[44] ^ locals[42] ^ locals[9];
locals[57] = (locals[44] & locals[24]) << 0x10;
locals[57] = ~((((locals[71] ^ locals[95]) & locals[13] ^ (locals[95] ^ locals[9]) & locals[55]) & locals[56] ^ locals[57] & locals[9] ^
                    locals[55] ^ locals[13]) & locals[42]) ^ locals[102] & locals[56] & locals[9] ^ locals[57];
locals[60] = ~(locals[59] & locals[41]) & locals[93] ^ locals[41];
locals[24] = ~(locals[35] << 8) & locals[76] << 8 ^ locals[77] << 8 ^ 0xff;
locals[25] = locals[99] ^ ~locals[68];
locals[103] = ~(((locals[25] ^ locals[21] ^ locals[2]) & locals[18] ^ locals[21] ^ locals[2]) & locals[38]) ^ locals[25] & locals[18] ^
                  locals[99] ^ locals[2];
locals[105] = ~(~(~(locals[79] >>> 0x18) & locals[43] >>> 0x18) & locals[26]) ^ (locals[43] & locals[79]) >>> 0x18;
locals[73] = ~(~locals[59] & locals[41]) & locals[93] ^ locals[59];
locals[88] = (~((locals[68] ^ locals[18] ^ locals[2]) & locals[99]) ^ (~locals[68] ^ locals[21]) & locals[18] ^
                  (locals[68] ^ locals[18]) & locals[2] ^ locals[21]) & locals[38] ^
                 ((~locals[21] ^ locals[2]) & locals[18] ^ locals[68] ^ locals[21]) & locals[99] ^
                 (~locals[18] & locals[21] ^ locals[68] ^ locals[18]) & locals[2];
locals[25] = locals[56] ^ locals[42];
locals[26] = locals[25] >>> 0x10;
locals[89] = ~(locals[105] & (~locals[23] ^ locals[6]));
locals[107] = (locals[52] & locals[67] ^ locals[105] & locals[23]) & locals[6] ^
                  ~(((~locals[6] ^ locals[67]) & locals[52] ^ locals[6] ^ locals[89]) & locals[72]) ^ locals[52] ^ locals[67];
locals[62] = ~(locals[61] << 8) & locals[20] & locals[62];
locals[85] = ~locals[62];
locals[70] = ~(~(locals[58] << 8) & locals[31] << 8) ^ (locals[58] & locals[66]) << 8;
locals[100] = (~((locals[62] ^ locals[27]) & locals[3]) ^ locals[85] ^ locals[27]) & locals[98] ^
                  (locals[98] ^ locals[3]) & (locals[62] ^ locals[27]) & locals[39] ^ locals[22] ^ locals[3];
locals[86] = ~locals[22];
locals[62] = ~(((locals[62] ^ locals[22] ^ locals[27] ^ locals[98]) & locals[39] ^ (locals[86] ^ locals[27] ^ locals[98]) & locals[85] ^
                    (locals[22] ^ locals[98]) & locals[27] ^ locals[22] & locals[98]) & locals[3]) ^
                 ((locals[85] ^ locals[22] ^ locals[27]) & locals[39] ^ locals[85] ^ locals[22] ^ locals[27]) & locals[98] ^
                 (locals[86] & locals[27] ^ locals[22]) & locals[85] ^ locals[27];
locals[81] = (~((locals[23] ^ locals[72] ^ locals[67]) & locals[105]) ^ (~locals[105] ^ locals[72] ^ locals[67]) & locals[52] ^ locals[72]
                  ^ locals[67]) & locals[6] ^
                 ((locals[52] ^ locals[72] ^ locals[67]) & locals[23] ^ locals[52] ^ locals[72] ^ locals[67]) & locals[105] ^ locals[52] ^
                 locals[67];
locals[6] = ~((~(locals[52] & (~locals[23] ^ locals[6])) ^ locals[23] ^ locals[6]) & locals[105]) ^
                (~locals[52] & locals[67] ^ locals[52]) & locals[72] ^ (locals[52] ^ locals[89]) & locals[67] ^ locals[52] ^ locals[6];
locals[102] = (~(((locals[71] ^ locals[55]) & locals[13] ^ (locals[19] ^ locals[9]) & locals[55]) & locals[56]) ^ locals[102] & locals[9])
               & locals[42] ^ ~(locals[44] << 0x10 & locals[56] & locals[9]) & locals[95];
locals[20] = ~locals[6];
locals[71] = ((((locals[20] ^ locals[82]) & locals[107] ^ locals[20] & locals[82]) & locals[81] ^
                   (~(~locals[82] & locals[6]) ^ locals[82]) & locals[107]) & locals[10] ^ locals[81] ^ locals[82]) & locals[104] ^
                 (~((~((~(~locals[107] & locals[10]) ^ locals[107]) & locals[6]) ^ locals[10]) & locals[82]) ^ locals[107]) & locals[81] ^
                 ~locals[107] & locals[82];
locals[93] = (locals[93] ^ locals[41]) & locals[59] ^ locals[93];
locals[19] = ~(~(locals[31] << 8) & locals[58] << 8) ^ locals[66] << 8;
locals[55] = ((locals[36] ^ locals[15] ^ locals[17] ^ locals[37]) & locals[83] ^ (locals[15] ^ locals[17] ^ locals[37]) & locals[36] ^
                  locals[15] ^ locals[17] ^ locals[37]) & locals[34] ^
                 ((~locals[17] ^ locals[37]) & locals[15] ^ locals[17] ^ locals[37]) & locals[36] ^ locals[17];
locals[44] = ~locals[97] ^ locals[28];
locals[67] = (~(locals[70] & locals[44]) ^ locals[44] & locals[53] ^ locals[97] ^ locals[28]) & locals[19] ^
                 (~locals[97] & locals[30] ^ locals[70] ^ locals[53]) & locals[28] ^ (locals[70] ^ locals[53] ^ locals[30]) & locals[97] ^
                 locals[70];
locals[27] = (~((locals[27] ^ locals[98]) & locals[22]) ^ (locals[86] ^ locals[98]) & locals[39] ^ (locals[22] ^ locals[27]) & locals[85]
                  ^ locals[27]) & locals[3] ^ (~(~locals[39] & locals[98]) ^ ~locals[27] & locals[85]) & locals[22] ^ locals[85] ^ locals[27];
locals[44] = ~locals[102] & locals[57];
locals[22] = (locals[102] & locals[69] ^ locals[44]) & 0x80000000 ^ 0x7fffffff;
locals[3] = (locals[53] ^ locals[30] ^ locals[97] ^ locals[28]) & locals[70];
locals[59] = ~(((locals[30] ^ locals[97] ^ locals[28]) & locals[53] ^ locals[3] ^ locals[30] ^ locals[97] ^ locals[28]) & locals[19]) ^
                 (~((~locals[30] ^ locals[28]) & locals[53]) ^ locals[30] ^ locals[28]) & locals[97] ^ locals[3] ^ locals[53] ^ locals[30];
locals[3] = (locals[20] ^ locals[107]) & locals[104];
locals[72] = ((~((~locals[10] ^ locals[104]) & locals[6]) ^ locals[10] ^ locals[104]) & locals[107] ^
                  (locals[20] & locals[10] ^ ~locals[3] ^ locals[6]) & locals[81]) & locals[82] ^
                 ~(((locals[81] ^ locals[107]) & locals[6] ^ locals[81] ^ locals[107]) & locals[10]) & locals[104] ^ locals[107];
locals[38] = (~((locals[38] ^ locals[18]) & locals[2]) ^ locals[18]) & locals[99] ^
                 ~((~(locals[18] & (~locals[99] ^ locals[2])) ^ locals[99] ^ locals[2]) & locals[21]) ^
                 (~(locals[38] & (~locals[99] ^ locals[2])) ^ locals[99] ^ locals[2]) & locals[68] ^ ~locals[18] & locals[2] ^ locals[38];
locals[28] = ~(((~locals[70] ^ locals[53]) & locals[19] ^ (locals[53] ^ locals[28]) & locals[97] ^ locals[70]) & locals[30]) ^
                 (~locals[19] & locals[70] ^ ~locals[28] & locals[97]) & locals[53] ^ locals[97] ^ locals[28];
locals[30] = ~locals[28];
locals[85] = ~(locals[59] & locals[58] & locals[30]) & locals[31] ^
                 ~(locals[67] & locals[66] & (locals[31] ^ locals[58]) & (locals[59] ^ locals[30])) ^ locals[59];
locals[37] = (~(locals[15] & locals[37]) ^ locals[34] & locals[83]) & locals[36] ^
                 ~(((~locals[36] ^ locals[37]) & locals[15] ^ locals[36] ^ locals[45]) & locals[17]) ^ locals[15] ^ locals[37];
locals[6] = ~locals[78];
  }
}
