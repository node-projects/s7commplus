// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part11 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[80] = ~(locals[80] & locals[5]) & locals[82] >>> 0x1f ^ locals[80];
locals[5] = ~locals[16] ^ locals[12];
locals[4] = locals[5] & locals[3];
locals[4] = (locals[95] & locals[30] ^ locals[4] ^ locals[16]) & locals[1] ^ (~locals[4] ^ locals[16] ^ locals[30]) & locals[95] ^ locals[3];
locals[5] = ~(((locals[5] ^ locals[1] ^ locals[30]) & locals[95] ^ locals[12]) & locals[3]) ^
                (locals[16] ^ locals[1] ^ locals[30]) & locals[95] ^ locals[1];
locals[9] = (~((locals[17] ^ locals[93]) & locals[92]) ^ ~locals[93] & locals[17]) & locals[80] ^
                ((locals[17] ^ locals[93]) & locals[6] ^ ~locals[93] & locals[17]) & locals[7] ^ locals[93];
locals[16] = ((locals[16] ^ locals[12] ^ locals[95]) & locals[3] ^ locals[16] ^ locals[95]) & locals[1] ^
                 (~locals[3] ^ locals[1]) & locals[95] & locals[30] ^ (~locals[16] ^ locals[95]) & locals[3] ^ locals[16];
locals[14] = locals[47] & 0xe7ff3947;
locals[62] = (locals[27] & 0xdbbfffff ^ locals[14] ^ 0xa4fec13e) & locals[74];
locals[19] = ((locals[27] & 0x5a1cfefb ^ locals[47] & 0x625c3843 ^ 0x205cc03a) & locals[74] ^
                  (locals[47] & 0x3854debb ^ locals[78] ^ 0xcebee16e) & locals[27] ^ locals[47] & 0x5a003ec1 ^ locals[78] ^
                  0x4000562b) & locals[2] ^
                 ((locals[78] & 0x85a30104 ^ locals[27] ^ 0xa4fec13e) & locals[2] ^
                  (locals[47] & 0xbcf7dfbf ^ locals[78] ^ 0x111cdeab) & locals[27] ^ locals[29] ^ locals[62] ^ locals[78] ^
                  0xe45f9611) & locals[76] ^ ((locals[14] ^ 0xa4fec13e) & locals[27] ^ locals[14] ^ 0xa4fec13e) & locals[74] ^
                 (locals[29] ^ locals[78] ^ 0x1ba069ee) & locals[27] ^ locals[29] ^ locals[78] ^ 0x1ba069ee;
locals[1] = (locals[31] & locals[84]) * 2;
locals[3] = (~locals[11] ^ locals[13]) & locals[18];
locals[30] = (~locals[3] ^ locals[11] ^ locals[13]) & locals[77] ^ (locals[3] ^ locals[11] ^ locals[13]) & locals[15] ^ locals[11];
locals[12] = (~locals[31] ^ locals[51]) * 2;
locals[10] = ~(locals[8] * 2);
locals[3] = locals[12] & locals[10] ^ locals[1];
locals[64] = (~(((~locals[31] ^ locals[51]) & locals[8]) * 2) & locals[1] ^ locals[10]) & 0xfffffffe;
locals[8] = (~locals[80] ^ locals[7]) & locals[17] & locals[93] ^ (~locals[17] ^ locals[93]) & locals[80] & locals[92] ^
                (~locals[17] ^ locals[93]) & locals[7] & locals[6] ^ locals[80] ^ locals[93];
locals[10] = ~((((~(locals[47] & 0xffff3fc7) ^ locals[27] & 0xdbbfffff) & locals[74] ^ locals[47] & 0xdfa33fc5) &
                    0xa4fec13e ^ (~locals[78] & 0xa4fec13e ^ locals[27]) & locals[76] ^
                    (locals[47] & 0xa4f6c13e ^ locals[78] ^ 0xdebeffef) & locals[27] ^ 0xfe5ebed1) & locals[2]) ^
                 ((locals[14] ^ 0x7f413ec1) & locals[74] ^ ~locals[76] & locals[78] ^ locals[47] & 0x6255e07a ^ 0xf54348ba) &
                 locals[27] ^ locals[76];
locals[92] = ((locals[78] & 0x215dc03a ^ 0x5b013ec1) & locals[2] ^ (locals[47] & 0xbcf7dfbf ^ 0xeee32154) & locals[27]
                                                             ^ locals[29] ^ locals[62] ^ 0xe45f9611) & locals[76] ^
                 ((locals[47] & 0x9ca21f85 ^ 0xcea22144) & locals[27] ^ locals[29] ^ locals[25] ^ 0x3afce9fe) & locals[2] ^
                 locals[27];
locals[13] = ~(((~locals[77] ^ locals[11]) & locals[18] ^ (locals[11] ^ locals[68]) & locals[13] ^ locals[11] & locals[68] ^ locals[77]) &
                   locals[15]) ^ (~(~locals[18] & locals[77]) ^ ~locals[68] & locals[13] ^ locals[68]) & locals[11] ^ locals[13];
locals[78] = locals[19] & 0xf54348ba;
locals[29] = locals[47] & 0xe45f1001 ^ locals[27] & 0xc01f9611 ^ 0xa45e8010;
locals[2] = locals[27] & 0x111cdeab ^ locals[47] & 0xa4fec13e;
locals[18] = ((~(locals[19] & 0x11c1803) & locals[47] ^ ~(locals[19] & 0x1cc02a) & 0xbcfec7be) & 0xe7fff97f ^
                  (locals[19] & 0x111cdeab ^ locals[47] & 0x81a2d93d ^ 0xcabfe17e) & locals[27] ^ locals[29] & locals[92]) &
                 locals[74] ^ ((locals[19] & 0xa4fec13e ^ locals[27] & 0xa4579611 ^ 0x605c9611) & locals[92] ^
                           (locals[19] & 0x1014deab ^ 0x18091e81) & locals[27] ^ locals[19] & 0x101cdeab ^ 0xfe5ebed1)
                 & locals[47] ^
                 ((locals[78] ^ locals[2] ^ 0x1ba069ee) & locals[92] ^ (locals[2] ^ 0xeee32154) & locals[19]) & locals[10] ^
                 ((locals[27] & 0x111cdeab ^ 0xabcb745) & locals[92] ^ 0x110048aa) & locals[19] ^ locals[27] & 0x1c9601 ^
                 0x1ba069ee;
locals[1] = ~locals[12] ^ locals[1];
locals[93] = (~locals[80] ^ locals[17]) & locals[7] & locals[6] ^ 0xffffffff ^ locals[17] ^ locals[93];
locals[12] = locals[88] & 0xd8900ab;
locals[77] = locals[88] & 0x51050151;
locals[50] = locals[91] & 0x1de924af;
locals[7] = (((locals[90] & 0xfd77ffcf ^ locals[88] ^ 0x871ada74) & locals[91] ^ locals[88] & 0x50050151) & 0xfaedafff
                 ^ (locals[5] & 0xfaedafff ^ locals[50] ^ 0x5125000) & locals[16] ^
                 (locals[88] & 0xea8d80fb ^ 0xc0e5ae05) & locals[90] ^ (locals[50] ^ 0xe716db50) & locals[5] ^ 0x1dfb74af)
                & locals[4] ^ ((locals[12] ^ 0xe4f7ff45) & locals[90] ^ locals[88] & 0xf3058b51 ^ 0x8212da50) & locals[91] ^
                ~(~locals[50] & locals[16]) & locals[5] ^ locals[57] ^ locals[77];
locals[17] = locals[7] ^ 0xe216db50;
locals[62] = (locals[12] ^ 0x4e12405) & locals[90];
locals[2] = ~(locals[3] & locals[1]) ^ (locals[3] ^ 0xffffffff) & locals[64] ^ 0xffffffff ^ locals[3];
locals[15] = locals[88] & 0x18e924af ^ locals[90] & 0x1d61248f;
locals[6] = ((locals[16] & 0xe216db50 ^ 0x18e924af) & locals[5] ^ (locals[21] ^ 0x9bf3fedb) & locals[91] ^ locals[57] ^
                 locals[77] ^ locals[16] ^ 0x1de924af) & locals[4] ^
                ((~locals[16] ^ locals[88] & 0xf317db51) & 0x1de924af ^ (locals[15] ^ 0x19e1248b) & locals[91] ^ locals[62]) &
                locals[5] ^ locals[50];
locals[21] = locals[48] & 0x40948f6;
locals[11] = (((locals[48] & 0xfffeffdf ^ ~locals[93] ^ locals[105] & 0xffffbfbb) & locals[61] ^
                   ((locals[48] ^ 0xa0) & locals[105] ^ locals[48] & 0xc4) & 0xffff5eff) & 0x409e9f6 ^
                  (locals[61] & 0x409e9f6 ^ 0xfbf61609) & locals[8] ^ locals[93] ^ 0xfbf6f7c9) & locals[9] ^
                 ((locals[21] ^ 0xba9610a9) & locals[105] ^ (locals[93] ^ 0xffff1e3f) & 0x409e9f6 ^
                  locals[48] & 0xfb6616cd) & locals[61] ^ (locals[48] & 0xddfb5eff ^ 0xd7edbf12) & locals[105] ^
                 locals[48] & 0xf09012c4 ^ locals[93];
locals[14] = locals[11] ^ 0x951f183e;
locals[76] = ((~locals[10] & locals[19] ^ 0x1c9601) & 0x111cdeab ^ (locals[47] & 0x81a2d93d ^ 0x11001e81) & locals[74]
                                                             ^ locals[47] & 0xa4fec13e) & locals[27] ^
                 ((locals[10] ^ locals[19] ^ 0x1c9601) & locals[27] & 0x111cdeab ^
                  (locals[10] ^ locals[19] ^ 0xff5fbed1) & locals[47] & 0xa4fec13e ^ 0xe45f9611) & locals[92] ^
                 ((locals[10] ^ 0x1cc02a) & locals[19] ^ locals[74] & 0xc038 ^ 0xdf037eeb) & locals[47] & 0xa4fec13e ^
                 locals[19] & 0x111cdeab;
locals[47] = ~(((locals[27] & 0xa4579611 ^ 0x605c9611) & locals[47] ^ (locals[78] ^ 0xe45f9611) & locals[10] ^
                    locals[29] & locals[74] ^ locals[78] ^ 0xe45f9611) & locals[92]) ^
                 ((~(locals[27] & 0xfff7ffff) & 0x101cdeab ^ locals[74] & 0x11c1803) & locals[19] ^ 0xa4fec13e) &
                 locals[47] ^ (((locals[27] ^ 0x1cc02a) & locals[74] ^ locals[10] ^ 0x1c9601) & locals[19] ^ locals[27]) &
                 0x111cdeab;
locals[74] = locals[24] & ~locals[30];
locals[29] = (locals[59] & 0xbb58e539 ^ 0xd85803d0) & locals[58];
locals[78] = (((locals[24] & 0x8ce77c2a ^ locals[58] ^ locals[59] & 0x731883d5 ^ 0xafe75927) & locals[60] ^
                   ~locals[24] & locals[30] ^ 0x63404621) & 0xfb58e7fd ^
                  (locals[24] & 0x541ab6da ^ 0xd85867fc) & locals[59] ^ locals[29]) & locals[13] ^
                 (((locals[30] ^ locals[74]) & 0xabe56d2d ^ locals[59]) & 0xdc5af6fa ^
                  (locals[59] & 0xd858c2f0 ^ 0x6428) & locals[58] ^ 0x77fffbff) & locals[60] ^
                 ((locals[58] ^ 0xfffdcf37) & 0xefe7ffef ^ locals[30] ^ locals[74]) & locals[59] & 0x541ab6da;
locals[27] = ((((locals[9] ^ 0xffffff3b) & locals[48] ^ 0xe1c0) & 0xfffeffdf ^ ~locals[9] & locals[93]) & 0x409e9f6 ^
                  ((locals[9] ^ 0xa0) & 0x409a9b2 ^ locals[21]) & locals[105]) & locals[61] ^
                 ((~locals[61] & locals[8] ^ locals[48] & 0xc4 ^ 0xffff1e3f) & 0x409e9f6 ^
                  (locals[21] ^ 0x409a912) & locals[105]) & locals[9] ^ locals[105] & 0xbe9fb9bb;
locals[80] = (((locals[58] ^ locals[59] & 0x731883d5 ^ 0xafe75927) & 0xfb58e7fd ^ locals[24] & 0x77bf9bd7) &
                  locals[60] ^ (locals[59] & 0xdcff7ffe ^ ~locals[24] & locals[30] ^ 0x9cbfb9de) & 0xfb58e7fd ^ locals[24] ^
                  locals[29]) & locals[13] ^
                 ((locals[59] & 0xdcfc6ffc ^ locals[30]) & 0x77bf9bd7 ^
                  (locals[59] & 0x37bf9913 ^ 0xd8fd6ff8) & locals[58] ^ 0x67a33e09) & locals[60] ^
                 (~(locals[60] & ~locals[30] & 0x77bf9bd7) ^ locals[30]) & locals[24] ^ locals[30] ^ locals[59] & 0x88e6d926 ^
                 locals[20] ^ 0x981ca1de;
locals[29] = ((locals[59] & 0xefe75be3 ^ 0x23a5ec2d) & locals[58] ^ locals[59] & 0xab43f42b ^ locals[30] ^ locals[74] ^
                  0xcc061704) & locals[60] ^
                 ((locals[24] ^ 0xfbfdeffd) & locals[59] & 0x541ab6da ^ (locals[24] ^ 0xfb58e7fd) & locals[60] ^
                  0xfb58e7fd) & locals[13] ^
                 (locals[58] & 0xefe7ffef ^ locals[30] ^ locals[74] ^ 0x101a30d8) & locals[59] & 0x541ab6da;
locals[20] = (~locals[3] & locals[1] ^ 0xffffffff) & locals[64] ^ locals[1];
locals[64] = (locals[64] & locals[3] ^ 0xffffffff) & locals[1] ^ locals[64];
locals[1] = ((locals[58] ^ 0x501802d0) & 0xd85803d0 ^ locals[59] & 0x50bd0bd0) & locals[60];
locals[3] = (locals[29] ^ 0x371bf43b) & locals[59];
locals[74] = ((locals[29] & 0xd8fd0bd0 ^ locals[98] ^ 0x2702f42f) & locals[78] ^
                  (locals[59] & 0x98fd0910 ^ 0x501902d0) & locals[58] ^ locals[3] & 0xbffffd3b ^ locals[29] & 0x771bf6ff ^
                  locals[1] ^ 0x67e3fe2f) & locals[80] ^
                 (~locals[98] & locals[58] & 0xfb58e7fd ^ (locals[59] ^ 0xfffffffb) & 0x541ab6de) & locals[60] ^
                 ((locals[78] ^ 0x37192419) & locals[29] & 0xbffffd3b ^ 0x27e35c25) & locals[59] ^
                 (locals[59] & 0x101bd032 ^ 0xd8fd0bd0) & locals[58] ^ ~locals[78] & locals[29] ^ 0x981ca1de;
locals[21] = (locals[78] ^ 0x2d026) & locals[29];
locals[30] = locals[60] & 0x29002 ^ locals[78];
locals[13] = ~(((~(locals[29] & 0xfffffffb) & locals[59] ^ locals[21] ^ 0xff1f77f9) & 0x88e6d926 ^
                    (locals[59] & 0xa69906 ^ locals[29] & 0x8840c124 ^ 0x88425126) & locals[60]) & locals[58]) ^
                 (((locals[29] ^ locals[78] ^ 0x2d026) & locals[58] ^ (locals[78] ^ 0xfffd2fd9) & locals[29]) & 0x88e6d926 ^
                  0xd8fd0bd0) & locals[80] ^ ((locals[60] ^ 4) & locals[29] & 0xa69906 ^ 0xbffffd3b) & locals[59] ^
                 (locals[30] ^ 0xff1da7df) & locals[29] & 0x88e6d926;
locals[58] = (((~(locals[59] & 0xbffd2d19) ^ locals[29] & 0xafe6fd2f) & locals[58] ^ locals[29] & 0xafe42d09 ^
                   0x40e10a00) & 0xd8ffdbf6 ^
                  (locals[29] & 0x501bd2f6 ^ locals[58] & 0x88e6d926 ^ locals[98] ^ 0xd8fd0bd0) & locals[78] ^
                  locals[3] & 0xbffffd3b ^ locals[1]) & locals[80] ^
                 ((locals[59] & 0xbbfe7c3f ^ locals[29] & 0x8840c124 ^ 0x88425126) & locals[60] ^
                  (locals[29] & 0x88e6d922 ^ 0xafe42d0d) & locals[59] ^ (locals[21] ^ 0xe08806) & 0x88e6d926) & locals[58]
                 ^ ((~(locals[78] & 0xfffffffb) & locals[29] ^ 0x10fa7838) & 0xbffffd3f ^
                    (locals[29] & 0xa69906 ^ 0x23a52d09) & locals[60]) & locals[59] ^
                 (locals[30] ^ 0xe25820) & locals[29] & 0x88e6d926;
locals[59] = (((locals[88] ^ 0xfeefefff) & locals[90] ^ (locals[90] ^ 0xfeffffff) & locals[91]) & 0x5125000 ^
                  ((locals[91] ^ 0xfaffffff) & locals[5] ^ locals[88] & 0x1000000) & 0x1de924af ^
                  (locals[5] & 0x18fb74af ^ locals[50] ^ 0x5125000) & locals[16] ^ 0xfaffffff) & locals[4] ^
                 ((~locals[91] & locals[16] ^ locals[88] & 0xf317db51) & 0x1de924af ^ (locals[15] ^ 0x4080024) & locals[91] ^
                  locals[62]) & locals[5] ^
                 ((locals[12] ^ 0x1980008a) & locals[90] ^ locals[88] & 0x9e824ae ^ 0x19e1248b) & locals[91];
locals[16] = (locals[90] & 0xed17d0cb ^ locals[88] & 0xea8d80fb ^ 0x861ad070) & locals[91];
locals[1] = (locals[88] ^ 0x299010ca) & 0xef9fd0fb;
locals[5] = locals[88] & 0x41050051;
locals[21] = (((locals[7] ^ 0xf216da50) & 0xbe9ad1aa ^ locals[90] & 0xac72fe9e) & locals[6] ^
                  (locals[17] & 0xac72fe9e ^ locals[1]) & locals[90] ^ locals[5] ^ locals[16] ^ 0xe216d050) & locals[59] ^
                 ((locals[5] ^ locals[17] & 0xac72fe9e ^ 0xbd72ffce) & locals[90] ^ (locals[88] ^ 0x11010001) & 0x51050151
                                                                      ^ locals[66]) & locals[6] ^
                 (((locals[88] ^ 0x2860249a) & locals[91] & 0xfbedafff ^ locals[88] & 0xff9fd1eb ^ locals[17]) &
                  0xac72fe9e ^ 0x75753555) & locals[90];
locals[30] = (((locals[90] ^ 0x10000100) & 0xfd77ffcf ^ locals[17] & 0x51050151) & locals[6] ^
                  (locals[7] ^ 0xd890bab) & locals[90] & 0xfd77ffcf ^ 0xef9fd0fb) & locals[59] ^
                 ((locals[88] & 0xbe9ad1ba ^ locals[17]) & 0xfd77ffcf ^
                  (locals[88] & 0xf865afcf ^ 0x7965258b) & locals[91] ^ 0xd906ca9a) & locals[90] ^
                 ((locals[17] & 0xfd77ffcf ^ locals[5] ^ 0xec77fe9f) & locals[90] ^ (locals[88] ^ 0xeefefffe) & 0x51050151
                                                                      ^ locals[66]) & locals[6];
locals[4] = ~(~locals[2] & locals[20]) ^ locals[64];
locals[3] = locals[20] & locals[2] ^ locals[64];
locals[60] = ((locals[90] & 0x51050151 ^ locals[17] & 0xef9fd0fb ^ 0xbefaffae) & locals[6] ^
                  (locals[17] & 0x51050151 ^ locals[1]) & locals[90] ^ locals[17] ^ locals[5] ^ locals[16] ^ 0xd8900ab) & locals[59] ^
                 ((~locals[6] & locals[17] & 0x51050151 ^ locals[88]) & 0xff9fd1fb ^ 0xc4e6ef44) & locals[90] ^
                 ((locals[88] & 0x50050151 ^ 0xac72fede) & locals[90] ^ locals[88] & 0xfaedafff ^ 0x861ada74) & locals[91]
                 ^ ~locals[17] & locals[6] ^ locals[77] ^ locals[17] ^ 0xe216db50;
locals[62] = ((locals[48] & 0xba07f16d ^ 0xbe9fb91b) & locals[105] ^
                  (locals[48] & 0xfffeff1b ^ locals[93] ^ 0xffff1e3f) & 0x409e9f6) & locals[61] ^
                 (~(locals[61] & (locals[93] ^ locals[8])) & 0x409e9f6 ^
                  (locals[93] ^ locals[8] ^ 0xfbf6564d) & locals[105] & 0xbe9fb9bb) & locals[9] ^
                 (locals[48] & 0x2c0b083b ^ locals[93] ^ 0xfd6d5ed7) & locals[105] & 0xbe9fb9bb;
locals[2] = ~locals[20] & locals[64] ^ locals[2];
locals[9] = ((~locals[14] & 0x409e9f6 ^ locals[48] & 0x950e181e ^ locals[105] & 0x941f183a) & locals[61] ^
                 ~((locals[48] & 0xfffbffff ^ locals[14] ^ 0xffedffd3) & locals[105]) & 0x951f183e ^
                 (~locals[105] & 0x951f183e ^ locals[61] & 0x409e9f6 ^ locals[48]) & locals[62] ^
                 (locals[11] ^ 0xfaf0f7c5) & locals[48]) & locals[27] ^
                ((locals[48] & 0x2f98e953 ^ 0x901610ac) & locals[105] ^ locals[11] & 0x409e9f6 ^ locals[48] & 0xfb6616cd)
                & locals[61] ^ ((locals[11] ^ 0x6af2e7ed) & 0x951f183e ^ locals[48] & 0x9a02f1e9) & locals[105] ^
                (locals[11] ^ 0xf6fed3b) & locals[48];
locals[88] = ((locals[48] & 0x910750e8 ^ 0x901610ac) & locals[105] ^
                  (locals[48] & 0x100e4 ^ locals[14] ^ 0xe1c0) & 0x409e9f6) & locals[61] ^
                 (~(locals[105] & (locals[14] ^ locals[62])) & 0x951f183e ^
                  (locals[14] ^ locals[62] ^ 0xe1c0) & locals[61] & 0x409e9f6) & locals[27] ^
                 (locals[48] & 0xfaf4f7c5 ^ locals[14] ^ 0x12002c) & locals[105] & 0x951f183e ^ locals[48];
locals[1] = locals[104] & 0xeee7edf7 & locals[89];
locals[5] = (locals[2] & 0xeee7edf7 & ~locals[4] ^ 0xffffffff ^ locals[4]) & locals[3] ^
                (locals[89] & 0xa80008e7 & locals[28] ^ locals[104] & 0xaaa54dd1 ^ locals[1] ^ locals[4] ^ 0x84062017) & locals[2]
                ^ locals[89] & 0xf6e7f7bb & locals[28] ^ locals[104] & 0xce42a8f3 & locals[89] ^ locals[104] & 0xfae9dde9 ^
                locals[4];
locals[16] = ((locals[104] & 0xbbbd5fd9 ^ ~locals[4] & locals[3]) & 0xeee7edf7 ^ locals[89] & 0xa80008e7 & locals[28] ^
                  locals[1]) & locals[2];
locals[28] = (~(((locals[48] ^ 0x12002c) & 0x951b183e ^ locals[61] & 0x941f183a) & locals[105]) ^
                  (locals[61] & 0x950e181e ^ locals[14] ^ 0x6fefeffb) & locals[48] ^ (locals[48] ^ 0x6ae0e7c1) & locals[62] ^
                  locals[14]) & locals[27] ^ (locals[105] & ~locals[48] & 0xbe9fb9bb ^ 0x409e9f6) & locals[61] ^
                 (locals[48] & 0x42f2a72c ^ 0xd7edbf12) & locals[105] ^ locals[11] & locals[48] ^ locals[14] ^ 0x6ae0e7c1;
locals[3] = ~(locals[2] & 0xeee7edf7);
locals[104] = locals[3] & locals[16] ^ locals[5];
locals[1] = locals[104] & 0x80000000;
locals[104] = locals[104] >>> 1;
locals[2] = (locals[2] & 0xeee7edf7 & locals[16] ^ locals[5]) & 0x80000000 ^ 0x7fffffff;
locals[105] = ~(locals[16] >>> 1) & locals[3] >>> 1 ^ (locals[5] & locals[16]) >>> 1 ^ 0x80000000;
locals[4] = (locals[105] ^ locals[104]) & locals[2];
locals[7] = (~locals[16] & locals[3] ^ locals[16] & locals[5]) & 0x80000000 ^ 0x7fffffff;
locals[12] = locals[7] ^ locals[1];
locals[16] = ~(locals[3] >>> 1) & locals[16] >>> 1 ^ locals[5] >>> 1 ^ 0x80000000;
locals[5] = ~locals[104];
locals[3] = locals[12] & locals[2];
locals[7] = ~((locals[4] ^ locals[105] ^ locals[104]) & locals[1]) ^ locals[4] & locals[7] ^ locals[105] ^ locals[16];
locals[89] = (locals[5] & locals[16] ^ locals[3] ^ locals[1]) & locals[105] ^ (locals[3] ^ locals[104] ^ locals[1]) & locals[16] ^ locals[104];
locals[1] = (~(locals[5] & locals[105]) ^ locals[104] ^ locals[1]) & locals[16] ^ (locals[5] ^ locals[16]) & locals[12] & locals[2] ^
                (locals[105] ^ locals[1]) & locals[104] ^ locals[1];
locals[4] = ~(locals[89] & 0xc0000000) ^ locals[7] & 0xc0000000;
locals[3] = (locals[1] ^ locals[89]) >>> 2;
locals[104] = ~(locals[1] >>> 2 & ~(locals[7] >>> 2)) ^ locals[89] >>> 2 & ~(locals[7] >>> 2);
locals[105] = locals[89] & locals[7] & 0xc0000000;
locals[2] = locals[104] ^ locals[3];
locals[16] = (locals[89] & locals[1]) >>> 2;
locals[12] = ((~locals[1] ^ locals[89]) & locals[7] ^ ~locals[1] & locals[89]) & 0xc0000000;
locals[7] = locals[2] & locals[16];
locals[5] = ~((~(locals[2] & locals[105]) ^ locals[2] & locals[4]) & locals[12]) ^ locals[7] ^ locals[4];
locals[1] = ~locals[3] & locals[104];
locals[16] = locals[16] ^ locals[105];
locals[89] = (~locals[4] & locals[105] ^ locals[1] ^ locals[7] ^ locals[3]) & locals[12] ^ (locals[1] ^ locals[7] ^ locals[3]) & locals[4] ^
                 locals[104] ^ locals[3];
  }
}
