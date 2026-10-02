// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[13] = ~(locals[99] << 0x10) ^ locals[76] << 0x10;
locals[30] = (~locals[26] & locals[84] ^ locals[10] ^ locals[24]) & locals[96] ^ (locals[10] ^ locals[24]) & locals[26] ^ locals[24] ^
                 locals[30];
locals[26] = (~((~locals[54] ^ locals[17]) & locals[98]) ^ locals[54] ^ locals[17]) & locals[52] ^
                 (~(~locals[54] & locals[66]) ^ locals[54]) & locals[20] ^ locals[66] ^ locals[54];
locals[77] = (~locals[36] ^ locals[58]) & locals[30];
locals[54] = (~((locals[98] ^ locals[20] ^ locals[54]) & locals[66]) ^ ~locals[20] & locals[54] ^ locals[98] ^ locals[20]) & locals[17] ^
                 ((locals[66] ^ locals[17]) & locals[98] ^ locals[66] ^ locals[17]) & locals[52] ^ ~(locals[20] & locals[66]) & locals[54];
locals[96] = ~locals[77] ^ locals[36] ^ locals[58];
locals[10] = ~locals[58];
locals[82] = (~(locals[96] & locals[74]) ^ locals[36] ^ locals[77] ^ locals[58]) & locals[85] ^
                 (locals[10] & locals[30] ^ locals[38] ^ locals[58]) & locals[74] ^ (~locals[38] ^ locals[58]) & locals[30] ^ locals[58];
locals[17] = (~locals[26] ^ locals[18]) & locals[68];
locals[24] = ~locals[68];
locals[77] = (~(locals[24] & locals[26]) ^ locals[68]) & locals[18];
locals[66] = locals[68] & (~locals[54] ^ locals[26]);
locals[20] = ((~((locals[71] ^ locals[24]) & locals[54]) ^ locals[68] ^ locals[71]) & locals[72] ^ ~(locals[68] & locals[54])) &
               locals[26] ^ (~((locals[17] ^ locals[26] ^ locals[18]) & locals[54]) ^ locals[77]) & locals[71];
locals[52] = (~locals[66] ^ locals[54] ^ locals[26]) & locals[18];
locals[84] = ((~((~locals[54] ^ locals[26]) & locals[18]) ^ locals[54] ^ locals[26]) & locals[71] ^ ~locals[52] ^ locals[66] ^ locals[54]
                  ^ locals[26]) & locals[72] ^ ((~locals[17] ^ locals[26] ^ locals[18]) & locals[54] ^ locals[68] ^ locals[77]) & locals[71] ^
                 locals[52] ^ locals[66] ^ locals[54];
locals[78] = ((locals[67] ^ 0xffffff7f) & locals[34] ^ locals[67]) & locals[100] ^ locals[34] ^ 0xffffff7f;
locals[34] = ~(locals[87] & locals[12]) ^ locals[80];
locals[27] = (locals[78] ^ locals[28]) & locals[21] ^ ~(locals[34] & locals[28]) & locals[78];
locals[66] = ~locals[39];
locals[52] = (~((~(((locals[6] ^ locals[39]) & locals[59] ^ locals[66] & locals[6] ^ locals[39]) & locals[53]) ^
                     (locals[66] & locals[6] ^ locals[39]) & locals[59] ^ locals[6] ^ locals[39]) & locals[94]) ^
                  ((~(locals[66] & locals[59]) ^ locals[39]) & locals[53] ^ locals[59]) & locals[6]) & locals[35] ^
                 (~((~((~(~locals[6] & locals[53]) ^ locals[6]) & locals[59]) ^ locals[53]) & locals[39]) ^ locals[6]) & locals[94] ^
                 locals[6];
locals[77] = (locals[85] & locals[96] ^ locals[10] & locals[30] ^ locals[58]) & locals[38] ^ (~locals[30] ^ locals[38]) & locals[74];
locals[30] = (~(((locals[36] ^ locals[58]) & (locals[30] ^ locals[74]) ^ locals[30] ^ locals[74]) & locals[85]) ^
                  locals[58] & (locals[30] ^ locals[74])) & locals[38] ^ locals[30];
locals[38] = ~((~locals[53] & locals[39] ^ locals[35] & (locals[66] ^ locals[53])) & locals[6]) & locals[94] ^ locals[35];
locals[66] = locals[59] & (locals[66] ^ locals[53]) ^ locals[39] ^ locals[53];
locals[59] = (locals[6] ^ locals[94]) & locals[59];
locals[74] = ~locals[69];
locals[98] = (~(locals[6] & locals[66]) ^ locals[94] & locals[66]) & locals[35] ^
                 ((locals[6] ^ locals[94] ^ locals[59]) & locals[53] ^ locals[6] ^ locals[94] ^ locals[59]) & locals[39] ^ locals[6] & locals[94];
locals[67] = (~((~((~(locals[102] & locals[74]) ^ locals[69]) & locals[57]) ^ locals[69]) & locals[77]) ^
                  ~((~locals[44] ^ locals[102]) & locals[69]) & locals[82] ^ locals[57]) & locals[30] ^
                 (~((locals[44] ^ locals[102]) & locals[82]) ^ locals[57]) & locals[69] ^ locals[57] ^ locals[82];
locals[54] = ~(((((locals[68] ^ locals[18]) & locals[26] ^ ~locals[18] & locals[68]) & locals[72] ^ locals[17] ^ locals[26] ^ locals[18])
                    & locals[54] ^ (~((~(locals[72] & ~locals[26]) ^ locals[26]) & locals[68]) ^ locals[26]) & locals[18] ^
                    (locals[68] ^ locals[26]) & locals[72]) & locals[71]) ^
                 (~((~(locals[72] & locals[24]) ^ locals[68]) & locals[18]) & locals[54] ^ locals[72] & locals[24]) & locals[26] ^ locals[68]
                 ^ locals[54];
locals[44] = locals[52] ^ ~locals[98];
locals[17] = locals[38] & locals[44] ^ locals[98];
locals[18] = locals[84] ^ locals[19];
locals[66] = ~((~(~((~(locals[84] & ~locals[52]) ^ locals[52]) & locals[38]) & locals[98]) ^ locals[84] & locals[20] & locals[17] ^
                    locals[38]) & locals[54]) ^ (~(~(locals[38] & locals[20] & ~locals[52]) & locals[98]) ^ locals[38]) & locals[84] ^
                 locals[98] ^ locals[38];
locals[12] = (locals[34] & locals[78] ^ locals[28]) & locals[21] ^ (locals[87] & locals[12] ^ locals[80] ^ locals[28]) & locals[78] ^
                 locals[28];
locals[97] = (~(((locals[41] ^ locals[70]) & (locals[79] ^ locals[40]) ^ locals[79] ^ locals[40]) & locals[83]) ^
                  locals[70] & (locals[79] ^ locals[40]) ^ locals[79] ^ locals[40]) & locals[13] ^
                 (locals[70] ^ locals[37] & locals[83]) & locals[40];
locals[35] = ~locals[14];
locals[39] = ~locals[62];
locals[6] = ((locals[62] ^ locals[35]) & locals[95] ^ locals[14] & locals[39]) & locals[23] ^ locals[95];
locals[96] = (locals[29] ^ locals[6]) & locals[45] ^ locals[29] & locals[6] ^ locals[95];
locals[78] = (locals[34] ^ locals[78]) & locals[28] ^ (~(locals[34] & locals[28]) ^ locals[78]) & locals[21] ^ locals[78];
locals[21] = ~((~((~((locals[98] & (locals[54] ^ locals[20]) ^ locals[54] ^ locals[20]) & locals[52]) ^ locals[54] ^ locals[20]) &
                      locals[38]) ^ (~locals[54] ^ locals[20]) & locals[98]) & locals[84]) ^
                 ~(locals[38] & locals[52] & ~locals[98]) & locals[54];
locals[68] = locals[62] & ~locals[23];
locals[6] = locals[14] & ~locals[23];
locals[35] = ~((~(((~((locals[23] ^ locals[35]) & locals[62]) ^ locals[23] & locals[35]) & locals[45] ^
                       (locals[23] ^ locals[68]) & locals[14] ^ locals[62]) & locals[95]) ^
                    (~(locals[45] & locals[39]) ^ locals[62]) & locals[14] & locals[23] ^ locals[45]) & locals[29]) ^
                 (((~locals[6] ^ locals[23]) & locals[62] ^ locals[23]) & locals[45] ^ locals[62] & locals[35]) & locals[95] ^ locals[45];
locals[34] = locals[13] ^ locals[40];
locals[26] = ((~(locals[102] & locals[82] & locals[2]) ^ (locals[82] ^ locals[74]) & locals[57] ^ locals[69] ^ locals[82]) & locals[77] ^
                  (locals[57] & locals[74] ^ locals[69]) & locals[82] ^ locals[57]) & locals[30] ^
                 (locals[82] & locals[74] ^ locals[69]) & locals[57] ^ locals[82];
locals[40] = ~((~(locals[37] & locals[83]) ^ locals[70]) & locals[79] & locals[40]) & locals[13] ^ locals[40];
locals[45] = ((((locals[14] ^ locals[23]) & locals[62] ^ locals[23] ^ locals[6]) & locals[45] ^ (locals[23] ^ locals[6]) & locals[62] ^
                   locals[14] ^ locals[23]) & locals[95] ^ (~((~locals[68] ^ locals[23]) & locals[45]) ^ locals[62]) & locals[14]) &
               locals[29] ^ (~((~(locals[95] & (~locals[68] ^ locals[23])) ^ locals[23] ^ locals[68]) & locals[45]) ^
                         locals[95] & locals[39] ^ locals[62]) & locals[14] ^ locals[95] ^ locals[45];
locals[69] = ~(((locals[82] & locals[2] ^ locals[57] ^ locals[69]) & locals[102] ^ (locals[69] ^ locals[82]) & locals[57] ^ locals[69] ^
                    locals[82]) & locals[77]) & locals[30] ^
                 (((locals[102] ^ locals[69]) & locals[30] ^ locals[102] ^ locals[69]) & locals[57] ^
                  (~(~locals[102] & locals[30]) ^ locals[102]) & locals[69]) & locals[82] ^ locals[69];
locals[95] = (locals[35] ^ locals[96]) & locals[45];
locals[13] = ((~locals[95] ^ locals[96]) & locals[98] ^ locals[35]) & locals[52] ^ (locals[35] ^ locals[96] ^ locals[95]) & locals[98] ^
                 locals[35];
locals[94] = (locals[54] & locals[20] & locals[17] ^ locals[98] ^ locals[38]) & locals[84] ^ (locals[98] ^ locals[38]) & locals[54];
locals[37] = ~locals[60];
locals[2] = ~((~((~((~locals[78] ^ locals[27]) & locals[60]) ^ locals[78] ^ locals[27]) & locals[12]) ^
                   (~(locals[78] & locals[37]) ^ locals[60]) & locals[27] ^ locals[60]) & locals[73]);
locals[74] = ~locals[27];
locals[14] = (~((~(locals[73] & ~locals[12]) ^ locals[12]) & locals[60]) & locals[27] ^ locals[12]) & locals[78] ^
                 ~(((~(locals[12] & locals[37]) ^ locals[60]) & locals[78] & locals[27] ^ locals[60] ^ locals[2]) & locals[93]) ^
                 ~locals[73] & locals[60] ^ locals[12] & locals[74] ^ locals[27];
locals[6] = locals[60] & locals[74];
locals[74] = (~(locals[78] & locals[74]) ^ locals[27]) & locals[12];
locals[62] = ~(((~((~locals[6] ^ locals[27]) & locals[78]) ^ locals[27] ^ locals[6]) & locals[12] ^ locals[27] ^ locals[6] ^ locals[2]) &
                   locals[93]) ^ (~((~locals[74] ^ locals[27]) & locals[73]) ^ locals[27] ^ locals[74]) & locals[60] ^ locals[73] ^ locals[27];
locals[68] = locals[77] ^ locals[82];
locals[74] = ~locals[96];
locals[6] = ~(((~((locals[77] ^ locals[82] ^ locals[96] & locals[68]) & locals[35]) ^ locals[96] & locals[68]) & locals[30] ^
                   (locals[35] & locals[74] ^ locals[96]) & locals[82] ^ locals[96]) & locals[45]) ^
                ((~locals[77] ^ locals[82]) & locals[30] ^ locals[82]) & locals[96] ^ locals[30];
locals[74] = ~((~((((locals[52] ^ locals[74]) & locals[38] ^ locals[96]) & locals[98] ^
                       (~(locals[52] & locals[74]) ^ locals[96]) & locals[38]) & locals[45]) ^ locals[96] & locals[17] ^ locals[98] ^
                    locals[52]) & locals[35]) ^
                 (~((~(locals[38] & locals[52] & ~locals[45]) ^ locals[45]) & locals[96]) ^ locals[52]) & locals[98] ^ locals[52];
locals[37] = ~(((locals[12] ^ locals[37]) & locals[27] ^ (locals[12] ^ locals[27]) & locals[78] ^ locals[12] ^ locals[93] & locals[37]) &
                   locals[73]) ^ (locals[78] & ~locals[12] ^ ~(locals[93] & locals[37]) ^ locals[60]) & locals[27];
locals[53] = ((~(locals[30] & ~locals[45]) ^ locals[45]) & locals[82] ^ locals[45] ^ locals[30]) & locals[96] ^
                 ~(~(locals[35] & locals[77]) & locals[30]) & locals[45];
locals[44] = locals[45] & locals[44];
locals[78] = ((~locals[44] ^ locals[98] ^ locals[52]) & locals[96] ^ locals[35] & locals[44]) & locals[38] ^
                 ~(locals[52] & (locals[96] ^ locals[95])) & locals[98] ^ locals[35];
locals[72] = ~locals[37] ^ locals[62];
locals[62] = ~locals[62];
locals[23] = locals[14] & locals[62];
locals[79] = ~locals[23];
locals[62] = locals[37] & locals[14] & locals[62];
locals[44] = locals[72] >>> 0x10;
locals[14] = ~(~(~(locals[79] >>> 0x10) & locals[44]) & locals[62] >>> 0x10) ^ locals[44];
locals[37] = locals[30] & locals[68] ^ locals[82];
locals[12] = ~(locals[45] & locals[35] & locals[37]) & locals[96] ^ locals[30];
locals[71] = locals[40] & ~locals[97];
locals[39] = (~((~locals[34] ^ locals[97]) & locals[99]) ^ (~locals[34] ^ locals[97]) & locals[76] ^ locals[34] ^ locals[97]) & locals[81]
                 ^ (locals[40] ^ locals[76]) & locals[97] ^ (locals[71] ^ locals[76]) & locals[34] ^ locals[40] ^ locals[76];
locals[60] = ~(locals[62] >>> 0x10) & locals[44] ^ locals[79] >>> 0x10;
locals[2] = (~locals[99] ^ locals[76]) & locals[97];
locals[71] = ~locals[71];
locals[70] = ~locals[2] ^ locals[99] ^ locals[76];
locals[17] = ~locals[78];
locals[24] = ~((~((~(locals[34] & locals[70]) ^ locals[2] ^ locals[99] ^ locals[76]) & locals[40]) ^ locals[99] ^ locals[76]) & locals[81]
                        ) ^ ((~(~locals[97] & locals[76]) ^ locals[97]) & locals[40] ^ locals[97]) & locals[34] ^ locals[71] & locals[76] ^
                 locals[97];
locals[38] = ~locals[26];
locals[41] = (~((~(locals[67] & locals[38]) ^ locals[26]) & locals[69] & locals[78]) ^ locals[26] ^ locals[78]) & locals[74] ^
                 ((~(locals[69] & locals[67] & locals[17]) ^ locals[78]) & locals[13] ^ locals[78]) & locals[26];
locals[52] = locals[67] ^ locals[38];
locals[44] = ~(locals[69] & 0x80000000) ^ locals[67] & 0x80000000;
locals[98] = ((locals[69] & locals[38] ^ locals[26]) & locals[67] ^ locals[26]) & 0x80000000;
locals[73] = (~(((~(locals[52] & locals[78]) ^ locals[26] ^ locals[67]) & locals[69] ^ locals[26] & locals[17]) & locals[13]) ^ locals[26]
               ^ locals[78]) & locals[74] ^ locals[38] & locals[78] ^ locals[26];
locals[38] = (locals[26] & locals[67] ^ locals[69]) & 0x80000000;
locals[57] = (locals[79] ^ locals[72]) >>> 0x10;
locals[93] = (locals[79] ^ locals[72]) << 0x10;
locals[26] = ~(((~((~(locals[74] & locals[52]) ^ locals[26] ^ locals[67]) & locals[78]) ^ locals[26] ^ locals[67] ^
                     locals[74] & locals[52]) & locals[69] ^ (~(~locals[74] & locals[78]) ^ locals[74]) & locals[26]) & locals[13]) ^
                 ~((locals[69] & locals[52] ^ locals[26]) & locals[78]) & locals[74] ^ locals[26];
locals[59] = (~(~locals[41] & locals[26]) & locals[73] ^ locals[41]) & 0x80000000;
locals[61] = (~((~(~locals[55] & locals[84]) ^ locals[55]) & locals[31]) ^ locals[84]) & locals[54] & locals[19] ^
                 ~locals[19] & locals[84] & locals[20] & locals[55] & locals[31];
locals[52] = (~locals[36] ^ locals[58]) & locals[60];
locals[27] = (locals[26] ^ locals[73]) & 0x80000000 ^ 0x7fffffff;
locals[43] = ((~((~locals[52] ^ locals[36] ^ locals[58]) & locals[14]) ^ locals[36] ^ locals[58]) & locals[57] ^ locals[52]) & locals[85]
                 ^ (~locals[60] & locals[58] & locals[14] ^ locals[60]) & locals[57] ^ locals[58];
locals[52] = ~((locals[57] ^ locals[14]) & locals[58]);
  }
}
