// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[27] = src[1];
locals[45] = src[2];
locals[22] = src[8];
locals[59] = ((((locals[41] & 0xb1900032 ^ 0x10810500) & locals[71] ^
                    (locals[57] ^ 0x10802008) & locals[63] & 0x9280a02a ^ (locals[57] ^ 0x2008) & 0xa110203a) & locals[52]
                   ^ ((locals[41] & 0xb390a01a ^ 0x10812508) & locals[63] ^ locals[41] & 0x32808022 ^ 0x10800400) &
                   locals[71] ^ (locals[41] & 0x9280a008 ^ 0x10812508) & locals[63] ^ locals[57] & 0x8280a000 ^
                   0xfd5e6ff6) & locals[27] ^
                  ((~locals[71] & locals[52] ^ (locals[63] ^ 0xfeefffef) & locals[71]) & 0x21100010 ^ 0xdeeefaaf) & src[2]
                  ^ 0xa15070fa) & src[0] ^
                 (((src[2] & 0x28 ^ 0x90002000) & src[0x14] ^ src[2] & 0x1100038 ^ 0x80002000) & locals[27] ^
                  ((locals[45] & 0x1100030 ^ 0x90010400) & locals[27] ^ 0xfddf4ff6) & locals[71] ^
                  (locals[63] & 0xdeeefaaf ^ 0xa15070fa) & locals[50]) & locals[52] ^
                 (((locals[45] & 0x1100018 ^ 0x90012400) & locals[63] ^ locals[45] & 0x20 ^ 0x10000400) & locals[27] ^
                  locals[9] & 0xfbf5f7db ^ 0x32e8cce7) & locals[71] ^
                 ((locals[57] & 8 ^ 0x90012400) & locals[63] ^ locals[45] & 0xfbf5f7db ^ 0xb2e9ece7) & locals[27] ^
                 (locals[45] ^ locals[9]) & 0x9683a508;
locals[57] = src[6];
locals[90] = (src[7] ^ locals[22] ^ 0xdcfffefa) & locals[57];
locals[50] = locals[22] & 0x63000201;
locals[9] = (locals[50] ^ 0xd818a7dc) & src[7];
locals[41] = src[0x1a];
locals[68] = (locals[22] & 0x33188111 ^ 0x501803d0) & src[7];
locals[27] = src[7];
locals[45] = src[7];
locals[77] = ((((locals[22] & 0x8104 ^ locals[90] ^ 0xefe77e2b) & 0x731883d5 ^ locals[68]) & locals[41] ^
                   (src[8] & 0x731883d5 ^ locals[9] ^ 0x5018a6d8) & locals[57] ^
                   (src[8] & 0x9858e138 ^ 0xfb5847f1) & src[7] ^ src[8] & 0x8840c124 ^ 0x9818a1dc) &
                  src[0x19] ^
                  ((~(src[8] & 0xefe77f2f) & src[7] & 0x731882d1 ^ (src[8] ^ 0xff5af7ff) & 0x54bf9ad2) &
                      locals[57] ^ (src[8] & 0x37bf9813 ^ 0x73bd0ad1) & src[7] ^ src[8] & 0xa69802 ^ 0x331c81d7)
                  & locals[41] ^
                  ((~(src[8] & 0xefe75b27) & locals[27] & 0xfbfdeffd ^ ~(locals[22] & 0xffffdbf7)) & locals[57] ^
                   locals[22] & 0x29002 ^ 0x1018a0da) & 0x541ab6da ^
                  (src[8] & 0x141ab01a ^ 0x501806d0) & locals[27]) & src[0x18] ^
                 (((~(locals[22] & 0x23000001) & locals[27] & 0xfb1827d9 ^ src[8] & 0x54bf1bd2 ^ 0x541a36da) &
                      locals[57] ^ (src[8] & 0xbfff793b ^ 0xfbfd4ff1) & locals[27] ^ src[8] & 0x88e65922 ^ 0xfb1ca31b
                  ) & locals[41] ^
                  ((~(locals[22] & 0x40000200) & locals[45] ^ 0x501802d0) & 0xd81803d0 ^ src[8] & 0x50bd0bd0) &
                  locals[57] ^ (~(src[8] & 0xbffffd3f) & locals[45] ^ src[8] & 0xafe6fd2f ^ 0xbf1ef5ff) &
                  0xd8fd0bd0) & src[0x19] ^
                 (((src[8] ^ 0xdc5bf7fe) & 0x63a61a03 ^ locals[45] & 0xeb000201) & locals[57] ^
                  (src[8] & 0xabe65823 ^ 0xc8e44a20) & locals[45] ^ src[8] & 0x88e65822 ^ 0xeb048307) & locals[41]
                 ^ ((locals[50] ^ 0xbb58e1fd) & locals[45] ^ src[8] & 0x101c81d6 ^ 0x1018a0da) & locals[57] ^
                 (src[8] & 0xbb1ca51b ^ 0xbb1c45f1) & locals[45] ^ src[8] & 0x88048106 ^ 0x67e35e21;
locals[89] = (((((src[0x10] & 0xb9101acf ^ locals[85] & 0x7d77ff4a ^ 0xd77dd46) & locals[38] ^ 0x7d77ff4a) &
                       locals[51] ^ locals[38] & locals[28] ^ 0xb467d70b) & locals[19] ^
                   (((locals[1] ^ 0x61ada70) & locals[85] ^ (locals[61] & 0xb8080aef ^ 0x80181a64) & src[0x10] ^
                     locals[61] & 0x8ed8d46 ^ 0x41ad844) & locals[38] ^ locals[1] ^ 0x61ada70) & locals[51] ^
                   (locals[61] & 0x80042217 ^ locals[7] ^ locals[6] ^ 0x84120214) & locals[38] ^ locals[61] & 0xb0e5870b ^
                   0x8402d200) & locals[20] ^
                  (((locals[85] & locals[2] ^ locals[84] & locals[31] ^ locals[61] & 0xd9fd042 ^ 0x4e7cc04) & locals[38] ^
                    locals[61] & 0x6f9fd07a ^ 0x44e7ee00) & locals[51] ^ locals[38] & locals[29] ^ locals[61] & 0xa487d00b ^
                   0x84e7c601) & locals[19] ^
                  (((locals[3] ^ 0x290ef320) & locals[85] ^ (locals[61] & 0x11000041 ^ 0xa90812a4) & locals[84] ^
                    locals[61] & 0x1050140 ^ 0x90ed104) & locals[38] ^ locals[3] ^ 0x6216db50) & locals[51] ^
                  (locals[61] & 0x1040011 ^ locals[8] ^ locals[30] ^ 0x81062204) & locals[38] ^ locals[61] & 0x10050101 ^
                  0xa006d300) & locals[23] ^
                 (locals[51] & locals[26] ^ locals[85] & 0xd442b2ab ^ locals[4] ^ 0x85162217) & locals[38];
locals[45] = locals[56] & 0xa0181201 ^ locals[53] & 0x39181a6a;
locals[27] = (locals[15] ^ 0x64411601) & locals[58] ^ locals[54] & 0x60558010 ^ 0xe4430010;
locals[41] = (((locals[45] ^ 0xb00002a9) & locals[72] ^ (locals[56] & 0xe4478411 ^ 0x38001a4c) & locals[53] ^
                   locals[56] & 0x40180010 ^ 0x88080ae3) & src[0x22] ^
                  ((locals[53] ^ 0x45f9400) & src[0x21] & 0x645f9610 ^ locals[53] & 0xc4429201 ^ 0x84160211) &
                  locals[56]) & locals[38] ^
                 ~(((((locals[58] & locals[34] ^ locals[54] & 0x5ea23f40 ^ locals[10] ^ 0x645f9610) & locals[53] ^
                      (locals[14] ^ locals[56] & 0x9bfdd46 ^ 0x4fec106) & locals[58] ^ locals[54] & 0xca21d44 ^ locals[11] ^
                      0x45f9400) & src[0x21] ^
                     (locals[58] & locals[35] ^ locals[54] & 0xd4023281 ^ locals[12] ^ 0xc4429201) & locals[53] ^
                     (locals[56] & 0x81162217 ^ locals[5] & 0x85162007 ^ 0x84160016) & locals[58] ^
                     locals[54] & 0x84022205 ^ locals[13] ^ 0x84160211) & locals[38] ^ src[0x22] & locals[49] ^
                    locals[56] & locals[27]) & locals[74]);
locals[7] = ~(locals[22] & 0x8104);
locals[5] = src[0x19];
locals[5] = (((~(src[8] & 0x100) & 0x40000300 ^ (locals[50] ^ 0x104) & locals[57]) & src[7] ^
                  ((locals[7] & 0x101881d4 ^ locals[90]) & 0x731883d5 ^ locals[68]) & locals[5] ^
                  ((locals[57] ^ 0x104) & src[8] ^ 0x104) & 0x23000105) & src[0x18] ^
                 (((locals[22] & 0x23000001 ^ 0x4040c2e0) & src[7] ^ (src[8] ^ 0xdcfffffe) & 0x630082c1) &
                     locals[57] ^ (src[8] & 0x8400 ^ 0x404002c0) & src[7] ^ ~(src[8] & 0xffffff3f) & 0x80c0) &
                 locals[5] ^ ((~src[8] & 0xffbfbfdf ^ src[7]) & locals[57] ^
                          ~(src[8] & 0xffbfff3f) & src[7] & 0xffffbfdf) & 0x105840f0 ^ 0x63008305) &
                src[0x1a] ^
                ((((locals[50] ^ 0x23404021) & locals[57] ^ src[8] & 0x23000401 ^ 0x40400200) & locals[5] ^
                  (locals[57] & 0x40000200 ^ 0x400) & src[8] ^ 0x40000200) & src[0x18] ^
                 ((locals[22] & 0x40000200 ^ 0x400000) & locals[57] ^ 0x40400200) & locals[5] ^ 0x63404621) & src[7];
locals[50] = src[0x1c];
locals[13] = ((~(src[4] & 0xe45f9695) & src[0x23] & 0x7fffff7a ^ ~(src[4] & 0x45f9400) & 0xdffdd46) &
                  src[0x21] ^ ~(src[4] & 0xefffdf55) & src[0x23] & 0xd442b2ab ^
                  ~(src[4] & 0xfeffdff9) & 0x85162217) & src[0x29] ^
                 (((locals[45] ^ 0x9181846) & src[0x21] ^ (locals[56] & 0xe4478411 ^ 0xd6e7f7bb) & src[0x23] ^
                   locals[56] & 0x40180010 ^ 0xc3102217) & src[0x29] ^
                  (locals[16] & src[3] ^ locals[18] ^ locals[17] ^ 0xa0181201) & src[0x25] ^ 0xb9181aef) & src[0x22] ^
                 (src[0x25] & locals[27] ^ 0xe45f9611) & src[4];
locals[6] = (((locals[50] ^ 0x50040001) & 0xdaecaaaf ^ src[0x1d] & 0xce8ed0ab) & src[0x1b] ^
                 (src[0x1d] & 0xdc66fa8f ^ 0x860ada24) & locals[50] ^ src[0x1d] & 0xc4e6ea05 ^ 0x18ea70af) &
            src[0x27] ^ src[1] & 0xf8cd0ff6;
locals[12] = ((locals[50] & 0xfae5a7db ^ locals[24] & 0xeb95d0db ^ 0x51050151) & locals[36] ^
                  (locals[24] & 0xf975f7cb ^ 0x8210d250) & locals[50] ^ locals[24] & 0xc0e5e601 ^ 0x18f1748b) & locals[23];
locals[11] = (((locals[50] ^ 0x10010100) & 0x9281a508 ^ locals[24] & 0x86838008) & locals[36] ^
                  (locals[24] & 0x9403a508 ^ 0x86028000) & locals[21] ^ locals[24] & 0x8483a400 ^ 0x10832408) & locals[23];
locals[27] = ~((((((locals[24] & 0xed9f40f2 ^ locals[50] & 0xf8cd0ff6 ^ 0x51050150) & locals[36] ^
                       (locals[24] & 0xfd574fc6 ^ 0x841a4a74) & locals[21] ^ locals[24] & 0xc4c74e04 ^ 0x18db44a6) &
                         locals[23] ^ 0xfddf4ff6) & src[1] ^
                     (((locals[24] ^ 0x1000050) & 0xa11050fa ^ locals[50] & 0xa04020fa) & locals[36] ^
                      (locals[24] & 0xa15070ca ^ 0x80105070) & locals[21] ^ locals[24] & 0x80406000 ^ 0x5070aa) &
                     locals[23] ^ 0xa15070fa) & src[0] ^
                    ((((locals[50] ^ 0x10000041) & 0x32e88ce7 ^ locals[24] & 0x2288c0e3) & locals[36] ^
                      (locals[24] & 0x3060ccc7 ^ 0x208c864) & locals[21] ^ locals[24] & 0xe0cc05 ^ 0x10e844a7) &
                        locals[23] ^ 0x32e8cce7) & src[1] ^
                    ((locals[24] & 0x6112003a ^ locals[50] & 0x7020053e ^ 0x51000110) & locals[36] ^
                     (locals[24] & 0x7132050e ^ 0x120034) & locals[21] ^ locals[24] & 0x40220404 ^ 0x1032042e) &
                    locals[23] ^ 0x7132053e) & locals[86]) ^
                 (((locals[12] ^ 0x33f8dce7) & src[1] ^ (locals[6] ^ 0xa44270fa) & src[0] ^ locals[11] ^ 0x7422053e) &
                     src[0x24] ^ 0xfaedafff) & src[2] ^ locals[23] & 0xfaedafff;
locals[8] = (src[0xd] & 0xa69f3903 ^ src[0xe] & 0xe76e3947 ^ 0x4092946) & src[0xc] ^
                (src[0xe] & 0xc5fb1847 ^ 0xc7ed3902) & src[0xd] ^ src[0xe] & 0xe0901044;
locals[10] = (locals[8] ^ 0x851f1806) & locals[37];
locals[45] = src[0xe];
locals[45] = (((~locals[45] & src[0xd] ^ locals[45] ^ 0xffbfffff) & 0x4400000 ^
                   ((src[0xd] ^ 0x4000000) & 0xffbfffff ^ locals[45]) & src[0xc] ^ locals[45]) & 0x24400000 ^
                  ((locals[25] & 0xc3bf3947 ^ 0x80bec13e) & locals[64] ^ locals[25] & 0xdaa23fc5 ^ 0xc01f9611) & locals[74]
                 ) & locals[37] ^
                 (((locals[37] & 0xdbbfffff ^ locals[47]) & locals[64] ^ (locals[37] & 0x98b7dfbf ^ 0x62552042) & locals[25] ^
                   locals[37] & 0x111cdeab ^ 0xe5430802) & locals[74] ^ locals[10]) & locals[39];
locals[1] = src[1];
locals[2] = src[0x1d];
locals[3] = src[5];
locals[4] = src[4];
locals[50] = (((((locals[50] & 0xf8cd0ff6 ^ 0x51050150) & src[1] ^ locals[50] & 0xa04020fa ^ 0x1000050) & src[0]
                    ^ src[1] & (locals[50] ^ 0x10000041) & 0x32e88ce7 ^ locals[50] & 0x7020053e ^ 0x51000110) &
                      locals[86] ^ (((locals[1] & 0xed9f40f2 ^ 0xa11050fa) & src[0] ^ locals[1] & 0x2288c0e3 ^ 0x6112003a)
                          & locals[86] ^ 0x5125000) & locals[2] ^ 0x1000000) & src[0x1b] ^
                  ((((locals[1] & 0xfd574fc6 ^ 0xa15070ca) & src[0] ^ locals[1] & 0x3060ccc7 ^ 0x7132050e) &
                       src[0x24] ^ 0x5125000) & locals[2] ^
                   ((locals[1] & 0x841a4a74 ^ 0x80105070) & src[0] ^ locals[1] & 0x208c864 ^ 0x120034) & src[0x24] ^
                   0x4125000) & src[0x1c] ^
                  (((locals[1] & 0xc4c74e04 ^ 0x80406000) & src[0] ^ locals[1] & 0xe0cc05 ^ 0x40220404) & src[0x24]
                   ^ 0x4024000) & locals[2] ^
                  ((locals[1] & 0x18db44a6 ^ 0x5070aa) & src[0] ^ locals[1] & 0x10e844a7 ^ 0x1032042e) & src[0x24] ^
                  0xfaffffff) & src[0x27] ^
                 ~((((locals[6] ^ 0x7aac8a55) & src[0] ^ (locals[12] ^ 0xc80d2b3c) & locals[1] ^ locals[11] ^ 0xe2a1a036) &
                     src[0x24] ^ locals[42] & src[0x27] ^ 0xfaedafff) & src[2]);
locals[34] = (locals[3] ^ 0x141803) & locals[4];
locals[79] = locals[3] ^ locals[4] & 0xdbbfffff;
locals[68] = (locals[4] & 0x149601 ^ 0x1c0600) & locals[3];
locals[1] = src[0x1a];
locals[2] = src[7];
locals[69] = (((src[0x17] ^ 0xdbabe7fc) & 0xa4f71907 ^ src[3] & 0x1c9601) & src[0x16] ^
                  (src[3] & 0x1c1001 ^ 0x20550002) & src[0x17] ^
                  (locals[79] & 0xa4f71907 ^ 0xa4ea8106) & src[3] ^
                  (locals[3] & 0xdfaafffd ^ locals[34] ^ 0x11801) & 0xa4f71907) & src[0x15] ^
                 ((~(src[0x17] & 0xfff7ffff) & src[0x16] ^ ~src[0x17] & 0x1601) & 0x1c9601 ^ locals[68]) &
                 src[3];
locals[6] = src[8];
locals[35] = ((~(locals[1] & 0x731883d5) ^ locals[2] & 0x63404621) & src[0x19] & 0xfb58e7fd ^
                  (locals[2] & 0x63000201 ^ 0x54bf9ad2) & locals[1] ^ ~(locals[2] & 0xebe54f25) & 0x541ab6da) &
                 src[0x18] ^
                 ~(((locals[90] & 0x731883d5 ^ locals[7]) & 0xfbfedbf7 ^
                    (locals[22] & 0x33188111 ^ 0x505843f0) & locals[2]) & locals[1]) ^
                 ((locals[2] & 0x23404421 ^ 0xdcff7ffa) & locals[1] ^ ~(locals[2] & 0x40400200) & 0xd8fd0bd0) &
                 src[0x19] ^ (locals[6] & 0x77bf9bd7 ^ locals[9] ^ 0x541ab6da) & locals[57] ^
                 (locals[6] & 0x9cfff93a ^ 0xfbfd4ff1) & locals[2] ^ locals[6] & 0x88e6d926;
locals[80] = (locals[2] & 0x9118003c ^ locals[6] & 0x151f1816 ^ 0x141a101a) & locals[57];
locals[29] = (locals[6] ^ 0xfafdefd5) & locals[2];
locals[42] = locals[6] & 0x80061826;
locals[1] = src[8];
locals[30] = ((((locals[6] & 0x369f9993 ^ locals[2] & 0xba18a1b9 ^ 0x141ab09a) & locals[57] ^
                    (src[8] & 0xbe9fb93b ^ 0x989d0990) & locals[2] ^ src[8] & 0x88869922 ^ 0x3299a8bb) &
                   src[0x1f] ^ (locals[2] & 0x8e1f4 ^ src[8] & 0x40989d6 ^ 0x408a0d2) & locals[57] ^
                   (src[8] & 0x409e932 ^ 0x909d0) & locals[2] ^ src[8] & 0xc926 ^ 0x9e8f2) & src[0x1e] ^
                  ((locals[2] & 0xd348a710 ^ src[8] & 0x57ad9b12 ^ 0x5408b612) & locals[57] ^
                   (src[8] & 0x97edbd12 ^ 0xd0ed0b10) & locals[2] ^ src[8] & 0x80e49902 ^ 0x13e9a812) & locals[55]
                  ^ (locals[29] ^ 0x1119083a) & 0x951f183a ^ locals[42] ^ locals[80]) & locals[37];
locals[9] = (locals[1] & 0x55bb1ad7 ^ locals[2] & 0xd95846fd ^ 0x541a16da) & locals[57] ^
                (src[8] & 0x9dfb5c3b ^ 0xd8f90ad0) & locals[2] ^ src[8] & 0x88e25826 ^ 0x11f948fb;
locals[11] = ((src[8] ^ 0xdf7ffffb) & 0x709012c4 ^ locals[2] & 0xf01002c4) & locals[57];
locals[28] = (locals[1] & 0x772e9bd7 ^ locals[2] & 0xfb48e7dd ^ 0x540ab6da) & locals[57] ^
                 (locals[1] & 0xbf6efd1b ^ 0xd86c0bd0) & locals[2] ^ locals[1] & 0x8866d906 ^ 0x3368e8db;
locals[2] = (src[8] & 0xb0901000 ^ 0xd09002c0) & locals[2];
locals[1] = src[0x26];
locals[81] = (((locals[28] & locals[1] ^ locals[55] & 0x941f183a ^ 0x6e69eff7) & src[0x1e] ^
                   (locals[9] & locals[1] ^ 0xdded5ed3) & src[0x1f] ^
                   (src[8] & 0x80801004 ^ locals[2] ^ locals[11] ^ 0x309000c0) & locals[1] ^ 0xf59f1afe) & src[0x28] ^
                  0x951f183e) & src[0x20] ^
                 ((src[0x1f] & 0xbe9fb9bb ^ 0x409e9f6) & src[0x1e] ^ src[0x1f] & 0xd7edbf12 ^ 0x951f183e)
                 & src[0x28] ^ ~((locals[30] ^ 0x541ab6da) & locals[1]);
locals[1] = src[0xe];
locals[6] = src[0xd];
locals[33] = ((((locals[6] & 0xa49e813a ^ locals[1] & 0xa46ec11e ^ 0x408c136) & src[0xc] ^
                    (locals[1] & 0x84fa403e ^ 0x84ec8112) & locals[6] ^ locals[1] & 0xa0900004 ^ 0x4a0c100) &
                      src[0x28] ^ ((locals[8] ^ 0x46a02141) & src[0x28] ^ 0xe7ff3947) & src[0x17] ^ 0xa4fec13e) &
                  src[0x15] ^
                  ((((locals[1] ^ 0x40029c4) & 0xde223fc5 ^ locals[6] & 0x9e823981) & src[0xc] ^
                    (locals[1] & 0xdca21ec5 ^ 0xd6a03f00) & locals[6] ^ locals[1] & 0xd08012c4 ^ 0x4ea027c1) &
                      src[0x28] ^ 0xdea23fc5) & src[0x17] ^
                  (((locals[6] ^ 0x4098010) & 0xa41f9011 ^ locals[1] & 0xe44e9611) & src[0xc] ^
                   (locals[1] & 0xc45b1611 ^ 0xc44d9610) & locals[6] ^ locals[1] & 0xe0101200 ^ 0x44008601) &
                  src[0x28] ^ 0xe45f9611) & src[0x25] ^
                 (((src[0x17] & 0xe7ff3947 ^ locals[33] ^ 0xbcfec7be) & src[0x15] ^
                   (locals[88] ^ 0xdea2fffd) & src[0x17] ^ locals[60] ^ 0xf45fd6a9) & src[0x25] ^ locals[10] ^
                  0xe7ff3947) & src[0x16] ^ locals[33];
locals[1] = src[0x1a];
locals[70] = (locals[1] & 0x32e8cc23 ^ 0x10e808c0) & src[0x19];
locals[8] = (locals[1] & 0x32a888c7 ^ src[0x19] & 0x3248c4e5 ^ 0x100884c2) & src[0x26];
locals[26] = (locals[1] & 0xe0c826 ^ locals[70] ^ 0x22e04c21) & src[0x26];
locals[60] = ~((((locals[71] & 0x65c34e20 ^ locals[63] & 0x46e25a21 ^ 0x21405020) & locals[52] ^
                     (locals[63] & 0x63e15601 ^ 0x22e04c21) & locals[71] ^ locals[63] & 0x6830400 ^ locals[8] ^ 0x61220420
                    ) & locals[86] ^
                    (((locals[1] ^ 0xfbbdefff) & src[0x19] ^ 0xfbfdebff) & 0x27e35c21 ^ locals[1] & 0x67414221) &
                    src[0x26]) & src[0x18]) ^
                 ((src[0x13] & 0xcd170310 ^ locals[63] & 0xcc063208 ^ 0x81103018) & locals[52] ^
                  (src[0x13] & 0xc9153318 ^ 0x84032108) & locals[63] ^ locals[26] ^ 0x41120118) & locals[86];
locals[12] = ~locals[67];
locals[10] = ~locals[5] ^ locals[77];
locals[49] = (~((locals[45] ^ locals[66]) & locals[67]) ^ (locals[45] ^ locals[66]) & locals[48] ^ locals[45] ^ locals[66]) & locals[33] ^
                 (~((locals[48] ^ locals[12]) & locals[45]) ^ locals[67] ^ locals[48]) & locals[66] ^
                 (~(locals[48] & locals[12]) ^ locals[67]) & locals[43] ^ locals[67];
locals[7] = (locals[43] ^ locals[12]) & locals[48];
locals[6] = src[0x26];
locals[6] = (locals[37] & locals[10] ^ locals[6] ^ locals[7] ^ locals[77] ^ locals[43]) & locals[35] ^
                (~locals[7] ^ locals[6] ^ locals[77] ^ locals[43]) & locals[37] ^ locals[6] ^ locals[77];
locals[19] = ~(((~(locals[36] & 0xe29edb70) ^ locals[24] & 0x82888a74) & locals[19] & 0xfd77ffcf ^
                    (locals[24] & ~locals[61] & 0x871ada74 ^ locals[61]) & 0xfaedafff ^
                    (locals[61] & 0xe0048b40 ^ 0x8012da40) & locals[36] ^ 0x861ada74) & locals[20]) ^
                 ((locals[61] & 0xe016d040 ^ 0xc006ca00) & locals[36] ^
                  (locals[61] & 0x82088070 ^ 0x80008a04) & locals[24] ^ locals[61] & 0xef9fd0fb ^ 0xc4e7ee05) & locals[19]
                 ^ ((locals[24] & 0x621e5134 ^ 0x9afbfeff) & locals[21] ^ ~(locals[61] & 0x40040140) & 0xf117db51 ^
                    locals[24] & 0x4d874a9b) & locals[36] ^ (locals[61] & 0x51050151 ^ locals[32]) & 0xff7fffff ^
                 locals[24] & ~(locals[61] & 0x50) & 0xc6efee75;
locals[21] = src[0x19];
locals[14] = (src[0x1a] & 0x9eeef82b ^ 0xd8ec0a80) & locals[21] ^ src[0x1a] & 0x88e6d826 ^ 0x46e25a21;
locals[16] = (src[0x1a] & 0xbddf4d32 ^ 0xd8dd0bd0) & locals[21] ^ src[0x1a] & 0x88c64926 ^ 0x65c34e20;
locals[20] = (src[0x1a] & 0xa150703a ^ 0x805000d0) & locals[21];
locals[17] = (src[0x1a] & 0xbbf5f51b ^ 0xd8f503d0) & locals[21] ^ src[0x1a] & 0x88e4d102 ^ 0x63e15601;
locals[18] = (src[0x1a] ^ 0xf9fd5bf7) & locals[21] ^ src[0x1a] & 0xe9fedbf7 ^ 0x6830400;
locals[21] = (src[0x1a] & 0x3dac919 ^ 0x40d809d0) & locals[21];
locals[24] = src[0x26];
locals[88] = (((((src[0x1a] & 0x56ae9a87 ^ src[0x19] & 0xda48e2ad ^ 0x540ab28a) & src[0x26] ^
                     0x46e25a21) & src[0x14] ^
                    ((src[0x19] & 0xf95847f4 ^ src[0x1a] & 0x759f0bd6 ^ 0x541a06d2) & src[0x26] ^
                     0x65c34e20) & src[0x13] ^
                    (src[0x19] & 0xa15060f8 ^ src[0x1a] & 0x211010d2 ^ 0x1030da) & src[0x26] ^ 0x21405020)
                   & src[0x12] ^
                   (((src[0x1a] & 0x73b593d3 ^ src[0x19] & 0xfb50e7d9 ^ 0x5010b6da) & src[0x26] ^
                     0x63e15601) & src[0x14] ^ locals[8] ^ 0x22e04c21) & src[0x13] ^
                   ((src[0x19] & 0x9200a508 ^ src[0x1a] & 0x16838100 ^ 0x1402a408) & locals[24] ^ 0x6830400) &
                   src[0x14] ^ (src[0x1a] & 0x439a89d1 ^ src[0x19] & 0x4358c1d9 ^ 0x401a80d8) & locals[24] ^
                   0x61220420) & locals[86] ^
                  ((src[0x1a] & 0x27e35c21 ^ 0xd8f9abdc) & src[0x19] ^ src[0x1a] & 0x10fed9f6 ^ 0x77fbfefb
                  ) & locals[24] ^ 0x67e35e21) & src[0x18] ^
                 (((locals[24] & locals[16] ^ 0x30c84ce6) & locals[71] ^ (locals[24] & locals[14] ^ 0x12e8c8a7) & locals[63] ^
                   (src[0x1a] & 0x80405022 ^ locals[20] ^ 0x21405020) & locals[24] ^ 0x204040e2) & locals[52] ^
                  ((locals[24] & locals[17] ^ 0x32e0c4c3) & locals[63] ^ locals[26] ^ 0x32e8cce7) & locals[71] ^
                  (locals[24] & locals[18] ^ 0x12808400) & locals[63] & 0x9683a508 ^
                  (src[0x1a] & 0xc2c900 ^ locals[21] ^ 0x43c24801) & locals[24] ^ 0x2c8c8c1) & locals[86] ^
                 ((src[0x1a] & 0xbffffd3b ^ 0xd8fd0bd0) & src[0x19] ^ src[0x1a] & 0x88e6d926 ^ 0x67e35e21)
                 & locals[24];
locals[26] = ((locals[55] & 0x941f183a ^ 0x91071028) & locals[92] ^ locals[55] & 0x16002c ^ 0x50f083a) & locals[37];
locals[82] = (locals[29] ^ 0x5031820) & 0x951f183a;
locals[8] = (locals[75] ^ locals[44]) & locals[89];
locals[7] = locals[87] ^ locals[44];
locals[24] = (((locals[9] & locals[55] ^ locals[28] & locals[92] ^ src[8] & 0x80801004 ^ locals[2] ^ locals[11] ^ 0x309000c0)
                     & locals[37] ^ locals[42] ^ locals[80] ^ locals[82]) & locals[24] ^ locals[26]) & locals[73] ^
                 (((src[7] & 0xfbfdeffd ^ ~(locals[22] & 0xffffdbf7)) & locals[57] ^ locals[22] & 0x29002 ^ 0xefe75f25
                     ) & 0x541ab6da ^ (src[8] & 0x141ab41a ^ 0x501802d0) & src[7] ^ locals[30]) & locals[24];
locals[22] = ~locals[46];
locals[28] = (~((locals[22] ^ locals[44]) & locals[19]) ^ (locals[22] ^ locals[75]) & locals[44] ^ locals[8] ^ locals[46] ^ locals[75]) &
            locals[87] ^ (~locals[75] & locals[89] ^ locals[19] & locals[46]) & locals[44];
locals[61] = locals[10] & locals[35];
locals[10] = (~(locals[10] & locals[67]) ^ locals[5] ^ locals[77]) & locals[35];
locals[36] = (src[0x26] ^ locals[37] ^ locals[61] ^ locals[77]) & locals[43];
locals[2] = ~(((src[0x26] ^ locals[37] ^ locals[77]) & locals[67] ^ src[0x26] ^ locals[37] ^ locals[10] ^ locals[36] ^ locals[77])
                  & locals[48]) ^ (src[0x26] ^ locals[61] ^ locals[77]) & locals[37] ^ locals[36] ^ locals[35];
locals[8] = ~((locals[19] ^ locals[46]) & locals[87]) ^ ~locals[75] & locals[44] ^ locals[19] & locals[46] ^ locals[8] ^ locals[75];
locals[29] = ~((~((locals[48] ^ locals[66] ^ locals[43]) & locals[67]) ^ (locals[66] ^ locals[12]) & locals[45] ^ locals[48] ^ locals[43])
                   & locals[33]) ^ ~locals[45] & locals[67] & locals[66] ^ locals[48];
locals[36] = src[0x26];
locals[9] = (~locals[61] ^ locals[36] ^ locals[37] ^ locals[77]) & locals[43];
locals[9] = ~(((~locals[37] ^ locals[36] ^ locals[77]) & locals[67] ^ ~locals[9] ^ locals[36] ^ locals[37] ^ locals[10] ^ locals[77]) &
                  locals[48]) ^ (~locals[37] ^ locals[36] ^ locals[5]) & locals[35] ^ locals[37] ^ locals[9];
locals[10] = ~((locals[9] ^ locals[2]) >>> 1) & 0x7fffffff;
locals[36] = (locals[59] ^ locals[40]) & locals[76];
locals[30] = (~locals[65] & locals[50] ^ locals[36] ^ locals[59]) & locals[27] ^ (locals[36] ^ locals[59]) & locals[65] ^ locals[50] ^
                 locals[76];
locals[67] = (~((locals[45] ^ locals[67] ^ locals[66]) & locals[33]) ^ ~locals[45] & locals[66] ^ locals[43] & locals[12]) & locals[48] ^
                 (~locals[66] & locals[45] ^ locals[43] & locals[12] ^ locals[67]) & locals[33] ^ locals[67];
locals[90] = ((locals[27] ^ locals[59] ^ locals[40]) & locals[50] ^ locals[27] ^ locals[59]) & locals[76] ^
                 ((~locals[50] ^ locals[76]) & locals[27] ^ locals[50] ^ locals[76]) & locals[65] ^ (locals[27] ^ locals[59]) & locals[50] ^
                 locals[59];
locals[12] = (locals[2] ^ locals[6]) << 0x1f;
  }
}
