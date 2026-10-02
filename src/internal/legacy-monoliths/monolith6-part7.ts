// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[38] = (locals[21] * 2 & ~(locals[35] * 2) ^ ~locals[17]) & 0xfffffffe;
locals[5] = (locals[10] ^ locals[18]) & locals[5];
locals[10] = (~locals[5] ^ locals[22] ^ ~locals[18] & locals[10] ^ locals[30]) & locals[102] ^
                 (locals[22] ^ ~locals[18] & locals[10] ^ locals[5]) & locals[30] ^ locals[22] ^ locals[10];
locals[32] = ~((locals[10] & locals[46]) * 2);
locals[22] = ~(((locals[9] ^ locals[1] ^ locals[31]) & locals[78] ^ (~locals[1] ^ locals[31]) & locals[9] ^
                    (locals[50] ^ locals[31]) & locals[1]) & locals[45]) ^
                 ((locals[9] ^ locals[78] ^ locals[31]) & locals[50] ^ locals[9] ^ locals[78] ^ locals[31]) & locals[1] ^
                 (~locals[31] & locals[78] ^ locals[31]) & locals[9] ^ locals[31];
locals[113] = (locals[43] ^ locals[90]) >>> 0x1f;
locals[29] = ((locals[43] ^ locals[90]) & locals[76] ^ locals[90]) >>> 0x1f;
locals[12] = locals[29] ^ 0xfffffffe;
locals[28] = ~(locals[21] * 2) & locals[17] ^ ~(locals[35] * 2);
locals[30] = locals[28] & 0xfffffffe;
locals[33] = (locals[35] & locals[21] ^ locals[36]) >>> 0x1f;
locals[5] = (~((locals[101] ^ locals[40]) & locals[97]) ^ locals[101] ^ locals[40]) & locals[91] ^
                ((locals[97] ^ locals[91]) & locals[40] ^ locals[97] ^ locals[91]) & locals[59] ^
                locals[101] & (locals[97] ^ locals[91]) & locals[75] ^ locals[40];
locals[102] = ~(~((locals[36] ^ locals[21]) >>> 0x1f) & locals[35] >>> 0x1f) ^ locals[21] >>> 0x1f;
locals[96] = (locals[10] & locals[7] ^ locals[46]) >>> 0x1f;
locals[39] = ~((locals[97] ^ locals[40]) & (locals[91] ^ locals[75]) & locals[101]) ^
                 (~(~locals[59] & locals[40]) ^ locals[59]) & locals[97] ^ locals[40] ^ locals[91];
locals[17] = ~((locals[35] & locals[21]) * 2) ^ locals[17];
locals[9] = ((locals[45] ^ locals[31]) & locals[9] ^ (locals[1] ^ locals[31]) & locals[45] ^ ~locals[50] & locals[1] ^ locals[31]) &
                locals[78] ^ (~(~locals[45] & locals[50]) ^ locals[45]) & locals[1] ^ (locals[9] & ~locals[45] ^ locals[45]) & locals[31] ^
                locals[9];
locals[49] = ~(((locals[77] ^ locals[9] ^ locals[20]) & locals[128] ^ (~locals[69] ^ locals[9] ^ locals[20]) & locals[77] ^ locals[20]) &
                   locals[22]) ^ (~((locals[69] ^ locals[20]) & locals[128]) ^ ~locals[69] & locals[20]) & locals[77] ^
                 (locals[77] ^ locals[128]) & locals[9] & locals[20] ^ locals[128];
locals[2] = ((locals[9] ^ locals[20]) & (~locals[77] ^ locals[128]) ^ locals[77] ^ locals[128]) & locals[22] ^
                ((~locals[77] ^ locals[128]) & locals[9] ^ locals[77] ^ locals[128]) & locals[20] ^ locals[77] & locals[128] & locals[69];
locals[78] = ~(~(locals[46] >>> 0x1f) & locals[10] >>> 0x1f) ^ (locals[46] ^ locals[7]) >>> 0x1f;
locals[130] = (locals[10] ^ locals[46]) * 2;
locals[31] = ~(locals[7] >>> 0x1f) & locals[10] >>> 0x1f ^ locals[46] >>> 0x1f ^ 0xfffffffe;
locals[46] = ((locals[10] ^ locals[46]) & locals[7] ^ locals[10] & locals[46]) * 2 ^ 1;
locals[20] = ((~locals[128] ^ locals[69]) & locals[20] ^ locals[128] ^ locals[69]) & locals[77] ^
                 (~((~locals[128] ^ locals[69]) & locals[77]) ^ locals[20]) & locals[22] ^ locals[128] ^ locals[20];
locals[35] = (~(locals[21] >>> 0x1f) & locals[35] >>> 0x1f ^ ~(locals[36] >>> 0x1f)) & 1;
locals[77] = (locals[2] & locals[20] ^ locals[49]) >>> 0x1f;
locals[59] = ((locals[101] ^ locals[97] ^ locals[59]) & locals[91] ^ locals[97] ^ locals[59]) & locals[40] ^
                 (~locals[40] ^ locals[91]) & locals[101] & locals[75] ^ (~locals[97] ^ locals[59]) & locals[91] ^ locals[59];
locals[128] = ~(locals[49] * 2) & locals[2] * 2 ^ locals[20] * 2;
locals[22] = (locals[39] & locals[59] ^ locals[5]) * 2;
locals[10] = ~(locals[59] * 2) & locals[5] * 2;
locals[36] = ~(locals[39] * 2) ^ locals[10];
locals[40] = locals[36] & 0xfffffffe;
locals[97] = (locals[5] & locals[59] ^ locals[39]) >>> 0x1f;
locals[21] = ~(locals[20] * 2) & locals[49] * 2 ^ locals[2] * 2;
locals[18] = (locals[49] & locals[20] ^ locals[2]) * 2;
locals[10] = (locals[39] ^ locals[59]) * 2 ^ locals[10];
locals[75] = ~(~((locals[2] ^ locals[49]) >>> 0x1f) & locals[20] >>> 0x1f) ^ locals[2] >>> 0x1f;
locals[91] = (~(locals[59] >>> 0x1f) & locals[5] >>> 0x1f ^ ~((locals[59] & locals[39]) >>> 0x1f)) & 1;
locals[20] = locals[49] >>> 0x1f & ~(locals[20] >>> 0x1f) ^ locals[2] >>> 0x1f;
locals[59] = ~(locals[5] >>> 0x1f) & locals[59] >>> 0x1f ^ locals[39] >>> 0x1f;
locals[5] = locals[80] & 0xf66ffcff;
locals[39] = locals[59] ^ 0xfffffffe;
locals[15] = (locals[37] ^ locals[112]) & locals[15];
dst[0] = (((locals[57] ^ 0x9fda9be4) & 0xf66ffcff ^ locals[112] & 0x6dbf6f3f) & locals[56] ^
                  (locals[57] & 0x9bd093c0 ^ 0x964a98e4) & locals[80] ^ (locals[112] & 0x6dbf6f3f ^ 0x1697ddd0) & locals[57]
                  ^ 0xc95f4c2c) & locals[37] ^
                 ((locals[5] ^ 0x1b0dd6f4) & locals[56] ^ (locals[57] & 0x6dbf6f3f ^ 0x964a98e4) & locals[80] ^
                  locals[57] & 0x6dbf6f3f ^ 0xc95f4c2c) & locals[112] ^
                 ((locals[5] ^ 0x1697ddd0) & locals[56] ^ locals[15] & 0x6dbf6f3f ^ locals[5] ^ 0x1697ddd0) & locals[55] ^
                 (locals[116] & 0xf66ffcff ^ 0xafb8a3b7) & locals[56] ^ (locals[57] & 0x1697ddd0 ^ 0xafb8a3b7) & locals[80]
                 ^ locals[57] & 0x1697ddd0 ^ 0xd10776c9;
dst[1] = (((locals[57] ^ 0xed37677f) & 0x3bdddfdf ^ locals[112] & 0xf7fbbdf0) & locals[56] ^
                  (locals[57] & 0xcc26622f ^ 0x2915475f) & locals[80] ^
                  (locals[112] & 0xf7fbbdf0 ^ 0xee3e32ac) & locals[57] ^ 0x16a964e3) & locals[37] ^
                 ((locals[57] & 0xf7fbbdf0 ^ 0x2915475f) & locals[80] ^ (locals[92] ^ 0xb0d17ca) & locals[56] & 0x3bdddfdf
                                                              ^ locals[57] & 0xf7fbbdf0 ^ 0x16a964e3) & locals[112] ^
                 ((locals[80] & 0x3bdddfdf ^ 0xee3e32ac) & locals[56] ^ locals[15] & 0xf7fbbdf0 ^ locals[80] & 0x3bdddfdf
                  ^ 0xee3e32ac) & locals[55] ^ (locals[116] & 0x3bdddfdf ^ 0xec77bc60) & locals[56] ^
                 (locals[57] & 0xee3e32ac ^ 0xec77bc60) & locals[80] ^ locals[57] & 0xee3e32ac ^ 0x1f5d9f8a;
locals[5] = locals[80] & 0xefbbb36d;
dst[2] = (((locals[57] ^ 0x62a9b009) & 0xefbbb36d ^ locals[112] & 0x9f76ffff) & locals[56] ^
                  (locals[57] & 0x70cd4c92 ^ 0x62a9b009) & locals[80] ^
                  (locals[112] ^ 0x164a1ef) & locals[57] & 0x9f76ffff ^ 0xe0cb9b12) & locals[37] ^
                 ((locals[57] & 0x9f76ffff ^ 0x62a9b009) & locals[80] ^ (locals[5] ^ 0x13005d74) & locals[56] ^
                  locals[57] & 0x9f76ffff ^ 0xe0cb9b12) & locals[112] ^
                 ((locals[5] ^ 0x164a1ef) & locals[56] ^ (locals[15] ^ 0x164a1ef) & 0x9f76ffff ^ locals[5]) & locals[55] ^
                 (locals[116] & 0xefbbb36d ^ 0x5df47cff) & locals[56] ^ (locals[57] & 0x164a1ef ^ 0x5df47cff) & locals[80]
                 ^ locals[57] & 0x164a1ef ^ 0xea6003b;
locals[15] = ~locals[51] & locals[62];
dst[3] = (((locals[62] ^ 0xcf7bbbf0) & locals[48] ^ locals[51] & 0xcf7bbbf0) & 0xf7ae7f4f ^
                  (locals[51] & 0xf7ae7f4f ^ 0x8f191b20) & locals[62] ^ locals[89] & 0x7bdde4ff ^ 0x1638026) & locals[3] ^
                 ((locals[106] & 0xf7ae7f4f ^ locals[51] & 0x8c739bb0 ^ 0x8f191b20) & locals[48] ^
                  (locals[51] & 0x8c739bb0 ^ 0x8f191b20) & locals[52]) & locals[42] ^
                 ((locals[15] ^ locals[51] & 0xcf7bbbf0) & 0xf7ae7f4f ^ 0x3effdeb9) & locals[48] ^ locals[51] & 0xf8b665df
                 ^ locals[15] & 0x8f191b20 ^ 0x48e0f769;
dst[4] = (((locals[62] ^ 0xfb9cd6bf) & locals[48] ^ locals[51] & 0xfb9cd6bf) & 0x5d73efff ^
                  (locals[51] & 0x5d73efff ^ 0x5eb066de) & locals[62] ^ locals[89] & 0xbeeffff8 ^ 0x3f865729) & locals[3]
                 ^ ((locals[106] & 0x5d73efff ^ locals[51] & 0xe39c1007 ^ 0x5eb066de) & locals[48] ^
                    (locals[51] & 0xe39c1007 ^ 0x5eb066de) & locals[52]) & locals[42] ^
                 ((locals[51] & 0xfb9cd6bf ^ locals[15]) & 0x5d73efff ^ 0xe3fd38f0) & locals[48] ^ locals[15] & 0x5eb066de
                 ^ locals[51] & 0x856ba966 ^ 0xbf04bdc3;
locals[112] = locals[41] ^ locals[34];
dst[5] = (((locals[62] ^ 0x24c50048) & locals[48] ^ locals[51] & 0x24c50048) & 0xefdd92f8 ^
                  (locals[51] & 0xefdd92f8 ^ 0x60568029) & locals[62] ^ locals[89] & 0xff7affb7 ^ 0xf9f96cd1) & locals[3]
                 ^ ((locals[106] & 0xefdd92f8 ^ locals[51] & 0x10a76d4f ^ 0x60568029) & locals[48] ^
                    (locals[51] & 0x10a76d4f ^ 0x60568029) & locals[52]) & locals[42] ^
                 ((locals[51] & 0x24c50048 ^ locals[15]) & 0xefdd92f8 ^ 0x1226ff6f) & locals[48] ^ locals[15] & 0x60568029
                 ^ locals[51] & 0xcf1a93f6 ^ 0x8255c554;
dst[6] = ((locals[119] & 0xf4eb3ffd ^ locals[106] & 0x4f56d2ef ^ 0x5d9b9119) & locals[48] ^
                  (locals[112] & 0xbbbded12 ^ locals[106] & 0xf4eb3ffd ^ 0x4b14c2c6) & locals[119] ^
                  locals[34] & 0xbbbded12 ^ locals[106] & 0x59d98130 ^ 0xbec37bed) & locals[42] ^
                 (((locals[112] ^ 0xfbbdefd6) & locals[119] ^ locals[34]) & 0x4f56d2ef ^ 0xbced3fd3) & locals[48] ^
                 (locals[41] & 0x168f53df ^ locals[34] & 0xe2646c22 ^ 0x493a86f8) & locals[119] ^ locals[34] & 0xe2646c22
                 ^ 0x51e22a86;
dst[7] = ((locals[112] & 0x61293c1 ^ locals[106] & 0xfffdeefe ^ 0x88427529) & locals[119] ^
                  (locals[106] & 0xf9ef7d3f ^ locals[119] & 0xfffdeefe ^ 0xc2858b9a) & locals[48] ^
                  locals[106] & 0xb328838c ^ locals[34] & 0x61293c1 ^ 0x7befeeb6) & locals[42] ^
                 (((locals[112] ^ 0x8e52f7e9) & locals[119] ^ locals[34]) & 0xf9ef7d3f ^ 0x63cd6df) & locals[48] ^
                 (locals[41] & 0x4ac7feb3 ^ locals[34] & 0xb53a104d ^ 0xf5914d40) & locals[119] ^ locals[34] & 0xb53a104d
                 ^ 0xd0df58dc;
dst[8] = ((locals[106] & 0x8ff7ffef ^ locals[112] & 0x7148003d ^ 0x74af1812) & locals[119] ^
                  (locals[106] & 0xfebfffd2 ^ locals[119] & 0x8ff7ffef ^ 0xd7df180f) & locals[48] ^
                  locals[34] & 0x7148003d ^ locals[106] & 0x5dcfffcf ^ 0xcb38e7e8) & locals[42] ^
                 (((locals[112] ^ 0x74af1812) & locals[119] ^ locals[34]) & 0xfebfffd2 ^ 0x6dfb447d) & locals[48] ^
                 (locals[41] & 0xa370001d ^ locals[34] & 0x2c87fff2 ^ 0xd26cbb87) & locals[119] ^ locals[34] & 0x2c87fff2
                 ^ 0x5ae3ab0b;
locals[41] = locals[106] & 0xf871aec5;
locals[119] = (locals[79] & 0xfcf7bff ^ locals[41] ^ 0xd07f2e05) & locals[48];
locals[71] = locals[42] & locals[71];
dst[9] = (((locals[63] ^ 0x506510a) & 0xf7bed53a ^ locals[106] & 0xfcf7bff) & locals[79] ^
                  locals[106] & 0xdab604f0 ^ locals[119] ^ 0x6b697bef) & locals[42] ^
                 ((locals[41] ^ 0xd07f2e05) & locals[79] ^ locals[71] & 0xf7bed53a ^ locals[41] ^ 0xd07f2e05) & locals[27] ^
                 ((locals[41] ^ 0xdfb055fa) & locals[63] ^ locals[106] & 0x506510a ^ 0xf1b6dd5b) & locals[79] ^
                 locals[106] & 0x9fd9f7be ^ locals[119] ^ 0x97eb6e0b;
locals[41] = locals[106] & 0x6d0750ca;
locals[119] = (locals[79] & 0xf6f8af3d ^ locals[41] ^ 0xb29263b6) & locals[48];
dst[10] = (((locals[106] ^ 0x8b9fd0f3) & 0xf6f8af3d ^ locals[63] & 0x9bfffff7) & locals[79] ^
                   locals[106] & 0xc6f24cba ^ locals[119] ^ 0xfe93cd9b) & locals[42] ^
                  ((locals[41] ^ 0xb29263b6) & locals[79] ^ locals[71] & 0x9bfffff7 ^ locals[41] ^ 0xb29263b6) & locals[27] ^
                  ((locals[41] ^ 0x446acc8b) & locals[63] ^ locals[106] & 0x82988031 ^ 0xd67f2e7) & locals[79] ^
                  locals[106] & 0x716cbf4d ^ locals[119] ^ 0xce03ee6;
locals[41] = locals[106] & 0x828c813b;
locals[48] = (locals[79] & 0xfdffffe6 ^ locals[41] ^ 0x8f60dd48) & locals[48];
locals[3] = locals[57] ^ locals[80];
locals[119] = locals[1] ^ locals[45];
dst[0xb] = (((locals[106] ^ 0x78612ec4) & 0xfdffffe6 ^ locals[63] & 0x7f737edd) & locals[79] ^
                    locals[106] & 0xafe0c6a ^ locals[48] ^ 0xcd9c9dba) & locals[42] ^
                   ((locals[41] ^ 0x8f60dd48) & locals[79] ^ locals[71] & 0x7f737edd ^ locals[41] ^ 0x8f60dd48) & locals[27] ^
                   ((locals[41] ^ 0x729f22ae) & locals[63] ^ locals[106] & 0x78612ec4 ^ 0xc26ec1f9) & locals[79] ^
                   locals[106] & 0x77937287 ^ locals[48] ^ 0x287856f8;
locals[41] = locals[1] ^ locals[58];
dst[0xc] = (((locals[119] ^ 0x99fa0cf4) & 0xfeedf73f ^ locals[3] & 0xbbfeadf4) & locals[37] ^
                    (locals[1] & 0x45135acb ^ 0x3ffbf610) & locals[45] ^ locals[1] & 0x59fe051b ^ locals[58] & 0xbbfeadf4
                    ^ 0xe4ff77ff) & locals[50] ^
                   ((locals[3] & 0x45135acb ^ 0x98e80434) & locals[45] ^
                    (locals[57] & 0xfeedf73f ^ 0x59fe051b) & locals[80] ^ locals[1] & 0xfeedf73f ^ locals[57] & 0xa713f224
                    ^ 0xdf139ae7) & locals[37] ^ (locals[41] & 0x45135acb ^ 0xa304e92c) & locals[45] ^
                   locals[41] & 0x59fe051b ^ 0x479be33e;
dst[0xd] = (((locals[119] ^ 0x6706d3c0) & 0xffdfffe0 ^ locals[3] & 0x67b7d3ff) & locals[37] ^
                    (locals[1] & 0x98682c1f ^ 0x6399e404) & locals[45] ^ locals[58] & 0x67b7d3ff ^ locals[1] & 0xfb40c824
                    ^ 0xf9ef6c3c) & locals[50] ^
                   ((locals[57] & 0xffdfffe0 ^ 0xfb40c824) & locals[80] ^
                    (locals[3] & 0x98682c1f ^ 0x6706d3c0) & locals[45] ^ locals[1] & 0xffdfffe0 ^ locals[57] & 0x49f37c4 ^
                    0x8276a81f) & locals[37] ^ (locals[41] & 0x98682c1f ^ 0x1c9f17e3) & locals[45] ^
                   locals[41] & 0xfb40c824 ^ 0x91170f19;
dst[0xe] = (((locals[3] ^ 0x11280b) & 0xfdfdff6f ^ locals[119] & 0x43736edf) & locals[37] ^
                    (locals[1] & 0xbe8e91b0 ^ 0x7df3f510) & locals[45] ^ locals[1] & 0x3e91b3c4 ^ locals[58] & 0xfdfdff6f
                    ^ 0x5b4a8a93) & locals[50] ^
                   ((locals[3] & 0xbe8e91b0 ^ 0x11280b) & locals[45] ^ (locals[57] & 0x43736edf ^ 0x3e91b3c4) & locals[80]
                                                             ^ locals[57] & 0x7de2dd1b ^ locals[1] & 0x43736edf ^ 0xbcbdfd67) &
                   locals[37] ^
                   (locals[41] & 0xbe8e91b0 ^ 0xe7e65fff) & locals[45] ^ locals[41] & 0x3e91b3c4 ^ 0x5130f710;
dst[0xf] = (((locals[23] ^ 0x11983688) & 0x5d9d7fdd ^ locals[19] & 0xa2e2a4a2) & locals[14] ^
                    ((locals[23] ^ 0xb3fab6aa) & 0xff7fdb7f ^ locals[47] & 0xa2e2a4a2) & locals[19] ^
                    (locals[23] & 0xa2e2a4a2 ^ locals[13] & 0x5d9d7fdd ^ locals[19] & 0xff7fdb7f ^ 0x7460dc44) &
                    locals[61] ^ locals[23] & 0xd68278e6 ^ 0xcdff6f7f) & locals[4] ^
                   ((locals[47] & 0x5d9d7fdd ^ 0x9a8731b3) & locals[19] ^ 0xabe7f963) & locals[14] ^
                   (locals[13] & 0x5d9d7fdd ^ locals[19] & 0xff7fdb7f ^ 0x7460dc44) & locals[61] & locals[24] ^
                   (locals[47] & 0x8b1f073b ^ 0xfc9fa7af) & locals[19] ^ 0x39e9fdd8;
locals[41] = locals[19] & 0xdaf2beaf ^ locals[13] & 0x27ffe5ff;
dst[0x10] = ((locals[19] & 0x7d0d5b50 ^ (locals[23] ^ 0xfd0d5bd5) & 0xa7ffe5ff) & locals[14] ^
                     (locals[47] & 0x7d0d5b50 ^ (locals[23] ^ 0xfd0d5bd5) & 0xdaf2beaf) & locals[19] ^
                     (locals[23] & 0x7d0d5b50 ^ locals[41] ^ 0x9cf10469) & locals[61] ^ locals[23] & 0xe1fc5f39 ^
                     0x52faf4fe) & locals[4] ^
                    ((locals[47] & 0xa7ffe5ff ^ 0xe30efb13) & locals[19] ^ 0xde99de99) & locals[14] ^
                    (locals[41] ^ 0x9cf10469) & locals[61] & locals[24] ^ (locals[47] & 0x4603bac6 ^ 0x6f6dd174) & locals[19]
                    ^ 0xdfad666d;
dst[0x11] = (((locals[23] ^ 0x46e7e558) & 0xf7eff7d8 ^ locals[47] & 0x810086f) & locals[19] ^
                     ((locals[23] ^ 0x4ef7ed37) & 0xffffffb7 ^ locals[19] & 0x810086f) & locals[14] ^
                     (locals[23] & 0x810086f ^ locals[19] & 0xf7eff7d8 ^ locals[13] & 0x7fffffb7 ^ 0x30fa3d6) & locals[61]
                     ^ locals[23] & 0xb1fabb9 ^ 0xf5f85e82) & locals[4] ^
                    ((locals[47] & 0xffffffb7 ^ 0xba17b939) & locals[19] ^ 0x601e8f4c) & locals[14] ^
                    (locals[19] & 0xf7eff7d8 ^ locals[13] & 0x7fffffb7 ^ 0x30fa3d6) & locals[61] & locals[24] ^
                    (locals[47] & 0xf4e0540e ^ 0x2ff168f7) & locals[19] ^ 0xed90a085;
dst[0x12] = (((locals[43] & 0xcde849e0 ^ 0xc06ea29a) & locals[90] ^ locals[43] & 0xc06ea29a ^ 0x3ef51cb7) &
                        locals[76] ^ (locals[43] & 0x6cd0592 ^ 0xd93bff61) & locals[90] ^ locals[43] & 0x27a0414c) * 2 ^
                    0xd10776c9;
dst[0x13] = (((locals[43] & 0xe6133117 ^ 0xe395baf9) & locals[90] ^ locals[43] & 0xe395baf9 ^ 0xf8e9e7af) &
                locals[76] ^ (locals[43] & 0xf29992b8 ^ 0x7b675df) & locals[90] ^ locals[43] & 0x1cca2889 ^ 0xfaecfc5
            ) * 2;
dst[0x14] = (((locals[43] & 0x3866a649 ^ 0x31e688f3) & locals[90] ^ locals[43] & 0x31e688f3 ^ 0xd71fdd4c) &
                locals[76] ^ (locals[43] & 0x9327e4d ^ 0x3f6ce281) & locals[90] ^ locals[43] & 0xd995b73e ^ 0x753001d
            ) * 2;
locals[41] = ~locals[113] & ~((locals[43] & locals[90]) >>> 0x1f) & 1;
dst[0x15] = ((locals[32] & 0x8c739bb0 ^ locals[113] ^ 0x33eec49f) & locals[46] ^ 0xf8b665df) & locals[130] ^
                    ((locals[29] ^ 0xcf7bbbf1) & locals[113] ^ locals[41] ^
                     (locals[113] ^ 0x78b7646f) & locals[32] & 0xfffffffe ^ 0x3effdeb9) & locals[46] ^
                    (locals[12] & 0xf4c4ffdf ^ 0xf5a77ff9) & locals[113] ^ 0x48e0f769;
dst[0x16] = ((locals[32] & 0xe39c1006 ^ 0xb94f5f99) & locals[46] ^
                     (locals[12] & 0xe39c1007 ^ 0xba8cd6b8) & locals[113] ^ locals[41] ^ 0x856ba966) & locals[130] ^
                    ((locals[29] ^ 0xfb9cd6be) & locals[113] ^ locals[41] ^ locals[32] & 0x3c38920 ^ 0xe3fd38f0) & locals[46]
                    ^ (locals[12] & 0xe05f9926 ^ 0xdfd9ce0f) & locals[113] ^ 0xbf04bdc3;
dst[0x17] = ((locals[32] & 0x10a76d4e ^ locals[113] ^ 0xbbe97fd6) & locals[46] ^
                     (locals[12] & 0x10a76d4f ^ 0x34626d07) & locals[113] ^ locals[41] ^ 0xcf1a93f6) & locals[130] ^
                    ((locals[113] ^ 0x8f8b12d1) & locals[32] & 0xfffffffe ^ 0x1226ff6f) & locals[46] ^
                    (locals[12] & 0x9f2c7f9e ^ 0x66d5134f) & locals[113] ^ locals[41] ^ 0x8255c554;
locals[3] = (~locals[17] ^ locals[30]) & locals[38] ^ locals[17];
locals[41] = ~locals[31];
locals[119] = locals[31] & 0x4f56d2ef;
dst[0x18] = ((locals[31] & 0xbbbded12 ^ locals[28] & 0x4f56d2ee ^ locals[17] & 0xf4eb3ffd ^ 0xe2646c22) &
                        locals[96] ^ locals[3] & 0xf4eb3ffd ^ locals[28] & 0xbffffd3a ^ locals[31] & 0x4b14c2c6 ^ 0xbdd1b905)
                    & locals[78] ^
                    ((locals[17] & 0xbbbded12 ^ locals[119] ^ 0xe2646c22) & locals[30] ^
                     (locals[119] ^ 0xe2646c22) & locals[17] ^ locals[119] ^ 0xe2646c22) & locals[38] ^
                    (locals[28] & 0x4f56d2ee ^ locals[17] & 0xf4eb3ffd ^ 0xe2646c22) & locals[41] & locals[96] ^
                    (locals[17] & 0xf0a92fd4 ^ locals[119] ^ 0x5e8953f1) & locals[30] ^
                    (locals[31] & 0x4421029 ^ 0xab5eeada) & locals[17] ^ locals[31] & 0xf3bbed3c ^ 0xb38646a4;
locals[23] = locals[17] & 0xfffdeefe ^ locals[28] & 0xf9ef7d3e;
locals[119] = locals[31] & 0xf9ef7d3f;
dst[0x19] = ((locals[31] & 0x61293c1 ^ locals[23] ^ 0xb53a104d) & locals[96] ^ locals[28] & 0x77bf9bd6 ^
                     locals[31] & 0x88427529 ^ locals[3] & 0xfffdeefe ^ 0xa6ca3be) & locals[78] ^
                    ((locals[17] & 0x61293c1 ^ locals[119] ^ 0xb53a104d) & locals[30] ^
                     (locals[119] ^ 0xb53a104d) & locals[17] ^ locals[119] ^ 0xb53a104d) & locals[38] ^
                    (locals[17] & 0x8e50e6e8 ^ locals[119] ^ 0xb306c692) & locals[30] ^
                    (locals[31] & 0x71ad0816 ^ 0x40ab5d0d) & locals[17] ^ (locals[23] ^ 0xb53a104d) & locals[41] & locals[96]
                    ^ locals[31] & 0xffd3abe0 ^ 0x65e54891;
locals[119] = locals[31] & 0xfebfffd2;
dst[0x1a] = ((locals[31] & 0x7148003d ^ locals[17] & 0x8ff7ffef ^ locals[28] & 0xfebfffd2 ^ 0x2c87fff2) &
                        locals[96] ^ locals[31] & 0x74af1812 ^ locals[3] & 0x8ff7ffef ^ locals[28] & 0xfb58e7fc ^ 0x5d9b4468)
                    & locals[78] ^
                    ((locals[17] & 0x7148003d ^ locals[119] ^ 0x2c87fff2) & locals[30] ^
                     (locals[119] ^ 0x2c87fff2) & locals[17] ^ locals[119] ^ 0x2c87fff2) & locals[38] ^
                    (locals[17] & 0x5e7182f ^ locals[119] ^ 0x417cbb8f) & locals[30] ^
                    (locals[17] & 0x8ff7ffef ^ locals[28] & 0xfebfffd2 ^ 0x2c87fff2) & locals[41] & locals[96] ^
                    (locals[31] & 0x8a10e7c0 ^ 0xfeeb4475) & locals[17] ^ locals[31] & 0x9344bbaf ^ 0x766454f9;
locals[41] = locals[102] & 0xf7bed53a;
locals[119] = (locals[36] & 0xfcf7bfe ^ locals[41] ^ 0xd07f2e05) & locals[33];
dst[0x1b] = (((locals[102] ^ locals[33] ^ 0xfaf9aef5) & 0xfcf7bff ^ locals[36] & 0xf7bed53a) & locals[35] ^
                     (locals[22] & 0xfcf7bff ^ locals[41] ^ 0xd07f2e05) & locals[40] ^
                     (locals[102] & 0xfaf9aef5 ^ locals[33]) & 0xfcf7bff ^ 0xfe79a6a4) & locals[10] ^
                    (((locals[102] ^ 0xfaf9aef5) & 0xfcf7bff ^ locals[22] & 0xf7bed53a) & locals[40] ^
                     locals[102] & 0xd07f2e05 ^ locals[119] ^ 0xbb1655ea) & locals[35] ^
                    ((locals[41] ^ 0xdfb055fa) & locals[22] ^ locals[102] & 0xac92af5 ^ 0xfe79a6a4) & locals[40] ^
                    locals[102] & 0xbb1655ea ^ locals[119] ^ 0x4794400e;
locals[41] = locals[102] & 0x9bfffff7;
locals[119] = (locals[36] & 0xf6f8af3c ^ locals[41] ^ 0xb29263b6) & locals[33];
dst[0x1c] = (((locals[102] ^ locals[33] ^ 0x74602f0c) & 0xf6f8af3d ^ locals[36] & 0x9bfffff6) & locals[35] ^
                     (locals[22] & 0xf6f8af3d ^ locals[41] ^ 0xb29263b6) & locals[40] ^ locals[33] ^ locals[102] & 0x74602f0c
                     ^ 0xfb9f5dda) & locals[10] ^
                    (((locals[102] ^ 0x74602f0c) & 0xf6f8af3d ^ locals[22] & 0x9bfffff7) & locals[40] ^
                     locals[102] & 0xb29263b6 ^ locals[119] ^ 0x4c01ae2d) & locals[35] ^
                    ((locals[41] ^ 0x446acc8b) & locals[22] ^ locals[102] & 0x74602f0c ^ 0xfb9f5dda) & locals[40] ^
                    locals[102] & 0x4c01ae2d ^ locals[119] ^ 0xbe725d50;
locals[41] = locals[102] & 0x7f737edd;
locals[33] = (locals[36] & 0xfdffffe6 ^ locals[41] ^ 0x8f60dd48) & locals[33];
dst[0x1d] = ((locals[22] & 0xfdffffe6 ^ locals[41] ^ 0x8f60dd48) & locals[40] ^ locals[102] & 0x859ed122 ^
                     0x3f913e1f) & locals[10] ^
                    (((locals[102] ^ 0x879ed13b) & 0xfdffffe6 ^ locals[22] & 0x7f737edd) & locals[40] ^
                     locals[102] & 0x8f60dd48 ^ locals[33] ^ 0x42fc40f2) & locals[35] ^
                    ((locals[41] ^ 0x729f22ae) & locals[22] ^ locals[102] & 0x859ed122 ^ 0x3f913e1f) & locals[40] ^
                    locals[102] & 0x42fc40f2 ^ locals[33] ^ 0xa7188bb0;
  }
}
