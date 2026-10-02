// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part12 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[86] = (~(locals[16] >>> 1) & locals[85] ^ ~(locals[56] >>> 1)) & 0x7fffffff;
locals[29] = (locals[69] ^ locals[64]) & locals[30];
locals[51] = (~locals[86] & locals[34] ^ ~locals[29] ^ locals[69] ^ locals[86] ^ locals[64]) & locals[36] ^
                 (locals[69] ^ locals[29] ^ locals[64]) & locals[34] ^ locals[69] ^ locals[30];
locals[55] = ((locals[3] & 0xbe9fb9bb ^ locals[23] & 0xf09012c4) & locals[115] ^
                  (locals[23] & 0xd7edbf12 ^ 0x261da992) & locals[98] ^
                  (~locals[23] & locals[55] ^ 0xd57f5e7e) & 0xbe9fb9bb ^ locals[54]) & locals[25] ^
                 ((locals[98] & 0x461dabd6 ^ 0xde8fbb3b) & locals[99] ^ locals[98] & 0xfc1bfbdf ^ locals[55] & 0xf09012c4
                  ^ 0x9419f936) & locals[115] ^
                 ((locals[2] & 0xff6effdf ^ locals[55] & 0xf09012c4) & locals[115] ^ locals[55] ^ locals[89] ^ locals[37] ^
                  0x6a60e7c1) & locals[23] ^ ((locals[98] ^ 0xf7edbf12) & locals[99] ^ 0xb51f183e) & 0xdfffffff ^
                 (locals[55] & 0xd7edbf12 ^ 0x62f0a7c4) & locals[98] ^ locals[55];
locals[2] = locals[55] ^ locals[27];
locals[3] = locals[2] & locals[28];
locals[102] = locals[55] & 0xbe9fb9bb;
locals[29] = ((locals[98] & 0xd9f2f74d ^ 0x697206a9) & locals[99] ^ (locals[27] ^ 0xbe9fb9bb) & locals[55] ^
                  locals[98] & 0xbf604cd ^ locals[3] ^ 0x6ee90e37) & locals[115] ^
                 ((locals[27] ^ 0xffffbfbb) & locals[55] ^ (locals[99] ^ 0xffffff1f) & 0xe1e4 ^ locals[3]) & locals[98] &
                 0x409e9f6 ^ locals[102];
locals[54] = ~locals[30];
locals[85] = ((locals[54] ^ locals[34]) & locals[36] ^ ~((locals[86] ^ locals[30]) & locals[34]) ^ locals[86]) & locals[69] ^
                 (locals[54] & locals[86] ^ (locals[86] ^ locals[30]) & locals[36] ^ locals[30]) & locals[34] ^
                 (~((~locals[69] ^ locals[36] ^ locals[34]) & locals[30]) ^ locals[69] ^ locals[36] ^ locals[34]) & locals[64] ^
                 (locals[54] ^ locals[36]) & locals[86] ^ locals[30];
locals[89] = locals[98] & 0xddfb5eff ^ locals[102];
locals[37] = ~(((locals[89] ^ 0x697206a9) & locals[99] ^ (locals[27] ^ 0x409a9b2) & locals[55] ^
                    (locals[55] & 0xbe0eb99b ^ 0xffeed1b) & locals[98] ^ locals[3] ^ 0x9116f1c8) & locals[115]) ^
                 (~locals[27] & locals[28] ^ locals[99] & 0xd7edff56 ^ locals[27] ^ 0x2a80a181) & locals[55] & 0xbe9fb9bb ^
                 ((locals[99] & 0x9c9b18bb ^ 0xb0901080) & locals[55] ^ 0x409e9f6) & locals[98];
locals[3] = (locals[86] ^ locals[36]) & locals[34];
locals[98] = ((locals[55] & 0xbe0eb99b ^ 0xf499fb32) & locals[98] ^ (locals[27] ^ 0xba961009) & locals[55] ^
                  (locals[89] ^ 0xd7edbf12) & locals[99] ^ 0x951f183e) & locals[115] ^
                 ((locals[115] ^ ~locals[102]) & locals[27] ^ (locals[115] ^ 0x41604644) & locals[55]) & locals[28] ^
                 (~(locals[55] & 0xbe9ff9ff) & 0xd7edbf12 ^ locals[98] & ~locals[102] & 0xddfb5eff) & locals[99] ^
                 (locals[27] & 0x41604644 ^ 0x2a80a181) & locals[55] ^ (locals[55] & 0xb499b932 ^ 0xf09012c4) & locals[98]
                 ^ 0x951f183e;
locals[34] = (locals[54] & locals[64] ^ locals[3] ^ locals[86] ^ locals[30] ^ locals[36]) & locals[69] ^
                 (~locals[3] ^ locals[86] ^ locals[36]) & locals[30] ^ locals[36] ^ locals[34];
locals[36] = ~(locals[85] & 0xc0000000) ^ locals[51] & 0xc0000000;
locals[3] = (locals[34] ^ locals[51]) >>> 2;
locals[64] = ~(~locals[85] & locals[51] & 0xc0000000);
locals[115] = ~(locals[51] >>> 2) & locals[34] >>> 2 ^ locals[85] >>> 2 & ~locals[3] ^ 0xc0000000;
locals[99] = ~(locals[34] >>> 2) & locals[51] >>> 2;
locals[69] = (~locals[85] ^ locals[51]) & locals[34] & 0xc0000000 ^ 0x3fffffff;
locals[34] = (locals[115] ^ locals[36]) & locals[64];
locals[51] = ~locals[99];
locals[89] = ((~locals[3] ^ locals[36]) & locals[115] ^ locals[51] & locals[3] ^ locals[34]) & locals[69] ^
                 (~(locals[51] & locals[115]) ^ locals[99]) & locals[3] ^ ~(~locals[115] & locals[36]) & locals[64] ^ locals[115];
locals[30] = (locals[51] ^ locals[115]) & locals[3];
locals[30] = (locals[30] ^ locals[64] ^ locals[36]) & locals[69] ^ (locals[30] ^ locals[36]) & locals[64] ^ locals[115];
locals[64] = (~locals[36] & locals[64] ^ locals[99] & locals[3]) & locals[115] ^
                 ~(((locals[3] ^ locals[36]) & locals[115] ^ ~locals[34] ^ locals[51] & locals[3] ^ locals[36]) & locals[69]) ^ locals[64];
locals[34] = ~(locals[30] & locals[89] & 0xf0000000) ^ locals[64] & 0xf0000000;
locals[36] = locals[30] >>> 4;
locals[85] = ~(~(locals[64] >>> 4) & locals[89] >>> 4) & locals[36] ^ (locals[89] & locals[64]) >>> 4;
locals[69] = ~((locals[30] ^ locals[64]) >>> 4) & 0xfffffff;
locals[30] = (~(~locals[64] & locals[89]) & locals[30] ^ locals[64] & locals[89]) & 0xf0000000 ^ 0xfffffff;
locals[51] = (locals[64] ^ locals[89]) & 0xf0000000 ^ 0xfffffff;
locals[89] = ~(~locals[36] & locals[64] >>> 4) & locals[89] >>> 4 ^ locals[36] ^ 0xf0000000;
locals[36] = (~((locals[69] ^ locals[30] ^ locals[51] ^ locals[89]) & locals[85]) ^ locals[69] ^ locals[30] ^ locals[89]) & locals[34] ^
                 locals[85] & locals[51] ^ locals[89];
locals[3] = ~locals[69];
locals[64] = ~(((~locals[30] ^ locals[51]) & locals[89] ^ (locals[69] ^ locals[89]) & locals[85] ^ locals[69] ^ locals[30]) & locals[34])
                 ^ (locals[3] & locals[85] ^ locals[69] ^ locals[51]) & locals[89] ^ locals[85];
locals[89] = ((locals[3] ^ locals[30] ^ locals[51] ^ locals[89]) & locals[85] ^ locals[69] ^ locals[51]) & locals[34] ^
                 (locals[3] ^ locals[51]) & locals[85] ^ locals[69] ^ locals[51] ^ locals[89];
locals[69] = locals[36] >>> 8;
locals[30] = ~(~(locals[89] >>> 8) & locals[69]) & locals[64] >>> 8 ^ locals[69];
locals[99] = ~((locals[64] ^ locals[36]) & locals[89] & 0xff000000) ^ locals[64] & 0xff000000;
locals[51] = ~(~locals[89] & locals[64] & locals[36] & 0xff000000);
locals[85] = ~(locals[89] & 0xff000000) ^ locals[36] & 0xff000000;
locals[69] = ~(locals[64] >>> 8) & locals[69] ^ locals[89] >>> 8;
locals[34] = (locals[89] ^ locals[36]) >>> 8;
locals[3] = ~locals[34];
locals[36] = (locals[3] ^ locals[30]) & locals[69];
locals[36] = (~locals[36] ^ locals[34] ^ locals[85] ^ locals[30]) & locals[51] ^
                 (locals[36] ^ locals[34] ^ locals[85] ^ locals[30]) & locals[99] ^ locals[34];
locals[89] = (~((~locals[69] ^ locals[85]) & locals[34]) ^ locals[69] ^ locals[85]) & locals[99] ^
                 ((locals[34] ^ locals[99]) & locals[69] ^ locals[34] ^ locals[99]) & locals[30] ^
                 ~((locals[34] ^ locals[99]) & locals[85]) & locals[51] ^ locals[34];
locals[34] = (~((locals[3] ^ locals[99]) & locals[69]) ^ locals[34] ^ locals[99]) & locals[30] ^
                 ((locals[69] ^ locals[85]) & locals[34] ^ locals[69]) & locals[99] ^
                 ((locals[3] ^ locals[99]) & locals[85] ^ locals[34] ^ locals[99]) & locals[51] ^ locals[3] & locals[69] ^ locals[34];
locals[69] = ~locals[89] & locals[36] & 0xffff0000;
locals[99] = ~((locals[34] ^ locals[36]) >>> 0x10) & 0xffff;
locals[3] = ~(~locals[36] & locals[89] & 0xffff0000);
locals[99] = ~((~(locals[34] >>> 0x10 & ~(locals[89] >>> 0x10)) & locals[36] >>> 0x10 ^ locals[89] >>> 0x10 ^ locals[99]) &
                   (locals[89] & locals[36] ^ locals[34]) >>> 0x10) ^
                 ((~locals[34] & locals[36] ^ ~locals[89] & locals[34]) & 0xffff0000 ^ 0xffff) & (locals[3] ^ locals[69]) ^
                 locals[3] & locals[69] ^ locals[99];
locals[85] = ~(~locals[9] & locals[99] & locals[101]) & locals[26] ^ (locals[99] ^ locals[26]) & locals[9];
locals[89] = ~locals[99];
locals[69] = ~((locals[89] & locals[29] ^ locals[99]) & locals[98]) ^ locals[99];
locals[34] = ~(locals[89] & locals[70]) & locals[15] ^ locals[99];
locals[65] = (~((((locals[100] ^ locals[65] & 0xfddf4ff6 ^ 0x5c8e3a0c) & locals[1] ^ locals[100] & 0xb793a558) &
                     0xdeeefaaf ^ (locals[8] & 0xdeeefaaf ^ locals[65] & 0x7132053e) & locals[19] ^
                     (locals[100] & 0xdae4f28b ^ locals[18] & 0x7132053e ^ 0x12c8c8af) & locals[65] ^ 0x7133057e) &
                    locals[90]) ^ ((locals[100] & 0x5022002e ^ 0x2110003a) & locals[65] ^ 0xfddf4ff6) & locals[1] ^
                  (locals[20] ^ 0x30200426) & locals[65] & 0x7132053e) & (~locals[57] ^ locals[67]) & locals[99];
locals[36] = (~((~locals[15] & locals[88] ^ locals[15]) & locals[99]) ^ locals[15]) & locals[70] ^ locals[99];
locals[3] = ~((~(~locals[26] & locals[101]) ^ locals[26]) & locals[99]) & locals[9] ^ locals[26];
locals[30] = (~(~locals[98] & locals[29]) ^ locals[98]) & locals[99] & locals[37] ^ locals[98] ^ locals[29];
locals[70] = (~((~locals[70] & locals[88] ^ locals[70]) & locals[99]) ^ locals[70]) & locals[15] ^ locals[70];
locals[115] = ~((~((locals[31] ^ locals[17]) & locals[99]) ^ locals[31] ^ locals[17]) & locals[5]) ^ locals[31] & locals[17];
locals[89] = (~(locals[89] & locals[5]) ^ locals[17]) & locals[31] ^ (locals[89] ^ locals[17]) & locals[5] ^ locals[17];
locals[29] = ~((~(locals[99] & locals[37]) & locals[29] ^ locals[99]) & locals[98]) ^ locals[29];
locals[5] = (~(~locals[17] & locals[31]) ^ locals[17]) & locals[99] ^ locals[31] ^ locals[5];
locals[98] = (~((((locals[116] & 0x7e54fefb ^ 0x245cc02a) & locals[66] ^ (locals[32] ^ 0xff5fbed1) & 0xa4fec13e ^
                      locals[116] & 0xc6a2f97d) & locals[87] ^ (locals[116] & 0x8000000 ^ 0xa4fec13e) & locals[66] ^
                     (locals[32] & 0xdea23fc5 ^ 0xe45ed63b) & locals[116]) & (locals[14] ^ locals[68])) ^ ~locals[68] & locals[14]
            ^ locals[68]) & locals[99];
locals[51] = ~((locals[9] ^ locals[26]) & locals[101]) & locals[99] ^ locals[9] & locals[26];
locals[64] = locals[57] ^ locals[67];
locals[67] = ~(~(~locals[67] & locals[99]) & locals[57]) ^ locals[67];
locals[100] = locals[67] ^ locals[65];
locals[116] = locals[18] & 0x6dbf6f3f;
locals[26] = locals[65] & 0xf66ffcff;
locals[66] = locals[67] ^ locals[64];
locals[87] = locals[65] ^ locals[18];
dst[0] = ((locals[100] & 0xf66ffcff ^ locals[116] ^ 0xfbf5f7db) & locals[64] ^
                  (locals[26] ^ locals[116] ^ 0xfbf5f7db) & locals[67] ^ (locals[26] ^ 0x1697ddd0) & locals[18] ^ 0xb92f7e67) &
                 locals[19] ^ ((locals[87] & 0xf66ffcff ^ locals[66] & 0x6dbf6f3f ^ 0x1697ddd0) & locals[19] ^
                           (locals[66] & 0x6dbf6f3f ^ locals[26] ^ 0x1697ddd0) & locals[8]) & locals[90] ^
                 ((locals[67] & 0xf66ffcff ^ 0x76b2b9cb) & locals[65] ^ locals[67] & 0x1697ddd0 ^ locals[116] ^ 0xa4e02313)
                 & locals[64] ^ (locals[67] & 0x76b2b9cb ^ locals[18] & 0xf66ffcff ^ 0xb92f7e67) & locals[65] ^
                 (locals[116] ^ 0xa4e02313) & locals[67] ^ locals[18] & 0x1697ddd0 ^ 0xc790ab19;
locals[26] = locals[65] & 0x3bdddfdf;
locals[116] = locals[18] & 0xf7fbbdf0;
dst[1] = ((locals[100] & 0x3bdddfdf ^ locals[116] ^ 0xdeeefaaf) & locals[64] ^
                  (locals[116] ^ locals[26] ^ 0xdeeefaaf) & locals[67] ^ (locals[26] ^ 0xee3e32ac) & locals[18] ^ 0x2498ecc) &
                 locals[19] ^ ((locals[87] & 0x3bdddfdf ^ locals[66] & 0xf7fbbdf0 ^ 0xee3e32ac) & locals[19] ^
                           (locals[26] ^ locals[66] & 0xf7fbbdf0 ^ 0xee3e32ac) & locals[8]) & locals[90] ^
                 ((locals[67] & 0x3bdddfdf ^ 0xfcf6aa2c) & locals[65] ^ locals[67] & 0xee3e32ac ^ locals[116] ^ 0xe152d913
                 ) & locals[64] ^ ((locals[12] ^ 0x737b8bf2) & 0x3bdddfdf ^ locals[67] & 0xfcf6aa2c) & locals[65] ^
                 (locals[116] ^ 0xe152d913) & locals[67] ^ locals[18] & 0xee3e32ac ^ 0xf163ad26;
locals[26] = locals[65] & 0xefbbb36d;
locals[116] = locals[18] & 0x9f76ffff;
locals[66] = (locals[66] ^ 0x164a1ef) & 0x9f76ffff;
dst[2] = ((locals[100] & 0xefbbb36d ^ locals[116] ^ 0xfddf4ff6) & locals[64] ^
                  (locals[26] ^ locals[116] ^ 0xfddf4ff6) & locals[67] ^ (locals[26] ^ 0x164a1ef) & locals[18] ^ 0x5c90dd10) &
                 locals[19] ^ ((locals[87] & 0xefbbb36d ^ locals[66]) & locals[19] ^ (locals[66] ^ locals[26]) & locals[8]) & locals[90] ^
                 ((locals[67] & 0xefbbb36d ^ 0x8c76a28b) & locals[65] ^ (locals[67] & 0x164a1ef ^ locals[18]) & 0x9f76ffff
                                                              ^ 0x7fbd64ed) & locals[64] ^
                 (locals[18] & 0xefbbb36d ^ locals[67] & 0x8c76a28b ^ 0x5c90dd10) & locals[65] ^
                 (locals[116] ^ 0x7fbd64ed) & locals[67] ^ locals[18] & 0x164a1ef ^ 0xfc2a1d4;
locals[8] = locals[98] ^ locals[7];
dst[3] = ((locals[98] & 0x7bdde4ff ^ 0x8f191b20) & locals[4] ^ (locals[8] & 0x7bdde4ff ^ 0x8f191b20) & locals[105]
                 ) & locals[22] ^
                 ((locals[7] ^ 0xcf7bbbf0) & locals[98] & 0x7bdde4ff ^ locals[7] & 0xbf9d5f2f ^ 0xf8b665df) & locals[105]
                 ^ (locals[7] & 0x4b59a0f0 ^ 0xf5a77ff9) & locals[98] ^ locals[7] & 0x4648bad6 ^ 0x48e0f769;
dst[4] = ((locals[8] & 0xbeeffff8 ^ 0x5eb066de) & locals[105] ^ (locals[98] & 0xbeeffff8 ^ 0x5eb066de) & locals[4]
                 ) & locals[22] ^
                 ((locals[7] ^ 0xfb9cd6bf) & locals[98] & 0xbeeffff8 ^ locals[7] & 0x5ad34f9e ^ 0x856ba966) & locals[105]
                 ^ (locals[7] & 0xba8cd6b8 ^ 0xdfd9ce0f) & locals[98] ^ locals[7] & 0xe03eb1d1 ^ 0xbf04bdc3;
dst[5] = ((locals[8] & 0xff7affb7 ^ 0x60568029) & locals[105] ^ (locals[98] & 0xff7affb7 ^ 0x60568029) & locals[4]
                 ) & locals[22] ^
                 ((locals[7] ^ 0x34626d07) & locals[98] & 0xff7affb7 ^ locals[7] & 0xab4e1299 ^ 0xcf1a93f6) & locals[105]
                 ^ (locals[7] & 0x34626d07 ^ 0x66d5134f) & locals[98] ^ locals[7] & 0x9dadedbe ^ 0x8255c554;
locals[7] = locals[115] ^ locals[53];
dst[6] = ((locals[89] & 0xf4eb3ffd ^ locals[115] & 0xbbbded12 ^ locals[53] & 0x4f56d2ef ^ 0xe2646c22) &
                     locals[103] ^ (locals[89] & 0xf4eb3ffd ^ locals[115] & 0xbbbded12 ^ 0xe2646c22) & locals[52]) & locals[71] ^
                 ((locals[7] & 0x4f56d2ef ^ 0x168f53df) & locals[5] ^ locals[7] & 0x4b14c2c6 ^ 0x493a86f8) & locals[89] ^
                 ((locals[53] & 0x4f56d2ef ^ 0x59d98130) & locals[5] ^ locals[53] & 0x4b14c2c6 ^ 0xbec37bed) & locals[115]
                 ^ locals[53] & 0xbced3fd3 ^ 0x51e22a86;
locals[8] = locals[115] & 0x61293c1 ^ locals[89] & 0xfffdeefe;
dst[7] = ((locals[53] & 0xf9ef7d3f ^ locals[8] ^ 0xb53a104d) & locals[103] ^ (locals[8] ^ 0xb53a104d) & locals[52]) &
                 locals[71] ^ ((locals[7] & 0xf9ef7d3f ^ 0x4ac7feb3) & locals[5] ^ locals[7] & 0x88427529 ^ 0xf5914d40) &
                 locals[89] ^
                 ((locals[53] & 0xf9ef7d3f ^ 0xb328838c) & locals[5] ^ locals[53] & 0x88427529 ^ 0x7befeeb6) & locals[115]
                 ^ locals[53] & 0x63cd6df ^ 0xd0df58dc;
locals[8] = locals[115] & 0x7148003d ^ locals[89] & 0x8ff7ffef;
dst[8] = ((locals[53] & 0xfebfffd2 ^ locals[8] ^ 0x2c87fff2) & locals[103] ^ (locals[8] ^ 0x2c87fff2) & locals[52]) &
                 locals[71] ^ ((locals[7] & 0xfebfffd2 ^ 0xa370001d) & locals[5] ^ locals[7] & 0x74af1812 ^ 0xd26cbb87) &
                 locals[89] ^
                 ((locals[53] & 0xfebfffd2 ^ 0x5dcfffcf) & locals[5] ^ locals[53] & 0x74af1812 ^ 0xcb38e7e8) & locals[115]
                 ^ locals[53] & 0x6dfb447d ^ 0x5ae3ab0b;
locals[89] = locals[51] ^ locals[85];
locals[7] = locals[3] & 0xf7bed53a ^ locals[85] & 0xfcf7bff;
locals[8] = locals[33] & 0xf7bed53a;
dst[9] = (((locals[89] ^ 0xfaf9aef5) & 0xfcf7bff ^ locals[8]) & locals[3] ^
                  (locals[33] & 0xf871aec5 ^ locals[7] ^ 0xd07f2e05) & locals[84] ^
                  (locals[85] & 0xfcf7bff ^ 0x22c7aa35) & locals[33] ^ 0xf1b6dd5b) & locals[63] ^
                 ((locals[51] & 0xfcf7bff ^ locals[8] ^ 0x22c7aa35) & locals[85] ^ (locals[8] ^ 0x27c1fb3f) & locals[51] ^
                  0x4ca880d0) & locals[3] ^ (locals[33] & 0xac92af5 ^ 0xf1b6dd5b) & locals[85] ^
                 (locals[7] ^ 0xd07f2e05) & locals[6] & locals[84] ^ locals[33] & 0x4ca880d0 ^ 0x97eb6e0b;
locals[7] = locals[3] & 0x9bfffff7 ^ locals[85] & 0xf6f8af3d;
locals[8] = locals[33] & 0x9bfffff7;
  }
}
