// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part11 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[52] = (((~(locals[32] & 0xfef7ffff) & 0x25480000 ^ locals[95]) & locals[63] ^ locals[32] & 0x46002040) &
                  0xe7ff3947 ^
                  ((locals[63] & 0x43082040 ^ locals[95]) & 0xdbbfffff ^ (locals[32] ^ 0xfff7ffff) & 0x67482040) &
                  locals[64] ^ ((locals[63] ^ 0x67482040) & 0xe7ff3947 ^ locals[64] & 0xdbbfffff) & locals[52] ^
                  0xfcffdfbf) & locals[35] ^
                 ((locals[32] & 0x7f48e6f8 ^ 0x6e5d2052) & locals[63] ^ (locals[19] ^ 0xbf5ea8d0) & 0xdbbfffff) &
                 locals[64] ^ (locals[32] & 0x62552042 ^ locals[95] ^ 0x2bc3145) & locals[63] & 0xe7ff3947;
locals[31] = ~((locals[78] & locals[36]) * 2) ^ locals[31];
locals[74] = locals[20] & 0x1ba069ee;
locals[95] = ~locals[52] & locals[20];
locals[12] = ((~(locals[32] & 0xbcf7dfbf) ^ locals[74]) & locals[63] & 0xdbbfffff ^
                  ~(locals[20] & 0xa0412e) & 0xa4fec13e ^ (locals[20] & 0x3a02946 ^ 0xe7fee17e) & locals[32]) & locals[64]
                 ^ (~((locals[52] ^ locals[20] ^ 0x24400000) & locals[32] & 0xbcf7dfbf) ^
                    (locals[52] & 0x1ba069ee ^ 0xe45f9611) & locals[20] ^ locals[52]) & locals[3] ^
                 ((locals[20] & 0x18a049ae ^ 0x1014deab) & locals[32] ^ ~(locals[20] & 0xffe369fe) & 0x111cdeab) &
                 locals[63] ^ ((locals[52] & 0xbcf7dfbf ^ 0xb757bed1) & locals[20] ^ 0xf64368fa) & locals[32] ^
                 ~locals[95] & 0xe45f9611;
locals[19] = locals[51] & 0x731883d5 ^ locals[65] ^ 0xefe75be3;
locals[55] = (locals[13] & 0x67e35e21 ^ 0x8840c124) & locals[51];
locals[35] = ~locals[13] & locals[67];
locals[18] = locals[35] ^ locals[13];
locals[36] = ((locals[13] & 0x541ab6da ^ (locals[51] ^ 0xcce7bfce) & 0xbb58e539) & locals[65] ^
                  (locals[13] & 0xbffffd3b ^ locals[19] & 0xfb58e7fd) & locals[50] ^
                  (locals[35] ^ 0x9cbfb9de) & 0xfb58e7fd ^ locals[55]) & locals[21] ^
                 ((locals[51] & 0xfb1b12d5 ^ locals[35] ^ locals[13] ^ 0xcc0617c4) & 0xbffffd3b ^
                  (locals[51] & 0x88a529c8 ^ 0x27a7fc2b) & locals[65]) & locals[50] ^
                 ((locals[18] ^ 0xebe5eb2f) & 0x541ab6da ^ locals[51] & 0x37186439) & locals[65] ^
                 (locals[18] ^ 0xe25820) & locals[51] & 0x67e35e21;
locals[19] = ((locals[65] & (locals[51] ^ 0xcce7bfce) & 0xbffffd3b ^ locals[50] & locals[19] ^ locals[35] ^ 0x63404621) &
                        0xfb58e7fd ^ locals[55]) & locals[21] ^
                 ((locals[65] & 0x63404621 ^ 0x4425020) & locals[51] ^ 0xbffffd3b) & locals[50] ^
                 (locals[51] & 0x23004021 ^ 0x541ab6da) & locals[65] ^ (locals[18] ^ 0xff1da7df) & locals[51] & 0x67e35e21;
locals[39] = (locals[2] ^ locals[46]) & locals[39];
locals[77] = (~locals[39] ^ locals[2] ^ locals[46]) & locals[66] ^ ~((locals[2] ^ locals[39] ^ locals[46]) & locals[38]) ^ locals[77];
locals[38] = ((locals[21] & 0xfb58e7fd ^ locals[67]) & 0xbffffd3b ^
                  (locals[51] & 0xebe56fe9 ^ 0xdcff1bd6) & locals[65] ^ locals[51] & 0xef0587c7 ^ 0x67e35ee1) & locals[50]
                 ^ (~((~locals[21] ^ locals[67]) & locals[65] & 0x541ab6da) ^ (~locals[21] ^ locals[67]) & locals[50] & 0xbffffd3b
                                                                ^ locals[21] ^ locals[67]) & locals[13] ^
                 ((locals[21] & 0xfbfdeffd ^ locals[67]) & 0x541ab6da ^ locals[51] & 0xefe5cf23 ^ 0xcce71f00) & locals[65]
                 ^ locals[51] & 0x88e6d926 ^ locals[67] ^ 0x67e35e21;
locals[46] = ~((~locals[7] & locals[31] ^ 0xffffffff) & locals[9]) ^ locals[31];
locals[39] = (((~locals[19] ^ locals[36]) & 0xd8fd0bd0 ^ locals[51] & 0xbffffd3b ^ locals[50] & 0xfb58e7fd) & locals[38] ^
                  ((locals[19] ^ 0xffff3fdb) & 0x8840c124 ^ locals[51] & 0x88e50800) & locals[50] ^
                  (locals[19] & 0x88e6d922 ^ 0x501902d0) & locals[51] ^
                  (~locals[36] & locals[19] ^ 0x40e10a00) & 0xd8fd0bd0) & locals[65] ^
                 ((locals[50] & 0x77bf9bd7 ^ (locals[19] ^ locals[36]) & 0xd8fd0bd0 ^ 0x88e6d926) & locals[38] ^
                  (~(locals[36] & 0xfffd2fd9) & locals[19] ^ 0x10f808d0) & 0xd8ffdbf6 ^
                  (locals[19] & 0xa69906 ^ 0xa50900) & locals[50]) & locals[51] ^
                 ((locals[38] & 0x771926d9 ^ 0x88e6d926) & locals[36] ^ locals[50] & 0x29002 ^ 0xe25820) & locals[19] ^
                 (locals[50] & 0x541ab6da ^ locals[36] ^ 0x67e35e21) & locals[38];
locals[9] = locals[9] & locals[7] & locals[31] ^ locals[7] ^ 0xffffffff ^ locals[9];
locals[2] = (locals[63] ^ locals[34] ^ 0xa4fec13e) & locals[64];
locals[31] = locals[31] ^ locals[7];
locals[7] = (locals[15] ^ 0x111cdeab) & locals[63];
locals[34] = (((locals[32] & 0x111cdeab ^ ~locals[20]) & locals[52] ^ ~locals[20] & 0x1ba069ee ^ locals[2]) & 0xdbbfffff ^
                  (locals[20] & 0x111cdeab ^ 0x53093ed1) & locals[32] ^ locals[7]) & locals[3] ^
                 (((locals[52] ^ 0x1c9601) & locals[20] ^ (locals[63] ^ 0x100d829) & locals[64] ^ locals[63] & 0x1080000) &
                        0x111cdeab ^ 0xbcff8994) & locals[32] ^ locals[74];
locals[35] = ~(locals[31] & locals[9]);
locals[66] = ~(((~(locals[20] & 0xe45f9611) & 0xdbbfffff ^ locals[32] & 0xadeb0114) & locals[52] ^
                    (locals[20] & 0xadeb0114 ^ 0xeffee16e) & locals[32] ^
                    (locals[2] ^ locals[74] ^ 0xe45f9611) & 0xdbbfffff ^ locals[7]) & locals[3]) ^
                 (((locals[63] ^ 0x1010010) & 0x89ab0114 ^ locals[20] & 0x3a02946) & locals[64] ^
                  (locals[52] & 0xadeb0114 ^ 0xa64b607a) & locals[20] ^
                  (locals[20] & 0x18a049ae ^ 0xadeb0114) & locals[63] ^ 0x9516deab) & locals[32] ^
                 ((locals[63] ^ 0xa0412e) & locals[64] ^ locals[63] & 0xf55fdebb ^ locals[52]) & locals[20] & 0x1ba069ee;
locals[2] = ((locals[65] & 0xfb58e7fd ^ locals[51] & 0x77bf9bd7 ^ 0x541ab6da) & locals[38] ^
                 ~(locals[19] & 0x8ce7d926) & locals[65] & 0xfb58e7fd ^ ~(locals[19] & 0xa69906) & locals[51] & 0x77bf9bd7
                 ^ ~(locals[19] & 0x29002) & 0x541ab6da) & locals[50] ^
                (~(locals[19] & 0x2d026) & 0x88e6d926 ^ locals[38] & 0x501bd2f6) & locals[51] ^
                ((locals[19] & 0xc8e6dbe6 ^ ~locals[38]) & locals[51] & 0xbffffd3b ^ 0xd8fd0bd0) & locals[65] ^
                (~(~locals[38] & locals[36] & 0xff1da7df) & 0x77fb7ef9 ^ locals[38]) & locals[19] ^ locals[38] & 0x67e35e21 ^
                0x981ca1de;
locals[7] = ~((locals[9] ^ locals[46]) & locals[31]) ^ locals[9] & locals[46];
locals[67] = ((locals[33] & 0x79a5030 ^ 0x7b6d25bb) & locals[48] ^ locals[33] & 0x13f83520 ^ 0xd90ecaaa) & locals[47]
                 ^ ((locals[77] ^ locals[17] ^ 0x1de924af) & locals[1] ^ 0x1de924af) & locals[96] ^
                 locals[77] & locals[1] & locals[17] ^ (locals[48] & 0x7cf7758b ^ 0x4cec25fe) & locals[33];
locals[63] = ~((~((~locals[8] ^ locals[76]) & locals[44]) ^ locals[8] ^ locals[76]) & locals[37]) ^
                 ~((locals[14] ^ locals[44] ^ locals[6]) & locals[76]) & locals[8] ^ locals[6];
locals[74] = (~locals[8] ^ locals[6]) & locals[44];
locals[1] = ~((~locals[74] ^ locals[8] ^ locals[6]) & locals[37]) ^ (locals[8] ^ locals[74] ^ locals[6]) & locals[76] ^
                ~(locals[8] & locals[14]) & locals[6];
locals[13] = locals[47] & 0x79e5258b;
locals[64] = locals[13] ^ locals[33];
locals[15] = (locals[33] & 0x18e924af ^ locals[47] & 0x1d61248f ^ 0x4080024) & locals[48];
locals[18] = ~(((locals[33] & 0xd8900ab ^ 0x4e12405) & locals[47] ^ ~(locals[33] & 0xf317db51) & 0x1de924af ^
                    (locals[64] ^ 0x1de924af) & locals[77] ^ locals[15]) & locals[96]) ^
                 ((~locals[77] & 0x1de924af ^ locals[13] ^ locals[33]) & locals[96] ^ locals[64] & locals[77]) & locals[17] ^
                 ((locals[33] & 0x8592da44 ^ 0x7965258b) & locals[48] ^ locals[33] & 0x13f83f74 ^ 0xa6fbff75) & locals[47]
                 ^ (locals[48] & 0x7cf7758b ^ 0xb313da01) & locals[33];
locals[46] = locals[90] & 0xfae9fff9;
locals[32] = (locals[35] & 0xf20022b9 & locals[90] ^ (locals[90] & 0xf20022b9 ^ 0x80000085) & locals[7] ^ locals[35]) &
                 (locals[31] ^ locals[9]) ^
                 (locals[75] & 0x9dffdfcb & locals[91] ^ locals[75] & 0xddffffeb ^ locals[35] & 0xf20022b9 ^ 0x8dffff57) &
                 locals[90] ^ locals[75] & 0xd442b2af & locals[91] ^ locals[16] ^ locals[35] ^ 0x85162217;
locals[74] = (locals[36] ^ 0x501902d0) & locals[19] ^ (locals[19] ^ locals[36]) & locals[38];
locals[74] = ((locals[51] & 0x501902d0 ^ locals[74] ^ 0xbf1ef5ff) & 0xd8fd0bd0 ^
                  (locals[51] & 0x88e50800 ^ 0x88400100) & locals[50]) & locals[65] ^
                 (locals[74] ^ locals[50] & 0xa50900 ^ 0xef07f72f) & locals[51] & 0xd8fd0bd0 ^ locals[19] & 0x88e6d926 ^
                 locals[38];
locals[44] = (locals[37] ^ locals[76]) & locals[44];
locals[76] = (~locals[44] ^ locals[8] & locals[14] ^ locals[37]) & locals[6] ^ (locals[44] ^ locals[14] ^ locals[37]) & locals[8] ^ locals[76];
locals[8] = (locals[7] ^ locals[35]) & locals[90] & (locals[31] ^ locals[9]) ^
                ((locals[75] & 0x9118128d ^ 0xcb182871) & locals[91] ^ locals[75] & 0xabbd4dd1 ^ locals[35]) & locals[90];
locals[35] = ((locals[33] & 0xd8900ab ^ 0x190800aa) & locals[47] ^ ~(locals[33] & 0xce824ae) & 0x1de924af ^
                  (locals[64] ^ 0xe216db50) & locals[77] ^ locals[15]) & locals[96] ^
                 ((locals[77] & 0x1de924af ^ locals[13] ^ locals[33] ^ 0xe216db50) & locals[96] ^
                  (~locals[13] ^ locals[33]) & locals[77]) & locals[17] ^
                 ((locals[33] ^ 0xfe7fffff) & locals[47] & 0x8592da44 ^ ~locals[33] & 0x861ada74) & locals[48] ^
                 (locals[33] & 0x7a7d35fb ^ 0xe406cb04) & locals[47] ^ locals[33] & 0xe216db50 ^ 0x1de924af;
locals[37] = ~locals[18];
locals[90] = locals[18] & (locals[35] ^ locals[67]);
locals[15] = ((locals[33] & 0x3e8a41fa ^ 0x7b6d25bb) & locals[48] ^ locals[33] & 0x7a9d11ab ^ locals[67] ^
                  locals[35] & 0xc4e7ee05 ^ locals[90] ^ 0xd90ecaaa) & locals[47] ^
                 ((locals[37] & (locals[35] ^ locals[67]) ^ locals[48] & 0x44e76401 ^ 0x44e42404) & locals[33] ^ locals[35]) &
                 0xc4e7ee05;
locals[11] = ~(((((locals[47] ^ 0xbf9adbfe) & locals[48] ^ 0xfb9edbfa) & 0xff7fffff ^ locals[67]) & 0xc4e7ee05 ^
                    (~locals[67] & 0xc4e7ee05 ^ locals[11]) & locals[18]) & locals[35]) ^
                 ((locals[48] & 0xf865afcf ^ locals[35] & 0xc487c001 ^ 0x78753f8f) & locals[47] ^
                  (locals[48] & 0xc0e5ae05 ^ 0x84e2ee04) & locals[35] ^ 0xc4e7ee05) & locals[33] ^
                 ((locals[67] & locals[37] ^ locals[48] & 0x7965258b) & 0xfd77ffcf ^ 0x26f93575) & locals[47];
locals[6] = (locals[8] & locals[46] ^ locals[32]) & 0x80000000;
locals[14] = (locals[8] & ~locals[46] ^ locals[32]) & 0x80000000 ^ 0x7fffffff;
locals[50] = (locals[92] & 0xd5e91e12 ^ 0x281240ed) & locals[108];
locals[31] = locals[108] ^ locals[92] & 0xff6effdf;
locals[44] = locals[108] & 0x968db912 ^ locals[92] & 0xd76cbf12;
locals[64] = (locals[31] ^ 0x409a9b2) & locals[49] ^ locals[92] & 0xf1f056c4;
locals[7] = (locals[92] & 0x9c9b18bb ^ 0x281200a9) & locals[108];
locals[4] = ((locals[1] & 0x697206a9 ^ locals[49] ^ locals[108] ^ 0x281240ed) & locals[76] ^
                 ~(locals[1] & 0x281200a9) & 0xbd1f58ff ^ (locals[44] ^ 0x2c1be9ff) & locals[49] ^ locals[5] ^ locals[50]) &
                locals[63] ^ ((locals[49] ^ locals[108] ^ 0x41604644) & locals[76] ^ (locals[64] ^ 0x2a80a181) & 0xbe9fb9bb ^
                          locals[7]) & locals[1] ^
                ((locals[92] & 0x2295a120 ^ 0x928410a0) & locals[108] ^ locals[4] ^ 0x6ae0e7c1) & locals[49] ^
                (locals[4] ^ 0x951f183e) & locals[108] ^ locals[4];
locals[9] = locals[4] ^ 0x6ae0e7c1;
locals[35] = ((~(locals[35] & 0xc4e7ee05) & 0xff7fffff ^ locals[33] & 0xc6efee35) & locals[47] ^
                  (locals[35] & 0xc0e5ae05 ^ 0xbe0acbfe) & locals[33] ^ ~(locals[35] & 0xfde7ef8f) & 0x861ada74) &
                 locals[48] ^ ((locals[35] ^ locals[33]) & locals[37] & 0xc4e7ee05 ^ ~(locals[47] & locals[37] & 0x2880030) ^
                           locals[18]) & locals[67] ^
                 ((locals[18] ^ 0xbffafffe) & locals[35] & 0xc4e7ee05 ^
                  (locals[35] & 0xc487c001 ^ 0x291010da) & locals[47] ^ 0xd106cb50) & locals[33] ^
                 ((locals[47] & 0x2880030 ^ 0x3b1811fa) & locals[18] ^ 0x4e12405) & locals[35] ^ locals[47] & 0xc667ee15 ^
                 0x1de924af;
locals[5] = ~(((~locals[1] & 0xd7edbf12 ^ locals[108]) & locals[76] ^ (locals[44] ^ 0xd3e41600) & locals[49] ^
                   locals[1] & 0x968db912 ^ locals[5] ^ locals[50] ^ 0x950d1812) & locals[63]) ^
                ((locals[92] & 0xff6effdf ^ 0x4569afb2) & locals[49] ^ locals[92] & 0x2d6b4c3b ^ 0xbd0d58d3) & locals[108]
                ^ ((locals[76] ^ 0xbe9fb9bb) & locals[108] ^ 0xbe9fb9bb) & locals[1] ^ locals[49];
locals[44] = (~locals[8] & locals[32] ^ ~locals[46]) & 0x80000000;
locals[17] = ((locals[49] ^ 0xbe9fb9bb) & locals[76] ^ (locals[64] ^ 0xd57f5e7e) & 0xbe9fb9bb ^ locals[7]) & locals[1] ^
                 ((locals[76] ^ 0x281240ed) & locals[49] ^ (locals[76] ^ 0x281200a9) & locals[1] & 0xbe9fb9bb ^ 0xd7edbf12
                 ) & locals[63] ^
                 ((locals[92] & 0xddfb5eff ^ 0x968df956) & locals[108] ^ locals[92] & 0xffeed1b ^ 0x9116f1c8) & locals[49]
                 ^ locals[108];
locals[37] = (locals[92] ^ 0xf7edbf12) & locals[108];
locals[47] = (locals[92] & 0x9c9b18bb ^ 0x968db912) & locals[108];
locals[7] = (locals[17] & 0x6364e744 ^ 0xddfb5eff) & locals[9];
locals[48] = locals[17] ^ locals[9];
locals[91] = ~(((locals[92] & 0xdd6a5edf ^ locals[108] & 0x9c9b18bb ^ 0x911250c8) & locals[49] ^
                    (locals[92] & 0xf69dfb32 ^ locals[37] ^ 0x48e046c1) & 0xddfb5eff ^ locals[7]) & locals[5]) ^
                 (((locals[31] ^ 0xd176f7cc) & locals[49] ^ locals[92] & 0xf5f9ff76 ^ locals[9] ^ 0x2a80a181) & 0xbe9fb9bb
                  ^ locals[47]) & locals[17] ^ locals[49] & 0x951f183e ^ locals[92] & 0x409e9f6;
locals[33] = (~((locals[48] ^ 0x40000) & locals[49] & 0x951f183e) ^ (locals[48] ^ 0xa100) & locals[92] & 0x409e9f6 ^
                  locals[17] ^ locals[9]) & locals[5] ^
                 (~((locals[4] ^ 0x6ae0a785) & locals[92] & 0x409e9f6) ^
                  (locals[4] ^ 0x6be0e7c5) & locals[49] & 0x951f183e ^ locals[9]) & locals[17] ^
                 ((locals[92] & 0x9112b18c ^ 0xbf8db993) & locals[108] ^ locals[92] & 0xfa71f7e5 ^ 0x951ff9fe) &
                 locals[49] ^ (locals[92] & 0xddfbbf1b ^ 0xd7edbf12) & locals[108] ^ locals[92] & 0xf4991a36 ^ 0x6ae0e7c1;
locals[37] = ((locals[9] & 0x951f183e ^ locals[31] & 0xbe9fb9bb ^ 0x509a9b6) & locals[49] ^
                  (locals[9] & 0x409e9f6 ^ 0xb09050c4) & locals[92] ^ (locals[4] ^ 0xbf9fb9bf) & 0xbe9fb9bb ^ locals[47])
                 & locals[17] ^
                 ((locals[48] & 0x951f183e ^ locals[92] & 0xdd6a5edf ^ locals[108] & 0x9c9b18bb ^ 0x40d48f6) & locals[49]
                  ^ (locals[48] & 0x409e9f6 ^ 0xd090b3c4) & locals[92] ^ (locals[37] ^ 0xb71fb93e) & 0xddfb5eff ^
                  locals[7]) & locals[5] ^
                 ((locals[92] & 0x9112b18c ^ 0x1120028) & locals[108] ^ locals[92] & 0x51f083a ^ 0x4090836) & locals[49] ^
                 (locals[108] ^ 0xffffff1f) & locals[92] & 0xe1e4;
locals[108] = ~((locals[8] ^ locals[32]) >>> 1) & locals[46] >>> 1 ^ 0x80000000;
locals[49] = ~(locals[8] >>> 1) ^ locals[32] >>> 1;
locals[92] = ~(locals[32] >>> 1) & locals[8] >>> 1;
locals[31] = ~locals[92] ^ locals[108];
locals[47] = ~((locals[31] & locals[6] ^ locals[92] ^ locals[108]) & locals[44]) ^
                 (~(locals[31] & locals[14]) ^ locals[92] ^ locals[108]) & locals[6] ^ locals[31] & locals[49] ^ locals[108];
locals[31] = ~(((locals[92] ^ locals[108]) & (locals[44] ^ locals[14]) ^ locals[92] ^ locals[108]) & locals[6]) ^ locals[92] ^ locals[44];
locals[92] = ~(((locals[108] ^ locals[49]) & locals[92] ^ (locals[108] ^ locals[14]) & locals[6] ^ ~locals[108] & locals[49]) & locals[44]
               ) ^ (~(~locals[49] & locals[92]) ^ ~locals[14] & locals[6]) & locals[108] ^ locals[92];
locals[108] = ~(~locals[47] & locals[92] & locals[31] & 0xc0000000) ^ ~locals[31] & locals[47] & 0xc0000000;
locals[49] = ~(~(~locals[92] & locals[31]) & locals[47] & 0xc0000000) ^ locals[31] & 0xc0000000;
locals[48] = (locals[92] ^ locals[47]) & 0xc0000000;
locals[6] = ~(locals[92] >>> 2) & locals[31] >>> 2 & ~(locals[47] >>> 2);
locals[92] = (locals[92] ^ locals[31]) >>> 2 & ~(locals[47] >>> 2);
locals[47] = (locals[47] ^ locals[31]) >>> 2;
locals[14] = (~locals[6] ^ locals[47]) & locals[92];
locals[31] = ~((~locals[48] ^ locals[108]) & locals[49]) ^ locals[14] ^ locals[48] ^ locals[108];
locals[44] = locals[47] ^ locals[48];
locals[48] = (~(~locals[49] & locals[108]) ^ locals[6] & locals[92] ^ locals[49]) & locals[47] ^
                 ((locals[47] ^ locals[108]) & locals[49] ^ locals[14] ^ locals[47] ^ locals[108]) & locals[48];
locals[6] = (locals[48] ^ locals[31]) & 0xf0000000;
locals[14] = ~(~(~locals[48] & locals[31]) & locals[44] & 0xf0000000) ^ locals[31] & 0xf0000000;
locals[49] = locals[44] >>> 4;
locals[92] = locals[31] >>> 4;
locals[47] = ~(~locals[49] & locals[92]) & locals[48] >>> 4 ^ locals[49];
locals[92] = ~((~locals[92] & locals[49] ^ locals[92]) & locals[48] >>> 4) ^ locals[92];
locals[49] = ~locals[92];
locals[7] = (locals[92] ^ locals[14]) & locals[6];
locals[108] = (locals[44] ^ locals[31]) >>> 4;
locals[48] = (~(~locals[31] & locals[44]) & locals[48] ^ locals[44] & locals[31]) & 0xf0000000;
locals[31] = (~locals[14] ^ locals[6]) & locals[48];
locals[44] = ((locals[49] ^ locals[6]) & locals[108] ^ locals[92] ^ locals[7] ^ locals[31] ^ locals[14]) & locals[47] ^
                 (locals[108] & locals[92] ^ ~(locals[48] & locals[14])) & locals[6] ^ locals[108];
locals[7] = (~(locals[108] & (locals[92] ^ locals[6])) ^ locals[92] & ~locals[6]) & locals[47] ^
                (~(~locals[14] & locals[6]) ^ locals[14]) & locals[48] ^ (~locals[7] ^ locals[31] ^ locals[14]) & locals[108] ^
                ~locals[6] & locals[14];
locals[47] = ((locals[49] ^ locals[14]) & locals[6] ^ (locals[92] ^ locals[6]) & locals[47] ^ locals[92] ^ locals[31] ^ locals[14]) &
               locals[108] ^ (locals[49] & locals[47] ^ locals[48] & locals[14]) & locals[6] ^ locals[47];
locals[49] = ~(~(~(locals[47] >>> 8) & locals[7] >>> 8) & locals[44] >>> 8) ^ (locals[7] & locals[47]) >>> 8;
locals[14] = (locals[47] ^ locals[44]) & 0xff000000 ^ 0xffffff;
locals[31] = ~(locals[44] >>> 8);
locals[6] = (locals[47] ^ locals[44]) >>> 8 ^ 0xff000000;
  }
}
