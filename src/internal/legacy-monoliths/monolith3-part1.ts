// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[24] = src[0x1d];
locals[21] = src[0x1c];
locals[86] = src[0x24];
locals[36] = src[0x1b];
locals[23] = src[0x27];
locals[87] = src[2];
locals[42] = ((locals[24] & 0xef9fd0fb ^ locals[21] ^ 0x50050151) & locals[36] ^ locals[24] & 0xc5f7fe05 ^ 0xe716db50)
            & 0xfaedafff ^ (locals[24] & 0xf865afcf ^ 0x82088a74) & locals[21];
locals[65] = (((~(locals[23] & 0xfaedbfff) ^ locals[87] & 0xfaedbfff) & src[1] & 0xfddf4ff6 ^
                   (locals[23] & 0xdaecaaaf ^ 0xa44270fa) & locals[87] ^ ~(locals[23] & 0xfeefafff) & 0xa15070fa) &
                  src[0] ^ ((locals[23] & 0xfae5a7db ^ 0x33f8dce7) & locals[87] ^
                          ~(locals[23] & 0xffffbfff) & 0x32e8cce7) & src[1] ^
                  (locals[23] & 0x9281a508 ^ 0x7422053e) & locals[87] ^ ~(locals[23] & 0xfeedffff) & 0x7132053e) &
            src[0x24] ^ ~locals[87] & locals[42] & locals[23];
locals[84] = src[0x10];
locals[85] = src[0x11];
locals[61] = src[9];
locals[19] = src[0xb];
locals[38] = src[0x29];
locals[20] = src[10];
locals[1] = locals[61] & 0x7aedaf7a;
locals[2] = locals[61] & 0x6f9fd07a ^ 0x44e7ee00;
locals[66] = locals[19] & locals[2];
locals[43] = (locals[19] & 0x7d77ff4a ^ locals[1] ^ 0x61ada70) & locals[20];
locals[3] = locals[61] & 0x51050150;
locals[51] = src[0xf];
locals[26] = (src[0x11] & 0x6ee7ed72 ^ 0xcb1828f5) & src[0x10] ^ src[0x11] & 0x5442b22a ^ 0x5162216;
locals[4] = (locals[85] & 0xeee7edf7 ^ 0x4b1828f4) & locals[84];
locals[44] = (((~(locals[85] & 0xfee7ffff) & locals[84] ^ locals[85] & 0xf4e7f7ab ^ 0x1102014) & locals[38] ^
                   locals[61] & 0xf5e7d75b ^ 0x90820a4) & 0x4b1828f4 ^
                  (locals[19] & 0x491028c4 ^ locals[61] & 0x4a0828f4 ^ 0x2180874) & locals[20] ^
                  (locals[61] & 0x4b1800f0 ^ 0x40002804) & locals[19]) & locals[23] ^
                 ((((locals[84] ^ 0xffffff5f) & 0x91808e4 ^ locals[85] & 0x4b182870) & locals[38] ^ locals[3] ^ locals[66] ^
                   locals[43] ^ 0x6216db50) & locals[23] ^ locals[38] & locals[26] ^ 0x7fffff7a) & locals[51] ^
                 (locals[85] & 0xd442b2ab ^ locals[4] ^ 0x85162217) & locals[38];
locals[5] = (locals[61] & 0x621e5030 ^ 0x40064004) & locals[24];
locals[27] = (locals[61] & 0x620c0134 ^ 0x21a5034) & locals[24];
locals[45] = locals[61] & 0x40040110 ^ 0x80024;
locals[87] = ((((locals[24] ^ 0xfffffffb) & locals[21] & 0x60165104 ^ locals[24] & 0xa0109a40 ^ 0x40040140) &
                   locals[19] ^ (locals[61] & 0x60040100 ^ locals[27] ^ 0x125000) & locals[21] ^
                   (locals[61] & 0xa2088a60 ^ 0x82189a60) & locals[24] ^ (locals[61] ^ 0x40) & 0x40040140) & locals[20] ^
                  (((locals[61] ^ 0xdfefefff) & 0x60165000 ^ locals[5]) & locals[21] ^
                   (locals[61] & 0xa2189060 ^ 0x80008a00) & locals[24] ^ (locals[61] ^ 0xffffffbf) & 0x40040040) &
                  locals[19] ^ (locals[21] & locals[45] ^ locals[61] & 0x40 ^ 0x80020) & locals[24] ^
                  ~(~(locals[21] & 0xffffffbf) & locals[61] & 0x40040140) & 0xe016db40) & locals[36] ^
                 (((locals[21] & 0x2080030 ^ 0x80088a20) & ~locals[61] ^ locals[19] & 0x80008a00) & locals[20] ^
                  ((locals[21] & 0x2080030 ^ 0x80088020) & locals[61] ^ 0x80008a00) & locals[19] ^
                  (locals[61] & 0x10 ^ 0x80020) & locals[21] ^ 0x82008a54) & locals[24];
locals[6] = ((locals[61] & 0xeae5adf7 ^ 0x8602c874) & locals[85] ^ locals[61] & 0x4a0828f4 ^ 0x2180874) & locals[84];
locals[28] = (locals[85] & 0xec67edc7 ^ 0x491028c4) & locals[84] ^ locals[85] & 0xd442b28b ^ 0x85162207;
locals[7] = (locals[61] & 0xd040a2ab ^ 0x84029220) & locals[85];
locals[29] = ((locals[61] & 0xee87c0f3 ^ 0xc4e7ec05) & locals[85] ^ locals[61] & 0x4b1800f0 ^ 0x40002804) & locals[84]
                 ^ (locals[61] & 0xc40290ab ^ 0xc442a201) & locals[85] ^ locals[61] & 0x85160013 ^ 0x84062205;
locals[30] = ((locals[61] & 0x40050151 ^ 0xa806e1a4) & locals[85] ^ locals[61] & 0x41000050 ^ 0x90820a4) & locals[84];
locals[8] = (locals[61] & 0x50000001 ^ 0x8002b2a0) & locals[85];
locals[31] = locals[61] & 0xa91810eb ^ 0x80000a05;
locals[75] = (((((locals[19] & 0xb9101acf ^ locals[61] & 0xb8080aef ^ 0x80181a64) & locals[20] ^ locals[19] & locals[31] ^
                     locals[61] & 0x11000041 ^ 0xa90812a4) & locals[23] ^ src[0x11] & 0x6ee7ed72 ^ 0x7200321a) &
                   locals[84] ^ ((locals[19] & 0xd77dd46 ^ locals[61] & 0x8ed8d46 ^ 0x41ad844) & locals[20] ^
                             (locals[61] & 0xd9fd042 ^ 0x4e7cc04) & locals[19] ^ locals[61] & 0x1050140 ^ 0x90ed104) &
                   locals[23] ^
                   ((locals[3] ^ locals[66] ^ locals[43] ^ 0x290ef320) & locals[23] ^ 0x2bbd4d50) & locals[85] ^ 0x8e9ff50) &
                     locals[38] ^ 0x7fffff7a) & locals[51] ^
                 ~((((locals[19] & locals[28] ^ locals[61] & 0x80042217 ^ locals[7] ^ locals[6] ^ 0x84120214) & locals[20] ^
                     locals[19] & locals[29] ^ locals[61] & 0x1040011 ^ locals[8] ^ locals[30] ^ 0x81062204) & locals[38] ^
                    0x4b1828f4) & locals[23]);
locals[41] = src[2];
locals[63] = src[0x14];
locals[71] = src[0x13];
locals[52] = src[0x12];
locals[43] = src[1];
locals[66] = src[2];
locals[40] = src[0x14];
locals[32] = (locals[24] ^ 0x869ada74) & locals[21];
locals[76] = ((((locals[41] & 0x9280a02a ^ 0xcc4e6aae) & locals[63] ^ ~(locals[41] & 0xffbfbf3f) & 0xa15060fa) &
                   locals[43] ^ ((locals[41] & 0xb1900032 ^ 0xed5e4af6) & locals[43] ^ src[2] & 0xfdde4ab6 ^
                             0xa15040f2) & locals[71] ^ (src[2] ^ 0xa15175fa) & src[0x14] & 0xdeeefaaf ^
                   ~(src[2] & 0xffffffbf) & 0xa15070fa) & src[0x12] ^
                  (((locals[41] & 0xb390a01a ^ 0xe95462da) & locals[63] ^ locals[41] & 0x32808022 ^ 0x204848e6) &
                   locals[43] ^ (locals[66] & 0xfbf4f29b ^ 0xa15070da) & src[0x14] ^ locals[66] & 0x32e8c8a7 ^
                   0x204040e2) & src[0x13] ^
                  ((locals[41] & 0x9280a008 ^ 0x84022008) & locals[40] ^ locals[66] & 0x3110003a ^ 0x6112003e) &
                  locals[43] ^ (locals[66] ^ 0xe97d7fff) & locals[40] & 0x9682a008 ^
                  (locals[41] ^ 0x2110003a) & 0x7132003e) & src[0] ^
                 (((locals[66] & 0xdae4f2a3 ^ 0x106848af) & locals[40] ^ locals[66] & 0xa04070e2 ^ 0x204040ea) &
                  locals[43] ^ ((locals[66] & 0xf8c547e2 ^ 0x30484de6) & locals[43] ^ locals[66] & 0xb5930532 ^ 0x71120536
                  ) & locals[71] ^ (locals[66] & 0x9682a02a ^ 0x5022002e) & locals[63] ^
                  (locals[41] ^ 0x2110003a) & 0xa110203a) & locals[52] ^
                 (((locals[66] & 0xfae5f7c3 ^ 0x306045cb) & locals[63] ^ locals[66] & 0x32e0c4e3 ^ 0x30684ce7) &
                     locals[43] ^ (locals[66] & 0xb391a51a ^ 0x7130051a) & locals[63] ^ locals[66] & 0x32808422 ^ 0x30200426)
                 & locals[71] ^
                 ((locals[66] & 0x9281a500 ^ 0x10000508) & locals[63] ^ locals[66] & 0x70200522 ^ 0xa2a1a026) & locals[43]
                 ^ ((locals[66] ^ 0x10020508) & locals[63] ^ locals[66] & 0x10020500) & 0x9683a508 ^ 0x8ecdfac1;
locals[55] = src[0x1f];
locals[73] = src[0x20];
locals[46] = ((((locals[24] & 0x60165104 ^ 0x9873fecf) & locals[21] ^ locals[24] & 0x4d074a8b ^ 0x11010001) &
                      locals[36] ^ (locals[24] & 0x44676405 ^ locals[32] ^ 0xe29edb70) & 0xfd77ffcf) & locals[19] ^
                  ((locals[61] & 0x9ae9aeff ^ locals[27] ^ 0x821ada74) & locals[21] ^
                   (locals[61] & 0x48850a9b ^ 0x4024a10) & locals[24] ^ (locals[61] ^ 0x10) & 0x10010011) & locals[36] ^
                  ((locals[61] & 0xfa6dafff ^ 0x861ada74) & locals[24] ^ ~(locals[61] & 0xfbedafff) & 0x861ada74) &
                  locals[21] ^ (locals[61] & 0x40ed2425 ^ 0x40a4024) & locals[24] ^ locals[61] & 0xe2048b50 ^ 0x8212da50)
                 & locals[20] ^
                 (((locals[61] & 0x8a9bd0fb ^ locals[5] ^ 0x80e3ee05) & locals[21] ^
                   (locals[61] & 0x4d87409b ^ 0x44874a01) & locals[24] ^ (locals[61] ^ 0x10001) & 0x1010011) & locals[36]
                  ^ ((locals[61] & 0xef1fd0fb ^ 0xc467ee05) & locals[24] ^ locals[61] & 0x861ad070 ^ 0x8402ca04) &
                  locals[21] ^ (locals[61] & 0x448f4021 ^ 0x44e76405) & locals[24] ^ locals[61] & 0xe216d050 ^
                  0xc006ca00) & locals[19] ^
                 ((locals[24] & locals[45] ^ locals[61] & 0x10010051 ^ 0xe2048b50) & locals[21] ^
                  (locals[61] & 0x41050011 ^ 0xe21ed070) & locals[24] ^ locals[61] & 0x11010011 ^ 0x40040150) & locals[36]
                 ^ ((locals[61] & 0x51050151 ^ 0xe01edb60) & locals[24] ^ ~(locals[61] & 0x50) & 0x8212da50) & locals[21]
                 ^ (locals[61] & 0x40050001 ^ 0xc00eca20) & locals[24] ^ ~(locals[61] & 0x40040150) & 0xe216db50;
locals[92] = src[0x1e];
locals[66] = src[0xd];
locals[77] = (locals[73] ^ 0xffefff7f) & locals[55];
locals[67] = ((locals[73] ^ 0x80) & 0xff6fffff ^ locals[55]) & locals[92];
locals[9] = src[0x20] & 0x940e181a;
locals[27] = locals[77] & 0xdfffffff ^ locals[67];
locals[59] = ~(src[0x20] & 0xffefffff);
locals[40] = src[0xe];
locals[43] = ~(((((locals[9] ^ 0xb0001000) & src[0x1e] ^ (src[0x20] ^ 0xfff9fff3) & 0x9006100c) &
                     src[0x1f] ^ ((locals[27] ^ src[0x20] ^ 0x20800080) & locals[66] ^ 0x20000000) & 0xb0901080 ^
                     (src[0x1e] & 0x21060008 ^ 0x20000004) & src[0x20]) & src[0xc] ^
                    (((src[0x20] & 0x940a181a ^ 0x100080) & locals[55] ^ (locals[73] ^ 0x80) & 0x91021088) &
                        locals[92] ^ (locals[55] & 0x12008c ^ 0x90101084) & locals[73] ^ 0x80) & locals[66] ^
                    (((locals[59] & locals[92] ^ 0xffefffff) & 0xfffffffb ^ locals[73]) & locals[55] ^ locals[73] & 0x100004)
                    & 0x90101004 ^ 0xb0901080) & locals[40]) ^
                 ((((src[0x1f] ^ 0xfbf7f7ed) & src[0x1e] ^ src[0x1f] & 0x60008 ^ 0xfbf1f7e5) & locals[66] &
                      0x940e181a ^ (src[0x1e] & 0x4080812 ^ 4) & src[0x1f] ^ 4) & src[0xc] ^
                  ((src[0x1f] & 0x940c1812 ^ 0x91041000) & locals[92] ^ src[0x1f] & 0x40000 ^ 0x90001000) &
                  locals[66] ^ 0x950e181e) & locals[73];
locals[25] = src[0x17];
locals[64] = src[0x15];
locals[74] = src[0x25];
locals[37] = src[0x28];
locals[33] = ((locals[40] & 0xdb2effdf ^ locals[66] & 0x9a9fb9bb ^ 0x9e9f6) & src[0xc] ^
                  (locals[40] & 0xd9bb5eff ^ 0xd3adbf12) & locals[66] ^ locals[40] & 0xd09012c4 ^ 0x4aa0e7c1) &
                 src[0x28];
locals[47] = (src[0x17] ^ 0x67413841) & 0xe7ff3947;
locals[88] = ((locals[66] & 0xbc9799bb ^ locals[40] & 0xbc66df9f ^ 0x401c9b6) & src[0xc] ^
                  (locals[40] & 0x9cf35ebf ^ 0x94e59f12) & src[0xd] ^ locals[40] & 0xb0901284 ^ 0xca0c781) &
                 src[0x28];
locals[66] = src[0xe];
locals[39] = src[0x16];
locals[60] = ((src[0xd] & 0x101c98ab ^ locals[66] & 0x110cde8b ^ 0x8c8a2) & src[0xc] ^
                  (locals[66] & 0x11185eab ^ 0x110c9e02) & src[0xd] ^ locals[66] & 0x10101280 ^ 0xc681) & locals[37];
locals[66] = src[0x17];
locals[66] = ~((((((src[0x17] & 0xa69f3903 ^ 0xa49e813a) & src[0x15] ^ src[0x17] & 0x9e823981 ^
                       0xa41f9011) & src[0xd] ^
                      ((src[0x17] & 0xe76e3947 ^ 0xa46ec11e) & locals[64] ^ src[0x17] & 0xde223fc5 ^
                       0xe44e9611) & src[0xe] ^ (locals[66] & 0x4092946 ^ 0x408c136) & locals[64] ^
                      locals[66] & 0x40029c4 ^ 0x4098010) & src[0xc] ^
                     (((locals[66] & 0xc5fb1847 ^ 0x84fa403e) & locals[64] ^ locals[25] & 0xdca21ec5 ^ 0xc45b1611) &
                      src[0xe] ^ (locals[25] & 0xc7ed3902 ^ 0x84ec8112) & locals[64] ^ locals[25] & 0xd6a03f00 ^
                      0xc44d9610) & src[0xd] ^
                     ((locals[25] ^ 0xbfffefbf) & locals[64] & 0xe0901044 ^ locals[25] & 0xd08012c4 ^ 0xe0101200) &
                     src[0xe] ^ (src[0x17] & 0x46a02141 ^ 0x4a0c100) & locals[64] ^ src[0x17] & 0x4ea027c1 ^
                     0x44008601) & locals[74] ^ 0xdbbfffff) & locals[37]) ^
                 (((locals[47] ^ locals[33]) & locals[64] ^ (locals[88] ^ 0x62552042) & locals[25] ^ locals[60] ^ 0xe5430802) &
                     locals[74] ^ 0xe7ff3947) & locals[39];
locals[40] = (((~(src[0x13] & 0xfffffff7) ^ src[0x14] & 0x2a) & src[0x12] ^ (~src[0] ^ src[0x14]) & 8 ^
                   ~(src[0] & 0xffffffdd)) & 0x2110003a ^ (src[0x14] & 0x2110001a ^ 0x20000022) & src[0x13])
                 & src[2] ^
                 (((src[0x14] ^ 0xed7f7fff) & 0x9280a008 ^ src[0x13] & 0x90810500) & src[0x12] ^
                  ((src[0x14] ^ 0x12808400) & src[0x13] ^ src[0x14] ^ 0xed7f7bff) & 0x9281a508 ^
                  (src[2] & 0xb390a03a ^ 0x10812508) & src[0] ^ src[2] & 0x1100038) & src[1];
locals[89] = ~(src[0x20] & 0xd56e5e5e) & src[0x1f];
locals[5] = src[0xe];
locals[48] = ((~(locals[5] & 0xf1f056c4) ^ src[0x20] & 0xd56e5e5e) & src[0xd] & 0xbe9fb9bb ^
                  (locals[73] & 0x950e181e ^ 0x4f6eefdf) & locals[5] ^ ~(locals[73] & 0xfffe1e1f) & 0x409e9f6) &
                 src[0xc] ^
                 (~(locals[73] & 0xb71eb99e) & locals[5] & 0xddeb5e7f ^ ~(locals[73] & 0xbd1e58ff) & 0xd7edbf12) &
                 src[0xd] ^
                 ((~(locals[73] & 0x20900084) ^ locals[27] & 0xbffffdbb) & locals[5] & 0xfaf1f7e5 ^ locals[73]) &
                 0xf59e1ade ^ (locals[89] & 0xbe9fb9bb ^ locals[73] & 0x6e68efd7 ^ 0x409e9f6) & locals[92] ^
                 (locals[73] & 0xddfd5ef3 ^ 0xd7edbf12) & locals[55];
locals[54] = src[5];
locals[56] = src[4];
locals[10] = (locals[54] & 0x3cf7df3a ^ 0x111cde2a) & locals[56];
locals[53] = src[0x23];
locals[11] = (locals[54] & 0xcf7dd06 ^ 0x11cdc02) & locals[56];
locals[72] = src[0x21];
locals[12] = (locals[54] ^ 0x100092ab) & locals[56] & 0x944292ab;
locals[13] = (locals[54] & 0x84160217 ^ 0x1140203) & locals[56];
locals[34] = locals[54] & 0x67ff3942 ^ locals[56] & 0x5bbfff7a ^ 0x24fec13a;
locals[14] = src[5] & 0x5ff1946;
locals[35] = src[5] & 0xc4423003 ^ locals[56] & 0xd002b2ab ^ 0x8442802a;
locals[5] = src[5];
locals[15] = locals[5] & 0xe45f1001;
locals[58] = src[3];
locals[27] = src[4] & 0x99181aef;
locals[16] = locals[27] ^ locals[5] & 0xa1181847 ^ 0xa018002e;
locals[17] = (locals[54] & 0xb8101aaf ^ 0x11181aab) & src[4];
locals[18] = locals[54] & 0x98001ac5;
locals[49] = (((locals[54] ^ 0x4cca3) & locals[56] & 0xace7cdb7 ^ locals[54] & 0xcea22dc5 ^ 0xe4478411) & locals[53] ^
                  (locals[18] ^ locals[17] ^ 0xa0181201) & locals[72] ^ (locals[54] & 0x81008b4 ^ 0x11808a0) & locals[56] ^
                  locals[54] & 0x4a0028c4 ^ 0x40180010) & locals[38] ^
                 (((locals[54] & 0xe6e72947 ^ locals[56] & 0xcaa7edf7 ^ 0xa4e6c136) & locals[53] ^
                   (locals[54] & 0xf7ffff4f ^ locals[56] ^ 0x180034) & 0x4b1828f4 ^ locals[16] & locals[72]) & locals[38] ^
                  locals[27] ^ locals[5] & 0xa1181847 ^ 0xa018002e) & locals[58] ^ locals[18] ^ locals[17] ^ 0xa0181201;
locals[78] = ((((locals[34] & locals[53] ^ locals[14] ^ locals[56] & 0x9bfdd46 ^ 0x4fec106) & locals[72] ^ locals[35] & locals[53]
                       ^ locals[56] & 0x81162217 ^ locals[5] & 0x85162007 ^ 0x84160016) & locals[38] ^
                   (locals[15] ^ 0xbffee9fe) & locals[56] ^ locals[54] & 0xe7ff3947 ^ 0xa4fec13e) & locals[58] ^
                  (((locals[54] & 0x5ea23f40 ^ locals[10] ^ 0x645f9610) & locals[53] ^ locals[54] & 0xca21d44 ^ locals[11] ^
                    0x45f9400) & locals[72] ^ (locals[54] & 0xd4023281 ^ locals[12] ^ 0xc4429201) & locals[53] ^
                   locals[54] & 0x84022205 ^ locals[13] ^ 0x84160211) & locals[38] ^
                  (locals[54] & 0xdca25faf ^ 0xf55fdebb) & locals[56] ^ locals[54] & 0xdea23fc5 ^ 0xe45f9611) & locals[74]
                 ^ (locals[49] & locals[74] ^ 0xb9181aef) & src[0x22] ^ locals[56] & 0xe45f9611;
locals[27] = src[0x20];
locals[45] = src[0xe];
locals[50] = src[0x1f];
locals[22] = src[0x20];
locals[57] = src[2];
locals[67] = ((((((locals[77] ^ 0xff7fff7f) & 0xdfffffff ^ locals[67] ^ locals[27]) & locals[45] & 0xfbf1f7e5 ^ locals[27]
                          ) & 0xf5fe5ede ^ (locals[27] & 0x2e08a993 ^ locals[89] ^ 0x409a9b2) & src[0x1e] ^ 0x2a80a181)
                      & 0xbe9fb9bb ^ (locals[27] & 0x9c9d18b3 ^ 0x968db912) & src[0x1f]) & src[0xd] ^
                  (((locals[9] ^ 0xe0ea99b) & src[0x1f] ^ (src[0x20] ^ 0x408e9d6) & 0xde68ffd7) & src[0x1e] ^
                   (src[0x20] & 0x4d6c4ed3 ^ 0x476caf12) & src[0x1f] ^ src[0x20] & 0x450e0ade ^ 0xfa60f7c1
                  ) & locals[45] ^
                  ((~(src[0x20] & 0xfffe5e5f) & src[0x1f] & 0xffffbfbb ^ ~(src[0x20] & 0xfffeffdf)) &
                      src[0x1e] ^ src[0x20] & 0xfffe1edf ^ 0xe1c0) & 0x409e9f6 ^
                  (src[0x20] & 0x40948f2 ^ 0x409a912) & locals[50]) & src[0xc] ^
                 (((~(src[0x20] & 0xf77effde) & locals[50] & 0x9c8b183b ^ src[0x20] & 0x4c684e57 ^ 0x4094876)
                   & locals[92] ^ (locals[73] ^ 0xf7ffbf9e) & locals[50] & 0xdde95e73 ^ locals[73] & 0xd58a1a5e ^
                   0x48f046c1) & locals[45] ^
                  ((~(locals[73] & 0xfd7e5eff) & locals[55] ^ 0x409a912) & 0x968db912 ^ locals[73] & 0x4668af12) &
                  locals[92] ^ (~(locals[73] & 0xfdff5eff) & locals[55] ^ locals[73] & 0xfd9e5aff ^ 0x42e0a700) &
                  0xd7edbf12) & src[0xd] ^
                 (((src[0x20] ^ 0x44) & 0x40000244 ^ locals[59] & src[0x1f] & 0x90101000) & src[0x1e] ^
                  ((src[0x20] ^ 0xffefffbf) & src[0x1f] & 0xfffffffb ^ src[0x20]) & 0xd0101244 ^
                  0x608002c0) & locals[45] ^
                 ((locals[9] ^ 0x2a80a181) & src[0x1f] ^ (locals[22] ^ 0xe1c0) & 0xfb66f7c9) & src[0x1e] ^
                 (locals[22] & 0x48e646cd ^ 0x42e0a700) & src[0x1f] ^ locals[22] & 0x658e0ada ^ 0x951f183e;
locals[50] = ~(locals[57] & 8);
locals[9] = locals[63] & locals[50];
  }
}
