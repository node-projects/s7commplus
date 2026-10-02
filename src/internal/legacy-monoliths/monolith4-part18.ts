// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part18 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[101] = (locals[16] & 0x1d61248f ^ locals[188] & 0x18e924af ^ 0x4080024) & locals[17];
locals[134] = ((~locals[53] & 0x1de924af ^ locals[23]) & locals[57] ^ (locals[23] ^ 0x4e12405) & locals[53] ^
                   locals[188] & 0xc60248e ^ locals[59] ^ locals[101]) & locals[56] ^
                  ((locals[188] ^ 0x7a6d25bb) & locals[17] ^ locals[188] & 0x42ed2e65 ^ 0xdd1edaaa) & locals[16] &
                  0xfaedafff ^ ((locals[57] ^ 0x3a0801fa) & locals[16] & 0xfaedafff ^ 0xc4e7ee05) & locals[53] ^
                  locals[55];
locals[65] = ~(locals[58] >>> 0x1f) ^ locals[86] >>> 0x1f;
locals[108] = ((locals[169] ^ ~locals[166]) & locals[84] ^ (locals[84] ^ ~locals[166]) & locals[21] ^
                   (locals[84] ^ locals[169]) & locals[108] ^ locals[166] ^ locals[169]) & locals[66] ^
                  (~locals[169] & locals[108] ^ locals[166] & locals[21]) & locals[84] ^ locals[108];
locals[21] = (((locals[163] & 0xddfb5eff ^ ~locals[108]) & locals[100] ^
                   (locals[100] ^ locals[163] & 0xff6effdf ^ 0x409a9b2) & locals[162] ^ locals[163] & 0xf1f056c4) &
                     0xbe9fb9bb ^ (locals[100] & 0xbe9fb9bb ^ 0xd7edff56) & locals[62] ^ locals[108] ^ 0xfd6d5ed7) &
                 locals[88] ^ ((locals[62] & 0xd7edff56 ^ locals[108]) & 0xbe9fb9bb ^ locals[163] & 0xf1f056c4 ^
                           0x6be0a781) & locals[100] ^
                 ((locals[163] & 0xbe0eb99b ^ 0x409a9b2) & locals[100] ^ locals[163] & 0xff6effdf ^ 0x409e9f6) &
                 locals[162] ^ locals[163] & 0xf09012c4 ^ locals[108] ^ 0x951f183e;
locals[133] = ~(locals[89] >>> 0x1f) & locals[58] >>> 0x1f & locals[133];
locals[86] = (~((locals[111] ^ locals[54]) & locals[133]) ^ (locals[133] ^ ~locals[111]) & locals[22] ^ locals[111]) & locals[167] ^
                 ((locals[167] ^ locals[133]) & locals[54] ^ locals[167] ^ locals[133]) & locals[65] ^
                 (locals[22] & locals[111] ^ locals[54]) & locals[133] ^ locals[22];
locals[169] = (~locals[133] & locals[167] ^ locals[111] & (~locals[167] ^ locals[133]) ^ locals[133]) & locals[22] ^
                  (~(locals[54] & (~locals[167] ^ locals[133])) ^ locals[167] ^ locals[133]) & locals[65] ^
                  ~((locals[54] ^ ~locals[111]) & locals[133]) & locals[167];
locals[58] = (locals[163] ^ 0x41600600) & locals[100] ^ locals[163] & 0xfa96f3ed;
locals[66] = ((locals[100] ^ 0x409a912) & 0x968db912 ^ locals[163] & 0xd76cbf12) & locals[162];
locals[166] = locals[58] & 0xfdfb5eff;
locals[84] = ((~(locals[163] & 0xdfffffff) & 0x697206a9 ^ locals[108] & 0xbe9fb9bb) & locals[100] ^
                  ((locals[100] ^ 0xa0) & 0x281200a9 ^ locals[163] & 0x69620689) & locals[162] ^ locals[163] & 0x60100280
                  ^ 0xfeedbf93) & locals[88] ^
                 ~((((~(locals[108] & 0xd7edff56) ^ locals[100] & 0xbe9ff9ff) & locals[88] ^
                     (locals[108] ^ locals[166] ^ 0xbd1f58ff) & 0xd7edff56) & 0xffffbfbb ^ locals[66]) & locals[62]) ^
                 ((locals[163] & 0x2c0b083b ^ locals[108] ^ 0x292a128) & 0xbe9fb9bb ^
                  (locals[163] & 0xbe0eb99b ^ 0xba961009) & locals[162]) & locals[100];
locals[100] = (((locals[108] ^ 0x41600600) & locals[88] ^ locals[108] ^ locals[166] ^ 0x42e0a700) & 0xd7edbf12 ^
                   locals[66]) & locals[62] ^ (locals[58] & 0xd5e91e12 ^ locals[66] ^ 0xbd1f18bb) & locals[88] ^
                  locals[100] & 0xbe9fb9bb;
locals[66] = locals[5] & 0x911e0834;
locals[162] = ~(locals[5] & 0xfdfb5eff) & locals[4];
locals[58] = locals[5] & 0x951d182e;
locals[54] = (locals[133] ^ locals[65]) & locals[54];
locals[133] = (locals[167] ^ locals[111] ^ locals[54] ^ locals[133] ^ locals[65]) & locals[22] ^
                  (locals[111] ^ locals[54] ^ locals[133] ^ locals[65]) & locals[167] ^ locals[133];
locals[65] = locals[5] & 0x517103e;
locals[54] = ((locals[164] & 0x9118128d ^ 0x9000022f) & locals[60] ^
                  (locals[133] & 0xd55ab2ab ^ locals[86]) & 0xeee7edf7 ^ locals[164] & 0xd55ab2ab ^ 0xebf9dd65) &
                 locals[165] ^ (~((~locals[133] ^ locals[86]) & locals[165] & 0xeee7edf7) ^ locals[60] & (~locals[133] ^ locals[86]) ^
                            locals[133] ^ locals[86]) & locals[169] ^
                 ((locals[133] ^ locals[164]) & 0xd442b2ab ^ locals[86] ^ 0x85162217) & locals[60] ^ locals[164] & 0xd442b2ab
                 ^ locals[86] ^ 0x85162217;
locals[86] = ~locals[169] & locals[86];
locals[166] = ((locals[169] & 0x9118128d ^ locals[164] & 0x5442b22a ^ locals[60] & 0x900012ab ^ 0xc00030a1) &
                   locals[165] ^ (locals[169] ^ locals[164] & 0xc442a0a3 ^ 0x9442920b) & locals[60] ^
                   (locals[86] ^ locals[164] ^ 0x504090a8) & 0xd442b2ab) & locals[133] ^
                  ((locals[164] & 0xefffedf3 ^ locals[169] ^ locals[86]) & 0x9118128d ^
                   (locals[164] ^ 0x5b182ada) & locals[60] ^ 0x7ff7edfe) & locals[165] ^
                  (locals[164] & 0x3aa55f5c ^ locals[169] ^ locals[86] ^ 0x31f1f51c) & locals[60];
locals[60] = (((locals[164] & 0xd442b2af ^ locals[169]) & 0x7fffff7a ^ locals[60] & 0x900012ab ^ 0xc00030a1) &
                  locals[165] ^ (locals[164] & 0xc442a0a3 ^ 0x9442920b) & locals[60] ^
                  (locals[86] ^ locals[164] ^ 0xafbf6f57) & 0xd442b2ab) & locals[133] ^
                 ((locals[164] & 0x2bbd4d50 ^ locals[169] ^ locals[86]) & 0x7fffff7a ^
                  (locals[164] & 0x6ee7ed72 ^ 0xdffcd60) & locals[60] ^ 0x88e9ffd5) & locals[165] ^ locals[60];
locals[163] = locals[9] & 0xa6e7e5f7 ^ locals[8] & 0xcae2aca7;
locals[23] = locals[23] ^ locals[55];
locals[23] = ((locals[53] & 0xd90ecaaa ^ locals[23] ^ 0xe216db50) & locals[57] ^ (locals[23] ^ 0xfb1edbfa) & locals[53] ^
                  locals[188] & 0xf117db41 ^ locals[59] ^ locals[101] ^ 0xe216db50) & locals[56] ^
                 (~(locals[188] & 0xc597d001) & locals[16] & 0xfeefefff ^ (locals[23] ^ 0x3b1811fa) & locals[57] ^
                  locals[188] & 0xbd72ffce ^ locals[72] ^ 0x3ff935ff) & locals[53] ^
                 ((locals[188] & 0x79a5030 ^ 0x871ada74) & locals[16] ^ (locals[188] ^ 0xff7fffff) & 0x869ada74) &
                 locals[17] ^ ~(locals[188] & 0x9dfbf4ff) & locals[16] & 0xe606cb50 ^ locals[188] & 0x1d61249f ^
                 0x1de924af;
locals[55] = locals[9] & 0x4c856dd5 ^ locals[8] & 0xee67c977;
locals[22] = locals[15] & 0x7f737edd ^ locals[14] & 0x82048110;
locals[59] = locals[22] ^ 0x8f60dd48;
locals[57] = locals[8] & 0xe6e7e5d0 ^ locals[9] & 0xeee7edb7;
locals[86] = ~(locals[14] & 0xfdf7ffcf) & locals[13];
locals[133] = locals[14] & 0x60065040 ^ locals[15] & 0x9bfffff7;
locals[164] = locals[133] ^ 0xb29263b6;
locals[167] = locals[15] & 0xf7bed53a ^ locals[14] & 0xe0108a40;
locals[165] = locals[167] ^ 0xd07f2e05;
locals[56] = locals[20] & 0x2110603a;
locals[53] = locals[18] & 0x7022043e;
locals[188] = (locals[56] ^ locals[53] ^ 0x1697ddd0) & locals[179];
dst[0] = ((locals[19] & 0xa4c345f2 ^ locals[18] & 0x84c250a2 ^ 0x1102028) & locals[20] ^
                  (locals[18] & 0xa0c155d2 ^ 0x20c044e2) & locals[19] ^ locals[18] & 0x94830008 ^ 0x85827458) & locals[179]
                 ^ ((locals[18] & 0x5112642c ^ 0x15874dc0) & locals[19] ^ locals[18] & 0x47b498ac ^ 0xa05010c2) & locals[20]
                 ^ ((locals[179] & 0xa4c355f2 ^ locals[56] ^ locals[53] ^ 0x1697ddd0) & locals[168] ^ locals[188] ^ locals[56] ^
                    locals[53] ^ 0x1697ddd0) & locals[178] ^ (locals[188] ^ locals[56] ^ locals[53] ^ 0x1697ddd0) & locals[168] ^
                 (locals[18] & 0x5295d5ec ^ 0x1280ccc0) & locals[19] ^ locals[18] & 0x47818110 ^ 0xd782ae09;
dst[1] = ((locals[19] & 0xb5d345d2 ^ locals[18] & 0x96c2f08a ^ 0x21100070) & locals[20] ^
                  ((locals[18] ^ 0x32c0c4c2) & locals[19] ^ 0x3150a4da) & 0xb3d1f5da ^ locals[18] & 0x8681a500) &
                 locals[179] ^ ((locals[18] & 0x904035c6 ^ 0x6d0e02b4) & locals[19] ^ locals[18] & 0xff7e2232 ^ 0x8100507a
                 ) & locals[20] ^
                 ((locals[179] & 0xb7d3f5da ^ locals[176] ^ locals[79] ^ 0xee3e32ac) & locals[168] ^ locals[80] ^ locals[176] ^
                  locals[79] ^ 0xee3e32ac) & locals[178] ^ (locals[80] ^ locals[176] ^ locals[79] ^ 0xee3e32ac) & locals[168] ^
                 (locals[18] & 0xeb243394 ^ 0x222800a4) & locals[19] ^ locals[18] & 0xa7122412 ^ 0x9151ad0a;
dst[2] = ((locals[19] & 0x35120560 ^ locals[18] & 0x16029020 ^ 0x80405092) & locals[20] ^
                  (locals[18] & 0x33109540 ^ 0x32008460) & locals[19] ^ locals[18] & 0x6008000 ^ 0xa7837138) & locals[179]
                 ^ ((locals[18] & 0xe04271fe ^ 0x805401f6) & locals[19] ^ locals[18] & 0x4006f03b ^ 0xa01030c2) &
                 locals[20] ^
                 ((locals[179] & 0x37129560 ^ locals[177] ^ locals[146] ^ 0x164a1ef) & locals[168] ^ locals[81] ^ locals[177] ^
                  locals[146] ^ 0x164a1ef) & locals[178] ^ (locals[81] ^ locals[177] ^ locals[146] ^ 0x164a1ef) & locals[168] ^
                 (locals[18] ^ 0x6080e7) & locals[19] & 0x4074a0e7 ^ locals[18] & 0x3120a43c ^ 0xee2a0fa;
dst[3] = ((locals[11] & 0x80ae410e ^ locals[10] & 0xa4ae0106 ^ 0xa40e0020) & locals[12] ^
                  (locals[31] & 0xdf73a5f1 ^ locals[30] ^ 0x2bb75a2e) & locals[63] ^
                  (locals[10] & 0xa4a6410e ^ 0xc400a) & locals[11] ^ (locals[30] ^ 0xf49c7fef) & locals[31] ^
                  locals[10] & 0x84a20104 ^ 0xa0468016) & locals[104] ^
                 ((locals[10] & 0x63dd2047 ^ locals[11] & 0x5b9de4ff ^ 0x9c2b1f81) & locals[12] ^
                  (locals[10] & 0x38d5c4bf ^ 0x111cc4ab) & locals[11] ^ (locals[30] ^ 0xf4c4ffdf) & locals[63] ^
                  locals[10] & 0x5a8024c5 ^ 0x613e0437) & locals[31] ^
                 ((locals[10] & 0xac261fa1 ^ 0x13b3a60) & locals[11] ^ locals[10] & 0xae1d1f80 ^ 0x99f8c51f) & locals[12]
                 ^ (locals[10] & 0x8c111b20 ^ 0x1181a20) & locals[11] ^ locals[10] & 0x8e001b00 ^ 0xccf9e569;
dst[4] = (((locals[10] ^ 0x10c02a) & locals[11] ^ locals[10] & 0xffaf3fc5) & 0x472c13e ^
                  (locals[10] & 0x4720106 ^ locals[11] & 0x32c13e ^ 0x4d2c038) & locals[12] ^
                  (locals[31] & 0xba9d3ec6 ^ locals[136] ^ 0x5ac2a7e0) & locals[63] ^ (locals[136] ^ 0x40d3591e) & locals[31]
                  ^ 0xa46c0100) & locals[104] ^
                 ((locals[11] & 0x9aaffff8 ^ locals[10] & 0xa6ef3940 ^ 0x19d83f) & locals[12] ^
                  (locals[10] & 0xbce7dfb8 ^ 0x100cdea8) & locals[11] ^ (locals[136] ^ 0xe05f9926) & locals[63] ^
                  locals[10] & 0x9ea23fc0 ^ 0x9bc9c139) & locals[31] ^
                 ((locals[10] & 0x4d38617 ^ 0x5833468a) & locals[11] ^ locals[10] & 0x46e12644 ^ 0xbf279fa6) & locals[12]
                 ^ (locals[10] ^ 0xf35fffeb) & locals[11] & 0x1cb0469e ^ locals[10] & 0x5ea026c4 ^ 0xfb14bbd3;
dst[5] = ((locals[11] & 0x809c8038 ^ locals[10] & 0xa4dc0000 ^ 0xa47cc116) & locals[12] ^
                  (locals[31] & 0x5ba67f8f ^ locals[26] ^ 0xc48a0011) & locals[63] ^
                  (locals[10] & 0xa4d48038 ^ 0x1c8028) & locals[11] ^ (locals[26] ^ 0xbb4e3e98) & locals[31] ^
                  locals[10] & 0x84800000 ^ 0x20f0412e) & locals[104] ^
                 ((locals[10] & 0xe77a3907 ^ locals[11] & 0xdb3affb7 ^ 0x3ccd1e89) & locals[12] ^
                  (locals[10] & 0xbc72dfb7 ^ 0x1118dea3) & locals[11] ^ (locals[26] ^ 0x9f2c7f9e) & locals[63] ^
                  locals[10] & 0xde223f85 ^ 0x1da3fac0) & locals[31] ^
                 ((locals[10] & 0xb4f5db1e ^ 0xc2b7a13d) & locals[11] ^ locals[10] & 0x51030203 ^ 0xbd523ff6) & locals[12]
                 ^ (locals[10] ^ 0x148029) & locals[11] & 0x20568029 ^ ~(locals[10] & 0x40020001) & 0xe2034555;
dst[6] = (((locals[1] & 0x100801d4 ^ locals[2]) & 0x900821dc ^ 0x44021208) & locals[3] ^
                  (locals[27] & 0x981ca112 ^ locals[25] ^ 0x726c4dfe) & locals[110] ^
                  (locals[1] & 0x90082118 ^ 0x900801d0) & locals[2] ^ (locals[25] ^ 0x7a78cd38) & locals[27] ^
                  locals[1] & 0x50e90ad4 ^ 0x7a74cd26) & locals[24] ^
                 ((locals[2] & 0x81080cc ^ locals[1] & 0x1480c6 ^ 0x44021200) & locals[3] ^
                  (locals[1] & 0x814800a ^ 0x81400c0) & locals[2] ^ (locals[25] ^ 0xea70ecec) & locals[110] ^
                  locals[1] & 0x40f18ac6 ^ 0xfa6c6df2) & locals[27] ^
                 ((locals[1] & 0xd45a93da ^ 0xe240e428) & locals[2] ^ locals[1] & 0x368d03d2 ^ 0x500a24d2) & locals[3] ^
                 (locals[1] ^ 0xddff991d) & locals[2] & 0xe2646ee2 ^ locals[1] & 0x85d49f2 ^ 0x338266a6;
dst[7] = ((locals[2] & 0x9818a0dc ^ locals[1] & 0x101c80d6 ^ 0x500a1412) & locals[3] ^
                  (locals[27] & 0x1081c0 ^ locals[106] ^ 0x2d26b093) & locals[110] ^
                  (locals[1] & 0x981ca01a ^ 0x981c00d0) & locals[2] ^ (locals[106] ^ 0xa526919b) & locals[27] ^
                  locals[1] & 0x50f98ad6 ^ 0xbd36b1d3) & locals[24] ^
                 ((locals[2] & 0x9808211c ^ locals[1] & 0x100c0116 ^ 0x40021400) & locals[3] ^
                  (locals[1] ^ 0xffffdff5) & locals[2] & 0x980c211a ^ (locals[106] ^ 0x2d363153) & locals[110] ^
                  locals[1] & 0x40e50a06 ^ 0x253e90df) & locals[27] ^
                 ((locals[1] & 0xc85236ca ^ 0xb1182445) & locals[2] ^ locals[1] & 0x358f1a85 ^ 0x441a82da) & locals[3] ^
                 (locals[1] ^ 0x9afded76) & locals[2] & 0xf53a12c9 ^ locals[1] & 0x98b61b44 ^ 0xf5fd48dd;
dst[8] = ((locals[2] & 0x8810a1cc ^ locals[1] & 0x1481c6 ^ 0x4412b6c0) & locals[3] ^
                  (locals[27] & 0x1008001c ^ locals[83] ^ 0xa4935e3c) & locals[110] ^
                  (locals[1] & 0x8814a10a ^ 0x881401c0) & locals[2] ^ (locals[83] ^ 0xb49f5e2e) & locals[27] ^
                  locals[1] & 0xf18ac6 ^ 0x349fffba) & locals[24] ^
                 ((locals[2] & 0x9818a1d0 ^ locals[1] & 0x101c81d2 ^ 0x44021600) & locals[3] ^
                  (locals[1] & 0x981ca112 ^ 0x981c01d0) & locals[2] ^ (locals[83] ^ 0xb49b5e20) & locals[110] ^
                  locals[1] & 0x98e98b12 ^ 0x2c9b5e7c) & locals[27] ^
                 ((locals[1] & 0x9c4ab7d2 ^ 0x280043f0) & locals[2] ^ locals[1] & 0x202292d2 ^ 0x181258) & locals[3] ^
                 (locals[1] ^ 0x8850bd0) & locals[2] & 0x2c87fff2 ^ locals[1] & 0x50efd1a2 ^ 0x7e60f52b;
dst[9] = ((locals[13] & 0x2080a74 ^ locals[14] & 0x60a5070 ^ 0x73ac0f2e) & locals[15] ^
                  (locals[23] & 0x60a5a74 ^ locals[167] ^ 0xd6757471) & locals[68] ^ locals[165] & locals[23] ^
                  locals[14] & 0x64001a04 ^ locals[86] & 0x60a5a74 ^ 0xd47ffc75) & locals[134] ^
                 ((locals[14] & 0x15365f4a ^ 0xa4db7b0f) & locals[13] ^ locals[14] & 0xa3214f7b ^ 0x580185eb) & locals[15]
                 ^ (locals[165] & locals[68] ^ locals[15] & 0xf7bed53a ^ locals[14] & 0xe0108a40 ^ 0xd07f2e05) & locals[23] ^
                 (locals[14] & 0xb0772e05 ^ 0x801a0a04) & locals[13] ^ locals[14] & 0x82777715 ^ 0x87824a0e;
dst[10] = ((locals[13] & 0x82088a34 ^ locals[14] & 0x86188030 ^ 0x1de52f97) & locals[15] ^
                   (locals[23] & 0x86188a34 ^ locals[133] ^ 0x348ae982) & locals[68] ^ locals[164] & locals[23] ^
                   locals[86] & 0x86188a34 ^ locals[14] & 0x66140a14 ^ 0x308af3c2) & locals[134] ^
                  ((locals[14] & 0xf973ff87 ^ 0xaa775635) & locals[13] ^ locals[14] & 0x6bfefe14 ^ 0xcf12753c) &
                  locals[15] ^ (locals[164] & locals[68] ^ locals[14] & 0x60065040 ^ locals[15] & 0x9bfffff7 ^ 0xb29263b6) &
                  locals[23] ^ (locals[14] & 0xd0166386 ^ 0x82124234) & locals[13] ^ locals[14] & 0xa080b944 ^
                  0x1c601e40;
dst[0xb] = ((~(locals[14] & 0x869edb76) & 0xfd7bf4e9 ^ locals[13] & 0x80088a64) & locals[15] ^
                    (locals[23] & 0x841ada64 ^ locals[22] ^ 0xb7a072c) & locals[68] ^
                    ~(locals[14] & 0xfff7ffdf) & locals[13] & 0x841ada64 ^ locals[23] & locals[59] ^ locals[14] & 0x8406c144 ^
                    0x8f62c55c) & locals[134] ^
                   (((locals[14] ^ 0xf69bf9e3) & locals[13] ^ locals[14] & 0xc4fce4e6) & 0xff77ffdd ^ 0x70ef1bb3) &
                   locals[15] ^ (locals[59] & locals[68] ^ locals[15] & 0x7f737edd ^ locals[14] & 0x82048110 ^ 0x8f60dd48) &
                   locals[23] ^ (locals[14] ^ 0xf69bfbe7) & locals[13] & 0x8f64dc58 ^ locals[14] & 0x66761e00 ^
                   0x251852f0;
dst[0xc] = ((locals[5] & 0xbb6eadd4 ^ locals[4] & 0xba9ea9b0 ^ 0x8a9f4) & locals[6] ^
                    (locals[21] & 0x93feedd9 ^ locals[66] ^ 0x84055be4) & locals[100] ^
                    (locals[5] & 0x99fa0cf4 ^ 0x93ecad10) & locals[4] ^ (locals[66] ^ 0x37e9b6fd) & locals[21] ^
                    locals[5] & 0x218e08f0 ^ 0x75e17fcb) & locals[84] ^
                   ((locals[4] & 0xbe8db13b ^ locals[5] & 0xfe6cf71f ^ 0x409e136) & locals[6] ^
                    (locals[5] & 0xdce9563f ^ 0xd6edb712) & locals[4] ^ (locals[66] ^ 0xa713f224) & locals[21] ^
                    locals[5] & 0xf485020e ^ 0x4b1e8ad9) & locals[100] ^
                   (((locals[4] ^ 0x409a112) & 0x968db112 ^ locals[5] & 0xd66cb712) & locals[6] ^ locals[5] & 0x45890a12 ^
                    locals[162] & 0xd6edb712 ^ 0xc40d3810) & locals[21] ^
                   ((locals[5] & 0x901e0830 ^ 0x189e011b) & locals[4] ^ (locals[5] ^ 0x80112) & 0xc868053b) & locals[6] ^
                   (locals[5] & 0x59ec043f ^ 0x51ec0512) & locals[4] ^ locals[5] & 0x55811020 ^ 0x5685e324;
dst[0xd] = ((locals[4] & 0x269791bb ^ locals[5] & 0x6726d3df ^ 0x401c1f6) & locals[6] ^
                    (locals[21] & 0x4fa5931f ^ locals[65] ^ 0x42e37fb) & locals[100] ^
                    (locals[5] & 0x45b352ff ^ 0x47a59312) & locals[4] ^ (locals[65] ^ 0x4b9ba4c9) & locals[21] ^
                    locals[5] & 0x658702fa ^ 0xfcf87c02) & locals[84] ^
                   ((locals[4] & 0xbe9fb9a0 ^ locals[5] & 0xff4effc0 ^ 0x409e9e0) & locals[6] ^
                    (locals[5] & 0xdddb5ee0 ^ 0xd7cdbf00) & locals[4] ^ (locals[65] ^ 0x49f37c4) & locals[21] ^
                    locals[5] & 0x60891ae0 ^ 0x1769b03f) & locals[100] ^
                   (((locals[4] ^ 0x409a900) & 0x968db900 ^ locals[5] & 0xd74cbf00) & locals[6] ^ locals[5] & 0x458c0a12 ^
                    locals[162] & 0xd7cdbf00 ^ 0x13e48712) & locals[21] ^
                   ((locals[5] & 0x417103a ^ 0xba008820) & locals[4] ^ (locals[5] ^ 0xc824) & 0xfa47d82c) & locals[6] ^
                   (locals[5] & 0xd9564808 ^ 0xd3408800) & locals[4] ^ locals[5] & 0xf01f1018 ^ 0x17073d;
dst[0xe] = ((locals[4] & 0xbc9db92b ^ locals[5] & 0xfd6cff4f ^ 0x409e966) & locals[6] ^
                    (locals[21] & 0xfdefbfa2 ^ locals[58] ^ 0x800e0a7f) & locals[100] ^
                    (locals[5] & 0xddf95e6f ^ 0xd5edbf02) & locals[4] ^ (locals[58] ^ 0x55e1f5b9) & locals[21] ^
                    locals[5] & 0x658d0a6a ^ 0xce5792bd) & locals[84] ^
                   ((locals[5] & 0x43626edf ^ locals[4] & 0x213289b ^ 0x168d6) & locals[6] ^
                    (locals[5] & 0x41734edf ^ 0x43612e12) & locals[4] ^ (locals[58] ^ 0x7de2dd1b) & locals[21] ^
                    locals[5] & 0x411202d0 ^ 0xbdaef579) & locals[100] ^
                   (((locals[4] ^ 0x12812) & 0x2012812 ^ locals[5] & 0x43602e12) & locals[6] ^
                    ~(locals[5] & 0xfdffdfff) & locals[4] & 0x43612e12 ^ locals[5] & 0xd40d1a12 ^ 0xc04c2802) & locals[21]
                   ^ ((locals[5] & 0x941d182a ^ 0x3e91b180) & locals[4] ^ (locals[5] ^ 0x401a1c4) & 0xaf05a3ec) &
                   locals[6] ^ (locals[5] & 0x1c8512e8 ^ 0x1681b300) & locals[4] ^ locals[5] & 0xa59b1ad6 ^ 0x4521e714;
dst[0xf] = ((locals[7] & 0x28080ae1 ^ locals[8] & 0x2e69eb60 ^ 0x2a0d6975) & locals[9] ^
                    (locals[166] & 0x2e69ebe1 ^ locals[55] ^ 0x7460dc44) & locals[60] ^
                    (locals[8] & 0x2e61e9e1 ^ 0xa0828e0) & locals[7] ^ (locals[55] ^ 0x5a0937a5) & locals[166] ^
                    locals[8] & 0x2e65cb75 ^ 0xeccb072e) & locals[54] ^
                   ((locals[8] & 0xe48565b2 ^ 0x70003855) & locals[7] ^ locals[8] & 0xf0027c52 ^ 0x8ee3f9e7) & locals[9] ^
                   ((locals[55] ^ 0x7460dc44) & locals[166] ^ locals[9] & 0x4c856dd5 ^ locals[8] & 0xee67c977 ^ 0x7460dc44
                   ) & locals[60] ^ (locals[8] ^ 0x40000844) & locals[7] & 0xc0070d47 ^ locals[8] & 0x7284b0a0 ^
                   0x3de9fddc;
dst[0x10] = ((locals[7] & 0x98001803 ^ locals[8] & 0x5ea23c02 ^ 0xc0a43495) & locals[9] ^
                     (locals[166] & 0xdea23c03 ^ locals[163] ^ 0x9cf10469) & locals[60] ^
                     (locals[8] ^ 0x4a002800) & locals[7] & 0xcea22c03 ^ (locals[163] ^ 0x4253386a) & locals[166] ^
                     locals[8] & 0x5aa23c86 ^ 0x7a7bf3ea) & locals[54] ^
                    ((locals[8] & 0x2ee7ed50 ^ 0x3a10207a) & locals[7] ^ locals[8] & 0x92b38cef ^ 0x6897cc16) & locals[9]
                    ^ ((locals[163] ^ 0x9cf10469) & locals[166] ^ locals[9] & 0xa6e7e5f7 ^ locals[8] & 0xcae2aca7 ^
                       0x9cf10469) & locals[60] ^ (locals[8] & 0xc038062 ^ 0x8100060) & locals[7] ^ locals[8] & 0xfc66e93f
                    ^ 0x5bbd666c;
dst[0x11] = ((locals[8] & 0x26ab676a ^ locals[7] & 0xa008026b ^ 0xc24ca015) & locals[9] ^
                     (locals[166] & 0xa6ab676b ^ locals[57] ^ 0x30fa3d6) & locals[60] ^
                     (locals[8] & 0xa6a36563 ^ 0x2082060) & locals[7] ^ (locals[57] ^ 0xa5a4c4bd) & locals[166] ^
                     locals[8] & 0xe2e5c758 ^ 0xffe578d7) & locals[54] ^
                    ((locals[8] & 0x4ee7ed77 ^ 0xe30822d5) & locals[7] ^ locals[8] & 0x63aac634 ^ 0x508ad72) & locals[9] ^
                    ((locals[57] ^ 0x30fa3d6) & locals[166] ^ locals[8] & 0xe6e7e5d0 ^ locals[9] & 0xeee7edb7 ^ 0x30fa3d6)
                    & locals[60] ^ (locals[8] & 0xa6e064d6 ^ 0x30820d4) & locals[7] ^ locals[8] & 0x8a470ee3 ^ 0xec968293;
  }
}
