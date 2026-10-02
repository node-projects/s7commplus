// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[43] = src[0x24];
locals[78] = src[0x26];
locals[21] = src[0x25];
locals[75] = src[2];
locals[111] = src[1];
locals[42] = src[0];
locals[91] = (locals[78] ^ 0x2008000) & locals[21];
locals[44] = ((locals[78] & 0xdeeeffef ^ locals[21] ^ 0xbf7effff) & locals[43] ^ (locals[78] ^ 0x20800002) & locals[21] ^
                  locals[78] & 0x9eefffed ^ 0x61100012) & locals[75] & 0xe1910012;
locals[22] = src[0x33];
locals[41] = ~(((((locals[78] & 0x12c0e0aa ^ 0xf7138510) & locals[21] ^ locals[78] & 0x50200000 ^ 0xb1122010) &
                     locals[43] ^ ((locals[78] ^ 0x30200400) & locals[21] ^ 0x71300510) & 0xf1313538 ^
                     locals[78] & 0x90012522) & locals[75] ^
                    (((locals[78] & 0x10c040a2 ^ 0x10100) & locals[21] ^ locals[78] & 0x84020000 ^ 0x10020000) &
                        locals[43] ^ (~(locals[21] & 0x10120) & locals[78] ^ 0x20100) & 0x4030122 ^ locals[44]) & locals[111] ^
                    ((locals[78] & 0x4060aa ^ 0x10020500) & locals[21] ^ locals[78] & 0x90020000 ^ 0x2000) & locals[43] ^
                    (locals[78] ^ 0xffffced7) & locals[21] & 0x10003528 ^ locals[78] & 0x10022522 ^ 0x84810000) &
                   locals[42]) ^
                 ((((locals[78] & 0x12c0e08a ^ 0xc3108110) & locals[21] ^ locals[78] & 0x40000008 ^ 0x91102018) &
                      locals[43] ^ (locals[21] & 0xc1103110 ^ 0x8000210a) & locals[78] ^ 0x41100118) & locals[111] ^
                  ((locals[78] & 0x1280a008 ^ 0xe7128012) & locals[21] ^ locals[78] & 0x40200002 ^ 0xb1122012) &
                  locals[43] ^ ((locals[78] ^ 0x20200002) & locals[21] ^ locals[78] & 0x9ecfffe5 ^ 0x61300012) &
                  0xe130201a) & locals[75] ^
                 ((locals[91] ^ 0xfd3f3f5d) & locals[111] & 0x12c0c0a2 ^ (locals[78] & 0x1000002a ^ 0x20000) & locals[21]
                                                               ^ 0x8680a008) & locals[43] ^
                 (~(~(locals[21] & 0xfffffffd) & locals[111]) & 0x22 ^ locals[21] & 0x28) & locals[78];
locals[18] = src[0x35];
locals[16] = src[0x11];
locals[17] = src[0x10];
locals[130] = src[0xf];
locals[19] = src[0x34];
locals[45] = src[0x35] & 0x6ee7ed72;
locals[119] = src[0x34];
locals[89] = src[0x1d];
locals[13] = src[0x1b];
locals[1] = ~(((((src[0x34] & 6 ^ ~(locals[18] & 0xfffffffb)) & src[0x33] ^ (src[0x35] ^ 4) & src[0x34] ^
                     ~(src[0x35] & 0xfffbfffb)) & src[0x11] & 0x4060006 ^
                    (((src[0x35] ^ 0xf7fff719) & src[0x34] ^ (locals[18] ^ 0xdfffff7f) & 0xffffffdb) &
                        src[0x33] ^ ~(~locals[19] & src[0x35]) & 2) & 0xa80008e7) & src[0x10] ^
                   (((locals[45] ^ 0x63102012) & src[0x34] ^ src[0x35] & 0x2bb14d50 ^ 0x9f5ed50) & src[0x33] ^
                    (src[0x35] & 0x40000 ^ 0x1100000) & src[0x34] ^ 0x1140000) & src[0x11] ^
                   ((src[0x35] ^ 2) & src[0x34] ^ src[0x35] & 0xfbbd7ff9 ^ 0xe1c506) & src[0x33] &
                   0xce7cd46 ^ locals[119] & 0x1100006 ^ 0x8081840) & src[0xf]) ^
                (((((src[0x35] ^ 0xf318321b) & locals[119] ^ src[0x35] & 0xbbbd5fd9 ^ 0x99f9ff59) & src[0x11]
                   ^ ((src[0x35] ^ 0xf7fff71b) & locals[119] ^ src[0x35] & 0xa0008d0 ^ 0x8002850) & 0x4a0028f4)
                  & src[0x10] ^
                  ((src[0x35] ^ 0xfbbd7f5f) & src[0x34] ^ src[0x35] & 0xbbbd5fdd ^ 0xbbfdff5d) & src[0x11]
                  & 0xd55ab2ab ^ src[0x35] & 0x911c1219 ^ 0x91183219) & 0xeee7edf7 ^
                 (src[0x35] & 0x84062017 ^ 0x280028f4) & src[0x34]) & src[0x33] ^ src[0x34] & 0xb9181aef;
locals[14] = src[9];
locals[57] = src[0x1c];
locals[15] = src[0xb];
locals[58] = src[10];
locals[71] = src[9];
locals[92] = (locals[71] & 0xe80580cb ^ 0xc065ae05) & locals[89];
locals[2] = ~(locals[14] & 0x40);
locals[117] = locals[71] & 0x50050141 ^ 0x1861248f;
locals[46] = locals[14] & 0xc065ae05;
locals[93] = (((((locals[14] & 0xc7fffe35 ^ locals[89] ^ 0xbf9adbfe) & locals[57] ^ locals[14] & 0x40050001) &
                       0xf865afcf ^ (locals[14] & 0xc0058001 ^ 0x11000140) & locals[89] ^ 0x11000140) & locals[13] ^
                   (~(locals[14] & 0xfbedafbf) & (locals[89] ^ 0xbf9adbfe) & locals[57] ^ locals[14] & 0x612405) &
                   0xc477fe45 ^ (locals[46] ^ 0x5d04008e) & locals[89] ^ 0xe077ff41) & locals[15] ^
                  ((((locals[14] ^ 0x2080070) & locals[89] ^ (locals[14] ^ 0x50) & 0xfd77ffdf) & 0x528d0171 ^
                    ((src[9] ^ 0x879ada74) & locals[89] & 0xfd77ffcf ^ locals[14] ^ 0x871ada74) & locals[57]) & locals[13]
                   ^ locals[14] & 0xe716db50) & 0xfaedafff ^
                  (~(locals[14] & 0xfbedafff) & ~(locals[89] & 0xfdf7ffcf) & locals[57] ^ 0xfbf7ffdb) & 0x861ada74 ^
                  (locals[14] & 0x18e1248f ^ 0x4000004) & locals[89]) & locals[58] ^
                 ((((locals[14] ^ 0xb8f3ff8f) & locals[89] ^ (locals[14] ^ 0x10001) & 0x41050051) & 0xc78fc071 ^
                   (locals[14] & 0x6a8d00fb ^ locals[92] ^ 0xe12405) & locals[57]) & locals[13] ^
                  ((locals[14] & 0x101040 ^ 0x44040004) & locals[89] ^ locals[14] & 0x2181070 ^ 0x4000004) & locals[57] ^
                  (locals[14] & 0x8983c08b ^ 0xc4e7ee05) & locals[89] ^ locals[14] & 0xe616d050 ^ 0xc006ca00) & locals[15]
                 ^ ((locals[117] & locals[89] ^ locals[14] & 0x50050151 ^ 0xe2048b50) & locals[57] ^
                    (locals[71] & 0x51050151 ^ 0xfe16d0da) & locals[89] ^ (locals[14] ^ 0xeefefffe) & 0x51050151) &
                 locals[13] ^ (~(locals[14] & 0x50) & 0x8212da50 ^ locals[89] & locals[2] & 0xf977ffcb) & locals[57] ^
                 (locals[14] & 0x11010001 ^ 0xd906ca8a) & locals[89] ^ ~(locals[14] & 0x40040150) & 0xe216db50;
locals[77] = src[0x2f];
locals[59] = src[0x2e];
locals[60] = src[0x2d];
locals[119] = src[9];
locals[47] = (locals[14] & 0x20000040 ^ 0x101040) & src[10];
locals[128] = src[0x23];
locals[76] = src[0x22];
locals[90] = src[0x21];
locals[94] = ~(((((locals[14] & 0x1a612f9f ^ 0x2125a14) & src[0x2f] ^ (locals[14] ^ 0xa79ada74) & 0xda65a58b)
                     & src[0x2e] ^
                     ((src[0x2f] & 0x18737f8f ^ 0xd865a58b) & src[0x2e] ^ src[0x2f] & 0x28602ece ^
                      0xb0018a01) & src[0xb] ^ (locals[119] ^ 0xa44) & src[0x2f] & 0x28602ece ^
                     (locals[119] ^ 0xcffefffe) & 0xb0018a01) & src[10] ^
                    (((locals[119] & 0xa13509b ^ 0x636e05) & src[0x2f] ^ src[9] & 0xca05808b ^ 0xc065a401) &
                     src[0x2e] ^ (src[9] & 0x280000ca ^ 0x602e04) & src[0x2f] ^ src[9] & 0xa0018001 ^
                     0x80018a01) & src[0xb] ^
                    ((src[9] & 0x10010111 ^ 0x2125b10) & src[0x2f] ^ src[9] & 0x50050101 ^ 0x20000150) &
                    src[0x2e] ^ src[0x2f] & locals[2] & 0x20000a40 ^ src[9] & 0x90018a45 ^ 0x5aed25ff) &
                   src[0x2d]) ^
                 (((src[10] ^ src[9]) & (src[0x2f] & 0x20101040 ^ 0x60040000) ^ 0x40040000) & src[0xb] ^
                  (locals[2] & 0x20101040 ^ locals[47]) & src[0x2f] ^ (src[10] & 0x60040000 ^ 0xc2048050) & src[9]
                  ^ 0x8212d050) & src[0x2e] ^ src[9] & 0x82088a74;
locals[48] = locals[128] & 0x1002;
locals[3] = locals[128] & 0x8000846;
locals[23] = ((~locals[76] ^ locals[128] & 0xfffffffb) & locals[90] ^ locals[48] ^ 0xfeeffff9) & 0x9181846 ^
                 (locals[3] ^ 0x9180844) & locals[76];
locals[118] = ~locals[128];
locals[119] = (locals[76] ^ 4) & locals[90];
locals[119] = ~(((((locals[128] & 0x9181842 ^ 4) & locals[76] ^ 4) & locals[90] ^
                      (locals[128] ^ 4) & locals[76] & 0x5ffc506 ^ locals[17] & locals[23] ^ locals[128] & 0xcab4d42) &
                     locals[130] ^ (((locals[3] ^ 0x1180002) & locals[76] ^ (locals[128] ^ 0xfffffffb) & 0x5ffc506) &
                         locals[90] ^ locals[76] & 0x1180000 ^ locals[128] & 0x8e1cd40 ^ 0xe9c500) & locals[17] ^
                     ((locals[48] ^ 0x8080842) & locals[76] ^ locals[118] & 0xcab4d42) & locals[90] ^
                     (locals[128] & 0x8e1cd40 ^ 0x8080840) & locals[76] ^ 0x5569006) & locals[16]) ^
                  ((((locals[76] & 0x1180002 ^ locals[119] ^ 0xfeefeffb) & locals[17] ^ locals[119]) & 0x9181846 ^
                    locals[76] & 0x5ffc502 ^ 0xcab4d42) & locals[130] ^
                   (locals[119] ^ locals[76] & 0x1180000 ^ 0xfeeffffb) & locals[17] & 0x9180844 ^
                   (locals[90] & 0x8081840 ^ 0xe9c500) & locals[76] ^ 0x5569006) & locals[128];
locals[20] = src[5];
locals[32] = src[4];
locals[61] = src[3];
locals[79] = ~((((((locals[78] ^ 0xef7fffff) & 0xfffefaff ^ locals[21]) & locals[43] ^
                      (locals[78] ^ 0x10800400) & locals[21] ^ locals[78] ^ 0x10000500) & locals[75] & 0x90810500 ^
                     ((locals[78] & 0x90800000 ^ 0x10100) & locals[21] ^ locals[78] & 0x84020000 ^ 0x10020000) &
                     locals[43] ^ (~(locals[21] & 0xfbfdffff) & locals[78] ^ 0x20100) & 0x84030100) & locals[111] ^
                    (((locals[78] ^ 0x400) & locals[21] ^ locals[78]) & 0x10500 ^
                     ((locals[78] & 0x9280a008 ^ 0x86038500) & locals[21] ^ 0x90022000) & locals[43] ^ 0x10000000) &
                    locals[75] ^ ((locals[78] & 0x80002008 ^ 0x10020500) & locals[21] ^ locals[78] & 0x90020000 ^ 0x2000)
                    & locals[43] ^ (locals[78] ^ 0x10000400) & locals[21] & 0x90000500 ^ ~locals[78] & 0x10020500
                     ) & locals[42]) ^
                 ((((locals[78] ^ 0xef7fdff7) & locals[21] ^ 0xfd7f7ff7) & locals[111] & 0x9280a008 ^
                   (locals[78] & 0x9280a008 ^ 0x86028000) & locals[21] ^ 0x80022008) & locals[43] ^ 0x7130051a) &
                 locals[75] ^ ((locals[78] & 0x10000008 ^ 0x20000) & locals[21] ^
                           (locals[91] ^ 0xfd7f7fff) & locals[111] & 0x12808000 ^ locals[78] & 0x80002008 ^ 0x10020000
                 ) & locals[43] ^ locals[78] & 0x804070aa;
locals[29] = src[0x17];
locals[80] = (locals[20] ^ 0x10001e81) & locals[32];
locals[12] = src[0x16];
locals[28] = src[0x15];
locals[95] = (locals[20] ^ 0x1014deab) & locals[32];
locals[49] = ((locals[20] ^ 0xffffe7fe) & 0x84a21905 ^ locals[32] & 0x98a21f85) & locals[61];
locals[96] = ~(locals[20] & 0xfef7ffff) & locals[32];
locals[30] = src[7];
locals[33] = src[0x2c];
locals[81] = ((((locals[20] & 0x98b7dfbf ^ 0xdbbeffef) & locals[32] ^ locals[20] & 0x5b083ec1 ^ 0x980a48aa) &
                   locals[61] ^ ((locals[80] ^ locals[20] ^ 0x18a00984) & 0x9ca21f85 ^ locals[49]) & locals[29] ^
                   (locals[20] & 0x1015debb ^ 0x111cdeab) & locals[32] ^ locals[20] & 0x52003ec1 ^ 0xc8bf9715) &
                  locals[12] ^ (((locals[20] & 0x80b71907 ^ 0x5b1c3ec3) & locals[32] ^ locals[20] & 0xe7ea3945 ^
                             0x24e80906) & locals[61] ^ (locals[20] & 0xbcf71f87 ^ 0x111c1e83) & locals[32] ^
                            locals[20] & 0xdea23fc5 ^ 0xfc5f1081) & locals[29] ^
                  ((src[5] & 0x80b6c13e ^ 0x981ec8aa) & locals[32] ^ locals[20] & 0x20e80904 ^ 0xa0ea412e) &
                  locals[61] ^ (locals[20] & 0x38f4c9be ^ 0x101cc8aa) & locals[32] ^ locals[20] & 0x18a00984 ^ 0xbc5e8890)
                 & locals[28] ^
                 (((locals[95] & 0x98b7dfbf ^ locals[20] & 0xbce21f85 ^ 0x3ce049ae) & locals[61] ^
                   (locals[20] & 0xdfaa3fc5 ^ locals[95] ^ 0xe75fb651) & 0xbcf7dfbf) & locals[29] ^
                  ((locals[20] & 0xffeb3fd5 ^ locals[96] ^ 0xfeeb69fe) & locals[61] ^ locals[20] & 0xfee33fd5 ^ locals[96] ^
                   0x1c9601) & 0x111cdeab) & locals[12] ^
                 (((locals[20] & 0x98a21f85 ^ 0x52003ec1) & locals[32] ^ (locals[20] ^ 0x1ca00984) & 0xdea23fc5) &
                     locals[61] ^ (locals[80] & 0xbdffdfbf ^ locals[20] ^ 0xe55fd63b) & 0xdea23fc5) & locals[29] ^
                 ((locals[20] & 0x18a049ae ^ 0xc8bf9715) & locals[32] ^ locals[20] & 0xfc5f1083 ^ 0xbc5e8890) & locals[61]
                 ^ (locals[20] & 0xa4579611 ^ 0x1c9601) & locals[32] ^ locals[20] & 0xc4021601 ^ 0x1ba069ee;
locals[96] = src[8];
locals[4] = locals[96] & 0x10180010;
locals[97] = ~locals[4] & locals[30];
locals[31] = src[6];
locals[34] = src[0x2b];
locals[5] = (locals[30] ^ locals[96] ^ 0xfffffefb) & locals[33] & 0x8104;
locals[24] = (locals[96] ^ 0x100) & locals[33] & 0x8100;
locals[62] = locals[96] & 0xa69906;
locals[35] = src[0x2a];
locals[98] = ((((locals[96] & 0x23008001 ^ locals[97] ^ 0xcce7ff2e) & 0x7318a6d9 ^ locals[5]) & locals[31] ^
                   (locals[96] & 0x3318a419 ^ locals[24] ^ 0x501802d0) & locals[30] ^
                   (locals[33] ^ 0xfffffefb) & locals[96] & 0x8104 ^ 0x63000601) & locals[34] ^
                  ((locals[97] & 0x731883d5 ^ locals[96] & 0x27a79907 ^ 0x44029202) & locals[31] ^
                   (locals[96] & 0x37bf9913 ^ 0x50bd0bd0) & locals[30] ^ locals[62] ^ 0x67a31a01) & locals[33] ^
                  (~(locals[96] & 0x4029002) & 0x4402b60a ^ locals[97] & 0x5018a6d8) & locals[31] ^
                  (locals[96] & 0x141ab41a ^ 0x501802d0) & locals[30] ^ locals[96] & 0x29002 ^ 0x44021600) & locals[35] ^
                 ((((locals[96] ^ 0xd8fd0bd4) & locals[30] ^ 0xefa35fe5) & 0xbffffd3b ^
                   (locals[97] & 0xbb58e53d ^ locals[96] & 0x27a79907 ^ 0x402b40a) & locals[31] ^ locals[96] & 0x88e6d926)
                  & locals[33] ^ ((locals[97] ^ 0xefa7bf0f) & 0x505842f0 ^ locals[96] & 0xa50800) & locals[31] ^
                  (locals[96] & 0x10fd4830 ^ 0x50fd0ad0) & locals[30] ^ locals[96] & 0xe44820 ^ 0xc8a18b04) & locals[34] ^
                 ((((locals[96] ^ 0xfffd2fdd) & locals[30] ^ 0xe25820) & 0xfffffffb ^ locals[96]) & 0x88e6d926 ^
                  (locals[30] & 0x8840c124 ^ locals[62] ^ 0x101a9012) & locals[31]) & locals[33] ^
                 (locals[96] & 0x27a31801 ^ locals[30] & 0x63404621 ^ 0x44021600) & locals[31] ^
                 (locals[96] & 0x27e35c21 ^ 0x40e10a00) & locals[30] ^ ~(locals[96] & 0xe25820) & 0x67e35e21;
locals[63] = (locals[18] & 0x20000000 ^ 0x1180000) & locals[19];
locals[120] = (locals[18] & 0x800000a7 ^ 0x11000a4) & locals[19];
locals[82] = locals[18] & 0x800000a3;
locals[6] = ~((((((locals[19] ^ locals[18] & 0x39181a6a ^ 0x9181846) & locals[22] ^ locals[18] & 0xd6e7f7bb ^
                      0xc7f7e717) & 0xb9181aef ^ (locals[18] & 0xa80008e7 ^ 0x91808e4) & locals[19]) & locals[76] ^
                    ((locals[18] & 0x1000122a ^ 0x3000022c) & locals[19] ^ locals[18] & 0x20000000 ^ 4) & locals[22] ^
                    ~((locals[18] ^ 0x24) & locals[19] & 0xe6e7e7b7) & 0x3918186e ^ locals[18] & 0x1200) & locals[128] ^
                   (((locals[19] ^ 0x10000228) & locals[22] ^ locals[19] & 0xefffed57 ^ 0x100010a8) & locals[76] ^
                    (locals[22] ^ 2) & locals[19] & 0x1002 ^ 0x1000022a) & locals[18] & 0x900012ab ^ 0x7fffff7a) &
                  locals[90]) ^
                ((((locals[82] ^ 0xa1180003) & locals[19] ^ (locals[18] ^ 0x1180002) & 0x21180022) & locals[22] ^ locals[63] ^
                  locals[82] ^ 0x81100003) & locals[76] ^
                 ((locals[18] & 0x900012ab ^ 0x111010ac) & locals[19] ^ locals[18] & 0x1101200 ^ 0xb8080aeb) & locals[22]
                 ^ locals[120] ^ 0xb8081aeb) & locals[128] ^
                ((~((locals[19] ^ 0x20) & locals[76] & 0xa0) & 0x900010ab ^ locals[19] & 0x80000203) & locals[18] ^
                 0xb9181aef) & locals[22] ^ (~(locals[19] & 0xefffed57) ^ locals[76] & 0xa0) & locals[18] & 0x900012ab;
locals[7] = locals[18] & 0x28000844;
locals[8] = locals[18] & 0x10001208;
locals[9] = locals[18] & 0x204;
locals[97] = (locals[18] & 0x4062014 ^ 0x1102014) & locals[19];
locals[25] = ((locals[19] & 0x9118128d ^ locals[18] & 0x57fff718 ^ 0x5ffd504) & locals[22] ^
                  (locals[18] & 0xc6e7e595 ^ 0x43182094) & locals[19] ^ locals[18] & 0xd442b289 ^ 0x85162215) &
                 locals[128];
locals[10] = ~(locals[128] & 0x9181846) & locals[76];
locals[50] = (((~(locals[18] & 0xfee7ff5d) & locals[19] & 0x39181aee ^ locals[18] & 0xf2002299 ^ 0x81101205) &
                   locals[22] ^ (locals[18] & 0x4a0028f6 ^ 0x4b1828f4) & locals[19] ^ locals[18] & 0xd0003009 ^ locals[25] ^
                   0x81102015) & locals[76] ^
                  (((locals[18] & 0x38001a48 ^ 0x1000020c) & locals[19] ^ locals[18] & 0x5d5aba6a ^ 0xc4a8a46) &
                      locals[22] ^ (locals[18] ^ 0xdbbd7fff) & locals[19] & 0x6442a004 ^ locals[18] & 0x5442a02a ^ 0x4022006)
                  & locals[128] ^
                  ((locals[18] & 0x8001844 ^ 0x1101204) & locals[19] ^ locals[18] & 0xc0e2a52 ^ 0xd1e1846) & locals[22] ^
                  locals[18] & 0x4023202 ^ locals[97] ^ 0x5162216) & locals[90] ^
                 (((~locals[7] & locals[19] & 0xa91808e7 ^ locals[18] & 0xe7ffe591 ^ 0x85ffc505) & locals[22] ^
                   (locals[18] & 0xcee7edf7 ^ 0x4b1828f4) & locals[19] ^ locals[18] & 0x4442a000 ^ 0x5162014) &
                  locals[128] ^ ((~(locals[18] & 0xfee7ff5f) & locals[19] ^ 0x1100004) & 0x91808e4 ^
                             locals[18] & 0x42002090) & locals[22] ^
                  (~(locals[18] & 0xfee7ffff) & locals[19] ^ locals[18] & 0xf4e7f70b ^ 0x1102014) & 0x4b1828f4) &
                 locals[76] ^ (((locals[8] ^ 0x1110100c) & locals[19] ^ locals[18] & 0xd552a0ab ^ 0x85529207) & locals[22] ^
                           (locals[18] & 0x4442a004 ^ 0x41102004) & locals[19] ^ locals[18] & 0xd442b2ab ^ 0x3c0a38e8)
                 & locals[128] ^
                 ((locals[9] ^ 0x1100004) & locals[19] ^ locals[18] & 0x84062013 ^ 0x85160207) & locals[22] ^
                 locals[18] & 0x140230a8 ^ locals[97] ^ 0x85162217;
locals[64] = (((((locals[128] ^ 0x9181846) & 0x39181a6e ^ locals[10]) & locals[90] ^
                    (locals[128] ^ 0x91808e4) & locals[76] & 0xefffedf5 ^ locals[128] & 0xdeeffff9 ^ 0xc7f7e717) &
                      0xb9181aef ^ locals[16] & locals[23]) & locals[17] ^
                  ((~(locals[128] & 0x9181842) & locals[76] & 0x39181a6e ^ locals[128] & 0x7fffff7a ^ 0xdffdd46) &
                   locals[90] ^ (locals[128] ^ 0xdfffffff) & locals[76] & 0x6b182874 ^ locals[128] & 0x58e9ff68 ^
                   0x5162212) & locals[16] ^
                  ((~(locals[76] & 0xfb183aff) & locals[90] ^ locals[76] & 0xfb182afd) & locals[118] ^ locals[128] & 0xfae9fff9
                      ^ 0x5160006) & 0xdffdd46) & locals[130] ^
                 ((((locals[3] ^ 0xa91808e5) & locals[76] ^ (locals[128] ^ 0x9180844) & 0x6b182874) & locals[90] ^
                   (locals[128] & 0xeee7edf7 ^ 0x4b1828f4) & locals[76] ^ locals[128] & 0xcca36de3 ^ 0x84efe517) &
                  locals[16] ^ (~(locals[128] & 0xffffff5f) & locals[76] & 0x91808e4 ^
                            (locals[128] ^ 0x9180844) & 0x4b182874) & locals[90] ^
                  (locals[118] & locals[76] ^ locals[128] & 0xfcefffeb ^ 0x1102014) & 0x4b1828f4) & locals[17] ^
                 (((locals[48] ^ 0x98081ae9) & locals[76] ^ (locals[128] ^ 0x8e9dd40) & 0x58e9ff68) & locals[90] ^
                  (locals[128] & 0xcca36de3 ^ 0x480828e0) & locals[76] ^ locals[128] & 0xd442b2ab ^ 0x8cab6f43) &
                 locals[16] ^ ((locals[128] & 0x8081840 ^ 0x81100207) & locals[76] ^ locals[128] & 0x5162212 ^ 0x5160006)
                 & locals[90] ^ (locals[128] & 0x84efe517 ^ 0x1102014) & locals[76] ^ locals[128] & 0x8cab6f43 ^
                 0x7ae9dde8;
locals[48] = src[0x2c];
locals[97] = src[0x1a];
locals[112] = src[0x19];
locals[36] = src[0x18];
locals[83] = ((((locals[48] & 0x73bd0b11 ^ 0x731882d5) & src[0x2b] ^ (locals[33] ^ 0xfffbfefb) & 0x541e93d6) &
                   locals[35] ^ (locals[33] & 0x40a48b02 ^ 0x40a10ac0) & src[0x2b] ^
                   (locals[33] ^ 0xfffb7ef9) & 0x67a79b07) & locals[97] ^
                  (((locals[33] & 0x73180311 ^ 0x7318e6fd) & locals[34] ^ locals[33] & 0x501883d4 ^ 0x5018a6d8) &
                      locals[35] ^ (locals[33] & 0xc840e728 ^ 0x404002c0) & locals[34] ^ locals[33] & 0xeb40c325 ^ 0x63404621
                  ) & locals[112] ^
                  ((~(locals[33] & 0xffff5b37) & locals[34] & 0xfbfdeffd ^ ~(locals[33] & 0xffffdbf7)) & locals[35] ^
                   locals[33] & 0xefe7db27 ^ 0xefe75f25) & 0x541ab6da ^
                  (locals[33] & 0x4000a60a ^ 0x400002c0) & locals[34]) & locals[36] ^
                 ((((locals[33] & 0x33bd0911 ^ 0x3318e439) & locals[34] ^ locals[33] & 0x141e9112 ^ 0x141ab41a) &
                      locals[35] ^ (locals[33] & 0x88e4ed2a ^ 0xe10800) & locals[34] ^ locals[33] & 0xafe7d923 ^ 0x27e35c21)
                  & locals[97] ^
                  ((locals[33] & 0x50bd0b10 ^ 0x501802d0) & locals[34] ^ (locals[33] ^ 0xfffbfeff) & 0x501c03d0) &
                  locals[35] ^ (locals[33] & 0xc8e40b00 ^ 0x400002c0) & locals[34] ^ locals[33] & 0xef461301 ^ 0x40e10a00)
                 & locals[112] ^
                 (((locals[33] & 0xa40900 ^ 0xc024) & locals[34] ^ (locals[33] ^ 0x29002) & 0x69106) & locals[35] ^
                  ((locals[33] ^ 0xe00800) & locals[34] & 0xfffdeffb ^ locals[33] ^ 0xe25820) & 0x88e6d926) & locals[97] ^
                 ((~(locals[48] & 0xefe3bacf) & locals[34] ^ locals[48] & 0xefe3bacf) & 0x73bd4f31 ^ 0x44021600) &
                 locals[35] ^ (locals[33] & 0x40e04e20 ^ 0x40e10a00) & locals[34] ^
                 ~(locals[48] & 0xfffffbff) & 0x67e35e21;
locals[84] = (locals[14] & 0xe2048050 ^ 0x8212d050) & locals[77];
locals[51] = locals[14] & 0x80008a44;
locals[121] = ~(locals[14] & 0x40040050) & locals[77];
locals[99] = (locals[14] ^ 0xddefefaf) & locals[77] & 0xe216d050;
locals[65] = (((((locals[77] ^ 0xbfe9afbf) & 0xe016d040 ^ locals[51]) & locals[60] ^
                    (locals[51] ^ 0x20101040) & locals[77] ^ locals[51] ^ 0x60040000) & locals[58] ^
                   ((locals[14] ^ 0xdff7f58b) & 0xa0888a74 ^ locals[99]) & locals[60] ^
                   (locals[77] & 0x20101a04 ^ 0x620c0a74) & locals[14] ^ 0x40040000) & locals[59] ^
                  ((~((locals[77] ^ 0x40) & locals[60] & 0xfffff5ff) & 0x80008a40 ^ locals[77] & 0x80008a04) & locals[58] ^
                   ~(~(locals[77] & 0x40) & locals[60] & 0xfffff5ff) & 0x2000a50 ^ locals[77] & 0xa04) & locals[14]) &
                 locals[15] ^ ((((locals[14] ^ 0xdf7fffff) & 0xa2808000 ^ locals[84]) & locals[59] ^
                            (locals[77] ^ 0xfff7ffcf) & ~locals[14] & 0x2080030) & locals[58] ^
                           ((locals[121] ^ 0xbfe9afaf) & 0xe216d050 ^ locals[14] & 0x82008a00) & locals[59] ^
                           (locals[14] ^ 0x2000010) & locals[77] & 0x82008010 ^ 0xf8edafff) & locals[60] ^
                 ((locals[14] & 0x80008a40 ^ locals[47] ^ 0x20101040) & locals[77] ^
                  (src[10] & 0x60040000 ^ 0xc2048a00) & locals[14] ^ 0x60040000) & locals[59] ^
                 (locals[77] & 0x80008a00 ^ 0x80074) & locals[14];
locals[47] = src[0x28];
locals[37] = src[0x27];
locals[11] = locals[32] & 0xfbffffff ^ locals[20];
locals[38] = src[0x29];
locals[122] = (locals[20] ^ 0x1801) & src[4];
locals[3] = src[0x29];
locals[23] = src[4];
locals[113] = src[0x1f];
locals[106] = src[0x20];
  }
}
