// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part9 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[29] = locals[72] << 0x10;
locals[28] = ((~((locals[52] ^ locals[14]) & locals[36]) ^ locals[10] & locals[14] ^ locals[58]) & locals[85] ^ ~locals[57] & locals[58])
                 & locals[60] ^
                 (~((~(locals[36] & locals[10]) ^ locals[58]) & locals[14]) ^ locals[36] & locals[10] ^ locals[58]) & locals[85] ^ locals[58]
                 ^ locals[57];
locals[69] = ~((locals[79] & locals[72]) << 0x10) & locals[62] << 0x10 ^ locals[29];
locals[97] = ~((~((~(locals[40] & locals[70]) ^ locals[2] ^ locals[99] ^ locals[76]) & locals[81]) ^
                    (locals[97] ^ locals[71]) & locals[76]) & locals[34]) ^ locals[97];
locals[29] = ~(~(~(locals[79] << 0x10) & locals[29]) & locals[62] << 0x10) ^ locals[29];
locals[40] = ((locals[69] ^ 0x8000) & locals[29] ^ 0x8000) & locals[93] ^ (locals[29] & 0x8000 ^ 0xffff7fff) & locals[69]
                                                                ^ locals[29] ^ 0x8000;
locals[57] = (~((~((locals[52] ^ locals[57]) & locals[36]) ^ locals[10] & locals[57] ^ locals[58]) & locals[85]) ^ locals[58] & locals[14]
               ^ locals[57]) & locals[60] ^ (~locals[14] & locals[36] & locals[85] ^ locals[57] ^ locals[14]) & locals[58] ^ locals[57];
locals[67] = (~((~locals[35] ^ locals[96]) & locals[45]) ^ locals[96] ^ locals[28]) & locals[43] ^
                 ~((~((locals[96] ^ locals[95]) & locals[43]) ^ locals[45] ^ locals[28]) & locals[57]) ^ locals[45] ^ locals[28];
locals[99] = (((locals[57] ^ locals[28]) & locals[45] ^ locals[57] ^ locals[28]) & locals[96] ^ locals[45] ^ locals[28]) & locals[43] ^
                 ~(((locals[28] ^ locals[43]) & locals[57] ^ locals[28] ^ locals[43]) & locals[35]) & locals[45] ^
                 (locals[45] ^ locals[28]) & locals[57] ^ locals[28];
locals[52] = ~(((locals[93] ^ 0x8000) & locals[29] ^ 0x8000) & locals[69]) ^ (locals[29] ^ 0xffff7fff) & locals[93] ^
                 locals[29];
locals[26] = ((~locals[26] & locals[41] ^ locals[26]) & locals[73] ^ locals[41]) & 0x80000000 ^ 0x7fffffff;
locals[36] = ((locals[55] ^ locals[19]) & locals[31] ^ locals[19]) & (locals[84] & (locals[54] ^ locals[20]) ^ locals[54]);
locals[54] = ~locals[6];
locals[34] = ~locals[21];
locals[31] = locals[34] & locals[66];
locals[29] = locals[69] & locals[29] ^ (locals[69] ^ 0xffff7fff) & locals[93] ^ 0x8000;
locals[55] = ((((locals[54] ^ locals[53]) & locals[21] ^ locals[53]) & locals[66] ^ locals[34] & locals[53]) & locals[94] ^
                  locals[31] & locals[53] ^ locals[6] ^ locals[21]) & locals[12] ^ (locals[54] & locals[94] & locals[66] ^ locals[6]) & locals[21]
                                                             ^ locals[6];
locals[20] = ~locals[18];
locals[10] = ((~((~(locals[20] & locals[78]) ^ locals[18]) & locals[61]) ^ locals[20] & locals[78] ^ locals[18]) & locals[36] ^ locals[61]
                      ^ locals[78]) & locals[13] ^ (~((locals[20] & locals[36] ^ locals[18]) & locals[78]) & locals[61] ^ locals[78]) & locals[74]
                                         ^ locals[61] ^ locals[78];
locals[2] = ((((locals[74] ^ locals[13]) & locals[18] ^ locals[74] ^ locals[13]) & locals[78] ^ locals[20] & locals[13]) & locals[61] ^
                 ((locals[13] ^ locals[78]) & locals[18] ^ locals[13] ^ locals[78]) & locals[74]) & locals[36] ^
                (~((~locals[74] ^ locals[78]) & locals[18]) & locals[13] ^ locals[74]) & locals[61] ^ (locals[74] ^ locals[13]) & locals[78] ^
                locals[74] ^ locals[13];
locals[18] = ~((((locals[36] ^ locals[61]) & locals[18] ^ locals[36]) & locals[13] ^ locals[61] ^ locals[78]) & locals[74]) ^
                 (locals[61] ^ locals[78]) & locals[13];
locals[41] = locals[34] ^ locals[66];
locals[58] = ~(~locals[29] & locals[40]) ^ locals[29];
locals[14] = ((locals[25] & locals[29] & locals[40] ^ locals[56] ^ locals[42]) & locals[9] ^ locals[58] & locals[56] & locals[42]) &
               locals[52] ^ (locals[25] & locals[40] ^ locals[56] ^ locals[42]) & locals[9] ^ locals[56] ^ locals[40];
locals[19] = ~(locals[24] & locals[39]) ^ locals[97];
locals[36] = ~((~((~((~(locals[41] & locals[53]) ^ locals[21] ^ locals[66]) & locals[6]) ^ locals[21] ^ locals[66]) & locals[12]) ^
                    locals[41] & locals[6] ^ locals[21] ^ locals[66]) & locals[94]) ^
                 (~((~((~(~locals[53] & locals[21]) ^ locals[53]) & locals[6]) ^ locals[21]) & locals[12]) ^ locals[34] & locals[6] ^
                  locals[21]) & locals[66] ^ (locals[54] ^ locals[21]) & locals[12] ^ locals[6] & locals[21];
locals[20] = ~locals[9] & locals[56];
locals[25] = ~((((locals[20] ^ locals[9]) & locals[29] ^ locals[56] ^ locals[9]) & locals[52] ^ locals[20]) & locals[42]) ^
                 ((~(~locals[52] & locals[42]) ^ locals[52]) & locals[56] & locals[9] ^ locals[42] ^ locals[52]) & locals[40] ^
                 (~locals[9] & locals[52] ^ locals[9]) & locals[56];
locals[95] = locals[97] ^ locals[24];
locals[39] = ~((~locals[39] & locals[97] ^ locals[39]) & locals[24]) ^ locals[39];
locals[20] = (locals[28] ^ locals[43]) & locals[45];
locals[76] = ~(((locals[20] ^ locals[28] ^ locals[43]) & locals[57] ^ locals[20] ^ locals[28] ^ locals[43]) & locals[96]) ^
                 ~((locals[57] ^ locals[28]) & locals[35] & locals[43]) & locals[45] ^ locals[28];
locals[96] = ~((~((locals[41] & locals[94] ^ locals[31]) & locals[12] & locals[53]) ^
                    ~(~locals[12] & locals[94] & locals[66]) & locals[21] ^ locals[12]) & locals[6]) ^
                 (~(~(~locals[53] & locals[12]) & locals[94] & locals[66]) ^ locals[12]) & locals[21] ^ locals[12];
locals[35] = (~((~((~locals[94] ^ locals[21]) & locals[67]) ^ locals[21]) & locals[76] & locals[99]) ^
                  (locals[34] & locals[76] ^ locals[21]) & locals[67] ^ locals[21]) & locals[66] ^
                 (~(locals[34] & locals[94] & locals[99] & locals[67]) ^ locals[21] ^ locals[67]) & locals[76];
locals[34] = (((~(locals[94] & ~locals[76]) ^ locals[76]) & locals[21] ^ locals[76]) & locals[67] ^ locals[21]) & locals[66] ^
                 ((~locals[31] ^ locals[21]) & locals[94] & locals[99] ^ locals[21] ^ locals[67]) & locals[76] ^ locals[21] ^ locals[67];
locals[66] = ~(((~(locals[41] & locals[67]) ^ locals[21] ^ locals[66]) & locals[94] ^ locals[31] & locals[67]) & locals[99]) & locals[76]
                 ^ (~(locals[41] & locals[76]) ^ locals[21] ^ locals[66]) & locals[94] & locals[67] ^ locals[66];
locals[20] = ~((~((~(((locals[56] ^ locals[9]) & locals[29] ^ locals[9]) & locals[52]) ^ locals[56]) & locals[40]) ^
                    (~locals[29] & locals[9] ^ locals[56]) & locals[52]) & locals[42]) ^
                 (~(~(locals[58] & locals[9]) & locals[56]) ^ locals[40]) & locals[52];
locals[52] = ~locals[25];
locals[21] = ~((~((~((locals[52] ^ locals[72]) & locals[79]) ^ locals[25] ^ locals[72]) & locals[62]) ^
                    ~(locals[25] & locals[79]) & locals[72] ^ locals[25]) & locals[20] & locals[14]) ^
                 ~((~((~(~locals[14] & locals[79]) ^ locals[14]) & locals[62]) ^ locals[14] ^ ~locals[14] & locals[79]) & locals[25]) &
                 locals[72] ^ locals[25];
locals[31] = (locals[20] ^ locals[25]) & locals[14];
locals[9] = (~(locals[23] & locals[62]) ^ ~locals[20] & locals[14]) & locals[25] ^
                ((locals[62] ^ locals[52]) & locals[79] ^ locals[25] ^ locals[31] ^ locals[62]) & locals[72];
locals[31] = ~((~((~((~locals[31] ^ locals[25]) & locals[79]) ^ locals[25] ^ locals[31]) & locals[72]) ^
                    (~(locals[20] & locals[23]) ^ locals[79]) & locals[25] & locals[14] ^ locals[79]) & locals[62]) ^
                 (locals[20] & locals[14] & locals[52] ^ locals[25]) & locals[79] & locals[72] ^ locals[25] ^ locals[31];
locals[23] = locals[31] ^ locals[21];
locals[79] = ~(~locals[31] & locals[21]) & locals[9] ^ locals[21];
locals[21] = ~((~locals[21] & locals[31] ^ locals[21]) & locals[9]) ^ locals[21];
locals[31] = ~locals[23];
locals[52] = (((locals[23] ^ locals[21]) & locals[68] ^ locals[77] ^ locals[82]) & locals[30] ^ (locals[21] ^ locals[31]) & locals[82]) &
               locals[79] ^ locals[37] & locals[23];
locals[20] = (~locals[52] & locals[43] ^ locals[52]) & locals[57];
locals[9] = (~locals[20] ^ locals[43]) & locals[28] ^ locals[52] ^ locals[43];
locals[25] = (~((~locals[52] ^ locals[43]) & locals[57]) ^ locals[52] & locals[43]) & locals[28] ^ locals[43];
locals[37] = (~(((locals[22] ^ locals[23]) & locals[3] ^ locals[23]) & locals[15]) ^ ~(~locals[22] & locals[3]) & locals[23]) & locals[21];
locals[14] = (~(~((~(locals[79] & locals[31]) ^ locals[23]) & locals[22]) & locals[15]) ^ locals[22]) & locals[3];
locals[68] = (locals[37] ^ locals[31]) & locals[79] ^ locals[14];
locals[3] = ((~(locals[23] & (~locals[15] ^ locals[22])) ^ locals[15] ^ locals[22]) & locals[3] ^
                 (locals[3] & (~locals[15] ^ locals[22]) ^ locals[23]) & locals[21]) & locals[79] ^
                (~(locals[3] & locals[22]) ^ locals[23]) & locals[15] ^ locals[23];
locals[37] = ~(locals[79] & locals[37]) ^ locals[15] ^ locals[23] ^ locals[14] ^ locals[79] & locals[31];
locals[22] = locals[3] ^ locals[68];
locals[52] = (locals[20] ^ locals[43]) & locals[28] ^ locals[52];
locals[77] = ~(~(locals[37] & locals[68]) & locals[3]) ^ locals[37];
locals[37] = ~((~locals[37] & locals[68] ^ locals[37]) & locals[3]) ^ locals[37];
locals[68] = ~locals[36];
locals[12] = (locals[54] ^ locals[53]) & locals[12];
locals[21] = (~((~(locals[37] & (locals[55] ^ locals[68])) ^ locals[36] & ~locals[55]) & locals[77]) & locals[22] ^
                  ~((~(locals[77] & locals[68]) ^ locals[36]) & locals[55]) & locals[37]) & locals[96] ^
                 ((~((~(locals[22] & locals[68]) ^ locals[36]) & locals[77]) ^ locals[36]) & locals[55] ^ locals[22]) & locals[37] ^
                 locals[22];
locals[3] = ~locals[12] ^ locals[6];
locals[29] = ~((locals[22] & locals[3] ^ ~(locals[37] & locals[3])) & locals[77]) ^ locals[22] ^ locals[37] & locals[3];
locals[20] = (~locals[52] ^ locals[9]) & locals[25] ^ locals[52];
locals[14] = (locals[77] ^ locals[37]) * 2;
locals[9] = ~(~locals[9] & locals[25]) & locals[52] ^ locals[9];
locals[15] = locals[96] & (locals[55] ^ locals[68]);
locals[31] = locals[77] >>> 0x1f;
locals[36] = ~(((~(locals[96] & locals[68]) ^ locals[36]) & locals[55] ^ (locals[55] & locals[68] ^ locals[15]) & locals[37]) & locals[77]
               ) & locals[22] ^ ~((~((~(locals[77] & ~locals[55]) ^ locals[55]) & locals[36]) ^ locals[77]) & locals[37]) & locals[96];
locals[23] = locals[22] >>> 0x1f;
locals[6] = (~(locals[77] & locals[3]) ^ locals[6] ^ locals[12]) & locals[37] & locals[22];
locals[30] = ~locals[77] ^ locals[22];
locals[3] = ~((locals[22] & locals[37]) >>> 0x1f) & locals[31] ^ locals[23];
locals[79] = ~((~((~locals[15] ^ locals[55] & locals[68]) & locals[22]) ^ locals[96]) & locals[37]) ^ locals[22] & locals[96];
locals[96] = ~((locals[77] & locals[22]) * 2) & locals[37] * 2 ^ locals[22] * 2;
locals[24] = ~(~(locals[22] * 2) & locals[37] * 2) ^ locals[77] * 2;
locals[52] = locals[52] ^ locals[25];
locals[25] = (~((~locals[29] ^ locals[99]) & locals[76]) ^ locals[29] ^ locals[99]) & locals[67] ^
                 (~((locals[30] ^ locals[6] ^ locals[76]) & locals[99]) ^ locals[30]) & locals[29] ^ ~locals[99] & locals[30] ^ locals[99];
locals[15] = (locals[30] ^ locals[6]) & locals[67];
locals[28] = ~locals[67] & locals[76];
locals[42] = (((~locals[15] ^ locals[30]) & locals[76] ^ locals[30] ^ locals[6] ^ locals[15]) & locals[99] ^
                  (~(~locals[6] & locals[76]) ^ locals[6]) & locals[67] ^ locals[6]) & locals[29] ^
                 ((~locals[28] ^ locals[67]) & locals[30] ^ locals[28] ^ locals[67]) & locals[99];
locals[55] = ~(locals[96] & ~locals[24] & 0x2f) & locals[14] ^ locals[24] & 0x2f;
locals[15] = (~locals[44] ^ locals[98]) & locals[52];
locals[68] = ~locals[52];
locals[40] = ~(((locals[15] ^ locals[44]) & locals[38] ^ ~locals[98] & locals[52]) & locals[9] & locals[20]) ^
                 ~((~(locals[20] & locals[68]) ^ locals[52]) & locals[44]) & locals[38] ^ locals[52];
locals[53] = ((~((locals[34] ^ locals[35]) & locals[66]) ^ locals[35]) & locals[21] ^ ~locals[34] & locals[66]) & locals[79] & locals[36]
                 ^ ((~(~locals[36] & locals[34]) ^ locals[36]) & locals[21] ^ locals[36] ^ ~locals[36] & locals[34]) & locals[66] ^ locals[21];
locals[12] = locals[99] & ~locals[76];
locals[67] = (~((~((~locals[12] ^ locals[76]) & locals[29]) ^ locals[12] ^ locals[76]) & locals[67]) ^ locals[29]) & locals[30] ^
                 ~((locals[28] ^ locals[67]) & locals[99]) & locals[6] & locals[29] ^ (locals[99] ^ locals[67]) & locals[76] ^ locals[67];
locals[28] = (~((locals[9] & locals[17] ^ locals[78]) & locals[20]) ^ locals[78]) & locals[13] ^
                 (locals[74] & locals[52] & ~locals[20] ^ locals[20]) & locals[78];
locals[12] = ((locals[14] & 0x2f ^ 0xffffffd0) & locals[96] ^ 0xffffffd0) & locals[24] ^ locals[96] ^ locals[14] ^ 0x2f;
locals[96] = (~(locals[14] & ~locals[24]) & 0xffffffd0 ^ locals[24]) & locals[96] ^ (locals[24] ^ 0x2f) & locals[14] ^
                 0xffffffd0;
locals[76] = ((~((~locals[15] ^ locals[98]) & locals[9]) ^ locals[68] & locals[98] ^ locals[52]) & locals[20] ^ ~locals[98] & locals[52] ^
                  locals[44]) & locals[38] ^ ((~(locals[9] & locals[68]) ^ locals[52]) & locals[20] ^ locals[52]) & locals[98] ^
                 locals[52] & locals[9] & locals[20];
locals[31] = ~(~locals[31] & locals[37] >>> 0x1f) & locals[23] ^ locals[31];
locals[6] = (~(((locals[79] & (locals[34] ^ locals[35]) ^ locals[35]) & locals[36] ^ locals[34]) & locals[66]) ^
                 ~locals[79] & locals[36] & locals[35]) & locals[21] ^ (~(~locals[66] & locals[79]) ^ locals[66]) & locals[36] & locals[35] ^
                locals[66];
locals[30] = (((locals[8] ^ 0x21100050) & 0x7d9e0a54 ^ locals[7] & 0x5eae8a05) & locals[46] ^
                  (locals[96] & locals[12] ^ locals[7] & 0x16828000) & 0x7fbe8a55 ^
                  (locals[7] & 0x7bb48251 ^ 0x32a88845) & locals[8] ^ 0xafdcfabb) & locals[55] ^ locals[46] & 0xa15070fa;
locals[14] = locals[7] & 0xdae4f28b;
locals[24] = ~(((locals[46] & 0xdcce4aa6 ^ locals[14] ^ 0x12e8c8a7) & locals[8] ^
                    (locals[96] & 0xdeeefaaf ^ locals[46] & 0xa15070fa) & locals[12] ^
                    (locals[46] ^ 0xb793a558) & locals[7] & 0xdeeefaaf ^ 0x7132007e) & locals[55]) ^
                 ((locals[7] ^ 0xdfbf8f35) & locals[8] & 0xffffffdf ^ locals[7] & 0x4050a2 ^ ~locals[96] & locals[12] ^
                  0x2110003a) & locals[46] & 0xa15070fa;
locals[98] = (~((locals[20] ^ locals[44] ^ locals[98]) & locals[52]) ^ locals[20] ^ locals[98]) & locals[38] ^
                 ~((locals[68] ^ locals[38]) & locals[9]) & locals[20] ^ (~locals[20] ^ locals[98]) & locals[52] ^ locals[98];
locals[44] = ~(locals[40] & ~locals[76]) & locals[98] ^ locals[40];
  }
}
