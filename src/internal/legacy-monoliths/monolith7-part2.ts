// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[8] = (locals[38] & 0xf543ceaa ^ 0x615d8010) & locals[37] ^ locals[38] & 0x64411601;
locals[94] = ~locals[34];
locals[95] = locals[8] ^ 0xe4430010;
locals[37] = locals[38] & 0x100d829 ^ 0x101c8880;
locals[101] = (locals[51] ^ 0xfeffffff) & src[0x10];
locals[87] = ~(((locals[94] & locals[8] ^ locals[34] & 0xe4430010 ^ 0x1c1011) & locals[43] ^
                    (locals[38] & locals[94] & 0x100d829 ^ locals[34] & 0x101c8880 ^ 0x11009083) & src[0xb] ^
                    0xe7ff3947) & locals[71]) ^
                 ((locals[95] & locals[34] ^ 0xc4021601) & locals[43] ^ (locals[37] & locals[34] ^ 0x10001e81) & src[0xb] ^
                  0xdea23fc5) & locals[4] ^ (locals[95] & locals[43] ^ locals[37] & src[0xb]) & locals[34];
locals[37] = locals[23] & (locals[51] ^ 0x1000000);
locals[8] = (locals[15] ^ 0x5125000) & src[0x11];
locals[43] = (locals[51] & 0xfeefefff ^ locals[37] ^ locals[101] ^ 0xffedafff) & locals[18];
locals[88] = ~((((src[0x10] & 0xfaedafff ^ 0x51050151) & locals[15] ^ (locals[8] ^ 0x1000000) & 0xef9fd0fb) &
                    src[0xf] ^ ((locals[8] ^ 0x4125000) & 0xfd77ffcf ^ locals[15] & 0x861ada74) & src[0x10] ^
                    (locals[15] ^ 0x4024000) & src[0x11] & 0xc4e7ee05 ^ ~(locals[15] & 0x1de924af) & 0xffedafff ^
                    locals[43] & 0x5125000) & locals[49]) ^
                 ((locals[43] ^ locals[51] & 0xfeefefff ^ locals[37] ^ locals[101]) & 0x5125000 ^ 0xffedafff) & locals[15];
locals[63] = locals[80] & 0x37192419;
locals[89] = (locals[29] & 0x77bf9bd7 ^ locals[31] & 0xbffffd3b) & locals[53] & locals[14] ^
                 ~(((locals[80] & 0xff5966f9 ^ ~locals[14] & locals[83] ^ 0x33b988d3) & 0x77bf9bd7 ^
                    locals[31] & 0x8ce7d926) & locals[29]) ^
                 (locals[63] ^ ~locals[14] & locals[83] ^ 0xff1e57f5) & locals[31] & 0xbffffd3b;
locals[8] = src[0x10];
locals[74] = ~(locals[32] & 0xc6efee35) & src[0x10] & 0xfd77ffcf;
locals[102] = (((locals[32] & 0xc487c001 ^ 0xed17d0cb) & src[0x11] ^ ~(locals[32] & 0xeefffebf) & 0x51050141 ^
                    (locals[32] & 0xc0e5ae05 ^ 0xf865afcf) & locals[8]) & src[0xf] ^
                   ((~(locals[32] & 0xc6efee35) & src[0x11] ^ locals[32] & 0x868aca34 ^ 0x7965258b) & locals[8] ^
                    0x1d61248f) & 0xfd77ffcf ^
                   ((locals[32] ^ 0xff7fffff) & src[0x11] ^ locals[32] & 0xfb1edbfa) & 0xc4e7ee05) & locals[36] ^
                  ((((locals[8] & 0x388001ca ^ src[0x11] & 0x299010ca ^ 0x11000140) & src[0xf] ^
                     ((src[0x11] ^ 0x101040) & locals[8] ^ 0xe6ffff75) & 0x391011ca ^ src[0x11] & 0x800000) &
                      locals[32] ^ 0xf865afcf) & locals[36] ^ ~(locals[32] & 0xc5f7fe05) & 0xfaedafff) & locals[5] ^
                  locals[32] & 0xc4e7ee05 ^ locals[74];
locals[37] = src[0x16];
locals[101] = locals[37] & 0x81100207;
locals[47] = (locals[101] ^ 0x2214) & src[0x15];
locals[64] = ~locals[46];
locals[65] = (~((((~(locals[26] & 0xc7f7e717) & locals[37] ^ 0x9181846) & 0xb9181aef ^ locals[26] & 0x3918387e) &
                     locals[27] ^ (locals[26] & 0x2d1608e4 ^ 0x91808e4) & locals[37] ^ locals[26] & 0x140230a8 ^
                     0xc7f7e717) & locals[6]) ^ (locals[37] & 0x85160003 ^ locals[47] ^ 0x84022203) & locals[26] & locals[64] ^
                  locals[46]) & locals[33] ^
                 (~(locals[26] & locals[64] & 0xc7f7e717) & locals[37] & 0xb9181aef ^
                  (locals[46] & 0x2214 ^ 0x7fffdd6e) & locals[26] ^ 0xdffdd46) & locals[27] ^
                 ((locals[46] & 0x85160003 ^ 0x6bf1edf4) & locals[26] ^ 0x4b1828f4) & locals[37] ^
                 (locals[46] & 0x84022203 ^ 0x504090a8) & locals[26] ^ locals[46] ^ 0x85162217;
locals[75] = (((~((~locals[71] ^ locals[4]) & locals[39]) ^ locals[71] ^ locals[4]) & locals[12] ^ ~locals[39] & locals[71] ^ locals[4]) &
                     locals[34] ^ (~locals[39] & locals[12] ^ locals[39]) & locals[71]) & locals[81] ^
                 (~((~(locals[94] & locals[39]) ^ locals[34]) & locals[12]) ^ locals[94] & locals[39]) & locals[71] ^ locals[34];
locals[95] = ~locals[36] ^ locals[32];
locals[21] = ((~(locals[95] & locals[15]) ^ locals[36] ^ locals[32]) & locals[5] ^ ~locals[15] & locals[36]) & locals[18];
locals[76] = locals[83] ^ locals[53];
locals[22] = ~locals[54];
locals[66] = (~((locals[76] & locals[54] ^ locals[83] ^ locals[53]) & locals[14]) ^ locals[22] & locals[83] ^ locals[54]) & locals[17];
locals[48] = (~((~locals[83] ^ locals[14]) & locals[54]) ^ locals[83] ^ locals[14]) & locals[17];
locals[48] = (((locals[53] ^ locals[14]) & locals[83] ^ locals[53] ^ locals[14]) & locals[54] ^ ~locals[66] ^ locals[83] ^ locals[14]) &
            locals[3] ^ (~locals[48] ^ locals[83] ^ locals[14]) & locals[53] ^ locals[48];
locals[103] = locals[80] & 0x88e6d926;
locals[96] = ((~(locals[83] & 0xff5966f9) & locals[80] ^ locals[83] & 0xcc46772c) & 0x77bf9bd7 ^
                  (locals[83] & 0x8ce7d926 ^ 0xfb58e7fd) & locals[31] ^ 0x541ab6da) & locals[29] ^
                 (~((locals[80] & 0x771902d1 ^ locals[31] & 0x8ce7d926 ^ 0x44061304) & locals[29]) ^
                  (locals[63] ^ 0xe1a80a) & locals[31]) & locals[76] & locals[14] ^
                 ((~(locals[83] & 0x37192419) & locals[80] ^ locals[83] & 0xe1a80a) & 0xbffffd3b ^ 0xd8fd0bd0) &
                 locals[31] ^ locals[103] ^ locals[83] ^ 0x981ca1de;
locals[43] = src[0xb];
locals[8] = ((~(locals[67] & 0xe7fff97f) & locals[43] ^ locals[67] & 0xa5ffc13e ^ 0x1aa029c4) & 0xdea23fc5 ^
                 ((src[9] ^ 0x10001e81) & 0xdaa23fc5 ^ locals[43] & 0x9ca21f85) & src[10] ^
                 (locals[39] & 0xc502562b ^ 0x1ba069ee) & locals[81]) & locals[12] ^
                ((locals[20] & src[10] ^ src[9] & 0xa0412e) & 0x1ba069ee ^
                 (locals[24] & 0x3a02946 ^ 0x1aa029c4) & locals[43]) & locals[81];
locals[20] = ((locals[38] & 0xf543ceaa ^ 0xddaa5faf) & locals[43] ^ locals[67] & 0xbffee9fe ^ 0xf55fdebb) & locals[34];
locals[43] = (locals[67] & 0xe6ffe16e ^ 0xcebeb745) & locals[34];
locals[24] = src[0x10];
locals[97] = (((locals[38] & locals[94] & 0xf543ceaa ^ locals[34] & 0xddaa5faf ^ 0x795d46a8) & src[0xb] ^
                   (locals[34] & 0xbffee9fe ^ 0x7c41d0b9) & src[9] ^ (locals[34] ^ 0x101cd6b9) & 0xf55fdebb) &
                  src[10] ^ ((locals[34] & 0xe6ffe16e ^ 0x100d829) & locals[67] ^ locals[34] & 0xcebeb745 ^ 0x9009603)
                  & src[0xb] ^ (locals[34] ^ 0xc038) & locals[67] & 0xa4fec13e ^
                  (locals[34] ^ 0x8610) & 0xe45f9611 ^ locals[61]) & locals[71] ^
                 ((locals[20] ^ 0xc4021601) & locals[4] ^ locals[20] ^ 0xe45f9611) & src[10] ^
                 ((locals[43] ^ 0x10001e81) & locals[4] ^ locals[43] ^ 0x111cdeab) & src[0xb] ^
                 ((locals[55] ^ 0xe45f9611) & locals[4] ^ locals[55] ^ 0xe45f9611) & locals[34];
locals[74] = ((((locals[32] & 0x388001ca ^ locals[57] ^ 0x538d0171) & locals[24] ^
                    ~(locals[32] & 0x299010ca) & src[0x11] & 0xef9fd0fb ^ ~(locals[32] & 0x11000140) & 0x51050151)
                   & src[0xf] ^
                   ((locals[32] & 0x391011ca ^ 0xc467ee05) & src[0x11] ^ ~(locals[32] & 0x101040) & 0xe21edb70) &
                   locals[24] ^ ~(locals[32] & 0x800000) & src[0x11] & 0xc4e7ee05 ^ locals[32] & 0x20101140 ^
                   0x1a73749f) & locals[36] ^
                  (((locals[57] ^ 0xa960ae8e) & locals[24] ^ (locals[51] ^ 0x1000000) & 0x5125000) & locals[23] ^
                   (src[0x11] & 0x3c0241ca ^ 0x60165104) & locals[24] ^ src[0x11] & 0x4024000) & locals[84] ^
                  ~(locals[32] & 0xc5f7fe05) & 0xfaffffff) & locals[5] ^
                 (((locals[32] & 0xc0e5ae05 ^ locals[57] ^ 0xabe8aebe) & src[0x10] ^
                   (locals[32] & 0xc487c001 ^ 0x2880030) & src[0x11] ^ locals[32] & 0x40050001 ^ 0x10) & src[0xf]
                  ^ ((locals[32] & 0xc467ee05 ^ 0x391011ca) & src[0x11] ^ locals[32] & 0x8402ca04 ^ 0x9b7bfefb) &
                  src[0x10] ^ ((locals[32] ^ 0x800000) & src[0x11] ^ locals[32] & 0xfb1edbfa) & 0xc4e7ee05 ^
                  0x2000010) & locals[36] ^ locals[74];
locals[23] = ~locals[45];
locals[61] = locals[23] ^ locals[56];
locals[20] = ~(((locals[45] ^ locals[56]) & (locals[71] ^ locals[4]) ^ locals[45] ^ locals[56]) & locals[34]) ^
                 locals[8] & locals[61] & (locals[71] ^ locals[4]) ^ locals[71] ^ locals[45];
locals[98] = ~locals[18] ^ locals[15];
locals[55] = (~((locals[95] & locals[15] ^ ~(locals[95] & locals[18]) ^ locals[36] ^ locals[32]) & locals[49]) ^
                  (~(locals[95] & locals[18]) ^ locals[36] ^ locals[32]) & locals[15] ^ locals[36] ^ locals[32]) & locals[5] ^
                 (~(locals[98] & locals[49]) ^ locals[59]) & locals[36];
locals[67] = locals[31] & 0x77bf3edb ^ locals[80] & 0xa69906 ^ 0x101ca5de;
locals[49] = locals[80] & 0x88e6d922 ^ 0xd81ca3da;
locals[59] = (locals[29] & locals[67] ^ locals[49] & locals[31] ^ locals[103] ^ 0x981ca1de) & locals[76] & locals[14] ^
                 (locals[83] & locals[67] ^ 0x77bf9bd7) & locals[29] ^ (locals[83] & locals[49] ^ 0xbffffd3b) & locals[31] ^
                 (locals[103] ^ 0x981ca1de) & locals[83];
locals[76] = ~(locals[54] & 0xe25820) & 0x67e35e21;
locals[24] = ((locals[25] ^ src[0]) & locals[80] ^ locals[25]) >>> 2;
locals[77] = ((((locals[80] & 0x37bf9913 ^ 0x27029007) & locals[31] ^ (locals[80] ^ 0x29002) & 0xa69906) & locals[29]
                   ^ ((locals[80] ^ 0x37fa5c31) & locals[31] ^ 0xe25820) & 0xbffffd3b ^ locals[80] & 0x88e6d926) &
                     locals[3] ^ ~(locals[31] & 0xff59e7fd) & 0x88e6d926) & locals[54] ^
                 ((((locals[80] & 0x37bf9913 ^ 0xaf425123) & locals[29] ^ locals[63]) & locals[22] ^ locals[54] & 0xbf1e5531 ^
                   0x98fd0910) & locals[31] ^ locals[76]) & locals[17] ^ locals[31];
locals[63] = locals[86] ^ locals[52];
locals[104] = ~locals[52] & locals[11];
locals[49] = ~(locals[86] & locals[9]) ^ locals[7];
locals[103] = (~(((~(locals[63] & locals[9]) ^ locals[7] ^ locals[52]) & locals[11] ^ locals[49] & locals[52]) & locals[19]) ^
                   ((locals[104] ^ locals[52]) & locals[7] ^ locals[11] ^ locals[52]) & locals[9]) & locals[41] ^
                  ~(locals[19] & locals[49] & locals[52]) & locals[11];
locals[49] = ~locals[21];
locals[78] = ~(((locals[21] ^ locals[72]) & locals[88] ^ locals[72] & locals[49]) & locals[85]) ^
                 ((locals[88] ^ locals[49]) & locals[98] ^ locals[21] ^ locals[88]) & locals[55] ^
                 (locals[88] & locals[49] ^ locals[21]) & locals[98];
locals[51] = locals[69] & 0xddfb5eff;
locals[25] = ~locals[19];
locals[105] = locals[69] & 0xc4;
locals[79] = (locals[19] & 0x409a9b2 ^ (locals[69] ^ 0x497206a9) & 0xddfb5eff) & locals[28] ^
                 (locals[19] & 0x408e9d6 ^ 0xdfa4c1b) & locals[69] ^ locals[19] & 0x409e9f6 ^ 0x4ce90e37;
locals[99] = locals[60] ^ locals[105] ^ 0xe1c0;
locals[67] = (locals[51] ^ 0x4d7baf1b) & locals[28] ^ locals[69] & 0x9f2a5cd ^ 0x48e0e7c1;
locals[90] = ~((((locals[28] & (locals[69] ^ 0x497206a9) ^ locals[69] & 0xdfa4c1b) & locals[25] ^ locals[19] & 0x4ce90e37
                     ^ 0xb316f1c8) & 0xddfb5eff ^ (locals[19] & locals[67] ^ locals[79] & locals[41]) & locals[9]) & locals[93]) ^
                 ((locals[99] & locals[41] ^ locals[60] ^ locals[105] ^ 0xe1c0) & locals[9] ^ 0x409e9f6) & locals[19];
locals[39] = (~locals[12] ^ locals[81]) & locals[39];
locals[91] = ~locals[39] ^ locals[12];
locals[49] = (~locals[24] ^ locals[50]) & locals[42];
locals[92] = ~((~(locals[91] & locals[4]) ^ locals[39] ^ locals[12]) & locals[34]) & locals[71] ^ locals[81];
locals[57] = ~(((~((~locals[49] ^ locals[50]) & locals[13]) ^ locals[49] ^ locals[50]) & locals[10] ^ locals[42] ^ locals[50]) &
                   locals[35]) ^ (locals[42] ^ locals[50]) & locals[13] ^ locals[42] ^ locals[50];
locals[38] = ~locals[50];
locals[15] = locals[38] & locals[42];
locals[49] = ~locals[42];
locals[18] = ~((((locals[38] ^ locals[10]) & locals[35] ^ locals[38] & locals[10]) & locals[13] ^ (~locals[35] ^ locals[50]) & locals[10])
                   & locals[24]) & locals[42] ^
                 ~((~((~((~locals[15] ^ locals[50]) & locals[13]) ^ locals[15] ^ locals[50]) & locals[10]) ^ locals[42] ^ locals[50]) &
                   locals[35]) ^ (locals[49] ^ locals[50]) & locals[13] ^ locals[50];
locals[43] = (locals[51] ^ 0xd7edbf12) & locals[28];
locals[105] = ((~(locals[93] & locals[79]) ^ locals[19] & locals[99]) & locals[41] ^
                   (locals[93] & locals[67] ^ locals[60] ^ locals[105] ^ 0xffff1e3f) & locals[19]) & locals[9] ^
                  (((locals[69] & locals[25] ^ locals[19] & 0x497206a9) & 0xddfb5eff ^ 0xf7edbf12) & locals[28] ^
                   (locals[19] & 0xdfa4c1b ^ 0xf294b3c4) & locals[69] ^ locals[19] & 0x4ce90e37 ^ 0x48e0e7c1) & locals[93]
                  ^ locals[19] ^ locals[69] & 0xf09012c4 ^ locals[43] ^ 0x951f183e;
locals[81] = (~((~(locals[71] & locals[91]) ^ locals[39] ^ locals[12]) & locals[4]) ^ locals[71] ^ locals[39] ^ locals[12] ^ locals[81]) &
            locals[34] ^ (locals[91] ^ locals[81]) & locals[71] ^ locals[81];
locals[39] = ~(((~(((locals[35] ^ locals[10]) & locals[24] ^ locals[35] ^ locals[10]) & locals[50]) ^ locals[35] ^ locals[10]) &
                     locals[42] ^ (~locals[35] ^ locals[10]) & locals[50] ^ locals[35] ^ locals[10]) & locals[13]) ^
                 (~(~(~locals[24] & locals[50]) & locals[42]) ^ locals[50]) & locals[10] ^ (locals[42] ^ locals[50]) & locals[35];
locals[67] = locals[1] & 0xdcce4aa6;
locals[12] = (locals[67] ^ 0x5eae8a05) & locals[68];
locals[79] = ((((locals[50] & 0x32e0c4c3 ^ 0xc80c3a2c) & locals[1] ^
                    (locals[50] & 0x12e8c8a7 ^ locals[67] ^ 0x5eae8a05) & locals[68] ^ locals[50] & 0x12808400 ^
                    0x184e5a89) & locals[24] ^ (locals[1] & 0xc80c3a2c ^ locals[12] ^ 0x184e5a89) & locals[38]) & locals[42] ^
                  ((locals[24] & 0x12e8c8a7 ^ locals[67] ^ 0x5eae8a05) & locals[50] ^ 0xdeeefaaf) & locals[68] ^
                  ((locals[24] & 0x32e0c4c3 ^ 0xc80c3a2c) & locals[50] ^ 0xfbf5f7db) & locals[1] ^
                  (locals[24] & 0x12808400 ^ 0x184e5a89) & locals[50] ^ 0x9683a508) & locals[30] ^
                 (((locals[1] ^ 0xef77f3fb) & locals[68] & 0xfddf7ffe ^ locals[1] ^ 0x2c8c8c1) & locals[49] & locals[50] &
                     0x32e8cce7 ^ locals[42]) & locals[24] ^ (locals[1] & 0xfddf4ff6 ^ 0xa15070fa) & locals[68] ^
                 locals[1] & 0x32e8cce7 ^ locals[15] ^ locals[50] ^ 0x7132053e;
locals[67] = (locals[88] ^ locals[72]) & locals[85];
locals[91] = (locals[98] & locals[21] ^ locals[67]) & locals[55] ^ (locals[21] ^ locals[67]) & locals[98] ^ locals[21] ^ locals[88];
locals[99] = (locals[16] ^ locals[2]) << 0x12 & locals[54];
locals[16] = (~(~((locals[17] ^ locals[99]) & locals[83]) & locals[53]) ^ locals[17] ^ locals[99] ^ locals[3]) & locals[14] ^
                 (locals[17] ^ ~locals[99] ^ locals[53] ^ locals[3]) & locals[83] ^ locals[17] ^ locals[99];
locals[40] = (((locals[70] ^ locals[40]) >>> 0x12 & locals[7] ^ locals[19] ^ locals[41]) & locals[9] ^ locals[86] & locals[19] ^ locals[41]
                  ^ locals[11]) & locals[52] ^ (locals[41] ^ locals[11]) & locals[7] ^ locals[41] ^ locals[11];
locals[67] = locals[86] & locals[41];
locals[70] = (~((((locals[25] ^ locals[7]) & locals[52] ^ locals[86] & locals[19]) & locals[9] ^ locals[19] & locals[63]) & locals[41]) ^
                  (~((~(~locals[52] & locals[9]) ^ locals[52]) & locals[7]) ^ locals[9]) & locals[19] ^ locals[7] ^ locals[52]) & locals[11] ^
                 (~((~((~locals[67] ^ locals[7]) & locals[9]) ^ locals[67] ^ locals[7]) & locals[19]) ^ locals[41]) & locals[52] ^ locals[67]
                 ^ locals[7];
locals[55] = ((~locals[98] ^ locals[55] ^ locals[21] ^ locals[72]) & locals[88] ^ (locals[98] ^ locals[55] ^ locals[21]) & locals[72]) &
            locals[85] ^ ~((locals[55] ^ locals[21]) & locals[88]) & locals[98] ^ locals[55];
locals[25] = (locals[53] ^ locals[14]) & locals[54];
locals[14] = ((~((~locals[83] ^ locals[14]) & locals[53]) ^ locals[83] ^ locals[14]) & locals[54] ^ locals[66]) & locals[3] ^
                 ((locals[25] ^ locals[53] ^ locals[14]) & locals[83] ^ locals[25] ^ locals[53] ^ locals[14]) & locals[17] ^ locals[83] ^
                 locals[14];
locals[25] = (~((locals[45] ^ locals[92]) & locals[8]) ^ locals[45] ^ locals[92]) & locals[81] ^
                 (~((locals[8] ^ locals[81]) & locals[92]) ^ locals[8] ^ locals[81]) & locals[75] ^
                 ((locals[8] ^ locals[81]) & locals[45] ^ locals[8] ^ locals[81]) & locals[56];
locals[53] = ((((locals[80] & 0x44a71ac6 ^ 0x9c1ab1da) & locals[31] ^ locals[80] & 0x101c81d6 ^ 0x1018a0da) &
                      locals[29] ^ locals[80] & 0x88048106) & locals[22] ^
                  (locals[54] & 0x9c1a1110 ^ locals[22] & locals[80] & 0x9c1da11e ^ 0xbbf94d31) & locals[31] ^ locals[76]) &
            locals[17] ^ ~((((locals[31] & 0x63404621 ^ locals[80] & 0x67a31a01 ^ 0x44021600) & locals[29] ^
                         (locals[80] & 0x27e35c21 ^ 0x40e10a00) & locals[31] ^
                         ~(locals[80] & 0xe25820) & 0x67e35e21) & locals[17] ^
                        ((locals[80] & 0x44a71ac6 ^ 0x771a36df) & locals[31] ^ locals[80] & 0x771902d1 ^
                         0x541826d8) & locals[29] ^ (locals[80] & 0x3318241d ^ 0x541f1210) & locals[31] ^
                        0x67010601) & locals[54] & locals[3]) ^ (locals[54] & 0x8840c124 ^ 0x400002c4) & locals[31];
locals[67] = locals[37] & 0xb9181aef ^ 0xdffdd46;
locals[67] = ~(((((locals[101] ^ 0x46e7c704) & locals[26] ^ 0x4e7c500) & locals[27] ^
                     (locals[26] ^ 0x42002010) & locals[37] & 0xc3f1e513 ^ (locals[26] ^ 0x4062010) & 0x4556a014) &
                    locals[6] ^ ((locals[64] & locals[37] & 0x81100207 ^ locals[46] & 0x7fffdd6e ^ 0x46e7c704) & locals[26] ^
                             locals[67] & locals[46] ^ 0x4e7c500) & locals[27] ^
                    ((locals[46] & 0x6bf1edf4 ^ 0xc3f1e513) & locals[26] ^ (locals[46] ^ 0xf6e7f71b) & 0x4b1828f4) &
                    locals[37] ^ ~(locals[46] & 0xc7f7e717) & 0xbd1e3aff ^
                    (locals[46] ^ 0x4556a014) & locals[26] & 0xd556b2bf) & locals[33]) ^
                 (((locals[101] ^ 0x7fffdd6e) & locals[27] ^ locals[37] & 0x6bf1edf4 ^ 0xd556b2bf) & locals[46] ^
                  0x85162217) & locals[26] ^ (locals[27] & locals[67] ^ locals[37] & 0x4b1828f4 ^ 0x85162217) & locals[46];
locals[2] = (~((~locals[56] ^ locals[4]) & locals[71]) ^ ~locals[56] & locals[4] ^ locals[56]) & locals[34] ^
                (~(locals[61] & locals[4]) ^ locals[23] & locals[56] ^ locals[45]) & locals[8] ^ locals[71] ^ locals[45] ^ locals[56];
locals[83] = locals[2] ^ locals[4];
locals[60] = ~((~((locals[92] ^ locals[23]) & locals[8]) ^ locals[45] ^ locals[92]) & locals[75]) ^
                 ((locals[8] ^ locals[75]) & locals[45] ^ locals[8] ^ locals[75]) & locals[56] ^
                 ~((locals[8] ^ locals[75]) & locals[92]) & locals[81] ^ locals[8];
locals[66] = ~(((((locals[52] & 0x941f183a ^ 0x9016b188) & locals[7] ^ locals[69] & locals[63] & 0x9c9b18bb ^
                      0x9016b188) & locals[28] ^
                     ((locals[7] & 0x950e181e ^ 0xd9631629) & locals[52] ^ locals[86] & 0x4865e7e1) & locals[69] ^
                     (locals[52] & 0x4090836 ^ 0xe1c0) & locals[7] ^ 0xe1c0) & locals[93] ^
                    (((locals[7] & 0x951b183e ^ 0x81240ed) & locals[52] ^ locals[86] & 0x99001025) & locals[69] ^
                     (locals[52] & 0x950d1812 ^ 0x9104b100) & locals[7] ^ 0x9104b100) & locals[28] ^
                    ((locals[7] & 0x90101004 ^ 0x458b0afa) & locals[52] ^ locals[86] & 0xd59b1a3a) & locals[69] ^
                    ~((locals[52] ^ 0xfbf6f7c9) & locals[7] & 0xffff1e3f) & 0x951ff9fe) & locals[11]) ^
                 ((locals[28] & 0x9c9b18bb ^ 0xd9631629) & locals[93] ^ locals[28] & 0x81240ed ^ 0x458b0afa) & locals[86]
                 & locals[69] & locals[52] ^ locals[7] & 0x409e9f6;
locals[64] = ~(locals[30] & 0xfff7f7db) & locals[1];
locals[76] = (locals[30] & 0x12e8c8a7 ^ (locals[1] ^ 0xef77f3fb) & 0x30c84ce6) & locals[68];
locals[12] = ((locals[49] & locals[50] ^ locals[64] ^ 0xfd37373e) & 0x32e8cce7 ^
                  (locals[42] & 0xdeeefaaf ^ 0x12808400) & locals[30] ^ locals[76]) & locals[24] ^
                 ((locals[1] & 0xe91d3f7c ^ locals[15] ^ locals[50] ^ 0xe7b1a576) & 0xdeeefaaf ^ locals[12]) & locals[30];
locals[49] = (locals[48] ^ locals[16]) & locals[14];
locals[63] = (~locals[49] ^ locals[89] ^ locals[16]) & locals[96] ^ (locals[49] ^ locals[89] ^ locals[16]) & locals[59] ^ locals[14];
  }
}
