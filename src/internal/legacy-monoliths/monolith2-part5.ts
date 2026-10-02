// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[15] = (locals[82] ^ locals[2]) << 4;
locals[79] = ~((((~((locals[54] ^ locals[12]) & locals[72]) ^ locals[79] ^ locals[54] & locals[12]) & locals[69] ^ locals[79] & locals[77]
                        ) & locals[45] ^ locals[54] ^ locals[72]) & locals[78]) ^
                 ((~(~(~locals[45] & locals[79]) & locals[54]) ^ locals[79]) & locals[69] ^ locals[79] & locals[54]) & locals[72] ^
                 (~(locals[54] & locals[12]) ^ locals[79]) & locals[69] ^ locals[79];
locals[99] = (~((locals[36] & locals[103]) >>> 0x1c) ^ ~(locals[103] >>> 0x1c) & locals[79] >>> 0x1c) & 0xf;
locals[55] = ~(~(locals[6] << 4) & locals[20] << 4) & locals[93] << 4;
locals[14] = (~((locals[6] & locals[20]) << 4) ^ locals[55]) & 0xfffffff0;
locals[78] = locals[102] << 4;
locals[12] = ~(locals[70] << 4) ^ locals[78];
locals[44] = ~(~(locals[82] << 4) & locals[44]) & locals[2] << 4 ^ locals[44];
locals[54] = (~((locals[31] & locals[70]) >>> 0x1c) ^ locals[102] >>> 0x1c & ~(locals[70] >>> 0x1c)) & 0xf;
locals[66] = (locals[79] ^ locals[36]) >>> 0x1c;
locals[100] = ~((~((~locals[13] ^ locals[41]) & locals[23]) ^ locals[13] ^ locals[41]) & locals[17]) ^
                  ~((locals[27] ^ locals[23] ^ ~locals[54]) & locals[41]) & locals[13] ^ locals[54];
locals[76] = (locals[59] ^ locals[81] & locals[56]) << 4;
locals[77] = ~((locals[36] & locals[79]) >>> 0x1c) & 0xf;
locals[18] = ~locals[82];
locals[85] = (~((locals[70] & locals[102]) << 4) & locals[31] << 4 ^ ~locals[78]) & 0xfffffff0;
locals[61] = ~(locals[81] << 4) & locals[56] << 4 ^ locals[59] << 4 ^ 0xf;
locals[29] = ~locals[61];
locals[43] = (~(locals[82] & locals[29]) ^ locals[61]) & locals[76];
locals[96] = ~((~((~((~(locals[61] & (locals[101] ^ locals[18])) ^ locals[82] ^ locals[101]) & locals[76]) ^ locals[101] & locals[29]
                          ^ locals[82]) & locals[2]) ^ (~(locals[76] & locals[29]) ^ locals[61]) & locals[101] ^ locals[61] ^ locals[82]) &
                   locals[25]) ^ (locals[61] ^ locals[43]) & locals[2] ^ locals[61] ^ locals[82];
locals[21] = ~((locals[6] ^ locals[93]) << 4) & 0xfffffff0;
locals[80] = (~((locals[42] & ~locals[3] ^ locals[83]) & locals[9]) ^ locals[3]) & locals[60] ^
                 ~((~(locals[60] & ~locals[9]) ^ locals[9]) & locals[38]) & locals[83] ^ locals[9] & ~locals[3];
locals[62] = (~((locals[103] & locals[36]) << 4) ^ locals[79] << 4 & ~(locals[103] << 4)) & 0xfffffff0;
locals[104] = (~((locals[13] ^ locals[23]) & locals[54]) ^ locals[13] ^ locals[23]) & locals[41] ^
                  (locals[23] & (locals[54] ^ locals[41]) ^ locals[54] ^ locals[41]) & locals[17] ^
                  ~(locals[27] & (locals[54] ^ locals[41])) & locals[13];
locals[97] = ~(locals[31] << 4) & locals[78] ^ locals[70] << 4 ^ 0xf;
locals[55] = locals[55] ^ locals[20] << 4;
locals[105] = (~((~locals[26] ^ locals[24]) & locals[10] >>> 0x1c) ^ locals[26] & locals[22] ^ locals[24]) & locals[39] >>> 0x1c ^
                  ~((locals[44] ^ locals[15]) & locals[24]) & locals[26] ^ locals[44];
locals[106] = ~locals[85];
locals[45] = ~(((locals[98] ^ locals[106]) & locals[28] ^ (locals[97] ^ locals[98]) & locals[85] ^ locals[97]) & locals[52]) ^
                 ((locals[85] ^ locals[52]) & locals[97] ^ locals[85] ^ locals[52]) & locals[12] ^ ~(~locals[28] & locals[85]) & locals[98] ^
                 locals[97];
locals[71] = (~((locals[66] ^ locals[95]) & locals[99]) ^ locals[66] ^ locals[95]) & locals[53] ^
                 (locals[66] & (locals[99] ^ locals[53]) ^ locals[99] ^ locals[53]) & locals[77] ^
                 locals[35] & (locals[99] ^ locals[53]) & locals[95] ^ locals[66];
locals[86] = (locals[52] ^ locals[98]) & locals[28];
locals[69] = ~((~((locals[85] ^ locals[12] ^ locals[52]) & locals[98]) ^ locals[52] ^ locals[86]) & locals[97]) ^
                 (~(locals[28] & ~locals[52]) ^ locals[85] ^ locals[12]) & locals[98] ^ locals[85] ^ locals[52];
locals[58] = (locals[55] & locals[14] ^ 8) & locals[21] ^ locals[55];
locals[78] = ~(((locals[44] ^ locals[26]) & (locals[24] ^ locals[10] >>> 0x1c) ^ locals[44] ^ locals[26]) & locals[39] >>> 0x1c) ^
                 ~locals[44] & locals[15] & locals[26] ^ locals[44] ^ locals[24];
locals[72] = ((locals[35] ^ locals[53]) & (locals[66] ^ locals[99]) ^ locals[35] ^ locals[53]) & locals[95] ^
                 (~(~locals[99] & locals[66]) ^ locals[99]) & locals[77] ^ locals[99] ^ locals[53];
locals[22] = (locals[25] ^ locals[18]) & locals[61];
locals[22] = ~((~((~((~locals[22] ^ locals[82] ^ locals[25]) & locals[2]) ^ locals[82] ^ locals[22] ^ locals[25]) & locals[76]) ^
                    (~((~(locals[82] & ~locals[2]) ^ locals[2]) & locals[61]) ^ locals[2]) & locals[25] ^
                    (locals[82] ^ locals[29]) & locals[2] ^ locals[61] ^ locals[82]) & locals[101]) ^
                 ((~locals[43] ^ locals[82]) & locals[2] ^ locals[61] ^ locals[82]) & locals[25] ^ ~(locals[2] & locals[29]) & locals[82] ^
                 locals[61];
locals[12] = (locals[52] ^ locals[98] ^ locals[106]) & locals[12];
locals[52] = ~(((locals[28] ^ locals[98] ^ locals[106]) & locals[52] ^ (locals[85] ^ locals[28]) & locals[98] ^ locals[12]) & locals[97])
                 ^ (locals[98] & ~locals[52] ^ ~locals[86]) & locals[85] ^ locals[12] ^ locals[52];
locals[23] = (locals[17] ^ locals[41]) & locals[23];
locals[41] = (locals[27] & ~locals[54] ^ locals[23] ^ locals[17] ^ locals[41]) & locals[13] ^
                 (~locals[23] ^ locals[17] ^ locals[41]) & locals[54] ^ locals[41];
locals[43] = ((locals[55] ^ 8) & locals[14] ^ 0xfffffff7) & locals[21] ^ (locals[14] ^ 8) & locals[55];
locals[23] = locals[55] ^ locals[21] ^ 0xfffffff7;
locals[13] = ~locals[23];
locals[17] = (locals[13] ^ locals[43]) & locals[38];
locals[85] = ~((~((~((~((locals[13] ^ locals[43]) & locals[42]) ^ locals[23] ^ locals[43]) & locals[38]) ^ locals[23] ^ locals[43]) &
                      locals[60]) ^ locals[17] ^ locals[23] ^ locals[43]) & locals[58]) ^
                 (~(~(~locals[42] & locals[38]) & locals[60]) ^ locals[38]) & locals[23] & locals[43] ^
                 (locals[13] & locals[42] ^ locals[23]) & locals[38] & locals[60] ^ locals[38] ^ locals[23];
locals[55] = ~locals[37];
locals[27] = ~locals[41];
locals[14] = (~(locals[27] & locals[40]) ^ locals[41]) & locals[73];
locals[14] = ~((~((((locals[37] ^ locals[41]) & locals[73] ^ locals[55] & locals[41]) & locals[40] ^
                       (~(locals[27] & locals[73]) ^ locals[41]) & locals[37]) & locals[100]) ^ (locals[14] ^ locals[41]) & locals[37] ^
                    locals[41]) & locals[104]) ^ ((~locals[14] ^ locals[41]) & locals[100] ^ locals[41]) & locals[37];
locals[12] = locals[38] & (locals[83] ^ locals[9]);
locals[21] = (locals[83] ^ locals[12] ^ locals[9]) & locals[3];
locals[12] = (~(locals[42] & (locals[3] ^ locals[9])) & locals[83] ^ ~locals[21] ^ locals[12] ^ locals[9]) & locals[60] ^ locals[83] ^
                 locals[21] ^ locals[12];
locals[28] = (locals[84] ^ locals[12]) >>> 0x18;
locals[29] = (~((~((locals[55] ^ locals[73]) & locals[41]) ^ locals[37] ^ locals[73]) & locals[40]) ^
                  (locals[27] & locals[73] ^ locals[41]) & locals[37] ^ locals[41]) & locals[104] ^ locals[55] & locals[41] ^ locals[37];
locals[55] = locals[104] & locals[55];
locals[40] = (((~((~locals[104] ^ locals[37]) & locals[41]) ^ locals[55] ^ locals[37]) & locals[100] ^
                   locals[104] & locals[27] & locals[37]) & locals[73] ^
                  (~((~locals[55] ^ locals[37]) & locals[41]) ^ locals[55] ^ locals[37]) & locals[100]) & locals[40] ^
                 (((~(~locals[100] & locals[73]) ^ locals[100]) & locals[41] ^ locals[73]) & locals[37] ^ locals[41]) & locals[104] ^
                 locals[27] & locals[37];
locals[97] = ~(~(locals[80] >>> 0x18) & locals[84] >>> 0x18) ^ locals[12] >>> 0x18;
locals[87] = locals[80] ^ locals[84];
locals[21] = ~(locals[87] << 8) & locals[12] << 8;
locals[26] = ~((((locals[94] & locals[57] ^ locals[10]) & locals[39]) >>> 0x1c ^ (locals[15] ^ locals[24]) & locals[26] ^ locals[24]) &
                   locals[44]) ^ (~locals[15] & locals[26] ^ (locals[10] & locals[39]) >>> 0x1c) & locals[24] ^ locals[26];
locals[3] = ~(~(locals[29] >>> 0x18) & locals[40] >>> 0x18);
locals[44] = ~locals[38];
locals[27] = ~(((~(locals[44] & locals[43]) ^ locals[38]) & locals[23] ^ ~((~locals[17] ^ locals[23] ^ locals[43]) & locals[58]) ^
                    locals[38]) & locals[42]) & locals[60] ^ locals[23];
locals[55] = ~locals[26];
locals[98] = ~((locals[40] ^ locals[29]) >>> 0x18) & locals[14] >>> 0x18 ^ 0xffffff00;
locals[54] = (((~(locals[18] & locals[78]) ^ locals[82]) & locals[26] ^
                   (~((locals[55] ^ locals[78]) & locals[82]) ^ locals[26]) & locals[105] ^ locals[82] ^ locals[78]) & locals[101] ^
                  (~(locals[105] & locals[18]) ^ locals[82]) & locals[78] ^ locals[105]) & locals[2] ^
                 ~(~locals[101] & locals[78]) & locals[105] ^ locals[101];
locals[99] = ~(((locals[77] ^ locals[99] ^ locals[95]) & locals[66] ^ locals[77] ^ locals[99] ^ locals[95]) & locals[53]) ^
                 (locals[66] ^ locals[53]) & locals[35] & locals[95] ^ locals[66] ^ locals[99];
locals[104] = ~((~((locals[74] ^ locals[94]) & locals[57] & (locals[99] ^ locals[72])) ^
                     locals[74] & locals[94] & (locals[99] ^ locals[72]) ^ locals[99] ^ locals[72]) & locals[71]) ^ ~locals[72] & locals[99] ^
                  locals[72];
locals[15] = (locals[80] ^ locals[12]) << 8;
locals[66] = locals[55] & locals[82];
locals[77] = (((~(locals[101] & (locals[76] ^ locals[25])) ^ locals[25]) & locals[82] ^ ~locals[101] & locals[25] ^ locals[101]) &
                        locals[2] ^ (~(locals[82] & (locals[76] ^ locals[25])) ^ locals[25]) & locals[101] ^ locals[25]) & locals[61] ^
                 ((~(locals[76] & ~locals[2]) ^ locals[2]) & locals[101] ^ locals[25] ^ locals[2]) & locals[82] ^ locals[25] ^ locals[2];
locals[106] = (~((~((~((locals[101] ^ locals[18]) & locals[26]) ^ locals[82]) & locals[2]) ^ locals[101] & locals[26]) & locals[78]) ^
                   (locals[26] ^ locals[66]) & locals[2]) & locals[105] ^
                  ((locals[101] ^ locals[26] ^ ~locals[66]) & locals[78] ^ locals[101] ^ locals[26] ^ locals[66]) & locals[2] ^ locals[101] ^
                  locals[78];
locals[38] = ((((locals[44] ^ locals[42]) & locals[23] ^ locals[42]) & locals[58] ^ locals[44] & locals[23]) & locals[43] ^
                  (~(locals[13] & locals[58]) ^ locals[23]) & locals[42] ^ locals[38] ^ locals[23]) & locals[60] ^
                 ((~(locals[44] & locals[58]) ^ locals[38]) & locals[43] ^ locals[38]) & locals[23] ^ locals[38];
locals[35] = ~locals[96];
locals[17] = (~(locals[59] & locals[35]) ^ locals[96]) & locals[77];
locals[13] = locals[80] & locals[84] & locals[12];
locals[39] = ~locals[59];
locals[44] = ~(((locals[96] ^ locals[56]) & locals[59] ^ (locals[59] ^ locals[56]) & locals[81] ^ locals[77] & (locals[59] ^ locals[35]) ^
                    locals[96]) & locals[22]) ^ (locals[96] ^ locals[81] & locals[56]) & locals[39] ^ locals[17];
locals[9] = locals[13] << 8;
locals[76] = ~locals[9];
locals[18] = locals[77] & locals[35];
locals[23] = ((~((~((locals[56] ^ locals[35]) & locals[22]) ^ locals[56] & locals[35] ^ locals[96]) & locals[77]) ^
                   (~(locals[30] & locals[22]) ^ locals[56]) & locals[96] ^ locals[56] ^ locals[22]) & locals[59] ^
                  ~(locals[96] & locals[77]) & locals[56] & locals[22]) & locals[81] ^
                 ~((~((~locals[18] ^ locals[96]) & locals[22]) ^ locals[96] ^ locals[18]) & locals[56]) & locals[59] ^ locals[22];
locals[30] = ~(~((locals[84] & locals[80]) >>> 0x18) & locals[12] >>> 0x18) ^ locals[80] >>> 0x18;
locals[37] = ~(locals[76] & ~locals[15]) ^ locals[15];
locals[9] = (~((~((locals[87] & locals[76] ^ locals[80]) & locals[21]) ^ locals[84]) & locals[15]) ^
                 ~(locals[21] & locals[9]) & locals[80]) & locals[12] ^ (locals[21] & locals[37] ^ locals[15]) & locals[80];
locals[35] = (((locals[56] & (locals[59] ^ locals[35]) ^ locals[96] & locals[59]) & locals[81] ^ ~(locals[96] & locals[56]) & locals[59] ^
                   locals[96]) & locals[77] ^ (locals[81] & locals[56] & locals[39] ^ locals[59]) & locals[96]) & locals[22] ^
                 ((locals[96] & locals[39] ^ ~locals[17]) & locals[56] ^ locals[59]) & locals[81] ^
                 (locals[96] ^ locals[56] ^ locals[18]) & locals[59];
locals[42] = ((~((~locals[21] & locals[15] ^ locals[21]) & locals[84]) ^ locals[15]) & locals[12] ^
                  ((locals[84] ^ locals[15]) & locals[12] ^ locals[15]) & locals[76] & locals[21]) & locals[80] ^
                 (locals[84] & locals[21] & locals[37] ^ locals[15]) & locals[12] ^ locals[15];
locals[37] = ~(locals[40] << 8) & locals[14] << 8 ^ locals[29] << 8 ^ 0xff;
locals[17] = ~((locals[40] ^ locals[29]) << 8) & locals[14] << 8 ^ locals[40] << 8;
locals[56] = (~(((locals[80] ^ locals[12] ^ locals[13]) << 8 & locals[21] ^ locals[15]) & locals[84]) & locals[80] ^ locals[15]) &
               locals[12] ^ locals[80] & ~locals[15];
locals[15] = (locals[79] & locals[36]) << 4 & ~(locals[103] << 4);
locals[39] = ~(locals[40] >>> 0x18) ^ locals[29] >>> 0x18;
locals[78] = (~((~((locals[55] ^ locals[78]) & locals[105]) ^ ~locals[78] & locals[26]) & locals[82] & locals[2]) ^
                  (~((locals[55] & locals[2] ^ locals[26]) & locals[78]) ^ locals[26]) & locals[105] ^ locals[55] & locals[78] ^ locals[2] ^
                  locals[26]) & locals[101] ^ (~((locals[26] ^ ~locals[66]) & locals[2]) & locals[78] ^ locals[2]) & locals[105] ^ locals[2] ^
                 locals[78];
locals[2] = (locals[78] & locals[54] ^ locals[106]) << 8;
locals[13] = (locals[42] ^ locals[9]) << 0x10;
locals[22] = ~locals[52];
locals[66] = ~((((~((locals[31] ^ locals[102]) & locals[70]) ^ locals[102]) & locals[52] ^ ~locals[31] & locals[70]) & locals[69] ^
                    (~(locals[31] & locals[22]) ^ locals[52]) & locals[70]) & locals[45]) ^
                 ((~(locals[22] & locals[69]) ^ locals[52]) & locals[31] ^ (~locals[102] ^ locals[52]) & locals[69] ^ locals[102] ^ locals[52]
                 ) & locals[70] ^ locals[102];
locals[76] = ~(~locals[35] & locals[23]) & locals[44] ^ locals[35];
locals[25] = locals[22] ^ locals[69];
locals[58] = ~((~(locals[70] & locals[25]) ^ locals[102] & locals[25] ^ locals[52] ^ locals[69]) & locals[45]) ^
                 (~(locals[45] & locals[25]) ^ ~locals[69] & locals[52]) & locals[70] & locals[31] & locals[102] ^
                 ((locals[102] ^ ~locals[70]) & locals[52] ^ locals[70] ^ locals[102]) & locals[69] ^ (locals[70] ^ locals[52]) & locals[102]
                 ^ ~locals[70] & locals[52] ^ locals[70];
  }
}
