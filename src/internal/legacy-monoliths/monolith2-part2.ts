// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[20] = ~((~(((locals[92] ^ 0x4044) & locals[34] ^ locals[92] ^ 0xffffbfbb) & locals[108] & 0x408e9d6) &
                               0xff6effdf ^ (~locals[34] & (locals[92] ^ 0x4044) & locals[108] & 0x408e9d6 ^ 0xd76cbf12) & locals[19]
                        ) & locals[49]) ^
                 (((locals[92] & 0x408e9d6 ^ 0x968df956) & locals[108] ^ locals[92] & 0xd76cbf12 ^ 0x409a912) & locals[49]
                  ^ (locals[92] & 0xd1e05620 ^ 0xd7ed1e36) & locals[108] ^ locals[5] ^ 0x950d1812) & locals[19] & locals[96] ^
                 (((locals[20] ^ 0xa124) & locals[19] ^ locals[20] ^ 0xa124) & locals[34] ^ (locals[20] ^ 0xd7ed1e36) & locals[19]
                                                                          ^ locals[20] ^ 0xd3e4b724) & locals[108];
locals[15] = (locals[48] & 0xfd77ffcf ^ locals[77] ^ 0xc4e7ee05) & locals[47] ^
                 (locals[48] & 0xfaedafff ^ 0xd1050151) & locals[33];
locals[11] = locals[47] & 0xfd77ffcf;
locals[37] = locals[11] ^ locals[33] & 0xfaedafff;
locals[68] = (locals[77] * 2 & locals[74] ^ ((locals[95] ^ 0xff9fd1fb) & 0xc4e7ee05) * 2) & locals[47] * 2;
locals[78] = (locals[95] * 2 ^ 0xdf3fa1f7) & locals[37] * 2;
locals[55] = locals[9] * 2 & (locals[95] * 2 ^ 0xdffffdff);
locals[15] = ~((((locals[95] & 0xef9fd0fb ^ locals[15] ^ 0xe216db50) & locals[2] ^
                     (locals[95] ^ 0xfffff4ff) & 0xe216db50) * 2 ^ (locals[78] ^ 0xc35a0e0) & locals[48] * 2 ^ locals[55] ^
                    locals[68]) & locals[18] * 2) ^
                 ((((locals[95] ^ 0x101040) & 0xfd77ffcf ^ locals[67]) & locals[47] ^
                   (locals[95] ^ 0x2088a24) & locals[33] & 0xfaedafff ^ 0x4080024) & locals[48] ^
                  (locals[9] ^ locals[35] ^ 0xe216db50) & locals[95]) * 2 ^
                 ((locals[15] ^ 0xe216db50) & locals[2]) * 2 & locals[74];
locals[77] = ((locals[37] ^ 0x61ada74) & locals[48] ^ locals[9] ^ locals[35] ^ 0x1de924af) & locals[2];
locals[98] = ((((locals[95] ^ 0xffefefbf) & 0xfd77ffcf ^ locals[67]) & locals[47] ^
                   (locals[95] ^ 0x212da50) & 0x61ada74) * 2 ^
                  (locals[95] * 2 ^ 0xfbeeebb7) & (locals[33] & 0xfaedafff) * 2) & locals[48] * 2 ^
                 ((locals[38] * 2 ^ locals[78]) & locals[48] * 2 ^ (locals[95] & 0x1de924af ^ locals[77] ^ 0xe216d050) * 2 ^
                  locals[55] ^ locals[68]) & locals[18] * 2 ^ (locals[9] ^ locals[35] ^ locals[77] ^ 0x1de924af) * 2 & locals[74];
locals[74] = (locals[92] & 0xa06e1cd ^ 0xfbe61689) & locals[108];
locals[38] = locals[92] & 0xf6eed1b;
locals[9] = locals[38] ^ locals[74] ^ 0x9106f1c8;
locals[67] = locals[92] & 0x5690c12;
locals[68] = (((locals[34] ^ locals[96]) & locals[9] ^ locals[38] ^ locals[74] ^ 0x466a4eda) & locals[49] ^
                  ((locals[67] ^ 0x42e0a700) & (locals[34] ^ locals[96]) ^ locals[67] ^ 0x950d1812) & locals[108] ^ 0xd7edbf12
                 ) & locals[19] ^
                 ((locals[92] & 0xa06e1cd ^ 0xffeeff5f) & locals[108] ^ locals[9] & locals[34] ^ locals[38] ^ 0x6e680e17) &
                 locals[49] ^ ((locals[67] ^ 0x42e0a700) & locals[34] ^ locals[67] ^ 0x950d58f6) & locals[108];
locals[9] = ~(locals[20] >>> 0x1e);
locals[22] = (locals[21] >>> 0x1e & locals[9] ^ ~(locals[68] >>> 0x1e)) & 3;
locals[56] = ~locals[66];
locals[96] = ((locals[66] ^ locals[6]) & locals[53] ^ locals[56] & locals[6]) & locals[17] ^
                 (~((locals[98] ^ locals[53]) & locals[6]) ^ locals[98] ^ locals[53]) & locals[66] ^
                 locals[98] & locals[15] & (locals[66] ^ locals[6]) ^ locals[53];
locals[19] = (((locals[68] ^ locals[20]) & locals[21]) >>> 0x1e ^ locals[9]) & 3;
locals[74] = (~((locals[56] ^ locals[6]) & locals[17]) ^ locals[66] & locals[6]) & locals[53] ^
                 ~((~locals[98] ^ locals[17]) & locals[6]) & locals[66] ^ locals[98] & locals[15] & (locals[56] ^ locals[6]);
locals[34] = (~(locals[21] >>> 0x1e) & locals[68] >>> 0x1e ^ locals[9]) & 3;
locals[55] = ((locals[15] ^ locals[66]) & (locals[53] ^ locals[6]) ^ locals[15] ^ locals[66]) & locals[98] ^ locals[66] ^ locals[6];
locals[67] = ((locals[17] ^ locals[6]) & locals[53] ^ ~(locals[39] & 0xfffffffe) & locals[17] ^ locals[39] ^ 0xfffffffe) &
               locals[40] ^ (locals[17] & 0xfffffffe ^ locals[39]) & locals[76] ^ locals[39] ^ 1;
locals[40] = ~((((locals[53] ^ 1) & (locals[40] ^ locals[39]) ^ 0xfffffffe) & locals[76] ^ (locals[40] ^ locals[39]) & locals[53]
                                                                             ^ (locals[40] & 0xfffffffe ^ 1) & locals[39] ^
                                                                             locals[40] ^ 0xfffffffe) & locals[17]) ^
                 ((locals[39] ^ 0xfffffffe) & locals[40] ^ locals[39] & 1 ^ 0xfffffffe) & locals[76] ^
                 (locals[52] ^ 0xfffffffe) & locals[53] & locals[6] ^ ~locals[40] & locals[39] & 1 ^ locals[40];
locals[53] = (~(locals[20] << 2) & locals[21] << 2 ^ ~(locals[68] << 2)) & 0xfffffffc;
locals[6] = (locals[33] & 0xfbedafff ^ ~(locals[47] & 0xfdf7ffcf)) & locals[48];
locals[17] = (locals[33] & 0x861ad070 ^ 0x8402ca04) & locals[47];
locals[39] = (locals[47] ^ 0x4125000) & locals[48] & 0x8412da44 ^ locals[47] & 0x2181a74;
locals[38] = (locals[39] ^ 0x1a5074) & locals[33];
locals[79] = ~((((((locals[33] ^ 0xd71fdb75) & 0xaae8aeae ^ locals[47] & 0xa960ae8e) & locals[48] ^
                      (locals[33] & 0xab8880aa ^ 0x80e0ae04) & locals[47] ^ locals[33] & 0x1000000 ^ 0xa2008a00) &
                           locals[55] ^ (locals[48] & ~(locals[47] & 0xfdf7ffcf) ^ locals[47] & 0xfde7ef8f ^ 0xfbf7ffdb) &
                           ~locals[33] & 0x861ada74) & locals[74] ^
                    (((locals[33] & 0x8412da44 ^ 0xa960ae8e) & locals[47] ^ (locals[33] ^ 0xd30d8b75) & 0xaefafeae) &
                     locals[48] ^ (locals[33] & 0xa9909ade ^ 0x80e0ae04) & locals[47] ^ locals[33] & 0x8312da00 ^
                     0xa2008a50) & locals[55] ^ ((locals[33] ^ 0x4080024) & 0xffffffaf ^ locals[6]) & 0x861ada74 ^
                    locals[17]) & locals[96]) ^ (locals[38] ^ 0xfbedafff) & locals[55] ^ (locals[39] ^ 0x4080074) & locals[33];
locals[52] = locals[51] & 0x501867f8;
locals[9] = (~locals[52] & locals[65] & 0xd85867fc ^ (locals[51] ^ 0xff5bf7fb) & 0x54bc2edc) & locals[50];
locals[80] = (((locals[52] ^ 0x5018a6d8) & locals[65] ^ (locals[51] ^ 0xfffffeff) & 0x541ab7da) & locals[50] ^
                  (locals[51] & 0xafe73d0f ^ 0x63e54e21) & locals[65] ^ locals[51] & 0xabe35d23 ^ 0x67e35e21) & locals[67];
locals[80] = (((locals[51] & 0x2701e42d ^ 0xeb014721) & locals[65] ^ locals[51] & 0x23058405 ^ locals[9] ^ 0x67010601)
                  & locals[97] ^ (locals[51] & 0x2701e42d ^ 0x63418605) & locals[65] ^ locals[51] & 0xab454521 ^ locals[80] ^
                  locals[9] ^ 0x67010601) & locals[40] ^
                 (~(locals[51] & 0xdcff1bd2) & locals[65] ^ locals[51] & 0x2300e42d) & 0xfb58e7fd ^ locals[80];
locals[23] = ((((locals[52] ^ 0x23008001) & locals[65] ^ (locals[51] ^ 0x29002) & 0x2303b50b) & locals[50] ^
                   (locals[51] & 0x98fe1916 ^ 0x33fc4cf1) & locals[65] ^ (locals[51] ^ 0xe25820) & 0xabe35d23) &
                  locals[97] ^ ((locals[67] & (locals[52] ^ 0xab404125) ^ locals[52] ^ 0x23008001) & locals[65] ^
                            (locals[67] & 0x23a52c0d ^ 0x2303b50b) & locals[51] ^ 0x29002) & locals[50] ^
                  ((locals[51] & 0x1018c034 ^ 0xbb1845f1) & locals[67] ^ locals[51] & 0x98fe1916 ^ 0x33fc4cf1) &
                  locals[65] ^ (locals[67] & 0x23058405 ^ 0xabe35d23) & locals[51] ^ 0xe25820) & locals[40] ^
                 ((locals[50] & (locals[52] ^ 0xab404125) ^ locals[51] & 0x1018c034 ^ 0xbb1845f1) & locals[67] ^
                  0xfb58e7fd) & locals[65] ^
                 ((locals[50] & 0x23a52c0d ^ 0x23058405) & locals[67] ^ 0xfb58e7fd) & locals[51];
locals[24] = ~(locals[21] << 2) & locals[68] << 2 ^ locals[20] << 2 ^ 3;
locals[25] = ~((locals[20] & locals[21]) << 2) ^ locals[68] << 2;
locals[81] = ((~locals[3] ^ locals[2]) & locals[36] ^ locals[3] ^ locals[2]) & locals[13] ^ (locals[3] ^ locals[2] ^ locals[13]) & locals[12]
                                                                      ^ locals[95];
locals[69] = ((((locals[47] & 0x51050141 ^ (locals[33] ^ 0x50) & 0x50050151) & locals[48] ^
                    ((locals[33] ^ 0xfeffffaf) & locals[47] & 0xeffffeff ^ locals[33] ^ 0xeefefffe) & 0x51050151) &
                   locals[74] ^ ((locals[33] & 0x8412da44 ^ 0x51050141) & locals[47] ^ (locals[33] ^ 0x50) & 0x54175151) &
                   locals[48] ^ (locals[33] ^ 0xfce7e5db) & locals[47] & 0x431d1a25 ^
                   (locals[33] ^ 0x40040100) & 0xd317db51) & locals[55] ^
                  (locals[74] & (locals[39] ^ 0x8212da00) ^ 0x861ada74) & locals[33] ^ 0x861ada74) & locals[96] ^
                 (locals[38] ^ 0xaae8aeae) & locals[55] ^ (locals[39] ^ 0x8212da00) & locals[33];
locals[52] = ~locals[97];
locals[26] = (~((~locals[95] ^ locals[13]) & locals[2]) ^ locals[95] ^ locals[13]) & locals[18] ^
                 (locals[36] & locals[13] ^ locals[2] ^ locals[12]) & locals[95] ^ (~locals[2] ^ locals[36] ^ locals[12]) & locals[13] ^ locals[2];
locals[57] = ~locals[81];
locals[58] = ~((~(((~((locals[40] ^ locals[67]) & locals[41]) ^ locals[40] & ~locals[67] ^ locals[67]) & locals[97] ^
                       ~(locals[40] & locals[67]) & locals[41]) & locals[81]) ^ locals[97] ^ locals[41]) & locals[26]) ^
                 ((~(locals[57] & locals[97]) ^ locals[81]) & locals[40] & locals[67] ^ locals[81] & locals[52]) & locals[41] ^ locals[97];
locals[3] = ~locals[26];
locals[70] = ~locals[41];
locals[9] = (~(locals[56] & locals[41]) ^ locals[66]) & locals[26];
locals[77] = ~(((((locals[26] ^ locals[66]) & locals[41] ^ locals[26] ^ locals[3] & locals[66]) & locals[15] ^ locals[9]) & locals[98] ^
                    locals[15] & locals[9] ^ locals[66] ^ locals[41]) & locals[81]) ^
                 (~(locals[98] & locals[15] & locals[70]) & locals[66] ^ locals[41]) & locals[26] ^ locals[66] ^ locals[41];
locals[9] = (~(((~locals[15] ^ locals[66]) & locals[98] ^ locals[15] & locals[56]) & locals[26]) ^ locals[66] ^ locals[41]) & locals[81] ^
                (locals[56] ^ locals[41]) & locals[26];
locals[27] = locals[81] & locals[3];
locals[38] = (locals[81] ^ locals[41]) >>> 0x1f;
locals[78] = (~(((~((locals[67] ^ locals[3]) & locals[81]) ^ locals[26] ^ locals[67]) & locals[40] ^
                     (~locals[27] ^ locals[26]) & locals[67] ^ locals[81]) & locals[97]) ^
                  (locals[40] & locals[67] & locals[57] ^ locals[81]) & locals[26]) & locals[41] ^
                 ((~(locals[40] & locals[67] & locals[52]) ^ locals[97]) & locals[81] ^ locals[97]) & locals[26];
locals[39] = locals[81] >>> 0x1f;
locals[28] = ~(~(~locals[39] & locals[41] >>> 0x1f) & locals[26] >>> 0x1f) ^ locals[39];
locals[29] = (((locals[40] ^ locals[67]) & locals[97] ^ locals[40] & locals[67]) & locals[26] ^ locals[97]) & locals[41] ^
                 locals[26] & locals[52];
locals[99] = ~locals[13] ^ locals[12];
locals[76] = ~((~(locals[29] & locals[99]) ^ locals[58] & locals[99] ^ locals[13] ^ locals[12]) & locals[36]) ^
                 (~((locals[58] ^ ~locals[29]) & locals[12]) ^ locals[29] ^ locals[58]) & locals[13] ^ locals[58] & ~locals[29] ^ locals[29];
locals[52] = ((~(locals[99] & locals[36]) ^ ~locals[12] & locals[13]) & locals[29] ^ locals[78]) & locals[58] ^ locals[29] & locals[78] ^
                 ~locals[12] & locals[13] ^ locals[99] & locals[36];
locals[30] = locals[26] ^ locals[81];
locals[42] = (locals[26] ^ locals[27]) & locals[66];
locals[59] = ~((((~((locals[3] ^ locals[66]) & locals[15]) ^ locals[26] ^ locals[3] & locals[66]) & locals[81] ^
                     (~(locals[15] & locals[56]) ^ locals[66]) & locals[26]) & locals[41] ^ (locals[26] ^ locals[81] ^ locals[42]) & locals[15]
                                                                      ^ locals[26] ^ locals[81] ^ locals[30] & locals[66]) & locals[98]) ^
                 ((locals[26] ^ locals[42] ^ locals[27]) & locals[41] ^ locals[26] ^ locals[81] ^ locals[30] & locals[66]) & locals[15] ^
                 locals[26] ^ locals[81];
locals[60] = ((((locals[51] & 0xd85803d0 ^ 0x8840c124) & locals[65] ^ (locals[51] ^ 0xfffefffb) & 0x39006) &
                         locals[50] ^ (locals[51] ^ 0xbffd2d1d) & locals[65] & 0xc8e6dbe2 ^ (locals[51] ^ 0xe25820) & 0x40e3da26
                  ) & locals[97] ^
                  ((locals[51] & ~locals[67] & 0xd85803d0 ^ 0x8840c124) & locals[65] ^
                   (locals[67] & 0xa50900 ^ 0x39006) & locals[51] ^ 0x29002) & locals[50] ^
                  (~(locals[67] & 0x400002c0) & locals[51] & 0xc8e6dbe2 ^ 0xa4c824) & locals[65] ^
                  (locals[67] & 0xc8050300 ^ 0xc8a31b02) & locals[51] ^ 0x88048106) & locals[40] ^
                 ~(~((locals[50] ^ 0x400002c0) & locals[67]) & locals[51] & 0xdcff1bd2) & locals[65] & 0xfb58e7fd ^
                 ((locals[50] & 0xa50900 ^ 0xc8050300) & locals[67] ^ 0xfbfdeffd) & locals[51];
locals[39] = ~(locals[26] >>> 0x1f) & locals[41] >>> 0x1f ^ locals[39];
locals[15] = locals[78] & (locals[29] ^ locals[58]);
locals[58] = ((~(locals[78] & locals[99]) ^ locals[13] ^ locals[12]) & locals[36] ^ locals[78]) & (locals[29] ^ locals[58]) ^
                 ((locals[29] ^ locals[58] ^ locals[15]) & locals[12] ^ locals[29] ^ locals[58] ^ locals[15]) & locals[13];
locals[29] = (~(locals[81] * 2) & locals[41] * 2 ^ locals[81] * 2) & locals[26] * 2;
locals[66] = locals[23] >>> 0x1e;
locals[40] = ~locals[29];
locals[13] = locals[80] >>> 0x1e;
locals[36] = locals[60] >>> 0x1e;
locals[43] = (~locals[66] & locals[13] ^ locals[66]) & locals[36] ^ locals[13];
locals[99] = ~(locals[60] << 2);
locals[15] = locals[80] << 2 ^ locals[99];
locals[78] = ~locals[36] ^ locals[66];
locals[97] = ~locals[9];
locals[61] = ((((locals[9] ^ locals[95]) & locals[59] ^ locals[9] ^ locals[95]) & locals[18] ^
                   (~(locals[59] & ~locals[95]) ^ locals[95]) & locals[9]) & locals[2] ^
                  (~(~locals[18] & locals[59]) ^ locals[18]) & locals[9] & locals[95]) & locals[77] ^
                 ~(locals[59] & locals[97] & locals[95] & locals[2]) & locals[18] ^ locals[9];
locals[98] = locals[97] & locals[95];
locals[12] = ~(((locals[59] ^ locals[95]) & locals[9] ^ ~((locals[97] ^ locals[95]) & locals[2]) ^ locals[59] ^ locals[95]) & locals[18])
                 ^ (~((locals[97] ^ locals[18]) & locals[59]) ^ locals[9] ^ locals[18]) & locals[77] ^ (~locals[59] ^ locals[95]) & locals[9]
                 ^ (~locals[98] ^ locals[9]) & locals[2] ^ locals[59] ^ locals[95];
locals[13] = ~(~locals[13] & locals[66]) & locals[36] ^ locals[13];
locals[36] = ~((locals[26] & locals[81]) * 2) & locals[41] * 2;
locals[66] = ~locals[36];
locals[67] = ~locals[38] ^ locals[14];
locals[71] = ~(locals[67] & locals[31]) & locals[44] ^ ~((~locals[39] ^ locals[31]) & locals[14]) & locals[38] ^
                 locals[39] & locals[28] & locals[67];
locals[62] = ~((~((locals[97] ^ locals[95]) & locals[18]) ^ locals[9] ^ locals[98]) & locals[77]);
locals[42] = ~((~(locals[97] & locals[18]) ^ locals[9]) & locals[77]);
locals[67] = ~(locals[80] << 2 & locals[99]);
locals[56] = locals[76] ^ locals[58];
locals[77] = (~(((~locals[98] ^ locals[9]) & locals[18] ^ locals[9] ^ locals[62] ^ locals[98]) & locals[2]) ^
                  (locals[9] ^ locals[42] ^ locals[97] & locals[18]) & locals[95] ^ locals[9] ^ locals[77]) & locals[59] ^
                 (locals[62] ^ locals[95] ^ locals[18]) & locals[2] ^ (locals[42] ^ locals[18]) & locals[95] ^ locals[77];
locals[42] = ~(~locals[76] & locals[58]) & locals[52] ^ locals[58];
locals[9] = locals[30] * 2;
locals[37] = (locals[37] ^ 0x861ada74) & locals[48];
locals[2] = (locals[28] ^ locals[38]) & locals[39];
locals[37] = (((((locals[33] ^ locals[11] ^ 0x871ada74) & locals[48] ^ locals[33] & 0x50050151 ^ 0xe716db50) &
                          0xfaedafff ^ (locals[33] & 0xea8d80fb ^ 0xc0e5ae05) & locals[47]) & locals[55] ^
                   (locals[33] & 0x6985008b ^ locals[48] & 0x7965258b ^ 0x40e52401) & locals[47] ^
                   (locals[48] & 0x78e5258b ^ 0x51050101) & locals[33] ^ 0x60040100) & locals[74] ^
                  (((locals[33] ^ 0xfeefefff) & locals[47] ^ (locals[47] ^ 0xfeffffff) & locals[48] ^ locals[33] & 0x1000000)
                         & 0x5125000 ^ 0x125050) & locals[55] ^
                  (locals[33] & 0xffffffaf ^ locals[6] ^ 0xfbf7ffdb) & 0x861ada74 ^ locals[17]) & locals[96] ^
                 (locals[33] & 0xd30d8b25 ^ locals[35] ^ locals[37] ^ 0xb213da01) & locals[55] ^ locals[33] & 0x51050151 ^
                 locals[35] ^ locals[37];
locals[72] = locals[37] ^ 0x1de924af;
locals[18] = ~((locals[2] ^ locals[14] ^ locals[31]) & locals[44]) ^ (locals[2] ^ locals[31]) & locals[14] ^ locals[38];
locals[35] = locals[69] ^ locals[79];
locals[95] = locals[69] & locals[79];
locals[6] = locals[35] & locals[72] ^ locals[95];
locals[76] = (locals[76] ^ ~locals[76] & locals[58]) & locals[52] ^ locals[76];
locals[44] = ((locals[38] ^ locals[14]) & locals[44] ^ ~locals[38] & locals[14]) & locals[31] ^
                 ((locals[39] ^ locals[44]) & locals[14] ^ locals[39] ^ locals[44]) & locals[38] ^
                 (locals[38] ^ locals[14]) & locals[39] & locals[28] ^ locals[14] ^ locals[44];
  }
}
