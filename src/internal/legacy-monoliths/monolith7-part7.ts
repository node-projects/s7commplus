// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[17] = (locals[79] & 0xf9ef7d3f ^ locals[43] & 0xfffdeefe ^ 0xb53a104d) & locals[11];
dst[7] = ((locals[72] & 0x61293c1 ^ 0x8e50e6e8) & locals[18] ^ (locals[65] & 0xf9ef7d3f ^ 0xc497185b) & locals[72]
                                                             ^ 0xb306c692) & locals[79] ^
                 ((locals[65] & 0xf9ef7d3f ^ 0x4ac7feb3) & locals[72] ^ locals[65] & 0x8e50e6e8 ^ 0x40ab5d0d) & locals[18]
                 ^ ((locals[3] & 0xf9ef7d3f ^ locals[43] & 0xfffdeefe ^ 0xb53a104d) & locals[22] ^ locals[17]) & locals[24] ^
                 (locals[65] & 0x77bf9bd7 ^ 0xa6ca3be) & locals[72] ^ locals[22] & locals[17] ^ locals[65] & 0xb306c692 ^
                 0x65e54891;
locals[11] = (locals[79] & 0xfebfffd2 ^ locals[43] & 0x8ff7ffef ^ 0x2c87fff2) & locals[11];
dst[8] = ((locals[72] & 0x7148003d ^ 0x5e7182f) & locals[18] ^ (locals[65] & 0xfebfffd2 ^ 0xa6971832) & locals[72]
                                                             ^ 0x417cbb8f) & locals[79] ^
                 ((locals[65] & 0xfebfffd2 ^ 0xa370001d) & locals[72] ^ locals[65] & 0x5e7182f ^ 0xfeeb4475) & locals[18]
                 ^ ((locals[3] & 0xfebfffd2 ^ locals[43] & 0x8ff7ffef ^ 0x2c87fff2) & locals[22] ^ locals[11]) & locals[24] ^
                 (locals[65] & 0xfb58e7fd ^ 0x5d9b4468) & locals[72] ^ locals[22] & locals[11] ^ locals[65] & 0x417cbb8f ^
                 0x766454f9;
locals[43] = locals[101] ^ locals[65];
dst[9] = ((locals[94] & 0xf871aec5 ^ locals[65] & 0xfcf7bff ^ 0xf2b88430) & locals[101] ^
                  (locals[43] & 0xfcf7bff ^ 0x2d08d1ca) & locals[22] ^ locals[65] & 0x280e80c0 ^ 0xb7d7777e) & locals[24]
                 ^ (((locals[94] ^ 0xfaf9aef5) & 0xf7bed53a ^ locals[65] & 0xfcf7bff) & locals[101] ^
                    locals[65] & 0x27c1fb3f ^ 0x6b697bef) & locals[22] ^
                 (locals[24] & 0xf871aec5 ^ locals[101] & 0xfcf7bff ^ locals[22] & 0xf7bed53a ^ 0xd07f2e05) & locals[46] &
                 locals[5] ^ (locals[94] & 0xdfb055fa ^ 0x2e0688a1) & locals[101] ^ 0x97eb6e0b;
dst[10] = ((locals[94] & 0x6d0750ca ^ locals[65] & 0xf6f8af3d ^ 0x19677fc6) & locals[101] ^
                   (locals[43] & 0xf6f8af3d ^ 0x5d0db34d) & locals[22] ^ locals[65] & 0xdf95337c ^ 0xaef98c31) &
                  locals[24] ^ (((locals[94] ^ 0x19677fc6) & 0x9bfffff7 ^ locals[65] & 0xf6f8af3d) & locals[101] ^
                            locals[65] & 0x296d9c41 ^ 0xfe93cd9b) & locals[22] ^
                  (locals[22] & 0x9bfffff7 ^ locals[24] & 0x6d0750ca ^ locals[101] & 0xf6f8af3d ^ 0xb29263b6) & locals[46]
                  & locals[5] ^ (locals[94] & 0x446acc8b ^ 0x490d3e6c) & locals[101] ^ 0xce03ee6;
dst[0xb] = ((locals[94] & 0x828c813b ^ locals[65] & 0xfdffffe6 ^ 0x7125019) & locals[101] ^
                    (locals[43] & 0xfdffffe6 ^ 0x758d72b7) & locals[22] ^ locals[65] & 0xdec5c73 ^ 0x7a7f2ef4) &
                   locals[24] ^ (((locals[94] ^ 0x7125019) & 0x7f737edd ^ locals[65] & 0xfdffffe6) & locals[101] ^
                             locals[65] & 0xf013a395 ^ 0xcd9c9dba) & locals[22] ^
                   (locals[101] & 0xfdffffe6 ^ locals[24] & 0x828c813b ^ locals[22] & 0x7f737edd ^ 0x8f60dd48) &
                   locals[46] & locals[5] ^ (locals[94] & 0x729f22ae ^ 0xb0f1e357) & locals[101] ^ 0x287856f8;
locals[24] = (locals[49] & 0xfeedf73f ^ 0x59fe051b) & locals[32];
dst[0xc] = (((locals[6] ^ 0x6605f30b) & 0xfeedf73f ^ locals[32] & 0xbbfeadf4) & locals[78] ^
                    (locals[32] & 0x45135acb ^ 0x6605f30b) & locals[64] ^ locals[7] & 0xfeedf73f ^ locals[24] ^ 0xdf139ae7
                   ) & locals[69] ^
                   ((locals[55] & 0x45135acb ^ locals[64] & 0xbbfeadf4 ^ 0x7ae8acdb) & locals[49] ^
                    (locals[64] & 0xbbfeadf4 ^ 0x59fe051b) & locals[55] ^ locals[80] & 0xbbfeadf4 ^ 0x6ffdf10) &
                   locals[78] ^ ((locals[55] & 0xbbfeadf4 ^ 0x6605f30b) & locals[49] ^ locals[55] & 0xbbfeadf4 ^ locals[24] ^
                             0x6ffdf10) & locals[64] ^ (locals[55] & 0x59fe051b ^ 0xdf139ae7) & locals[49] ^
                   locals[55] & 0x59fe051b ^ locals[24] ^ 0x479be33e;
locals[24] = (locals[49] & 0xffdfffe0 ^ 0xfb40c824) & locals[32];
dst[0xd] = (((locals[6] ^ 0x98f92c3f) & 0xffdfffe0 ^ locals[32] & 0x67b7d3ff) & locals[78] ^
                    (locals[32] & 0x98682c1f ^ 0x98d92c20) & locals[64] ^ locals[7] & 0xffdfffe0 ^ locals[24] ^ 0x8276a81f
                   ) & locals[69] ^
                   ((locals[55] & 0x98682c1f ^ locals[64] & 0x67b7d3ff ^ 0xfbf1c81b) & locals[49] ^
                    (locals[64] & 0x67b7d3ff ^ 0xfb40c824) & locals[55] ^ locals[80] & 0x67b7d3ff ^ 0x651877e7) &
                   locals[78] ^ ((locals[55] & 0x67b7d3ff ^ 0x98d92c20) & locals[49] ^ locals[55] & 0x67b7d3ff ^ locals[24] ^
                             0x651877e7) & locals[64] ^ (locals[55] & 0xfb40c824 ^ 0x8276a81f) & locals[49] ^
                   locals[55] & 0xfb40c824 ^ locals[24] ^ 0x91170f19;
locals[24] = (locals[49] & 0x43736edf ^ 0x3e91b3c4) & locals[32];
locals[16] = locals[1] & locals[16];
locals[43] = locals[31] ^ locals[16];
dst[0xe] = (((locals[6] ^ 0xffeed7f4) & 0x43736edf ^ locals[32] & 0xfdfdff6f) & locals[78] ^
                    (locals[32] & 0xbe8e91b0 ^ 0x436246d4) & locals[64] ^ locals[7] & 0x43736edf ^ locals[24] ^ 0xbcbdfd67
                   ) & locals[69] ^
                   ((locals[55] & 0xbe8e91b0 ^ locals[64] & 0xfdfdff6f ^ 0xc37d64a0) & locals[49] ^
                    (locals[64] & 0xfdfdff6f ^ 0x3e91b3c4) & locals[55] ^ locals[80] & 0xfdfdff6f ^ 0x9826c638) &
                   locals[78] ^ ((locals[55] & 0xfdfdff6f ^ 0x436246d4) & locals[49] ^ locals[55] & 0xfdfdff6f ^ locals[24] ^
                             0x9826c638) & locals[64] ^ (locals[55] & 0x3e91b3c4 ^ 0xbcbdfd67) & locals[49] ^
                   locals[55] & 0x3e91b3c4 ^ locals[24] ^ 0x5130f710;
locals[49] = locals[1] ^ locals[56];
locals[69] = ~locals[86] & locals[31];
locals[32] = locals[56] & 0x5d9d7fdd;
dst[0xf] = ((locals[37] & 0xff7fdb7f ^ locals[30] & 0x22e2a4a2 ^ locals[32] ^ 0xd68278e6) & locals[86] ^
                    (locals[43] & 0xb3fab6aa ^ locals[56]) & 0xeee7edf7 ^
                    (locals[49] & 0xa2e2a4a2 ^ 0x4c054955) & locals[37] ^ 0x1b7d1799) & locals[87] ^
                   ((locals[56] & 0xa2e2a4a2 ^ 0x7460dc44) & locals[1] ^ locals[69] & 0xff7fdb7f ^ locals[56] & 0x65f8eacc
                    ^ 0xfc9fa7af) & locals[37] ^
                   ((locals[32] ^ 0x7460dc44) & locals[86] ^ locals[32] ^ 0x7460dc44) & locals[31] ^ locals[16] & 0x7460dc44 ^
                   locals[56] & 0x821a5afa ^ 0x39e9fdd8;
locals[32] = locals[56] & 0xa7ffe5ff;
dst[0x10] = ((locals[30] & 0x7d0d5b50 ^ locals[37] & 0xdaf2beaf ^ locals[32] ^ 0xe1fc5f39) & locals[86] ^
                     (locals[49] & 0x7d0d5b50 ^ 0x2f2a42a) & locals[37] ^
                     (locals[43] & 0xfd0d5bd5 ^ locals[56]) & 0x7fffff7a ^ 0xb306abc7) & locals[87] ^
                    ((locals[56] & 0x7d0d5b50 ^ 0x9cf10469) & locals[1] ^ locals[56] & 0x39fc45bc ^
                     locals[69] & 0xdaf2beaf ^ 0x6f6dd174) & locals[37] ^
                    ((locals[32] ^ 0x9cf10469) & locals[86] ^ locals[32] ^ 0x9cf10469) & locals[31] ^ locals[56] & 0xe5973f0f
                    ^ locals[16] & 0x9cf10469 ^ 0xdfad666d;
locals[32] = locals[56] & 0xffffffb7;
dst[0x11] = ((locals[30] & 0x810086f ^ locals[37] & 0xf7eff7d8 ^ locals[32] ^ 0xb1fabb9) & locals[86] ^
                     (locals[43] & 0x810086f ^ locals[56]) & 0xb9181aef ^
                     (locals[49] & 0x810086f ^ 0xb1081280) & locals[37] ^ 0xfee7f53b) & locals[87] ^
                    ((locals[56] & 0x810086f ^ 0x30fa3d6) & locals[1] ^ locals[56] & 0x4df84ee1 ^ locals[69] & 0xf7eff7d8
                     ^ 0x2ff168f7) & locals[37] ^ ((locals[32] ^ 0x30fa3d6) & locals[86] ^ locals[32] ^ 0x30fa3d6) & locals[31]
                    ^ locals[16] & 0x30fa3d6 ^ locals[56] & 0x9ceed32d ^ 0xed90a085;
dst[0x12] = (((locals[50] & 0xfb37fe7f ^ 0xd86eb7a) & locals[70] ^ locals[50] & 0xcb254c72 ^ 0xe4afa616) &
                        locals[4] ^ (locals[50] & 0xf6b11505 ^ 0xd7dc51db) & locals[70] ^ locals[50] & 0xf856bbbf) * 2 ^
                    0xd10776c9;
dst[0x13] = ((((locals[50] ^ 0x5868bee) & locals[70] ^ locals[50] & 0xf69bb3bf) & 0x1deeefef ^ 0xb54b271) &
                locals[4] ^ (locals[50] & 0x18686401 ^ 0xf63bde30) & locals[70] ^ locals[50] & 0xe9e5cfee ^ 0xfaecfc5
            ) * 2;
locals[32] = ~locals[23] & locals[10];
dst[0x14] = (((locals[50] & 0xf7ddd9b6 ^ 0x9802eba) & locals[70] ^ locals[50] & 0x3154d804 ^ 0xf065cd89) &
                locals[4] ^ (locals[50] & 0xfe5df70c ^ 0x2efa3e7f) & locals[70] ^ locals[50] & 0xefcb2bf2 ^ 0x753001d
            ) * 2;
locals[49] = (~locals[74] ^ locals[93]) & locals[23] ^ locals[32];
locals[50] = locals[93] & 0xf7ae7f4f;
dst[0x15] = ((locals[74] ^ 0x4b59a0f0) & locals[93] ^ locals[49] & 0x7bdde4ff ^ 0x8e7a9b06) & locals[39] ^
                    ((locals[50] ^ locals[74] ^ 0xbcf7dfbf) & locals[23] ^ (locals[50] ^ 0x8f191b20) & locals[74] ^
                     locals[32] & 0xf7ae7f4f ^ 0xb1e6c599) & locals[34] ^
                    ((locals[50] ^ 0x8f191b20) & locals[23] ^ locals[50] ^ 0x8f191b20) & locals[10] ^
                    (locals[93] & 0xbf9d5f2f ^ locals[74] ^ 0x7abe64d9) & locals[23] ^ (locals[74] ^ 0xb1e6c599) & locals[93]
                    ^ 0xc7f9ec49;
locals[50] = locals[93] & 0x5d73efff;
dst[0x16] = ((locals[74] ^ 0xba8cd6b8) & locals[34] ^ (locals[74] ^ 0xba8cd6b8) & locals[93] ^ locals[49] & 0xbeeffff8
                     ^ 0x613631f7) & locals[39] ^
                    ((locals[50] ^ 0xe7ff3947) & locals[23] ^ (locals[50] ^ 0x5eb066de) & locals[74] ^ locals[32] & 0x5d73efff
                     ^ 0xbd4d5e2e) & locals[34] ^
                    ((locals[50] ^ 0x5eb066de) & locals[23] ^ locals[50] ^ 0x5eb066de) & locals[10] ^
                    (locals[93] & 0x5ad34f9e ^ 0x8169a8d1) & locals[23] ^ (locals[74] ^ 0xbd4d5e2e) & locals[93] ^
                    0xe1b4db1d;
locals[50] = locals[93] & 0xefdd92f8;
dst[0x17] = ((locals[74] ^ 0x34626d07) & locals[34] ^ locals[93] & 0x34626d07 ^ locals[49] & 0xff7affb7 ^ locals[74] ^
                     0x99afecf8) & locals[39] ^
                    ((locals[50] ^ locals[74] ^ 0xdbbfffff) & locals[23] ^ (locals[50] ^ 0x60568029) & locals[74] ^
                     locals[32] & 0xefdd92f8 ^ 0x72707f46) & locals[34] ^
                    ((locals[50] ^ 0x60568029) & locals[23] ^ locals[50] ^ 0x60568029) & locals[10] ^
                    (locals[93] & 0xab4e1299 ^ locals[74] ^ 0x6839366) & locals[23] ^ locals[93] & 0x72707f46 ^ locals[74] ^
                    0xe203457d;
locals[32] = ~locals[45];
locals[49] = (locals[32] ^ locals[68]) & locals[95];
locals[50] = ~locals[12] & locals[68] ^ locals[49];
dst[0x18] = ((locals[68] ^ locals[12] & 0xbbbded12 ^ locals[45] ^ 0xe6267c0b) & locals[14] ^
                     (locals[45] ^ 0x168f53df) & locals[12] ^ (locals[51] ^ 0xfbbdefd7) & locals[68] ^ locals[49] ^ 0x493a86f8
            ) & locals[15] ^ ((locals[45] ^ 0xad32becd) & locals[12] ^ locals[50] ^ locals[45] ^ 0x11df811e) & locals[14]
                       ^ locals[68] ^ 0x51e22a86;
dst[0x19] = ((locals[12] & 0x61293c1 ^ locals[68] ^ 0xc497185b) & locals[14] ^ locals[12] & 0x4ac7feb3 ^
                     0xf5914d40) & locals[15] ^ (locals[12] & 0x4cd56d72 ^ locals[50] ^ locals[45] ^ 0x4ae9bbad) & locals[14] ^
                    ((locals[45] ^ 0xb53a104d) & locals[68] ^ locals[32] & 0xb53a104d) & locals[95] ^
                    (locals[45] ^ 0x63cd6df) & locals[68] ^ 0xd0df58dc;
dst[0x1a] = ((locals[12] & 0x7148003d ^ locals[45] ^ 0xa6971832) & locals[14] ^ (locals[45] ^ 0xa370001d) & locals[12]
                                                                          ^ locals[49] ^ 0xd26cbb87) & locals[15] ^
                    ((locals[45] ^ 0xd2380020) & locals[12] ^ locals[45] ^ 0xbfc3445d) & locals[14] ^
                    ((locals[45] ^ 0x2c87fff2) & locals[68] ^ locals[32] & 0x2c87fff2) & locals[95] ^ locals[68] ^ locals[45] ^
                    0x5ae3ab0b;
locals[49] = ~locals[26] & (~((locals[41] ^ locals[83]) >>> 0x1f) & locals[8] >>> 0x1f ^ locals[83] >>> 0x1f) ^
                 ~((locals[8] & locals[83] ^ locals[41]) >>> 0x1f) & locals[26];
locals[32] = locals[9] & 0x280e80c0 ^ locals[49] & 0xf871aec5;
dst[0x1b] = (locals[27] & 0xd07f2e05 ^ locals[32] ^ 0x9fd9f7be) & locals[20] ^ (locals[32] ^ 0x9fd9f7be) & locals[27]
                                                                         ^ locals[49] & 0xd07f2e05 ^ 0x97eb6e0b;
dst[0x1c] = (locals[27] & 0xb29263b6 ^ locals[9] & 0xdf95337c ^ locals[49] & 0x6d0750ca ^ 0x716cbf4d) & locals[20]
                    ^ (locals[9] & 0xdf95337c ^ locals[49] & 0x6d0750ca ^ 0x716cbf4d) & locals[27] ^
                    locals[49] & 0xb29263b6 ^ 0xce03ee6;
dst[0x1d] = (locals[27] & 0x8f60dd48 ^ locals[9] & 0xdec5c72 ^ locals[49] & 0x828c813b ^ 0x77937287) & locals[20]
                    ^ (locals[9] & 0xdec5c72 ^ locals[49] & 0x828c813b ^ 0x77937287) & locals[27] ^
                    locals[49] & 0x8f60dd48 ^ 0x287856f8;
locals[49] = locals[35] ^ locals[28];
locals[32] = (locals[33] ^ locals[35] & 0xbbfeadf4 ^ 0x59fe051b) & locals[29];
dst[0x1e] = (((locals[49] ^ 0x99fa0cf4) & 0xfeedf73f ^ locals[47] & 0x45135acb) & locals[33] ^
                     ((locals[25] ^ 0x99fa0cf5) & 0xfeedf73f ^ locals[47] & 0xbbfeadf4) & locals[35] ^
                     locals[47] & 0xa713f224 ^ locals[32] ^ 0x21fe6dd8) & locals[71] ^
                    ((locals[28] & 0xfeedf73f ^ 0x7ae8acdb) & locals[35] ^ locals[28] & 0x1ced5fd0 ^ 0xe617b3e7) &
                    locals[33] ^ (locals[28] & 0xe200a8ef ^ 0xbd0172e4) & locals[35] ^ locals[32] ^ 0x1e65e625;
locals[32] = (locals[35] & 0x67b7d3ff ^ locals[33] ^ 0xfb40c824) & locals[29];
dst[0x1f] = ((locals[47] & 0x67b7d3ff ^ 0x6706d3c0) & locals[35] ^
                     ((locals[49] ^ 0x6706d3c0) & 0xffdfffe0 ^ locals[47] & 0x98682c1f) & locals[33] ^
                     locals[47] & 0x49f37c4 ^ locals[32] ^ 0x7da957ff) & locals[71] ^
                    ((locals[28] & 0xffdfffe0 ^ 0xfbf1c81b) & locals[35] ^ locals[28] & 0x6328e43b ^ 0x84f73bfc) &
                    locals[33] ^ (locals[28] & 0x9cf71bdb ^ 0x2afa418) & locals[35] ^ locals[32] ^ 0x6a57c73d;
locals[29] = (locals[35] & 0xfdfdff6f ^ 0x3e91b3c4) & locals[29];
dst[0x20] = (((locals[49] ^ 0x11280b) & 0x43736edf ^ locals[47] & 0xbe8e91b0) & locals[33] ^
                     (locals[25] ^ 0x11280a ^ locals[47] & 0xfdfdff6f) & locals[35] ^ locals[47] & 0x7de2dd1b ^ locals[29] ^
                     0xffce93b8) & locals[71] ^
                    ((locals[28] & 0x43736edf ^ 0xc37d64a0) & locals[35] ^ locals[28] & 0x801f2274 ^ 0x5968ce4f) &
                    locals[33] ^ (locals[28] & 0xc36c4cab ^ 0x65db3957) & locals[35] ^ locals[29] ^ 0x6fa144d4;
locals[50] = locals[100] ^ locals[38];
locals[32] = ~locals[100];
locals[49] = locals[67] & locals[32];
dst[0x21] = ((locals[13] ^ 0x11983688) & locals[100] ^ locals[49] ^
                     (locals[50] & 0xff7fdb7f ^ 0x29fda399) & locals[60] ^
                     (locals[100] & 0xff7fdb7f ^ 0x9a8731b3) & locals[38] ^ 0xf67a86be) & locals[2] ^
                    (locals[100] & 0x11983688 ^ (locals[100] & 0xff7fdb7f ^ 0xd68278e6) & locals[60] ^ 0x6f1dcbdd) &
                    locals[38] ^ (locals[13] ^ 0x88ff7beb) & locals[100] ^ 0x4d89219c;
dst[0x22] = (((locals[13] ^ 0xfd0d5bd5) & locals[100] ^ locals[49]) & 0xa7ffe5ff ^
                     (locals[50] & 0xdaf2beaf ^ 0x3b0ee196) & locals[60] ^
                     (locals[100] & 0xdaf2beaf ^ 0xe30efb13) & locals[38] ^ 0x79663b66) & locals[2] ^
                    (locals[100] & 0xa50d41d5 ^ (locals[100] & 0xdaf2beaf ^ 0xe1fc5f39) & locals[60] ^ 0x2ff7afae) &
                    locals[38] ^ (locals[38] & 0x7d0d5b50 ^ 0x9cf10469) & locals[67] & locals[32] ^ locals[100] & 0xf39cd51d ^
                    0x435c6204;
dst[0x23] = ((locals[13] ^ 0x4ef7ed37) & locals[100] ^ locals[49] ^
                     (locals[50] & 0xf7eff7d8 ^ 0xfcf05c61) & locals[60] ^
                     (locals[100] & 0xf7eff7d8 ^ 0xba17b939) & locals[38] ^ 0x9fe170fb) & locals[2] ^
                    ((locals[13] ^ 0x4ef7ed37) & locals[100] ^ (locals[100] & 0xf7eff7d8 ^ 0xb1fabb9) & locals[60] ^
                     0xfde856ed) & locals[38] ^ (locals[38] & 0x810086f ^ 0x30fa3d6) & locals[67] & locals[32] ^
                    locals[100] & 0x2cfecb21 ^ 0xee9f0353;
  }
}
