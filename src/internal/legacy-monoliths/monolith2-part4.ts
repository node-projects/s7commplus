// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[55] = ~((~((locals[53] ^ locals[55]) & locals[38]) & locals[98] ^ locals[53] ^ locals[55] ^ locals[38]) & locals[83]) ^
                 (~locals[53] ^ locals[55] ^ locals[38]) & locals[98] ^ locals[53] ^ locals[55];
locals[37] = locals[80] & ~locals[23];
locals[37] = ((locals[37] ^ locals[44]) & locals[70] ^ ~(locals[23] & locals[15]) & locals[99] ^ locals[23]) & locals[61] ^
                 ((locals[15] & locals[70] ^ locals[60] ^ locals[80]) & locals[23] ^ locals[80]) & locals[99] ^ locals[23] ^ locals[37];
locals[15] = ~locals[81] ^ locals[93];
locals[44] = (~locals[12] & locals[54] ^ locals[81] & locals[10]) & locals[93] ^
                 ((~locals[93] ^ locals[54]) & locals[12] ^ locals[15] & locals[10] ^ locals[54]) & locals[29] ^ locals[81] ^ locals[12];
locals[70] = (~(locals[15] & locals[12]) ^ locals[81] ^ locals[93]) & (locals[10] ^ locals[54]) ^
                 ~((~((locals[15] ^ locals[54]) & locals[12]) ^ locals[15] & locals[10] ^ locals[54]) & locals[29]) ^ locals[93];
locals[82] = ((~locals[96] ^ locals[66]) & locals[22] ^ locals[96] ^ locals[66]) & locals[19] ^ ~((locals[19] ^ locals[22]) & locals[34])
                                                                          ^ locals[66];
locals[15] = (~locals[6] ^ locals[74]) & locals[20];
locals[74] = (~((~locals[15] ^ locals[6] ^ locals[74]) & locals[68]) ^ locals[15] ^ locals[6] ^ locals[74]) & locals[58] ^
                 ~(locals[71] & locals[20]) & locals[68] ^ locals[74];
locals[100] = ~locals[42] & locals[56];
locals[6] = ((locals[42] ^ locals[56] ^ locals[55] ^ locals[85]) & locals[76] ^ locals[100] ^ locals[42] ^ locals[85]) & locals[24] ^
                (locals[42] & locals[56] ^ locals[55]) & locals[76];
locals[71] = ~(~(~(locals[98] << 2) & locals[38] << 2) & locals[83] << 2) ^ locals[38] << 2;
locals[15] = ~locals[26];
locals[30] = (~(((~((~locals[59] ^ locals[30]) & locals[26]) ^ locals[30]) & locals[3] ^ locals[15] & locals[30] ^ locals[26]) &
                    locals[27]) ^ locals[59] & locals[26] ^ locals[3]) & locals[39] ^
                 (~(~(locals[59] & locals[3]) & locals[27]) ^ locals[59] ^ locals[3]) & locals[26] ^ locals[3] ^ locals[27];
locals[23] = (locals[60] ^ locals[80]) & locals[23];
locals[40] = ((~locals[40] ^ locals[80]) & locals[99] ^ locals[80] ^ locals[23]) & locals[61] ^ (~locals[23] ^ locals[80]) & locals[99] ^
                 locals[80] ^ locals[40];
locals[61] = ((~locals[22] ^ locals[18]) & locals[19] ^ locals[34] & (locals[19] ^ locals[22]) ^ locals[18]) & locals[66] ^
                 ~((locals[19] ^ locals[66]) & locals[18]) & locals[96] ^ (locals[34] & ~locals[22] ^ locals[22]) & locals[19];
locals[39] = locals[94] ^ locals[57];
locals[29] = ((locals[93] ^ locals[12]) & locals[10] ^ (locals[29] ^ locals[54]) & locals[12] ^ locals[93] ^ locals[29] ^ locals[54]) &
               locals[81] ^ (~locals[93] & locals[10] ^ locals[93]) & locals[12] ^ locals[93] ^ locals[29];
locals[99] = ((~(~locals[24] & locals[42] & locals[56]) ^ locals[24]) & locals[55] ^ locals[42] ^ locals[56]) & locals[76] ^
                 ~(((~locals[100] ^ locals[42]) & locals[76] ^ locals[100] ^ locals[42]) & locals[24] & locals[85]) ^ ~locals[24] & locals[55]
                 ^ locals[100] ^ locals[42];
locals[59] = ~locals[77];
locals[12] = (~((locals[59] ^ locals[30]) & locals[25]) ^ locals[77] ^ locals[30]) & locals[31];
locals[67] = ~locals[25] & locals[77];
locals[21] = ~locals[67] ^ locals[25];
locals[10] = locals[21] & locals[31];
locals[20] = ~locals[25] & locals[31];
locals[67] = (~locals[10] ^ locals[67] ^ locals[25]) & locals[30];
locals[68] = (locals[77] ^ locals[31]) & locals[25];
locals[81] = (((~(locals[59] & locals[30]) ^ locals[77]) & locals[25] ^ locals[12] ^ locals[77] ^ locals[30]) & locals[2] ^
                  locals[59] & locals[25] ^ locals[67] ^ locals[10]) & locals[36] ^ (~locals[20] ^ locals[25]) & locals[77] ^
                 (locals[59] & locals[25] ^ locals[67] ^ locals[10]) & locals[2] ^ (~locals[68] ^ locals[31]) & locals[30];
locals[67] = (locals[74] ^ locals[94]) & locals[57];
locals[10] = locals[74] & locals[94] ^ locals[67];
locals[53] = ~(~(locals[94] << 4) & locals[74] << 4);
locals[95] = locals[57] << 4 ^ locals[53];
locals[21] = ~((((locals[20] ^ locals[25]) & locals[77] ^ (locals[68] ^ locals[31]) & locals[30]) & locals[2] ^
                    locals[21] & locals[30] & locals[31]) & locals[36]) ^ ~(locals[21] & locals[2] & locals[31]) & locals[30] ^ locals[77];
locals[41] = ~(~(locals[37] << 4) & locals[73] << 4) ^ locals[40] << 4;
locals[31] = (locals[35] ^ locals[14]) << 2;
locals[68] = ~(locals[40] >>> 0x1c) & locals[73] >>> 0x1c ^ locals[37] >>> 0x1c;
locals[58] = ~((locals[38] & locals[98]) << 2) & locals[83] << 2 ^ locals[98] << 2 ^ 3;
locals[52] = ~locals[52];
locals[54] = (locals[52] ^ locals[17] ^ locals[13]) & locals[78] ^ (locals[31] ^ locals[13]) & locals[43] ^ locals[13];
locals[20] = (~((((locals[55] ^ locals[85]) & locals[42] ^ locals[55]) & locals[56] ^ ~locals[42] & locals[55] ^ locals[85]) & locals[76])
                  ^ (locals[100] ^ locals[42]) & locals[55] ^ locals[85]) & locals[24] ^
                 (~((~locals[100] ^ locals[42]) & locals[55]) ^ locals[42] ^ locals[56]) & locals[76] ^
                 (~(~locals[55] & locals[42]) ^ locals[55]) & locals[56] ^ ~locals[55] & locals[42];
locals[23] = (locals[37] & locals[73] ^ locals[40]) << 4;
locals[14] = ~((~locals[19] ^ locals[66]) & locals[22] & locals[34]) ^ ~((locals[22] ^ locals[18]) & locals[66]) & locals[19] ^
                 ((~locals[19] ^ locals[66]) & locals[18] ^ locals[19] ^ locals[66]) & locals[96];
locals[53] = locals[39] << 4 ^ locals[53];
locals[19] = ~(locals[73] >>> 0x1c) & locals[37] >>> 0x1c ^ locals[40] >>> 0x1c;
locals[34] = (locals[40] & locals[73] ^ locals[37]) >>> 0x1c;
locals[22] = (locals[94] & locals[57]) >>> 0x1c;
locals[24] = ~locals[22];
locals[35] = (locals[94] & locals[57] ^ locals[74]) << 4;
locals[66] = ~locals[99];
locals[93] = ~(locals[6] & locals[66]) & locals[20] ^ locals[6];
locals[76] = locals[14] ^ locals[82];
locals[78] = ~((locals[13] & locals[78] ^ locals[52] ^ locals[17]) & locals[43]) ^ (locals[31] ^ locals[78]) & locals[13] ^ locals[78];
locals[101] = (~(((~(locals[26] & locals[76]) ^ locals[14]) & locals[61] ^ ~locals[82] & locals[26]) & locals[27]) ^ locals[61] ^
                   locals[26]) & locals[3] ^
                  ((~(locals[15] & locals[14]) ^ locals[26]) & locals[27] ^ locals[15] & locals[82] ^ locals[26]) & locals[61] ^ locals[82] ^
                  locals[26];
locals[31] = (~locals[97] ^ locals[28]) & locals[62];
locals[20] = ~(~locals[20] & locals[99]) & locals[6] ^ locals[20];
locals[102] = (~((~locals[31] ^ locals[97]) & locals[44]) ^ locals[31]) & locals[70] ^ locals[97] & ~locals[44] ^ locals[44];
locals[17] = ~(~(locals[73] << 4) & locals[40] << 4) ^ locals[37] << 4;
locals[42] = (~((~((~((locals[83] ^ locals[38]) & locals[71]) ^ locals[38]) & locals[58]) ^ locals[84] & locals[71] ^ locals[38]) &
                    locals[9]) ^ (~(~locals[83] & locals[71]) ^ locals[38]) & locals[58] ^ locals[71]) & locals[98] ^
                 ((~locals[9] & locals[83] ^ locals[9]) & locals[71] ^ locals[38]) & locals[58] ^ locals[71] ^ locals[38];
locals[18] = ~locals[71];
locals[52] = ~(locals[18] & locals[98]) ^ locals[71];
locals[13] = locals[71] ^ ~locals[58];
locals[60] = ((~((~(locals[13] & locals[98]) ^ locals[58] ^ locals[71]) & locals[9]) ^ locals[58] & locals[52] ^ locals[98]) & locals[38]
                  ^ (~(~locals[58] & locals[98]) ^ locals[58]) & locals[71]) & locals[83] ^
                 (~((locals[58] & locals[84] ^ locals[9] ^ locals[38]) & locals[98]) ^ (locals[58] ^ locals[9]) & locals[38] ^ locals[58]) &
                 locals[71] ^ ((locals[38] ^ locals[98]) & locals[58] ^ locals[38] ^ locals[98]) & locals[9] ^
                 (locals[84] ^ locals[98]) & locals[58] ^ locals[38];
locals[31] = locals[29] & ~locals[44];
locals[31] = ~((((~locals[29] ^ locals[44]) & locals[70] ^ locals[31]) & locals[28] & locals[62] ^
                    (~(~locals[62] & locals[44]) & locals[29] ^ locals[44]) & locals[70] ^ locals[44] ^ locals[31]) & locals[97]) ^
                 (~(~locals[28] & locals[62] & locals[29] & locals[44]) ^ locals[44]) & locals[70];
locals[6] = locals[6] ^ locals[66];
locals[25] = (~((locals[2] ^ locals[25]) & locals[77]) ^ locals[2] ^ locals[25]) & locals[30] ^
                 ~((~((locals[59] ^ locals[30]) & locals[2]) ^ locals[59] & locals[30] ^ locals[77]) & locals[36]) ^
                 (~locals[2] ^ locals[25]) & locals[77] ^ locals[12] ^ locals[2] ^ locals[25];
locals[30] = ~locals[25] & locals[21] & locals[81];
locals[56] = ~locals[30];
locals[59] = locals[25] ^ locals[81];
locals[81] = ~locals[21] & locals[25] & locals[81];
locals[13] = locals[38] & locals[13];
locals[36] = (~locals[13] ^ locals[58] ^ locals[71]) & locals[98];
locals[38] = ((locals[52] & locals[83] ^ locals[71] ^ locals[98]) & locals[38] ^ (locals[18] ^ locals[83]) & locals[98] ^ locals[71] ^
                  locals[83]) & locals[58] ^
                 (~((~locals[36] ^ locals[58] ^ locals[71] ^ locals[13]) & locals[83]) ^ locals[58] ^ locals[71] ^ locals[36] ^ locals[13]) &
                 locals[9] ^ (~((locals[18] ^ locals[38]) & locals[98]) ^ locals[71] ^ locals[38]) & locals[83] ^
                 ~(locals[84] & locals[98]) & locals[71] ^ locals[38];
locals[66] = locals[14] & (locals[15] ^ locals[3]);
locals[2] = ((~(~locals[14] & locals[82]) ^ locals[14]) & locals[61] ^ (~(locals[61] & locals[76]) ^ locals[82]) & locals[3]) & locals[26]
                ^ (~((~(locals[82] & locals[66]) ^ locals[26] ^ locals[3]) & locals[61]) ^ locals[82] & (locals[15] ^ locals[3]) ^ locals[26]
                   ^ locals[3]) & locals[27] ^ locals[82] ^ locals[3];
locals[25] = ~(~(locals[59] << 4) & locals[56] << 4) ^ (locals[59] ^ locals[81]) << 4;
locals[9] = ~(((locals[38] ^ locals[42]) & locals[60]) << 4) & 0xfffffff0;
locals[15] = ~(locals[38] >>> 0x1c);
locals[98] = (~(locals[42] >>> 0x1c & locals[15]) & locals[60] >>> 0x1c ^ ~((locals[42] & locals[38]) >>> 0x1c)) & 0xf;
locals[52] = ~((locals[38] ^ locals[60]) >>> 0x1c) & 0xf;
locals[12] = ~locals[79];
locals[70] = ~(((~(locals[62] & (~locals[70] ^ locals[44])) ^ locals[70] ^ locals[44]) & locals[97] ^
                    (~(locals[28] & (~locals[70] ^ locals[44])) ^ locals[70] ^ locals[44]) & locals[62]) & locals[29]) ^ locals[97] ^
                 locals[70];
locals[18] = locals[54] & (locals[72] ^ locals[12]);
locals[96] = ~locals[18];
locals[36] = (locals[79] ^ locals[72] ^ locals[96]) & locals[69];
locals[36] = ~(((~((locals[45] ^ ~locals[54]) & locals[72]) ^ locals[54] ^ locals[45]) & locals[79] ^ locals[54] ^ locals[72] ^ locals[36]
                        ) & locals[78]) ^ (~(~locals[72] & locals[45]) & locals[54] ^ locals[72]) & locals[79] ^ locals[54] ^ locals[72] ^
                 locals[36];
locals[44] = locals[72] & ~locals[54];
locals[77] = ~locals[44] ^ locals[54];
locals[13] = (locals[70] ^ locals[31]) >>> 0x1c;
locals[103] = ((locals[45] & (locals[72] ^ locals[12]) ^ locals[79] ^ locals[72] ^ locals[96]) & locals[78] ^ locals[45] & locals[18]) &
               locals[69] ^ (locals[78] & locals[77] ^ locals[54] ^ locals[44]) & locals[79] ^ locals[78];
locals[28] = (~(locals[60] >>> 0x1c & locals[15]) & locals[42] >>> 0x1c ^ locals[15]) & 0xf;
locals[82] = ((~(locals[3] & locals[76]) ^ locals[14] & locals[82]) & locals[26] ^
                  ~((~((~locals[66] ^ locals[26] ^ locals[3]) & locals[82]) ^ locals[66] ^ locals[26] ^ locals[3]) & locals[27]) ^ locals[82]
                  ^ locals[3]) & locals[61] ^ ~(locals[82] & locals[26]) & locals[3] ^ locals[82];
locals[44] = locals[101] << 4;
locals[26] = ~(~locals[44] & locals[82] << 4) ^ (locals[2] ^ locals[101]) << 4;
locals[83] = ~((locals[38] & locals[60]) << 4 & ~(locals[42] << 4)) & 0xfffffff0;
locals[3] = (locals[38] ^ locals[60]) << 4;
locals[27] = ~((locals[102] & locals[31]) >>> 0x1c & ~(locals[70] >>> 0x1c));
locals[14] = ~(locals[38] & (locals[3] ^ locals[9])) ^ locals[3];
locals[84] = ((locals[3] & (locals[83] ^ locals[9]) ^ locals[83] ^ locals[9]) & locals[42] ^ (locals[9] ^ locals[14]) & locals[83] ^ locals[3]
               ) & locals[60] ^ locals[3] & ~locals[9] ^ locals[83] & locals[14];
  }
}
