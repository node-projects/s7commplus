// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
dst[8] = ((locals[87] & 0x8ff7ffef ^ locals[74] ^ 0xfb58e7fd) & locals[29] ^
                  (locals[21] & 0x8ff7ffef ^ locals[74] ^ 0xa6971832) & locals[7] ^ locals[56] & 0xfebfffd2 ^ locals[2] ^
                  0x417cbb8f) & locals[13] ^
                 ((locals[7] & 0x8ff7ffef ^ 0x2960e7dd) & locals[48] ^ locals[22] & 0x8ff7ffef ^ 0x5d9b4468) & locals[29]
                 ^ (locals[48] & 0x74af1812 ^ locals[21] & 0x8ff7ffef ^ 0x5d9b4468) & locals[7] ^
                 (locals[7] & 0x8ff7ffef ^ 0x2c87fff2) & locals[54] & locals[10] ^ locals[48] & 0x9344bbaf ^ locals[2] ^
                 0x766454f9;
locals[87] = locals[48] & 0xfcf7bff;
locals[74] = (locals[54] ^ locals[34]) & locals[50];
dst[9] = ((locals[48] & 0xf7bed53a ^ locals[34] & 0xfcf7bff ^ 0xfd77ffcf) & locals[50] ^
                  (locals[48] & 0xf871aec5 ^ 0xf2b88430) & locals[10] ^ locals[48] & 0xdfb055fa ^ 0x21c9f35e) & locals[29]
                 ^ ((locals[10] & 0xf7bed53a ^ locals[29] & 0xfcf7bff) & locals[36] ^ (locals[87] ^ 0xd07f2e05) & locals[50] ^
                    locals[87] ^ 0xd07f2e05) & locals[75] ^
                 ((locals[87] ^ 0x27c1fb3f) & locals[34] ^ locals[48] & 0xac92af5 ^ 0xbb1655ea) & locals[50] ^
                 (locals[48] & 0x2d08d1ca ^ locals[74] & 0xf7bed53a ^ 0x9cd7aed5) & locals[10] ^ locals[48] & 0xfe79a6a4 ^
                 0x4794400e;
locals[87] = locals[48] & 0xf6f8af3d;
dst[10] = ((locals[34] & 0xf6f8af3d ^ locals[48] & 0x9bfffff7 ^ 0xef9fd0fb) & locals[50] ^
                   (locals[48] & 0x6d0750ca ^ 0x19677fc6) & locals[10] ^ locals[48] & 0x446acc8b ^ 0xbff59151) &
                  locals[29] ^ ((locals[10] & 0x9bfffff7 ^ locals[29] & 0xf6f8af3d) & locals[36] ^
                            (locals[87] ^ 0xb29263b6) & locals[50] ^ locals[87] ^ 0xb29263b6) & locals[75] ^
                  ((locals[87] ^ 0x296d9c41) & locals[34] ^ locals[48] & 0x74602f0c ^ 0x4c01ae2d) & locals[50] ^
                  (locals[74] & 0x9bfffff7 ^ locals[48] & 0x5d0db34d ^ 0x656c326c) & locals[10] ^ locals[48] & 0xfb9f5dda
                  ^ 0xbe725d50;
locals[87] = locals[48] & 0xfdffffe6;
locals[54] = locals[60] & 0xbbfeadf4;
locals[21] = (locals[45] ^ 0x99fa0cf4) & 0xfeedf73f;
dst[0xb] = ((locals[48] & 0x7f737edd ^ locals[34] & 0xfdffffe6 ^ 0xfaedafff) & locals[50] ^
                    (locals[48] & 0x828c813b ^ 0x7125019) & locals[10] ^ locals[48] & 0x729f22ae ^ 0x4d0e1cb1) &
                   locals[29] ^ ((locals[29] & 0xfdffffe6 ^ locals[10] & 0x7f737edd) & locals[36] ^
                             (locals[87] ^ 0x8f60dd48) & locals[50] ^ locals[87] ^ 0x8f60dd48) & locals[75] ^
                   ((locals[87] ^ 0xf013a395) & locals[34] ^ locals[48] & 0x859ed122 ^ 0x42fc40f2) & locals[50] ^
                   (locals[74] & 0x7f737edd ^ locals[48] & 0x758d72b7 ^ 0xb2efe367) & locals[10] ^ locals[48] & 0x3f913e1f
                   ^ 0xa7188bb0;
locals[87] = ((locals[45] ^ 0x6605f30b) & locals[60] ^ locals[45]) & 0xfeedf73f;
locals[50] = locals[45] & 0x59fe051b;
dst[0xc] = ((locals[35] & 0xbbfeadf4 ^ locals[21]) & locals[16] ^
                    (locals[66] & 0xfeedf73f ^ locals[54] ^ 0x59fe051b) & locals[35] ^ locals[87] ^ 0x21fe6dd8) & locals[44] ^
                   ((locals[66] & 0xbbfeadf4 ^ locals[21]) & locals[35] ^ locals[54] ^ locals[50] ^ 0x5f01da0b) & locals[16] ^
                   ((locals[54] ^ 0xa713f224) & locals[66] ^ locals[87] ^ 0x21fe6dd8) & locals[35] ^
                   (locals[50] ^ 0xbd0172e4) & locals[60] ^ locals[50] ^ 0x1e65e625;
locals[36] = locals[60] & 0x67b7d3ff;
locals[50] = (locals[45] ^ 0x6706d3c0) & 0xffdfffe0;
locals[21] = ((locals[45] ^ 0x98f92c3f) & locals[60] ^ locals[45]) & 0xffdfffe0;
locals[74] = locals[45] & 0xfb40c824;
locals[87] = locals[45] & 0x3e91b3c4;
dst[0xd] = ((locals[35] & 0x67b7d3ff ^ locals[50]) & locals[16] ^
                    (locals[66] & 0xffdfffe0 ^ locals[36] ^ 0xfb40c824) & locals[35] ^ locals[21] ^ 0x7da957ff) & locals[44] ^
                   ((locals[66] & 0x67b7d3ff ^ locals[50]) & locals[35] ^ locals[74] ^ locals[36] ^ 0x9e58bfc3) & locals[16] ^
                   ((locals[36] ^ 0x49f37c4) & locals[66] ^ locals[21] ^ 0x7da957ff) & locals[35] ^
                   (locals[74] ^ 0x2afa418) & locals[60] ^ locals[74] ^ 0x6a57c73d;
locals[21] = locals[60] & 0xfdfdff6f;
locals[50] = ((locals[45] ^ 0xffeed7f4) & locals[60] ^ locals[45]) & 0x43736edf;
dst[0xe] = (((locals[35] ^ 0x11280b) & 0xfdfdff6f ^ locals[45] & 0x43736edf) & locals[16] ^
                    (locals[66] & 0x43736edf ^ locals[21] ^ 0x3e91b3c4) & locals[35] ^ locals[50] ^ 0xffce93b8) & locals[44] ^
                   (((locals[66] ^ 0x11280b) & 0xfdfdff6f ^ locals[45] & 0x43736edf) & locals[35] ^ locals[87] ^ locals[21] ^
                    0xa6b775fc) & locals[16] ^ ((locals[21] ^ 0x7de2dd1b) & locals[66] ^ locals[50] ^ 0xffce93b8) & locals[35]
                   ^ (locals[87] ^ 0x65db3957) & locals[60] ^ locals[87] ^ 0x6fa144d4;
locals[45] = locals[63] ^ locals[20];
locals[66] = locals[90] ^ locals[63];
locals[87] = locals[20] & 0xff7fdb7f;
dst[0xf] = (((locals[38] ^ 0x4c054955) & 0xff7fdb7f ^ locals[20] & 0x5d9d7fdd) & locals[63] ^
                    (locals[45] & 0x5d9d7fdd ^ 0x9a8731b3) & locals[90] ^ locals[20] & 0x8b1f073b ^
                    locals[19] & 0xff7fdb7f ^ 0x3e07cd0) & locals[92] ^
                   ((locals[66] & 0x5d9d7fdd ^ locals[87] ^ 0x7460dc44) & locals[38] ^ (locals[87] ^ 0x7460dc44) & locals[63]
                                                                         ^ locals[25] & 0x5d9d7fdd ^ locals[87] ^ 0x7460dc44) &
                   locals[68] ^
                   ((locals[90] & 0x5d9d7fdd ^ locals[87] ^ 0x29fda399) & locals[38] ^
                    (locals[90] ^ 0x11983688) & locals[20] & 0x5d9d7fdd ^ 0xf67a86be) & locals[63] ^
                   (locals[20] & 0xc71a4e6e ^ 0xf67a86be) & locals[90] ^ locals[20] & 0x88ff7beb ^ 0x4d89219c;
locals[87] = locals[20] & 0xdaf2beaf;
dst[0x10] = (((locals[38] ^ 0x2f2a42a) & 0xdaf2beaf ^ locals[20] & 0xa7ffe5ff) & locals[63] ^
                     (locals[45] & 0xa7ffe5ff ^ 0xe30efb13) & locals[90] ^ locals[20] & 0x4603bac6 ^
                     locals[19] & 0xdaf2beaf ^ 0xb59f6fdb) & locals[92] ^
                    ((locals[66] & 0xa7ffe5ff ^ locals[87] ^ 0x9cf10469) & locals[38] ^ (locals[87] ^ 0x9cf10469) & locals[63]
                                                                          ^ locals[25] & 0xa7ffe5ff ^ locals[87] ^ 0x9cf10469) &
                    locals[68] ^
                    ((locals[90] & 0xa7ffe5ff ^ locals[87] ^ 0x3b0ee196) & locals[38] ^
                     (locals[90] ^ 0xfd0d5bd5) & locals[20] & 0xa7ffe5ff ^ 0x79663b66) & locals[63] ^
                    (locals[20] & 0x44f11eec ^ 0x79663b66) & locals[90] ^ locals[20] & 0xf39cd51d ^ 0x435c6204;
locals[87] = locals[20] & 0xf7eff7d8;
dst[0x11] = (((locals[20] ^ 0xb10812c8) & 0xffffffb7 ^ locals[71] & 0x77eff7d8) & locals[63] ^
                     (locals[45] & 0xffffffb7 ^ 0xba17b939) & locals[90] ^ locals[20] & 0xf4e0540e ^
                     locals[19] & 0xf7eff7d8 ^ 0xd81e9f2f) & locals[92] ^
                    ((locals[66] & 0xffffffb7 ^ locals[87] ^ 0x30fa3d6) & locals[38] ^ (locals[87] ^ 0x30fa3d6) & locals[63] ^
                     locals[25] & 0xffffffb7 ^ locals[87] ^ 0x30fa3d6) & locals[68] ^
                    ((locals[90] & 0xffffffb7 ^ locals[87] ^ 0xfcf05c61) & locals[38] ^
                     (locals[90] ^ 0x4ef7ed37) & locals[20] & 0xffffffb7 ^ 0x9fe170fb) & locals[63] ^
                    (locals[20] & 0x45e8468e ^ 0x9fe170fb) & locals[90] ^ locals[20] & 0x2cfecb21 ^ 0xee9f0353;
dst[0x12] = ((locals[55] & 0x3b595ce5 ^ locals[78] & 0xd86eb7a ^ 0xe4afa616) & locals[3] ^
                     (locals[55] & 0xc06ea29a ^ 0x3ef51cb7) & locals[78] ^ locals[55] & 0x27a0414c) * 2 ^ 0xd10776c9;
dst[0x13] = ((locals[55] & 0xfe7b5516 ^ locals[78] & 0x5868bee ^ 0xb54b271) & locals[3] ^
                     (locals[55] & 0xe395baf9 ^ 0xf8e9e7af) & locals[78] ^ locals[55] & 0x1cca2889 ^ 0xfaecfc5) * 2;
dst[0x14] = ((locals[55] & 0xc63b5145 ^ locals[78] & 0x9802eba ^ 0xf065cd89) & locals[3] ^
                     (locals[55] & 0x31e688f3 ^ 0xd71fdd4c) & locals[78] ^ locals[55] & 0xd995b73e ^ 0x753001d) * 2;
locals[87] = locals[64] ^ locals[41];
dst[0x15] = ((locals[26] ^ 0xcf7bbbf0) & 0x7bdde4ff & locals[41] ^
                     (locals[87] & 0x8c739bb0 ^ 0xf4c4ffdf) & locals[52] ^ locals[64] ^ 0xf5a77ff9) & locals[58] ^
                    ((locals[64] ^ 0x36a8090) & locals[26] ^ 0xf8b665df) & locals[41] ^
                    ((locals[64] ^ 0x8f191b20) & locals[41] ^ ~locals[41] & locals[58] ^ locals[64] ^ 0x8f191b20) & locals[28] ^
                    (locals[52] ^ 0x3effdeb9) & locals[64] ^ 0x48e0f769;
dst[0x16] = (((locals[26] ^ 0xfb9cd6bf) & 0xbeeffff8 ^ locals[64]) & locals[41] ^
                     (locals[87] & 0xe39c1007 ^ 0xe05f9926) & locals[52] ^ locals[64] ^ 0xdfd9ce0f) & locals[58] ^
                    ((locals[52] ^ 0x5910c6bf) & locals[64] ^ (locals[64] ^ 0xbd2c76d9) & locals[26] ^ 0x856ba966) &
                    locals[41] ^ ((locals[64] ^ 0x5eb066de) & locals[41] ^ locals[64] ^ 0x5eb066de) & locals[28] ^
                    (locals[52] ^ 0xe3fd38f0) & locals[64] ^ 0xbf04bdc3;
dst[0x17] = (((locals[26] ^ 0x34626d07) & 0xff7affb7 ^ locals[64]) & locals[41] ^
                     (locals[87] & 0x10a76d4f ^ 0x9f2c7f9e) & locals[52] ^ 0x66d5134f) & locals[58] ^
                    ((locals[52] ^ 0x24c50048) & locals[64] ^ locals[26] & 0x70f1ed66 ^ 0xcf1a93f6) & locals[41] ^
                    (locals[41] & 0x60568029 ^ ~locals[41] & locals[58] ^ 0x60568029) & locals[28] ^
                    (locals[52] ^ 0x1226ff6f) & locals[64] ^ 0x8255c554;
locals[87] = locals[72] ^ locals[39] & 0xbbbded12;
locals[66] = locals[12] ^ locals[39];
dst[0x18] = ((locals[66] & 0x4f56d2ef ^ 0x168f53df) & locals[57] ^
                     (locals[39] ^ 0x4421029) & locals[12] & 0x4f56d2ef ^ locals[39] & 0x5d9b9119 ^ 0x5fb5d527) &
                    locals[72] ^ ((locals[12] & 0x4f56d2ef ^ locals[87] ^ 0xe2646c22) & locals[8] ^
                              (locals[87] ^ 0xad32becd) & locals[12]) & locals[40] ^
                    ((locals[57] ^ 0xfbbdefd6) & locals[39] & 0x4f56d2ef ^ 0xbced3fd3) & locals[12] ^
                    (locals[57] & 0x59d98130 ^ 0xbec37bed) & locals[39] ^ 0x51e22a86;
dst[0x19] = ((locals[12] & 0xf9ef7d3f ^ locals[39] & 0x61293c1 ^ 0xb53a104d) & locals[8] ^
                     (locals[39] & 0x61293c1 ^ 0x4cd56d72) & locals[12]) & locals[40] ^
                    ((locals[66] & 0xf9ef7d3f ^ 0x4ac7feb3) & locals[57] ^
                     (locals[39] ^ 0x71ad0816) & locals[12] & 0xf9ef7d3f ^ locals[39] & 0xc2858b9a ^ 0xbf56b3f3) &
                    locals[72] ^ ((locals[57] ^ 0x8e52f7e9) & locals[39] & 0xf9ef7d3f ^ 0x63cd6df) & locals[12] ^
                    (locals[57] & 0xb328838c ^ 0x7befeeb6) & locals[39] ^ 0xd0df58dc;
dst[0x1a] = ((locals[12] & 0xfebfffd2 ^ locals[72] ^ locals[39] & 0x7148003d ^ 0x2c87fff2) & locals[8] ^
                     (locals[72] ^ locals[39] & 0x7148003d ^ 0xd2380020) & locals[12]) & locals[40] ^
                    ((locals[66] & 0xfebfffd2 ^ 0xa370001d) & locals[57] ^
                     (locals[39] ^ 0x8b50e7ed) & locals[12] & 0xfebfffd2 ^ locals[39] & 0xd7df180f ^ 0x711cbb9a) &
                    locals[72] ^ ((locals[57] ^ 0x74af1812) & locals[39] & 0xfebfffd2 ^ 0x6dfb447d) & locals[12] ^
                    (locals[57] & 0x5dcfffcf ^ 0xcb38e7e8) & locals[39] ^ 0x5ae3ab0b;
locals[66] = locals[73] ^ locals[4];
locals[87] = ~locals[11] & locals[27];
dst[0x1b] = ((locals[11] & 0xf7bed53a ^ 0xfd77ffcf) & locals[73] ^
                     (locals[66] & 0xfcf7bff ^ 0x27c1fb3f) & locals[51] ^ locals[4] ^ locals[87] & 0xf7bed53a ^ 0x4ca880d0
                    ) & locals[9] ^
                    ((locals[51] & 0xfcf7bff ^ 0xf2b88430) & locals[4] ^ (locals[4] ^ 0xdfb055fa) & locals[11] ^
                     locals[87] & 0xfcf7bff ^ 0x2e0688a1) & locals[73] ^
                    ((locals[4] ^ 0xd07f2e05) & locals[11] ^ locals[4] ^ 0xd07f2e05) & locals[27] ^ 0x97eb6e0b;
dst[0x1c] = ((locals[11] & 0x9bfffff7 ^ 0xef9fd0fb) & locals[73] ^
                     (locals[66] & 0xf6f8af3d ^ 0x296d9c41) & locals[51] ^ locals[87] & 0x9bfffff7 ^ 0xd7fe51da) &
                    locals[9] ^ ((locals[51] & 0xf6f8af3d ^ 0x19677fc6) & locals[4] ^ locals[11] & 0x446acc8b ^
                             locals[87] & 0xf6f8af3d ^ 0x490d3e6c) & locals[73] ^
                    (locals[11] & 0xb29263b6 ^ 0xb29263b6) & locals[27] ^
                    (locals[51] & 0xdf95337c ^ 0xaef98c31) & locals[4] ^ 0xce03ee6;
dst[0x1d] = ((locals[11] & 0x7f737edd ^ 0xfaedafff) & locals[73] ^
                     (locals[66] & 0xfdffffe6 ^ 0xf013a395) & locals[51] ^ locals[87] & 0x7f737edd ^ 0x3d8f3e2f) &
                    locals[9] ^ ((locals[51] & 0xfdffffe6 ^ 0x7125019) & locals[4] ^ (locals[4] ^ 0x729f22ae) & locals[11] ^
                             locals[87] & 0xfdffffe6 ^ 0xb0f1e357) & locals[73] ^
                    ((locals[4] ^ 0x8f60dd48) & locals[11] ^ locals[4] ^ 0x8f60dd48) & locals[27] ^
                    (locals[51] & 0xdec5c73 ^ 0x7a7f2ef4) & locals[4] ^ 0x287856f8;
locals[87] = locals[32] ^ locals[43];
locals[66] = locals[23] ^ locals[5];
locals[41] = locals[5] & 0xbbfeadf4;
locals[40] = ~locals[23];
dst[0x1e] = (((locals[5] ^ 0x2316a9c0) & 0xbbfeadf4 ^ locals[23]) & locals[43] ^
                     ((locals[23] ^ 0x99fa0cf4) & 0xfeedf73f ^ locals[41]) & locals[32] ^
                     (locals[66] & 0xbbfeadf4 ^ locals[87] & 0xfeedf73f ^ 0x59fe051b) & locals[53] ^
                     (locals[41] ^ 0xe200a8ef) & locals[23] ^ 0x5f01da0b) & locals[1] ^
                    (locals[43] & 0xfeedf73f ^ locals[5] & 0x84055be4 ^ 0x21fe6dd8) & locals[32] ^
                    (locals[41] ^ locals[87] & 0xfeedf73f ^ 0x59fe051b) & locals[40] & locals[53] ^
                    (locals[43] & 0x3ffbf610 ^ 0x5f01da0b) & locals[5] ^ locals[43] & 0x86ed9ffc ^ 0x1e65e625;
locals[41] = locals[5] & 0x67b7d3ff;
dst[0x1f] = ((locals[5] ^ 0xb1003f) & 0x67b7d3ff & locals[43] ^ (locals[41] ^ 0x6706d3c0) & locals[32] ^
                     (locals[66] & 0x67b7d3ff ^ locals[87] & 0xffdfffe0 ^ 0xfb40c824) & locals[53] ^
                     (locals[41] ^ 0x9cf71bdb) & locals[23] ^ 0x9e58bfc3) & locals[1] ^
                    (locals[5] & 0x42e37fb ^ locals[43] & 0xffdfffe0 ^ 0x7da957ff) & locals[32] ^
                    (locals[41] ^ locals[87] & 0xffdfffe0 ^ 0xfb40c824) & locals[40] & locals[53] ^
                    (locals[43] & 0x6399e404 ^ 0x9e58bfc3) & locals[5] ^ locals[43] & 0x7936603b ^ 0x6a57c73d;
dst[0x20] = (((locals[5] ^ 0x11280b) & 0xfdfdff6f ^ locals[23]) & locals[32] ^
                     ((locals[5] ^ 0xffeed7f4) & 0xfdfdff6f ^ locals[23]) & locals[43] ^
                     (locals[66] & 0xfdfdff6f ^ locals[87] & 0x43736edf ^ 0x3e91b3c4) & locals[53] ^
                     (locals[5] & 0xfdfdff6f ^ 0xc36c4cab) & locals[23] ^ 0xa6b775fc) & locals[1] ^
                    (locals[43] & 0x43736edf ^ locals[5] & 0x800e0a7f ^ 0xffce93b8) & locals[32] ^
                    (locals[5] & 0xfdfdff6f ^ locals[87] & 0x43736edf ^ 0x3e91b3c4) & locals[40] & locals[53] ^
                    (locals[43] & 0x7df3f510 ^ 0xa6b775fc) & locals[5] ^ locals[43] & 0x822c4ea3 ^ 0x6fa144d4;
locals[87] = locals[37] ^ locals[24];
locals[43] = (~locals[37] ^ locals[24]) & locals[86] ^ ~locals[37] & locals[24];
dst[0x21] = ((locals[85] ^ 0x11983688) & locals[61] ^ locals[43] & 0xa2e2a4a2 ^ locals[85] ^ 0x6f1dcbdd) & locals[84]
                    ^ ((locals[85] ^ 0x7460dc44) & locals[87] ^ locals[85] ^ 0x7460dc44) & locals[86] ^
                    (locals[37] & (locals[85] ^ 0x7460dc44) ^ locals[85] ^ 0x7460dc44) & locals[24] ^
                    (locals[43] & 0xff7fdb7f ^ locals[85] ^ 0x88ff7beb) & locals[61] ^ locals[85] ^ 0x4d89219c;
dst[0x22] = ((locals[85] ^ 0xfd0d5bd5) & locals[61] ^ locals[43] & 0x7d0d5b50 ^ locals[85] ^ 0x2ff7afae) & locals[84]
                    ^ (locals[37] & (locals[85] ^ 0x9cf10469) ^ locals[85] ^ 0x9cf10469) & locals[24] ^
                    ((locals[85] ^ 0x9cf10469) & locals[87] ^ locals[85] ^ 0x9cf10469) & locals[86] ^
                    (locals[43] & 0xdaf2beaf ^ locals[85] ^ 0xf39cd51d) & locals[61] ^ 0x435c6204;
dst[0x23] = ((locals[85] ^ 0x4ef7ed37) & locals[61] ^ locals[43] & 0x810086f ^ 0xfde856ed) & locals[84] ^
                    (locals[37] & (locals[85] ^ 0x30fa3d6) ^ locals[85] ^ 0x30fa3d6) & locals[24] ^
                    ((locals[85] ^ 0x30fa3d6) & locals[87] ^ locals[85] ^ 0x30fa3d6) & locals[86] ^
                    (locals[43] & 0xf7eff7d8 ^ 0x2cfecb21) & locals[61] ^ 0xee9f0353;
  }
}
