// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part12 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[3] = ((~locals[105] ^ locals[104] ^ locals[3]) & locals[4] ^ (locals[16] ^ locals[3]) & locals[104] ^ locals[16] & locals[3]) &
         locals[12] ^ (locals[104] & locals[3] ^ locals[7]) & locals[4] ^ locals[1] ^ locals[3];
locals[16] = locals[5] >>> 4;
locals[1] = ~locals[16] & locals[3] >>> 4 ^ locals[89] >>> 4;
locals[2] = (locals[89] & locals[5] ^ locals[3]) & 0xf0000000;
locals[7] = ~(~locals[89] & locals[3] & 0xf0000000) ^ locals[5] & 0xf0000000;
locals[4] = ~(~locals[5] & locals[89] & 0xf0000000) ^ locals[3] & 0xf0000000;
locals[5] = ~(locals[3] >>> 4);
locals[12] = ~(locals[5] & locals[16]) ^ (locals[89] & locals[3]) >>> 4;
locals[16] = locals[5] & locals[89] >>> 4 ^ locals[16];
locals[5] = ~(((locals[12] ^ locals[1]) & (locals[7] ^ locals[2]) ^ locals[7] ^ locals[2]) & locals[16]) ^
                (locals[12] & (locals[7] ^ locals[2]) ^ locals[7] ^ locals[2]) & locals[1] ^ locals[4] ^ locals[2];
locals[3] = locals[2] ^ ~locals[4];
locals[89] = (locals[12] & (locals[4] ^ locals[2]) ^ locals[4] ^ locals[2]) & locals[1] ^
                 ((locals[4] ^ locals[2]) & (locals[12] ^ locals[1]) ^ locals[4] ^ locals[2]) & locals[16] ^ ~(locals[2] & ~locals[4]) & locals[7]
                 ^ locals[4];
locals[12] = ~(locals[12] & locals[3]);
locals[4] = (locals[1] & locals[3] ^ locals[4] ^ locals[2] ^ locals[12]) & locals[16] ^ (locals[4] ^ locals[2] ^ locals[12]) & locals[1] ^
                ~(locals[4] & locals[2]) & locals[7] ^ locals[4];
locals[16] = ~(locals[5] & ~locals[89] & 0xff000000) ^ locals[4] & 0xff000000;
locals[7] = (locals[4] ^ locals[89]) >>> 8;
locals[1] = locals[5] >>> 8;
locals[3] = ~(~(~(locals[4] >>> 8) & locals[1]) & locals[89] >>> 8) ^ locals[1];
locals[1] = ~((locals[89] & locals[5]) >>> 8) & locals[4] >>> 8 ^ locals[1];
locals[2] = locals[89] & 0xff000000 ^ ~(locals[4] & 0xff000000);
locals[12] = (~locals[5] & locals[4] & ~locals[89] ^ locals[89] & locals[5]) & 0xff000000;
locals[89] = ~locals[2] & locals[16];
locals[5] = ~((~((~locals[1] ^ locals[3]) & locals[7]) ^ (locals[2] ^ locals[7]) & locals[16] ^ ~locals[1] & locals[3]) & locals[12]) ^
                (~locals[3] & locals[1] ^ locals[89]) & locals[7] ^ locals[2] ^ locals[16];
locals[4] = locals[12] ^ locals[2];
locals[4] = ~((~((locals[4] ^ locals[1] ^ locals[3]) & locals[16]) ^ (~locals[12] ^ locals[2]) & locals[1] ^
                   (locals[4] ^ locals[1]) & locals[3] ^ locals[12] ^ locals[2]) & locals[7]) ^
                ((locals[4] ^ locals[16]) & locals[1] ^ locals[12] ^ locals[2] ^ locals[16]) & locals[3] ^ locals[4] & locals[16] ^ locals[2];
locals[16] = (~((locals[1] ^ locals[3]) & locals[2]) ^ (locals[1] ^ locals[3]) & locals[16] ^ locals[1] ^ locals[3]) & locals[7] ^
                 (~((~locals[2] ^ locals[16]) & locals[1]) ^ locals[2] ^ locals[16]) & locals[3] ^ (locals[89] ^ locals[2]) & locals[12] ^
                 locals[2] ^ locals[16];
locals[2] = (~locals[4] ^ locals[5]) & locals[16] & 0xffff0000 ^ 0xffff;
locals[104] = (locals[4] ^ locals[5]) >>> 0x10;
locals[12] = ~(locals[4] & 0xffff0000) ^ locals[5] & 0xffff0000;
locals[1] = ~(locals[4] >>> 0x10) & locals[5] >>> 0x10;
locals[7] = ~locals[5] & locals[4] & 0xffff0000;
locals[3] = ~locals[1] ^ locals[104];
locals[4] = (~(~(locals[5] >>> 0x10) & locals[4] >>> 0x10) ^ locals[16] >>> 0x10 & ~locals[104]) & 0xffff;
locals[89] = ~(((locals[7] ^ locals[12]) & locals[3] ^ locals[1] ^ locals[104]) & locals[2]) ^
                 (~(locals[3] & locals[7]) ^ locals[1] ^ locals[104]) & locals[12] ^ (locals[4] ^ locals[7]) & locals[3] ^ locals[104];
locals[3] = ((locals[1] ^ locals[7]) & locals[12] ^ ~(locals[3] & locals[4]) ^ ~locals[7] & locals[1]) & locals[2] ^
                (~(~locals[7] & locals[12]) ^ locals[104] & locals[4] ^ locals[7]) & locals[1] ^ locals[104];
locals[2] = ((locals[7] ^ locals[2]) & (locals[1] ^ locals[104]) ^ locals[1] ^ locals[104]) & locals[12] ^ locals[1] & locals[104] ^ locals[2];
locals[4] = locals[89] ^ locals[3];
locals[105] = locals[2] & locals[4];
locals[5] = ~locals[105] ^ locals[89];
locals[8] = (~(locals[47] & locals[5]) ^ locals[89] ^ locals[105]) & locals[18] ^
                (locals[89] ^ locals[47] & locals[5] ^ locals[105]) & locals[76] ^ locals[2];
locals[7] = ~locals[89];
locals[16] = ~locals[88];
locals[61] = locals[89] & locals[16];
locals[1] = (~locals[61] ^ locals[88]) & locals[28];
locals[90] = ~locals[2];
locals[1] = ((~((~(locals[28] & (locals[88] ^ locals[7])) ^ locals[61]) & locals[9]) ^ locals[89] ^ locals[1]) & locals[2] ^ locals[89] ^
                 locals[9]) & locals[3] ^
                (~(((locals[2] ^ locals[28] & locals[90]) & locals[88] ^ locals[28]) & locals[89]) ^ locals[28] & locals[16]) & locals[9] ^
                locals[1];
locals[104] = ~((~(((locals[28] ^ locals[88]) & (locals[89] ^ locals[90]) ^ locals[2] ^ locals[89]) & locals[9]) ^
                     (~(locals[88] & (locals[89] ^ locals[90])) ^ locals[2] ^ locals[89]) & locals[28] ^ locals[2]) & locals[3]) ^
                  ((~((~locals[28] ^ locals[88]) & locals[9]) ^ locals[28] & locals[16]) & locals[2] ^ locals[9]) & locals[89] ^ locals[9];
locals[12] = ~(locals[76] & locals[7]) ^ locals[89];
locals[47] = (((locals[3] ^ ~(locals[18] & locals[4])) & locals[76] ^ locals[18] & locals[7]) & locals[47] ^
                  (locals[3] ^ locals[12]) & locals[18] ^ locals[3] ^ locals[76]) & locals[2] ^
                 (~locals[76] & locals[89] ^ locals[47] & locals[12]) & locals[18] ^ locals[76];
locals[48] = ~locals[3];
locals[18] = ((locals[89] ^ locals[3] ^ ~(locals[18] & locals[4])) & locals[76] ^ (locals[3] ^ locals[7]) & locals[18] ^ locals[89] ^
                  locals[3]) & locals[2] ^ (~(~locals[18] & locals[76]) ^ locals[18]) & locals[89] ^ locals[18];
locals[11] = locals[48] & locals[94];
locals[91] = (~((~((~(locals[75] & locals[90]) ^ locals[2]) & locals[94]) ^ locals[75]) & locals[89]) ^
                  ~(((locals[89] ^ locals[94]) & locals[75] ^ locals[89] ^ locals[94]) & locals[3]) & locals[2] ^
                  locals[75] & (locals[94] ^ locals[90]) ^ locals[94]) & locals[22] ^
                 (~(((~locals[11] ^ locals[3]) & locals[89] ^ locals[3] ^ locals[11]) & locals[2]) ^ locals[94]) & locals[75] ^
                 locals[89] & (locals[94] ^ locals[90]);
locals[12] = locals[2] ^ locals[13];
locals[20] = (~(locals[60] & locals[5]) ^ locals[21] & locals[5]) & locals[30] ^ locals[60];
locals[64] = (~((~(((~locals[22] ^ locals[94]) & locals[3] ^ locals[22]) & locals[89]) ^ locals[3] & ~locals[94]) & locals[2]) ^
                  locals[89] & ~locals[94]) & locals[75] ^ (~(locals[22] & locals[48]) & locals[2] ^ locals[94]) & locals[89] ^ locals[2] ^
                 locals[94];
locals[28] = ((~((~(locals[9] & (locals[88] ^ locals[7])) ^ locals[88] ^ locals[61]) & locals[2]) ^ (locals[9] ^ locals[16]) & locals[89]
                                                                              ^ locals[88] ^ locals[9]) & locals[28] ^
                  ((~(locals[2] & locals[16]) ^ locals[88]) & locals[89] ^ locals[2] ^ locals[88]) & locals[9] ^ locals[2] & locals[7]) &
         locals[3] ^ (~((~((~(locals[28] & locals[90]) ^ locals[2]) & locals[89]) ^ locals[28]) & locals[88]) ^ locals[89]) &
         locals[9] ^ locals[89];
locals[105] = (~(locals[30] & (locals[89] ^ locals[105])) ^ locals[60]) & locals[21] ^
                  (locals[60] ^ locals[89] ^ locals[105]) & locals[30] ^ locals[60];
locals[16] = (locals[60] & locals[4] ^ locals[89] ^ locals[3]) & locals[2];
locals[16] = ~((~locals[60] & locals[89] ^ ~locals[16] ^ locals[30]) & locals[21]) ^ (locals[89] ^ locals[30]) & locals[60] ^ locals[89] ^
                 locals[16];
locals[75] = ~((~((~((~(locals[94] & locals[4]) ^ locals[3]) & locals[75]) ^ locals[3] ^ locals[94] & locals[4]) & locals[22]) ^
                    (locals[3] ^ locals[11]) & locals[75] ^ locals[89]) & locals[2]) ^
                 (~((~(locals[75] & locals[7]) ^ locals[89]) & locals[22]) ^ locals[89] ^ locals[75]) & locals[94] ^ locals[89] ^ locals[75];
locals[5] = ((locals[58] ^ locals[74]) & locals[13] ^ locals[58] & locals[74]) & locals[5];
locals[7] = ((~((~(locals[74] & locals[4]) ^ locals[89]) & locals[2]) ^ ~locals[74] & locals[89] ^ locals[74]) & locals[58] ^
                 (~(locals[2] & locals[7]) ^ locals[89]) & locals[74]) & locals[13] ^ locals[2] & locals[58] & locals[74] & locals[48];
locals[23] = (locals[49] ^ locals[83]) & locals[53] ^ locals[23];
dst[0] = (locals[75] & 0xed7dbcdf ^ locals[91] & 0x12cbdba5 ^ locals[64] & 0xffb6677a ^ 0x1d07e7e4) & locals[23] ^
               (locals[91] & 0xbd4a7b31 ^ locals[64] & 0x5037c7ee ^ 0x8bf91441) & locals[75] ^
               (locals[91] & 0xaf81a094 ^ 0x24fc3831) & locals[64] ^ locals[91] & 0xf0fed7df ^ 0xed9bdeb5;
dst[1] = (locals[64] & 0x70effbbd ^ locals[91] & 0x8f35044a ^ locals[75] & 0xffdafff7 ^ 0xf0a30e7e) & locals[23] ^
                 (locals[64] & 0xd06945eb ^ locals[91] & 0x2fb3ba1c ^ 0xe68469a6) & locals[75] ^
                 (locals[91] & 0xa086be56 ^ 0x1f16d398) & locals[64] ^ locals[91] & 0x566df5e1 ^ 0x8d90abbd;
dst[2] = (locals[75] & 0x9be7f779 ^ locals[64] & 0xff5f9fef ^ locals[91] & 0x64b86896 ^ 0xe259b10d) & locals[23] ^
                 (locals[64] & 0x705c256d ^ locals[91] & 0xebbbd214 ^ 0x1d42aedb) & locals[75] ^
                 (locals[91] & 0x8f03ba82 ^ 0xf2a95d56) & locals[64] ^ locals[91] & 0x19560f7b ^ 0x963163d4;
dst[3] = ((locals[8] & 0xbffd757d ^ locals[19] & 0x45029e9a ^ 0xc2128be2) & locals[18] ^
                  (locals[19] & 0xfaffebe7 ^ locals[47] & 0xbffd757d ^ 0x7deffe9f) & locals[8] ^ locals[19] & 0x197aa67d ^
                  0x45897cbf) & locals[92] ^
                 ((locals[19] & 0xbffd757d ^ locals[8] & 0xfaffebe7 ^ locals[18] & 0x45029e9a ^ 0x197aa67d) & locals[92] ^
                  (locals[8] & 0xfaffebe7 ^ locals[18] & 0x45029e9a ^ 0xa687d300) & locals[19]) & locals[10] ^
                 ((locals[47] & 0x45029e9a ^ 0x9e6ab305) & locals[8] ^ 0x38fde065) & locals[18] ^
                 (locals[47] & 0x5c7838e7 ^ 0xe31e2fdf) & locals[8] ^ 0xa1251870;
locals[3] = locals[18] & 0xa4773123 ^ locals[8] & 0x5f88fedc;
dst[4] = ((locals[19] & 0xa4773123 ^ locals[8] & 0xfbffcfff ^ 0x5c88f204) & locals[18] ^
                  (locals[19] & 0x5f88fedc ^ locals[47] & 0xfbffcfff ^ 0xa7773dfb) & locals[8] ^ locals[19] & 0x3c06812 ^
                  0xbce413e4) & locals[92] ^
                 ((locals[19] & 0xfbffcfff ^ locals[3] ^ 0x3c06812) & locals[92] ^ (locals[3] ^ 0xf83fa7ed) & locals[19]) &
                 locals[10] ^ ((locals[47] & 0xa4773123 ^ 0xfb3fab35) & locals[8] ^ 0x3936cdb) & locals[18] ^
                 (locals[47] & 0xa7b75931 ^ 0x4448d40a) & locals[8] ^ 0xf6274624;
locals[3] = locals[29] ^ locals[7];
dst[5] = ((locals[8] & 0xf632bbea ^ locals[19] & 0x1bcd4c55 ^ 0x29ed649d) & locals[18] ^
                  (locals[19] & 0xedfff7bf ^ locals[47] & 0xf632bbea ^ 0xdfdfdf77) & locals[8] ^ locals[19] & 0xfd4dd398 ^
                  0x32928c87) & locals[92] ^
                 ((locals[19] & 0xf632bbea ^ locals[8] & 0xedfff7bf ^ locals[18] & 0x1bcd4c55 ^ 0xfd4dd398) & locals[92] ^
                  (locals[8] & 0xedfff7bf ^ locals[18] & 0x1bcd4c55 ^ 0xb7f6872) & locals[19]) & locals[10] ^
                 ((locals[47] & 0x1bcd4c55 ^ 0xcf6dfb50) & locals[8] ^ 0xe41e97ef) & locals[18] ^
                 (locals[47] & 0xe6809fcd ^ 0x19e1e038) & locals[8] ^ 0x3655c0ba;
locals[2] = ~locals[12] & locals[5];
locals[4] = locals[29] & 0xffb6677a;
dst[6] = (((locals[12] ^ 0x4d30200a) & 0xed7dbcdf ^ locals[29] & 0x12cbdba5) & locals[7] ^
                  (locals[3] & 0x12cbdba5 ^ 0xf07a5b3b) & locals[78] ^ locals[29] & 0x42fc1c4b ^ locals[2] & 0xed7dbcdf ^
                  0x96fef3a5) & locals[80] ^
                 ((locals[78] & 0x12cbdba5 ^ 0x4d30200a) & locals[29] ^ (locals[4] ^ 0xfcc3c41) & locals[12] ^ 0xe2350c7a)
                 & locals[7] ^ ((locals[7] & 0x12cbdba5 ^ locals[4] ^ 0x1d07e7e4) & locals[12] ^ locals[7] & 0x12cbdba5 ^
                            locals[4] ^ 0x1d07e7e4) & locals[5] ^ (locals[78] & 0xe2b1809e ^ 0x39fbdfd5) & locals[29] ^
                 0xf09c3951;
locals[4] = locals[29] & 0x70effbbd;
dst[7] = (((locals[12] ^ 0x20ca4b95) & 0xffdafff7 ^ locals[29] & 0x8f35044a) & locals[7] ^
                  (locals[3] & 0x8f35044a ^ 0xf79f189) & locals[78] ^ locals[29] & 0x5f5c41a1 ^ locals[2] & 0xffdafff7 ^
                  0x162767d8) & locals[80] ^
                 ((locals[78] & 0x8f35044a ^ 0x20ca4b95) & locals[29] ^ (locals[4] ^ 0x7f960a34) & locals[12] ^ 0xd958f1ab
                 ) & locals[7] ^
                 ((locals[7] & 0x8f35044a ^ locals[4] ^ 0xf0a30e7e) & locals[12] ^ locals[7] & 0x8f35044a ^ locals[4] ^
                  0xf0a30e7e) & locals[5] ^ (locals[78] & 0x804cf5c3 ^ 0xefb5dde6) & locals[29] ^ 0x7d33a5c3;
locals[4] = locals[29] & 0xff5f9fef;
dst[8] = (((locals[12] ^ 0xf61d9ce6) & 0x9be7f779 ^ locals[29] & 0x64b86896) & locals[7] ^
                  (locals[3] & 0x64b86896 ^ 0x79be4674) & locals[78] ^ locals[29] & 0x14e44dfb ^ locals[2] & 0x9be7f779 ^
                  0xff1b1fd6) & locals[80] ^
                 ((locals[78] & 0x64b86896 ^ 0x92059460) & locals[29] ^ (locals[4] ^ 0x86e1d99b) & locals[12] ^ 0x7dee67ed
                 ) & locals[7] ^
                 ((locals[7] & 0x64b86896 ^ locals[4] ^ 0xe259b10d) & locals[12] ^ locals[7] & 0x64b86896 ^ locals[4] ^
                  0xe259b10d) & locals[5] ^ (locals[78] & 0x1d062ee2 ^ 0x10f0ec5b) & locals[29] ^ 0x7468d2d9;
locals[2] = locals[17] ^ locals[20];
locals[4] = locals[16] ^ locals[105];
locals[78] = locals[17] ^ locals[16];
locals[3] = locals[17] & 0x45029e9a;
dst[9] = ((locals[4] & 0xbffd757d ^ locals[3] ^ 0xc2128be2) & locals[20] ^
                  (locals[2] & 0x45029e9a ^ 0x2197c678) & locals[6] ^ locals[16] & 0xbffd757d ^ locals[17] & 0xa687d300 ^
                  0x45897cbf) & locals[59] ^
                 (((locals[4] ^ 0xc7129ffa) & 0xfaffebe7 ^ locals[3]) & locals[20] ^ locals[16] & 0xfaffebe7 ^
                  locals[17] & 0xa687d300 ^ 0xbf661738) & locals[6] ^
                 (locals[105] & 0xe3854d9a ^ locals[16] & 0xa687d300 ^ locals[3] ^ 0x38fde065) & locals[20] ^
                 locals[78] & 0xa687d300 ^ 0xa1251870;
locals[3] = locals[17] & 0xa4773123;
dst[10] = ((locals[4] & 0xfbffcfff ^ locals[3] ^ 0x5c88f204) & locals[20] ^
                   (locals[2] & 0xa4773123 ^ 0xc064ca) & locals[6] ^ locals[16] & 0xfbffcfff ^ locals[17] & 0xf83fa7ed ^
                   0xbce413e4) & locals[59] ^
                  (((locals[4] ^ 0xfcfff327) & 0x5f88fedc ^ locals[3]) & locals[20] ^ locals[16] & 0x5f88fedc ^
                   locals[17] & 0xf83fa7ed ^ 0xe3ff8d3b) & locals[6] ^
                  (locals[16] & 0xf83fa7ed ^ locals[105] & 0x5c4896ce ^ locals[3] ^ 0x3936cdb) & locals[20] ^
                  locals[78] & 0xf83fa7ed ^ 0xf6274624;
locals[3] = locals[17] & 0x1bcd4c55;
dst[0xb] = ((locals[4] & 0xf632bbea ^ locals[3] ^ 0x29ed649d) & locals[20] ^
                    (locals[2] & 0x1bcd4c55 ^ 0x395f40ba) & locals[6] ^ locals[16] & 0xf632bbea ^ locals[17] & 0xb7f6872 ^
                    0x32928c87) & locals[59] ^
                   (((locals[4] ^ 0x29ed649d) & 0xedfff7bf ^ locals[3]) & locals[20] ^ locals[16] & 0xedfff7bf ^
                    locals[17] & 0xb7f6872 ^ 0xff617ff5) & locals[6] ^
                   (locals[16] & 0xb7f6872 ^ locals[105] & 0x10b22427 ^ locals[3] ^ 0xe41e97ef) & locals[20] ^
                   locals[78] & 0xb7f6872 ^ 0x3655c0ba;
locals[78] = locals[104] ^ locals[28];
locals[3] = locals[104] ^ locals[14];
locals[4] = locals[14] & 0xed7dbcdf;
locals[2] = (~locals[104] ^ locals[14] ^ locals[28]) & locals[1];
dst[0xc] = ((locals[3] & 0xed7dbcdf ^ locals[1] & 0xffb6677a ^ 0xbd4a7b31) & locals[62] ^
                    ((locals[28] ^ 0xb2cfdff5) & 0xffb6677a ^ locals[4]) & locals[104] ^ locals[2] & 0xffb6677a ^
                    locals[14] & 0x1d07e7e4 ^ 0x39fbdfd5) & locals[27] ^
                   ((locals[104] & 0x12cbdba5 ^ 0xe2b1809e) & locals[28] ^
                    (locals[78] & 0xed7dbcdf ^ 0x5ffbfbaf) & locals[62] ^ locals[14] & 0xffb6677a ^
                    locals[104] & 0x5037c7ee ^ 0xdb4a5f4b) & locals[1] ^
                   ((locals[62] & 0xed7dbcdf ^ 0xf07a5b3b) & locals[28] ^ locals[4] ^ 0x6684a89e) & locals[104] ^
                   (locals[4] ^ 0x6684a89e) & locals[62] ^ locals[14] & 0x1d07e7e4 ^ 0xf09c3951;
locals[4] = locals[14] & 0xffdafff7;
dst[0xd] = ((locals[1] & 0x70effbbd ^ locals[3] & 0xffdafff7 ^ 0x2fb3ba1c) & locals[62] ^
                    ((locals[28] ^ 0xdf35b46a) & 0x70effbbd ^ locals[4]) & locals[104] ^ locals[2] & 0x70effbbd ^
                    locals[14] & 0xf0a30e7e ^ 0xefb5dde6) & locals[27] ^
                   ((locals[78] & 0xffdafff7 ^ 0xafff4fdf) & locals[62] ^
                    (locals[104] & 0x8f35044a ^ 0x804cf5c3) & locals[28] ^ locals[14] & 0x70effbbd ^
                    locals[104] & 0xd06945eb ^ 0x6ff92825) & locals[1] ^
                   ((locals[62] & 0xffdafff7 ^ 0xf79f189) & locals[28] ^ locals[4] ^ 0x195e9651) & locals[104] ^
                   (locals[4] ^ 0x195e9651) & locals[62] ^ locals[14] & 0xf0a30e7e ^ 0x7d33a5c3;
locals[4] = locals[14] & 0x9be7f779;
dst[0xe] = ((locals[1] & 0xff5f9fef ^ locals[3] & 0x9be7f779 ^ 0xebbbd214) & locals[62] ^
                    ((locals[28] ^ 0x6d5a0b8f) & 0xff5f9fef ^ locals[4]) & locals[104] ^ locals[2] & 0xff5f9fef ^
                    locals[14] & 0xe259b10d ^ 0x10f0ec5b) & locals[27] ^
                   ((locals[104] & 0x64b86896 ^ 0x1d062ee2) & locals[28] ^
                    (locals[78] & 0x9be7f779 ^ 0xf6bdfcf6) & locals[62] ^ locals[104] & 0x705c256d ^
                    locals[14] & 0xff5f9fef ^ 0xdf6c2b9) & locals[1] ^
                   ((locals[62] & 0x9be7f779 ^ 0x79be4674) & locals[28] ^ locals[4] ^ 0x86a559a2) & locals[104] ^
                   (locals[4] ^ 0x86a559a2) & locals[62] ^ locals[14] & 0xe259b10d ^ 0x7468d2d9;
  }
}
