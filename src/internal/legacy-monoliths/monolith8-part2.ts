// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[4] = (locals[53] ^ locals[4]) & locals[94] ^ locals[53] & locals[4] ^ locals[20];
locals[6] = locals[6] * 2;
locals[53] = ~(((locals[94] ^ locals[53]) & (locals[64] ^ locals[20]) ^ locals[64] ^ locals[20]) & locals[49]) ^
                 ((~locals[94] ^ locals[53]) & locals[64] ^ locals[94] ^ locals[53]) & locals[20] ^ (~locals[94] ^ locals[53]) & locals[5] ^
                 locals[53];
locals[25] = ((locals[47] ^ 0xbdffc7be) & 0xc6a23945 ^ locals[27] & 0xdaa23fc5) & locals[74];
locals[95] = (locals[47] ^ 0x10001e81) & locals[27];
locals[13] = (locals[95] & 0xbdffdfbf ^ locals[47] ^ 0xe55fd63b) & 0xdea23fc5;
locals[94] = locals[13] ^ locals[25];
locals[5] = (locals[27] ^ 0x40019011) & locals[74];
locals[81] = ~(locals[47] & 0xfc5fd6b9) & locals[74] & 0xe7ff3947;
locals[17] = locals[5] & 0xc01f9611 ^ locals[27] & 0xa44b0010 ^ 0x205d8010;
locals[67] = (((~(locals[27] & 0xbfeb69fe) ^ locals[5] & 0xdbbfffff) & 0xe45f9611 ^ locals[1] & locals[17]) & locals[47] ^
                  (locals[1] & locals[94] ^ locals[47] & locals[17] ^ 0xdea23fc5) & locals[53] ^ 0xdea23fc5) & locals[4] ^
                 (((locals[47] & 0xc01f9611 ^ 0xdaa23fc5) & locals[27] ^ locals[47] & 0x86a3a954 ^ 0x42003841) &
                  locals[74] ^ (locals[95] & 0x38e91f95 ^ locals[47] ^ 0xc502562b) & 0xfeffbfd5) & locals[53] ^ locals[81];
locals[80] = (((locals[59] ^ 0xd8fd0bd4) & locals[58] ^ locals[59] & 0xc8e6dbe6 ^ 0x27e35c21) & 0xbffffd3b ^
                  (locals[58] & 0xbb58e539 ^ locals[59] & 0x37bf9913 ^ 0x141ab41a) & locals[60]) & locals[18];
locals[96] = (~(locals[59] & 0xffffdbf7) ^ locals[58] & 0xfbfdeffd) & locals[60];
locals[68] = (locals[59] & 0x141ab41a ^ 0x141a14d0) & locals[58];
locals[21] = (locals[59] ^ 0x27425021) & locals[60];
locals[82] = (locals[21] ^ 0xe10800) & 0xefe3db25;
locals[5] = locals[59] & 0x2703d423;
locals[17] = locals[60] & 0xa40904;
locals[49] = (locals[59] ^ 0xfffe7ffd) & 0x2703d423;
locals[97] = ~(((((locals[59] & 0xefe3db25 ^ 0x9c1ab518) & locals[58] ^ locals[59] & 0x371b9017 ^ 0x141ab41a) &
                     locals[60] ^ (locals[59] & 0x98fc2918 ^ 0xbfff5d31) & locals[58] ^ locals[59] & 0xe25824 ^ locals[80] ^
                     0x27e35c21) & locals[50] ^
                    (((locals[59] & 0xefe3db25 ^ 0x775af6f9) & locals[58] ^ locals[59] & 0x54be9bd6 ^ 0x541ab6da) &
                     locals[60] ^ (locals[59] & 0x33196039 ^ 0x771a56f1) & locals[58] ^ locals[59] & 0x88061104 ^
                     0x44021600) & locals[18] ^ (locals[96] ^ 0xefe75f25) & 0x541ab6da ^ locals[68]) & locals[30]) ^
                 ((locals[5] ^ locals[82]) & locals[50] ^ locals[49] ^ locals[21] & 0xefe3db25) & locals[58] ^
                 ((locals[17] ^ 0xe25824) & locals[50] ^ locals[17] ^ 0x88048106) & locals[59];
locals[83] = (~locals[76] ^ locals[11]) & locals[14];
locals[33] = ((locals[76] ^ 0xfffffffe) & locals[51] ^ ~locals[76] & locals[78]) & locals[62] ^ 1 ^
                 (~locals[14] & locals[11] ^ locals[78] ^ 1) & locals[76] ^ locals[78];
locals[84] = (locals[48] & 0x9c9b18bb ^ 0x968db912) & locals[105];
locals[69] = (locals[48] & 0xdd6a5edf ^ 0x69620689) & locals[105];
locals[20] = locals[48] & 0xf6eed1b ^ locals[69] ^ 0x9106f1c8;
locals[64] = locals[20] & locals[52];
locals[84] = ~((((((locals[48] & 0xff6effdf ^ locals[105] ^ 0x409a9b2) & locals[61] ^ locals[48] & 0xf1f056c4 ^
                       0xd57f5e7e) & 0xbe9fb9bb ^ locals[84]) & locals[77] ^
                     ((locals[48] & 0xdd6a5edf ^ 0xd7fdbf32) & locals[105] ^ locals[48] & 0xb1605480 ^ 0x950f587a) &
                     locals[61] ^ locals[48] & 0xb0901080 ^ locals[84] ^ 0x292a128) & locals[52] ^
                    (locals[77] & locals[20] ^ 0xd76cbf12) & locals[61] ^ 0xd7edbf12) & locals[19]) ^
                 ((locals[64] ^ locals[48] & 0xf6eed1b ^ locals[69] ^ 0x9106f1c8) & locals[77] ^ locals[48] & 0xb6604cd ^
                  locals[64] ^ locals[69] ^ 0x9106f1c8) & locals[61];
locals[34] = locals[84] ^ ~(locals[52] & 0xffffbfbb) & locals[48] & 0x409e9f6;
locals[98] = locals[59] & 0xbffffd3b;
locals[20] = (locals[98] ^ 0xd8fd0bd0) & locals[58];
locals[64] = (locals[58] & 0xfb58e7fd ^ locals[59] & 0x77bf9bd7 ^ 0x541ab6da) & locals[60];
locals[49] = locals[49] ^ locals[21] & 0xefe3db25;
locals[54] = ((((locals[58] ^ locals[59] ^ 0xfffffffb) & locals[60] ^ (locals[58] ^ 0xffffff3f) & 0xfffffffb ^
                    locals[59] & 4) & 0x400002c4 ^ locals[80]) & locals[30] ^ (locals[98] ^ 0xff1e57f1) & locals[58] ^ locals[64] ^
                  locals[59] & 4 ^ 0xd81ca31a) & locals[50] ^
                 ((((locals[59] ^ 0xdcffbfde) & 0xabe54921 ^ locals[60] & 0xab404125) & locals[58] ^
                   (locals[60] & 0x23a50905 ^ 0x88e44924) & locals[59] ^ 0x23e14821) & locals[18] ^
                  (locals[96] ^ 0x1018a0da) & 0x541ab6da ^ locals[68]) & locals[30] ^ locals[59] & 0x88e6d926 ^ locals[20] ^
                 locals[64] ^ 0x67e35e21;
locals[30] = ((locals[49] & locals[30] ^ locals[5] ^ locals[82]) & locals[58] ^
                  ((locals[17] ^ 0x88048106) & locals[30] ^ locals[17] ^ 0xe25824) & locals[59] ^ 0xbffffd3b) & locals[50] ^
                 ((locals[18] & (locals[17] ^ 0x88048106) ^ 0x29002) & locals[59] ^
                  (locals[18] & locals[49] ^ 0x44021600) & locals[58] ^ 0x541ab6da) & locals[30] ^
                 ((locals[21] ^ 0x40e10a00) & 0xefe3db25 ^ locals[5]) & locals[58];
locals[35] = locals[30] ^ (locals[17] ^ 0xe25820) & locals[59];
locals[5] = ~(locals[54] << 2);
locals[55] = ~(locals[97] << 2) & locals[35] << 2 ^ locals[5] & locals[97] << 2 ^ locals[54] << 2 ^ 3;
locals[18] = (~(locals[48] & 0xfdfb5eff) & locals[105] ^ locals[48] & 0xf89252ed ^ 0xbd1f58ff) & 0xd7edbf12;
locals[21] = locals[77] & (locals[105] ^ 0x10020);
locals[64] = locals[61] & (locals[105] ^ 0x10020) & 0x409a9b2;
locals[17] = locals[105] & 0xe1e4 ^ locals[64] ^ 0x40908f2;
locals[36] = (((((locals[105] ^ 0x409a912) & 0x968db912 ^ locals[48] & 0xd76cbf12) & locals[61] ^ locals[18]) & locals[77]
                   ^ locals[48] & locals[17] ^ 0x968db912) & locals[52] ^
                  ((locals[21] & 0x409a9b2 ^ 0xd76cbf12) & locals[48] ^ locals[105] & 0x968db912 ^ 0xd3651600) &
                  locals[61] ^ ((locals[77] & 0xe1e4 ^ 0xd5e91e12) & locals[48] ^ 0xd7edbf12) & locals[105] ^
                  (locals[77] & 0x40908f2 ^ 0xd0801200) & locals[48] ^ 0x42e0a700) & locals[19] ^
                 (((locals[105] ^ 0xffffbf5b) & 0xe1e4 ^ locals[77] & locals[17] ^ locals[64]) & locals[48] ^ 0xbe9fb9bb) &
                 locals[52] ^ ((locals[105] & 0xe1e4 ^ 0x40908f2) & locals[77] ^ (locals[105] ^ 0xffffff1f) & 0xe1e4) &
                 locals[48] ^
                 ((locals[21] & 0xffffbfbb ^ ~(locals[105] & 0xffffbfbb)) & locals[48] & 0x409e9f6 ^ 0xff6effdf) &
                 locals[61];
locals[64] = (locals[78] ^ 1) & locals[76];
locals[49] = locals[78] ^ 0xfffffffe;
locals[17] = ((~locals[78] & 1 ^ locals[83] ^ locals[76] ^ locals[11]) & locals[51] ^ (locals[83] ^ locals[76] ^ locals[11]) & locals[78])
                 & locals[62] ^ (locals[49] & (locals[76] ^ locals[11]) ^ locals[78] ^ 0xfffffffe) & locals[14] ^ locals[49] & locals[11]
                 ^ locals[64];
locals[21] = (locals[78] ^ locals[76] ^ 1) & locals[11];
locals[37] = (((locals[62] ^ 1) & (locals[76] ^ locals[11]) ^ locals[62] ^ 1) & locals[14] ^
                  (locals[76] ^ locals[11] ^ 0xfffffffe) & locals[62] ^ locals[11] & 1) & locals[51] ^
                 ~((~locals[83] ^ locals[76] ^ locals[11]) & locals[62]) & locals[78] ^
                 (locals[21] ^ locals[64] ^ locals[78] ^ 1) & locals[14] ^ locals[49] & locals[76] ^ locals[21] ^ 1;
locals[49] = (locals[47] & 0x64e88f16 ^ 0xc3bee17e) & locals[27];
locals[64] = (locals[47] & 0x841ec02a ^ 0x11cc02a) & locals[27];
locals[21] = (~(locals[47] & 0xdf03bed3) & 0x60fdd13d ^ locals[49]) & locals[74];
locals[38] = ((((locals[47] & 0x64e88f16 ^ 0x191cdebb) & locals[27] ^ locals[47] & 0x86a3a954 ^ 0xe45fd039) &
                   locals[74] ^ (locals[47] & 0x18bcdfaf ^ 0x111cdeab) & locals[27] ^
                   (locals[47] ^ 0x3afda9d4) & 0xfeffbfd5) & locals[53] ^
                  (locals[53] & locals[94] ^ ~locals[47] & 0x205d8010 ^ locals[64] ^ locals[21]) & locals[1] ^
                  (locals[47] ^ 0x205d8010) & 0xe45f9611 ^ locals[64] ^ locals[21]) & locals[4] ^
                 ((locals[47] & 0x40019011 ^ locals[49] ^ 0xa65fe878) & locals[74] ^
                  ~(locals[47] & 0x205d8010) & 0xfeffbfd5 ^ locals[64]) & locals[53] ^
                 ~(locals[74] & 0xffff79ef) & locals[47] & 0xe45f9611;
locals[39] = ~(((~(((locals[37] ^ locals[33]) & locals[24] ^ locals[37] ^ locals[33]) & locals[17]) ^ locals[33] & locals[23]) & locals[7]
                    ^ locals[33]) & locals[66]) ^ ~locals[33] & locals[7];
locals[49] = (locals[48] & 0xd963f76d ^ 0xd7fdbf32) & locals[105];
locals[64] = (locals[48] & 0xddfbbf1b ^ 0xd7edbf12) & locals[105];
locals[21] = (locals[48] & 0xf00112e4 ^ locals[49] ^ 0x950f183e) & locals[61];
locals[50] = ~(locals[30] >>> 0x1e) & locals[54] >>> 0x1e;
locals[80] = ~locals[50];
locals[85] = (((((locals[105] ^ 0xa0) & 0x281200a9 ^ locals[48] & 0x69620689) & locals[61] ^
                    ((locals[48] ^ 0xf7edff56) & locals[105] ^ 0x1120028) & 0x497206a9 ^ locals[48] & 0x60100280) &
                   locals[52] ^ locals[64] ^ locals[21] ^ locals[92] ^ 0x951f183e) & locals[19] ^
                  (locals[64] ^ locals[21] ^ locals[92] ^ 0x951f183e) & locals[52] ^ locals[64] ^ locals[21] ^ locals[92] ^ 0x951f183e
                 ) & locals[77] ^
                 ((((locals[48] & 0xd963f76d ^ 0x69620689) & locals[105] ^ locals[48] & 0x4e0fab7f ^ 0x9106b18c) &
                   locals[61] ^ (locals[48] ^ 0xffff5e5f) & locals[105] & 0x4160a7a0 ^ locals[48] & 0x44090ab6 ^
                   0x978db916) & locals[52] ^
                  (locals[105] & 0x968db912 ^ locals[48] & 0xd76cbf12 ^ 0xd3651600) & locals[61] ^ locals[18]) & locals[19] ^
                 (locals[48] & 0xf409fb32 ^ locals[49] ^ 0x6a61e7e1) & locals[61] ^
                 (locals[48] & 0xf090b384 ^ locals[64] ^ locals[21] ^ 0x2b80a185) & locals[52] ^ locals[64] ^ locals[92] ^
                 0x6ae0e7c1;
locals[52] = ~((locals[36] & locals[85]) >>> 0x1e) ^ locals[84] >>> 0x1e;
locals[94] = ~(locals[36] << 2) ^ locals[34] << 2;
locals[56] = ~locals[37];
locals[18] = locals[33] ^ locals[56];
locals[49] = ((~((~locals[62] ^ locals[78]) & locals[37]) ^ locals[62] ^ locals[78]) & locals[33] ^
                  (~(locals[18] & locals[62]) ^ locals[37] ^ locals[33] ^ locals[18] & locals[78]) & locals[17]) & locals[51] ^ locals[62] ^
                 locals[78];
locals[19] = ((locals[47] & 0xa4f71907 ^ 0x18011e81) & locals[27] ^ (locals[47] ^ 0xdc03d6bb) & 0xe7ff3947) &
                 locals[74];
locals[21] = (locals[47] & 0xa4f71907 ^ 0xc2a32144) & locals[27] ^ locals[47] & 0x215d0002;
locals[81] = (((locals[21] ^ 0x40a11107) & locals[74] ^ 0xdea23fc5) & locals[53] ^ (locals[19] ^ locals[13]) & locals[1] ^
                  locals[95] & 0x9ca21f85 ^ ~locals[47] & 0x1aa029c4 ^ locals[19]) & locals[4] ^
                 ((locals[21] ^ 0x86032842) & locals[74] ^ 0xdea23fc5) & locals[53] ^ locals[47] & 0xe45f9611 ^ locals[81];
locals[4] = (locals[35] ^ locals[54]) >>> 0x1e;
locals[13] = (locals[35] ^ locals[54]) << 2;
locals[95] = ((~(locals[56] & locals[78]) ^ locals[37]) & locals[33] ^ (~(locals[18] & locals[78]) ^ locals[37] ^ locals[33]) & locals[17]
         ) & locals[62];
locals[19] = ~(~(locals[67] >>> 0x1e) & locals[81] >>> 0x1e);
locals[53] = locals[97] >>> 0x1e & ~locals[4] ^ 0xfffffffc;
locals[21] = locals[90] & 0xfd77ffcf ^ locals[88] & 0xfaedafff;
locals[1] = (locals[24] ^ locals[7]) * 2;
locals[30] = locals[21] ^ 0xe40c0124;
locals[57] = (locals[88] & 0xef9fd0fb ^ 0xc4e7ee05) & locals[90];
locals[82] = locals[30] & locals[91] ^ locals[88] & 0xd71fdb25 ^ locals[57];
locals[96] = ~(locals[33] * 2);
locals[83] = ~(locals[37] * 2);
locals[40] = ~((locals[37] * 2 ^ locals[96]) & (locals[82] ^ 0x1de924af) * 2 & locals[17] * 2) ^
                 (((locals[90] & 0xef9fd0fb ^ 0xd71fdb25) & locals[33]) * 2 & locals[83] ^ 0xc35b4e8) & locals[88] * 2 ^
                 ((locals[30] & locals[33]) * 2 & locals[83] ^ 0xc42db6a0) & locals[91] * 2 ^
                 ((locals[90] & 0xc4e7ee05 ^ 0x1de924af) & locals[33]) * 2 & locals[83];
locals[5] = locals[5] & locals[35] << 2;
locals[30] = (locals[36] & locals[34]) << 2 ^ 3;
locals[64] = ~((locals[23] ^ locals[66]) & locals[6]) ^ locals[24] ^ locals[66];
locals[70] = (((~(locals[23] & locals[66]) ^ locals[24]) & locals[6] ^ ~(locals[64] & locals[2])) & locals[7] ^
                  ((~locals[2] ^ locals[24]) & locals[6] ^ locals[2]) & locals[66] ^ locals[24]) & locals[1] ^
                 ((~(locals[7] & ~locals[6]) ^ locals[6]) & locals[2] & locals[66] ^ locals[7]) & locals[24] ^ locals[7];
locals[71] = ~((~((locals[66] & ~locals[6] ^ locals[64] & locals[7]) & locals[2]) ^ locals[6] & ~locals[7] & locals[66] ^ locals[24] ^
                    locals[7]) & locals[1]) ^ (~((~(locals[6] & locals[23]) ^ locals[24]) & locals[2]) ^ locals[24]) & locals[7] ^ locals[24];
locals[41] = ~(locals[85] << 2) & (locals[36] ^ locals[34]) << 2;
locals[64] = (locals[1] ^ locals[2]) & locals[24];
locals[68] = (((locals[1] ^ locals[2] ^ locals[64]) & locals[7] ^ locals[1] ^ locals[2] ^ locals[64]) & locals[6] ^
                  (~(locals[23] & locals[7]) ^ locals[24]) & locals[2]) & locals[66] ^ (locals[24] ^ locals[7]) & locals[1] ^
                 ~locals[7] & locals[24];
locals[51] = (~((locals[84] & locals[85]) >>> 0x1e) ^ locals[36] >>> 0x1e & ~(locals[85] >>> 0x1e)) & 3;
locals[1] = ~((locals[37] ^ locals[33]) * 2);
locals[42] = ((locals[33] * 2 & locals[83] ^ locals[17] * 2 & locals[1]) & 0xc42db6a0 ^
                  ((locals[88] & 0xe6040a14 ^ 0xdd67ee8f) & locals[90] ^ (locals[88] ^ 0x4080024) & 0xdcff75ff) * 2) &
                 locals[91] * 2 ^
                 ((locals[33] * 2 & locals[83] ^ locals[17] * 2 & locals[1]) & 0xc35b4e8 ^ 0xaa1a024a) & locals[88] * 2 ^
                 ((locals[88] & 0xed87ca8f ^ 0xc4e7ee05) & locals[90] ^ 0xe216db50) * 2;
locals[69] = ~((locals[70] & (locals[68] ^ locals[71])) << 2) ^ locals[68] << 2;
locals[92] = ~(locals[81] >>> 0x1e) ^ locals[67] >>> 0x1e;
locals[77] = (locals[85] ^ locals[36]) >>> 0x1e ^ locals[84] >>> 0x1e & ~(locals[85] >>> 0x1e);
locals[62] = locals[62] ^ locals[78];
locals[78] = locals[83] & locals[33] * 2;
locals[2] = (locals[68] & locals[70] ^ locals[71]) << 2;
locals[99] = (((locals[78] ^ 0x40202280) & 0xfaefff9e ^ (locals[88] & 0xe6040a14) * 2) & locals[90] * 2 ^
                  ((locals[33] & 0xfaedafff) * 2 & locals[83] ^ 0x4c25b400) & locals[88] * 2 ^
                  (locals[78] ^ 0xf7efffb7) & 0xc8180248) & locals[91] * 2 ^
                 (((locals[33] & 0xef9fd0fb) * 2 & locals[83] ^ 0x43034e8) & locals[90] * 2 ^
                  (locals[78] ^ 0x425b400) & 0xae3fb64a) & locals[88] * 2 ^
                 ~((locals[37] * 2 ^ locals[96]) & (locals[82] ^ 0xe216db50) * 2 & locals[17] * 2) ^
                 ((locals[90] & 0xc4e7ee05 ^ 0xe216db50) & locals[33]) * 2 & locals[83];
locals[1] = ~locals[95] ^ locals[62];
locals[84] = ~((~(locals[1] & locals[76]) ^ locals[95] ^ locals[62]) & locals[11]);
locals[78] = ((locals[95] ^ locals[62]) & locals[76] ^ locals[95] ^ locals[62]) & locals[11] ^
                 (locals[49] & locals[1] ^ locals[95] ^ locals[62]) & locals[76] & locals[14] ^
                 (locals[95] ^ locals[62] ^ locals[84]) & locals[49] ^ ~locals[62] & locals[95];
  }
}
