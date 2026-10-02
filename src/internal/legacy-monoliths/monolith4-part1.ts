// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[58] = src[7];
locals[1] = src[0x1a];
locals[59] = src[8];
locals[166] = (locals[58] & 0x63004621 ^ locals[59] & 0x67a31a01 ^ 0x44021600) & locals[1];
locals[57] = src[6];
locals[2] = src[0x19];
locals[3] = src[0x18];
locals[84] = (locals[59] & 0x27a35c21 ^ 0x40a10a00) & src[0x1a];
locals[61] = ((((locals[58] ^ 0x5018a2d8) & 0xd858a3dc ^ src[8] & 0x50b98bd4 ^ locals[166]) & src[6] ^
                   (locals[59] & 0x98f9a918 ^ locals[84] ^ 0xd8f90bd0) & locals[58] ^
                   (locals[1] & 0xa25820 ^ 0x88e08904) & locals[59] ^ 0x63404621) & locals[2] ^
                  (((locals[59] ^ 0xfffafefb) & 0x501f93d6 ^ locals[58] & 0x5058c3f4) & locals[57] ^
                   (locals[59] & 0x105fd132 ^ 0x505d03d0) & locals[58] ^ locals[59] & 0x46d126 ^ 0x67a31a01) & locals[1] ^
                  ((~(locals[58] & 0xfffffffd) ^ locals[59] & 0xffffdff7) & locals[57] ^ locals[59] & 0x8002) & 0x5018a2da
                  ^ (locals[59] & 0x1018a01a ^ 0x501802d0) & locals[58] ^ 0x44021600) & locals[3] ^
                 (((locals[58] & 0xfb58e739 ^ locals[59] & 0x77bf9b13 ^ 0x541ab61a) & locals[57] ^
                   (locals[59] & 0xbffffd3b ^ 0xd8fd0b10) & locals[58] ^ locals[59] & 0x88e6d922 ^ 0x27e35c21) & locals[1]
                  ^ (~(locals[59] & 0xbffffd3f) & locals[58] ^ locals[59] & 0xafe6fd2f ^ 0x40e10a00) & 0xd8fd0bd0 ^
                  ((locals[58] ^ 0x501802d0) & 0xd85803d0 ^ locals[59] & 0x50bd0bd0) & locals[57]) & locals[2] ^
                 (((locals[59] ^ 0x29002) & 0x69106 ^ locals[58] & 0x8800c124) & locals[57] ^
                  ((locals[59] ^ 0xfffd2fdd) & locals[58] & 0xfffffffb ^ locals[59]) & 0x8806d126 ^ 0xe25820) & locals[1]
                 ^ (locals[58] & 0x63404621 ^ locals[59] & 0x67a31a01 ^ 0x44021600) & locals[57] ^
                 (locals[59] & 0x27e35c21 ^ 0x40e10a00) & locals[58] ^ locals[59] & 0xe25820 ^ 0x981ca1de;
locals[101] = ~(((((locals[58] ^ 0x400) & 0x23004421 ^ locals[59] & 0x23a10801 ^ locals[166]) & locals[2] ^
                      ((locals[59] ^ 0x4000000) & 0x27a00801 ^ locals[58] & 0x23404021) & locals[1] ^
                      (~(locals[59] & 0xfffffbff) ^ locals[58] & 0x400) & 0x4021400) & locals[57] ^
                     (((locals[59] ^ 0xa10800) & 0x23a14c21 ^ locals[84]) & locals[2] ^
                      (locals[59] ^ 0xe00800) & locals[1] & 0x27e04821 ^ locals[59] & 0x4021400) & locals[58] ^
                     (((locals[1] ^ 0xfffdefff) & locals[2] ^ 0x21000) & 0xa25820 ^ locals[1] & 0xe04820) & locals[59] ^
                     0x27e35c21) & locals[3]);
locals[102] = locals[101] ^ (((~locals[59] ^ locals[58]) & locals[57] ^ locals[58]) & locals[2] & 0xff1ef7ff ^
                             ~(~(locals[57] & 0xffbfffff) & locals[59] & 0xe00800) ^
                             (locals[57] & 0x400000 ^ ~locals[59]) & locals[58] & 0xe00800) & locals[1] & 0x40e10a00;
locals[4] = src[0x1f];
locals[5] = src[0x20];
locals[6] = src[0x1e];
locals[26] = (locals[4] & 0xbe9fb9bb ^ locals[5] ^ 0x408e9d6) & locals[6];
locals[62] = locals[5] & 0xdd6a5edf;
locals[100] = src[0xd];
locals[166] = src[0x20];
locals[21] = (locals[166] ^ 0xba97f16d) & locals[6];
locals[162] = src[0xc];
locals[163] = src[0xe];
locals[63] = ((locals[62] ^ 0xd76cbf12) & locals[4] ^ (locals[5] & 0xf09112e4 ^ locals[26] ^ 0x6a60e7c1) & 0xff6effdf)
                 & locals[163];
locals[84] = src[0x1f];
locals[22] = src[0x1e];
locals[27] = src[0x20];
locals[133] = src[0x1f];
locals[103] = ~(((((src[0x20] & 0x9c0a189b ^ 0x22040000) & src[0x1f] ^ (locals[166] ^ 0x4044) & 0xba06504d
                      ) & src[0x1e] ^ (src[0x20] & 0x94085856 ^ 0xe0c0893) & src[0x1f] ^
                      src[0x20] & 0xb0001044 ^ locals[63] ^ 0x949ff9fa) & src[0xd] ^
                     ~((~(src[0x20] & 0xffffff3f) & 0xfffffffb ^ (locals[166] ^ 0x4044) & src[0x1e]) & locals[84]
                         & 0xfffe5edf) & 0x409e9f6 ^
                     ~((locals[166] & 0xd6a4c1b ^ locals[21] ^ 0xbf9df9f3) & locals[84] & 0xddfb5eff) & src[0xe] &
                     0xff6effdf) & src[0xc]) ^
                  ((((locals[62] ^ 0xb4085856) & locals[84] ^ (src[0x20] ^ 0x4084812) & 0x2d6a4c1b) & src[0x1e] ^
                    ~(src[0x20] & 0x20000000) & 0xf59b1afe ^ locals[84] & 0x986054c1) & src[0xe] ^
                   ((locals[166] & 0xd5681e12 ^ 0x2c0c0893) & src[0x1f] ^ (src[0x20] ^ 0x40848d2) & 0xbd0c58d3
                   ) & locals[22] ^ (src[0x20] & 0x986054c1 ^ 0x40000) & src[0x1f] ^
                   ~(src[0x20] & 0xb01210ec) & 0xffedffd3) & src[0xd] ^
                  ((locals[166] & 0x486046c1 ^ 0xb69ff9fa) & locals[133] ^ locals[27] & 0xff6effdf ^ 0x409e9f6) &
                  locals[22] ^ (~(((locals[27] ^ 0xbffffd7f) & locals[22] ^ 0xbffffdfb) & locals[133] & 0xdf6fffff) &
                      src[0xe] ^ locals[27]) & 0xf09012c4 ^ (locals[27] & 0xd59b1afe ^ 0xdfedffd3) & locals[133];
locals[7] = src[0x22];
locals[8] = src[0x23];
locals[164] = src[0x11];
locals[9] = src[0x21];
locals[167] = (locals[7] & 0x202 ^ locals[8] ^ 0xffffddff) & locals[164];
locals[165] = src[0xf];
locals[27] = locals[164] & 0x4022202;
locals[133] = (locals[8] ^ 0x2000) & locals[164] & 0x4022002;
locals[60] = src[0x10];
locals[22] = locals[8] & 0x1100202;
locals[84] = ((((locals[7] & 0x1100202 ^ 0x4020200) & locals[8] ^ (locals[167] ^ 0xffffddfd) & 0x4022202) & locals[9]
                   ^ (locals[8] & 0x84020205 ^ locals[133] ^ 0x1100004) & locals[7] ^ (locals[27] ^ 0x84020201) & locals[8]) &
                  locals[165] ^ (((locals[8] & 2 ^ 0x80000201) & locals[9] ^ ~locals[8] & 4) & locals[164] ^
                             (locals[9] & 0x1100000 ^ 0x2004) & locals[8] ^ 0x1102004) & locals[7] ^
                  (locals[164] & 0x200 ^ 0x2000) & ~locals[9] & locals[8] ^ 0x84022203) & locals[60] ^
                 ((((locals[8] ^ 0x200) & locals[9] ^ locals[8] & 0x200 ^ 0xfffffdfd) & locals[164] & 0x1100202 ^
                   (locals[9] & 0x1100002 ^ 4) & locals[8] ^ 0x1100004) & locals[165] ^
                  ((locals[8] & 0x202 ^ 0x80000201) & locals[9] ^ locals[8] & 0x200) & locals[164] ^ 0x81100207) & locals[7];
locals[28] = (((locals[8] ^ 0xffffddff) & 0x4022202 ^ locals[7] & 0x80000203) & locals[9] ^
                  (locals[8] & 0x84022003 ^ 0x1102004) & locals[7] ^ ~(locals[7] & 0x9118100f) & locals[164] & 0xeee7eff7
                  ^ ~(locals[8] & 0xb4e7f70b) & 0xcf1a2af7) & locals[60] ^
                 ((locals[7] & 0x81100207 ^ locals[27] ^ 0x3d1a18ee) & locals[60] ^
                  ~(locals[7] & 0x1100202) & locals[164] & 0x7fffff7a ^ ~(locals[7] & 0x1100006) & 0xdffdd46) &
                 locals[165] ^ ((locals[22] ^ 0x391818ee) & locals[7] ^ locals[8] & 0x7fffff7a ^ 0xdffdd46) & locals[9] ^
                 (~(locals[7] & 0xabbd4f57) & locals[164] ^ locals[8]) & 0xd442b2ab ^
                 (locals[8] & 0xeee7eff3 ^ 0xcb182af7) & locals[7];
locals[64] = (((~locals[22] & locals[7] & 0xb9181aef ^ locals[167] & 0x4022202 ^ locals[8] & 0x3d1a186a ^ 0xd1a1846) &
                   locals[9] ^ (locals[8] & 0x2c020ae2 ^ locals[133] ^ 0x80808e0) & locals[7] ^
                   (locals[27] ^ 0x140210aa) & locals[8] ^ 0x81100207) & locals[60] ^
                  (((locals[22] ^ 0x3918186a) & locals[7] ^ (locals[8] ^ 0xdffdd42) & 0x7fffff7a) & locals[9] ^
                   (locals[8] & 0x6ee7ef72 ^ 0x4a082870) & locals[7] ^ locals[8] & 0x5442b22a ^ 0x5162212) & locals[164] ^
                  ((~(locals[8] & 0x1100002) & locals[7] & 0xfb183aff ^ ~(locals[8] & 0xfffffffb)) & locals[9] ^
                   locals[8] & 0x4429002 ^ 0x5160006) & 0xdffdd46 ^ (locals[8] & 0xce7cd42 ^ 0x8080840) & locals[7]) &
                 locals[165] ^ (((~(locals[8] & 2) & locals[7] & 0x28000ae6 ^ locals[8] & 0x6ee7ef72 ^ 0xce7cd46) & locals[9]
                             ^ (locals[8] ^ 0x4a0028f0) & locals[7] & 0xeee7edf3 ^ locals[8] & 0xc442a2a3 ^ 0x84062017
                            ) & locals[164] ^
                            ((~(locals[8] & 0x1100000) & locals[7] ^ 0xffffff5f) & 0x91808e4 ^ locals[8] & 0x4b180870)
                            & locals[9] ^ (~(locals[8] & 0xfff7ffff) & locals[7] ^ locals[8] & 0xf5f7f7af) & 0x4a0808f0 ^
                            0x1102014) & locals[60] ^
                 (((locals[8] & 0x202 ^ 0x100010aa) & locals[7] ^ (locals[8] ^ 0x4429002) & 0x5442b22a) & locals[9] ^
                  (((locals[8] ^ 0x400020a0) & locals[7] ^ 0xbfbf7f5f) & 0xefffeff7 ^ locals[8]) & 0xd442b2ab) &
                 locals[164] ^ (locals[8] & 0x5162212 ^ locals[7] & 0x81100207 ^ 0x5160006) & locals[9] ^
                 (locals[8] & 0x84062017 ^ 0x1102014) & locals[7] ^ locals[8] & 0x84022203 ^ 0x7ae9dde8;
locals[25] = src[3];
locals[83] = src[4];
locals[85] = ((~(locals[59] & 0xe10800) & locals[58] & 0x40e10a00 ^ ~(locals[59] & 0xe00800)) & 0xc8e7db26 ^
                  ((locals[59] ^ 0xff5ef7ff) & 0x40a10a00 ^ locals[58] & 0x40400200) & locals[57]) & locals[1] ^
                 ~(((locals[58] & 0x23404421 ^ locals[59] & 0x27a31801 ^ 0x4021400) & locals[57] ^
                    ((locals[59] ^ 0xe10800) & locals[58] & 0x27e35c21 ^ ~(locals[59] & 0xe25820)) & 0x77fbfefb ^
                    (locals[1] & 0x67a35e21 ^ 0xd8f9abdc) & locals[2] ^ locals[1] & 0x505fd3f6) & locals[3]) ^
                 (locals[58] & 0xfb58e7fd ^ locals[59] & 0x77bf9bd7 ^ 0x541ab6da) & locals[57] ^
                 (locals[1] & 0xffffff3b ^ 0xd8fd0bd0) & locals[2] ^ (locals[59] & 0xbffffd3b ^ 0xd8fd0bd0) & locals[58] ^
                 locals[59] & 0x88e6d926;
locals[56] = src[5];
locals[86] = (locals[25] ^ ~locals[56]) & locals[83];
locals[10] = src[0x17];
locals[11] = src[0x16];
locals[167] = src[5] & 0x1c1001;
locals[22] = ~(locals[56] & 0x1c9601) & src[4];
locals[12] = src[0x15];
locals[65] = (~(locals[25] & 0x1801) & locals[56] ^ locals[86] ^ 0xffffe9fe) & locals[10] & 0x10001e81;
locals[29] = (locals[56] & 0x3a02946 ^ locals[83] ^ 0xa0412e) & locals[25];
locals[104] = ((((locals[167] ^ 0xc3bf2146) & locals[83] ^ (locals[56] ^ 0xbcfecfbe) & 0xe7ff3147) & locals[25] ^
                    (locals[56] & 0xa4ff0106 ^ 0x11c0002) & locals[83] ^ locals[56] & 0xc6a23145 ^ 0x3a02146) & locals[10]
                   ^ (((locals[56] & 0xe7ffa946 ^ locals[22] ^ 0xa4fec13e) & locals[25] ^ locals[56] & 0xfee229c4 ^ locals[65]
                       ^ 0x1ba069ee) & 0xdbbfffff ^ (locals[56] & 0x98bfdfbf ^ 0x111cdeab) & locals[83]) & locals[11] ^
                   ((~(locals[56] & 0x1c8000) & locals[83] & 0xdbbfffff ^ ~(locals[56] & 0xffffbfc7)) & locals[25] ^
                    (locals[56] ^ 0x1cc02a) & locals[83] ^ locals[56] & 0xdfa33fc5 ^ 0xa0412e) & 0xa4fec13e) & locals[12] ^
                  (((~(locals[56] & 0x149601) & locals[83] & 0x98b7dfbf ^ locals[56] & 0xa4f78906 ^ 0xa4f6c13e) &
                       locals[25] ^ ((locals[56] ^ 0x1014deab) & locals[83] ^ locals[56] & 0xdfaa29c4 ^ 0x18a049ae) &
                       0xbcf7dfbf) & locals[10] ^
                   ((locals[56] & 0x11c8802 ^ locals[22] ^ 0x1cc02a) & locals[25] ^ ~(locals[56] & 0xfeffffff) & locals[83] ^
                    ~(locals[56] & 0xfeffbfd5) & 0xffe369fe) & 0x111cdeab) & locals[11] ^
                  (((locals[56] & 0x1601 ^ 0xdaa229c4) & locals[83] ^ (locals[56] ^ 0xbdffc7be) & 0xc6a23945) & locals[25]
                   ^ ((locals[56] ^ 0x10000880) & locals[83] & 0xbdffc9be ^ locals[56] ^ 0xaa03745) & 0xdea23fc5) &
                  locals[10];
locals[105] = locals[104] ^ (locals[56] & 0x18a049ae ^ 0x110048aa) & locals[83] ^ ~locals[29] & 0x1ba069ee ^
                  locals[56] & 0x1abcbfc5;
locals[13] = src[0x1c];
locals[188] = src[9];
locals[23] = locals[188] & 0x10101;
locals[106] = ~locals[23];
locals[14] = src[0x1d];
locals[66] = locals[188] & 0x10001;
locals[15] = src[0x1b];
locals[16] = src[0xb];
locals[17] = src[10];
locals[22] = src[9];
locals[27] = src[9];
locals[133] = src[9];
locals[107] = ((((src[0x1c] & 0xa861af9f ^ 0x1010111) & locals[106] ^ ~locals[66] & locals[14] & 0xad13d09b) &
                    src[0x1b] ^ (src[0x1d] & locals[106] & 0xad73ff8f ^ 0x8412da14) & src[0x1c] ^
                    (~locals[66] & locals[14] ^ locals[66]) & 0x8463ee05 ^ 0xf016db40) & src[0xb] ^
                   (((locals[22] ^ 0x971bda25) & src[0x1c] ^ (locals[22] ^ 0x10010001) & 0x50050151) & 0xfaedafff
                    ^ (locals[22] & 0xea8d80fb ^ 0x861bd021) & src[0x1d]) & src[0x1b] ^
                   ((locals[22] & 0xf865afcf ^ 0x9413da05) & src[0x1d] ^ locals[22] & 0x82088a74 ^ 0x861ada24) &
                   src[0x1c] ^ (src[9] & 0xc0e5ae05 ^ 0x8403ca05) & src[0x1d] ^ locals[22] & 0xe2048b50 ^
                   0x9213da51) & src[10] ^
                  ((((locals[22] ^ 0x94e3ef05) & src[0x1d] ^ 0x10001) & 0xef9fd0fb ^
                    (locals[27] & 0xea8d81fb ^ 0x80e1ae05) & src[0x1c] ^ locals[27] & 0x41050151) & src[0x1b] ^
                   ((locals[27] & 0xed17d1cb ^ 0x8463ee05) & src[0x1d] ^ src[9] & 0x861ad070 ^ 0x8402ca04) &
                   src[0x1c] ^ (locals[133] & 0xc487c001 ^ 0x84e3ee05) & src[0x1d] ^ locals[133] & 0xe216d050 ^
                   0xc006ca00) & src[0xb] ^
                  ((locals[133] & 0x41050051 ^ 0xe216d050) & src[0x1d] ^
                   (locals[133] & 0x50050151 ^ 0xe2048b50) & src[0x1c] ^ (locals[133] ^ 0xeefefffe) & 0x51050151)
                  & src[0x1b] ^
                  ((locals[133] & 0x51050141 ^ 0xe016db40) & src[0x1d] ^ ~(locals[133] & 0x50) & 0x8212da50) &
                  src[0x1c] ^ (locals[133] & 0x40050001 ^ 0xc006ca00) & src[0x1d] ^
                  ~(locals[133] & 0x40040150) & 0xe216db50;
locals[18] = src[0x14];
locals[53] = src[2];
locals[54] = src[1];
locals[19] = src[0x13];
locals[20] = src[0x12];
locals[55] = src[0];
locals[108] = ~(locals[53] & 0x10020500) & src[0x14];
locals[134] = ~src[2];
locals[135] = ((((~(src[2] & 0x71120536) ^ locals[18] & 0x204040c2) & locals[54] ^
                     ~(~(locals[53] & 0x404082) & locals[18] & 0x204040c2) & 0xa370f0fb ^ locals[53] & 0xaffcfabb) &
                    locals[19] & 0xfddf4ff6 ^
                    ((locals[53] & 0x50020026 ^ 0xdc8e0a04) & locals[18] ^ locals[53] & 0x21100032 ^ 0x815040d0) &
                    locals[54] ^ (locals[53] ^ 0xf15375fe) & locals[18] & 0x8eacba09 ^ locals[53] & 0xa1507098 ^
                    0x815070d8) & locals[20] ^
                   ((~(locals[53] & 0x71100512) & locals[18] & 0xf9d547d2 ^ ~(locals[53] & 0xff37b73f) & 0x30c84ce6) &
                    locals[54] ^ (locals[53] & 0xabf4f29b ^ 0xa15070da) & locals[18] ^ locals[53] & 0x22e8c8a3 ^
                    0x204040e2) & locals[19] ^ (locals[108] & 0x94830500 ^ 0x71120536) & locals[54] ^
                   (locals[53] ^ 0xf97f7fff) & locals[18] & 0x8680a008 ^ locals[53] & 0x5022002e ^ 0x2110003a) &
                  locals[55] ^ ((((locals[134] & locals[18] & 0x204040c2 ^ locals[53]) & 0xb8c546e6 ^ 0x30c84ce6) & locals[54]
                             ^ locals[18] & 0x4040c0 ^ locals[53] & 0x84810000 ^ 0x71120536) & locals[19] ^
                            ((locals[53] & 0x9aa4b22d ^ 0x12a88805) & locals[18] ^
                             (locals[53] ^ 0x4040c0) & 0x804070e8) & locals[54] ^
                            (locals[53] & 0x8680a008 ^ 0x506240ae) & locals[18] ^ locals[53] & 0x80002008 ^ 0x15040d8)
                  & locals[20] ^
                  (((locals[53] ^ 0x32e0c4c3) & locals[18] & 0xbae5f6cb ^ ~(locals[53] & 0xfff7f7ff) & 0x32e8cce7) &
                      locals[54] ^ (locals[53] & 0x8281a008 ^ 0x7130051a) & locals[18] ^ locals[53] & 0x2808000 ^ 0x30200426)
                  & locals[19] ^
                  ((locals[53] ^ 0x12808400) & locals[18] & 0x9281a408 ^ locals[53] & 0x7130051a ^ 0x30200426) &
                  locals[54] ^ (locals[53] & 0x8681a008 ^ 0x10020508) & locals[18] ^ locals[53] & 0x6110003e ^ 0x8ecdfac1;
locals[27] = (locals[83] ^ 0x9001) & locals[25];
locals[109] = (((locals[11] ^ 0x1801) & 0x10001e81 ^ locals[167]) & locals[12] ^
                   (locals[11] & 0x149601 ^ locals[25] & 0x1801 ^ 0x10000880) & locals[56] ^ locals[86] & 0x10001e81) &
            locals[10] ^ ((locals[11] ^ 0xffffe9fe) & locals[12] ^ ~(locals[83] & 0x80000) & 0xffffe9fe ^ locals[11] ^
                      locals[27]) & locals[56] & 0x1c9601;
locals[22] = (locals[83] & 0x80000 ^ locals[27] ^ 0x1601) & locals[56] & 0x1c9601;
locals[87] = ((((locals[167] ^ 0x1801) & locals[25] ^ (locals[56] ^ 0x1801) & 0x81801) & locals[83] ^
                   locals[56] & ~locals[25] & 0x800 ^ 0xe7ff3147) & locals[12] ^
                  ~(locals[83] & ~locals[56] & ~locals[25] & 0x1601) & 0xdea23fc5) & locals[10] ^
                 ~((((~locals[65] ^ locals[22]) & locals[12] ^ ~locals[22] & 0x111cdeab) & 0xdbbfffff ^
                    ~((locals[27] ^ 0x1601) & locals[56] & 0x149601) & locals[10] & 0xbcf7dfbf) & locals[11]) ^
                 (((locals[83] ^ 0x8000) & locals[12] & 0x1c8000 ^ 0xe7ff3947) & locals[56] ^ locals[83] & 0xdbbfffff ^
                  0xa4fec13e) & locals[25] ^ ((locals[12] & 0x80000 ^ 0xbcf7dfbf) & locals[56] ^ 0x111cdeab) & locals[83] ^
                 locals[12] & 0xa4fec13e ^ locals[56] & 0xdea23fc5;
locals[86] = locals[87] >>> 0x1f;
locals[22] = ((locals[102] ^ locals[61]) & locals[85]) * 2;
locals[65] = locals[87] & locals[105];
locals[168] = (~((~locals[65] ^ locals[109]) & locals[61]) ^ locals[65] ^ locals[109]) & locals[102] ^
                  (locals[87] ^ locals[109]) & locals[105] ^ locals[85];
locals[27] = (locals[188] & 0x100 ^ 0x40040000) & locals[13];
locals[133] = ~locals[13];
locals[30] = ~(((((locals[23] ^ 0x50040050) & locals[13] ^ (locals[66] ^ 0x40040050) & locals[14] ^ locals[23] ^
                      0x50040050) & locals[15] ^ ((locals[23] ^ 0x50040040) & locals[14] ^ 0x50) & locals[13] ^
                     (locals[66] ^ 0x40040000) & locals[14] ^ locals[66] ^ 0x10000000) & locals[16] ^
                    ((locals[14] & 0x10051 ^ locals[133]) & locals[15] ^ locals[14] & 0x10001) & 0x10010051 ^
                    (locals[14] & 0x10010041 ^ 0x50) & locals[13] ^ 0x40040150) & locals[17]);
locals[31] = locals[30] ^ ((~locals[14] & 0x40040000 ^ locals[27] ^ locals[188] & 0x100) & locals[15] ^
                           (locals[27] ^ 0x40040000) & locals[14] ^ 0x40040150) & locals[16];
locals[167] = (locals[102] ^ locals[61]) * 2;
locals[67] = ((((locals[14] & 0xeffffeff ^ locals[133]) & locals[15] ^ locals[14] & 0xeffffeaf) & 0x50050151 ^ locals[188]
                  ) & 0xfaedafff ^ (locals[14] & 0x50050141 ^ 0x50) & locals[13] ^ locals[16] & locals[106] & 0xad73ff9f ^
                  0xd61fdb75) & locals[17] ^
                 ((((locals[14] & 0xfffffeff ^ locals[133]) & locals[15] ^ locals[14] & 0xfffffeaf) & 0x40040150 ^ locals[188]
                     ) & 0xef9fd1fb ^ (locals[14] & 0x40040140 ^ 0x50) & locals[13] ^ 0xc4e7ef55) & locals[16] ^
                 (locals[13] & 0xfaedafff ^ locals[14] & 0xef9fd0fb ^ 0x51050151) & locals[15] ^
                 (locals[14] & 0xfd77ffcf ^ 0x861ada74) & locals[13] ^ locals[188] & 0x51050151 ^ locals[14] & 0xc4e7ee05;
locals[27] = locals[28] * 2;
locals[66] = ~locals[27];
locals[169] = ~(locals[87] * 2);
locals[110] = ~((locals[87] ^ locals[105]) * 2);
locals[136] = (locals[105] * 2 ^ locals[169]) & locals[66] ^ locals[84] * 2 & locals[110];
locals[133] = locals[64] * 2;
locals[106] = ~(locals[84] * 2);
locals[88] = ~((locals[28] ^ locals[84]) * 2);
locals[137] = ((locals[88] & locals[133] ^ locals[106] & locals[27]) & locals[105] * 2 ^ 0xfffffffe) & locals[87] * 2 ^
                  (locals[106] & locals[110] & locals[27] ^ locals[133] & locals[136]) & locals[109] * 2 ^
                  (locals[28] & locals[84]) * 2 & ~locals[133];
locals[24] = locals[104] >>> 0x1f;
  }
}
