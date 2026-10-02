// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[28] = src[0x13];
locals[26] = src[0x17];
locals[8] = src[5];
locals[1] = src[7];
locals[25] = src[3];
locals[51] = locals[28] & locals[26] ^ locals[8];
locals[52] = locals[51] << 10;
locals[2] = (locals[25] ^ locals[1]) & locals[52] ^ locals[1];
locals[3] = locals[2] << 0x12;
locals[29] = src[0xc];
locals[4] = locals[29] << 0x16 & ~(src[2] << 0x16);
locals[67] = src[9];
locals[27] = src[0x15];
locals[32] = ~(~(locals[67] << 0xe) & locals[27] << 0xe) ^ (src[4] & locals[67]) << 0xe;
locals[5] = ((locals[27] ^ locals[67]) & src[4] ^ locals[67]) << 0xe;
locals[23] = src[0xf];
locals[33] = locals[23] >>> 0x16;
locals[6] = ~(locals[8] >>> 0x16) & locals[33];
locals[7] = ~((locals[8] ^ locals[26]) << 10) & src[0x13] << 10 ^ locals[26] << 10;
locals[30] = src[8];
locals[31] = src[0xd];
locals[49] = ~(~(locals[30] >>> 0xe) & locals[31] >>> 0xe) ^ (src[3] & locals[30]) >>> 0xe;
locals[8] = (src[9] ^ locals[8]) & src[4] ^ locals[8];
locals[9] = locals[8] >>> 0x12;
locals[69] = src[1];
locals[10] = locals[69] << 0x1a;
locals[11] = (src[5] & locals[26]) << 10 ^ ~(locals[26] << 10) & src[0x13] << 10;
locals[80] = src[0xe];
locals[50] = ~((src[3] & locals[80]) >>> 2) ^ src[0] >>> 2;
locals[24] = src[2];
locals[34] = (locals[29] & locals[24]) << 0x16;
locals[81] = ((locals[24] ^ locals[69]) & locals[9] ^ locals[24]) >>> 6;
locals[12] = ~((locals[9] & locals[24]) >>> 6) ^ locals[69] >>> 6;
locals[13] = locals[10] & ~(src[8] << 0x1a);
locals[35] = src[8] << 0x1a ^ locals[13];
locals[68] = src[6];
locals[36] = (src[0x15] & src[9] ^ src[4]) << 0xe;
locals[37] = ((locals[1] & 0x7130051a ^ locals[68] & 0x5022002e ^ 0x10020508) & locals[10] ^ 0x2110003a) & locals[30];
locals[38] = ((locals[1] & 0x71120536 ^ 0x2110003a) & locals[68] ^ locals[1] & 0x30200426 ^ 0x200008) & locals[10];
locals[70] = locals[1] & 0xcb358311;
locals[100] = (locals[30] ^ 0x2208001) & locals[1] & 0x83308031;
locals[100] = ((((locals[30] & 0x5aa5b729 ^ locals[10] & 0x8ccd4ac0 ^ 0x47f8c9d1) & locals[1] ^
                     (locals[10] & 0x8cec4a88 ^ 0xe7b9ad52) & locals[30] ^ locals[10] & 0x804040c8 ^ 0x50200500) &
                    locals[68] ^ ((locals[10] & 0x88e542c8 ^ 0xbd5c2f9) & locals[30] ^ 0x2c8c8c1) & locals[1] ^
                    (locals[10] & 0x84810008 ^ 0x27918032) & locals[30]) & locals[13] ^ locals[38] ^ locals[37] ^ 0x7132053e) &
                  locals[35] ^ ((((locals[1] & 0x5aa5b729 ^ 0x6b55e7da) & locals[13] ^ locals[1] & 0x5aa5b729 ^ 0x6b55e7da
                                ) & locals[10] ^ 0xa15070da) & locals[30] ^
                            ((locals[70] ^ 0xd06045c8) & locals[13] ^ locals[70] ^ 0x29b5021a) & locals[10] ^ 0xfbf5f7db)
                  & locals[68] ^
                  ((locals[30] & 0xa310803a ^ locals[100] ^ 0x200008) & locals[13] ^ locals[30] & 0xa310803a ^ locals[100] ^
                   0x200008) & locals[10];
locals[14] = ((locals[50] ^ locals[9]) & src[2] ^ locals[50]) >>> 10;
locals[53] = ~(~(locals[50] >>> 10) & locals[8] >>> 0x1c) ^ (src[2] & locals[50]) >>> 10;
locals[39] = ~(locals[69] >>> 6) & locals[8] >>> 0x18 ^ (locals[69] & locals[24]) >>> 6;
locals[69] = src[7];
locals[40] = (src[4] ^ src[9]) & src[5] ^ src[9];
locals[41] = locals[40] >>> 0x12;
locals[24] = src[3];
locals[15] = ~((locals[24] ^ src[8]) >>> 0xe) & locals[31] >>> 0xe ^ locals[30] >>> 0xe;
locals[54] = ~(locals[24] << 0x12) & locals[51] << 0x1c ^ (locals[24] & locals[69]) << 0x12;
locals[42] = ((locals[24] ^ src[0xe]) & src[0] ^ src[0xe]) >>> 2;
locals[24] = src[6];
locals[93] = locals[69] & 0x30c84ce6;
locals[51] = src[9];
locals[82] = (((((locals[69] ^ 0x21100050) & 0xa15040f2 ^ locals[10] & 0xdcce4aa6) & locals[24] ^
                    (locals[10] & 0xf9d547d2 ^ 0x81103038) & src[7] ^ locals[10] & 0x94830500 ^ 0xa1102032) &
                      locals[13] ^ 0x2110003a) & src[8] ^
                  (((locals[69] ^ 0xa370f0fb) & locals[24] ^ locals[93] ^ 0x71120536) & locals[13] ^ 0x71120536) & locals[10]
                  ^ 0x7132053e) & locals[35] ^
                 ((~(src[7] & 0xa371f5fb) & ~locals[13] & locals[10] ^ 0xa15070da) & src[8] ^
                  ((locals[69] ^ 0xa370f0fb) & locals[13] ^ src[7] ^ 0x58850720) & locals[10] ^ 0xfbf5f7db) & locals[24] ^
                 (((locals[69] & 0x78c577ea ^ 0x35932532) & locals[13] ^ locals[69] & 0x78c577ea ^ 0x35932532) &
                     locals[10] ^ 0xa15070fa) & src[8] ^
                 ((locals[93] ^ 0x71120536) & locals[13] ^ locals[93] ^ 0x8ccd4ac0) & locals[10];
locals[83] = (locals[39] & 0x8402562b ^ 0x18a049ae) & src[0xb] ^
                 (locals[39] & 0xc102562b ^ 0x1ba069ee) & locals[51] ^ locals[39] & 0x100562b ^ 0x110048aa;
locals[55] = locals[51] & 0xa4fec13e;
locals[93] = (locals[51] ^ 0x111cdeab) & 0xdbbfffff;
locals[94] = (locals[39] & 0xc5021003 ^ 0x3a02946) & locals[51] ^ locals[39] & 0xc4021601 ^ 0x1aa029c4;
locals[71] = locals[39] & 0x8402402a ^ 0xa0412e;
locals[56] = ((src[0xb] & 0xbcf7dfbf ^ locals[93]) & src[10] ^
                  (locals[51] & 0xe7ff3947 ^ 0xdea23fc5) & src[0xb] ^ locals[55] ^ 0x1ba069ee) & locals[39];
locals[84] = ~locals[32];
locals[69] = src[0x11];
locals[24] = src[0x10];
locals[56] = ((((locals[39] ^ 0x11dc03a) & src[9] ^ (locals[39] ^ 0x11cc02a) & 0x111cdeab) & 0xdbbfffff ^
                   (locals[39] ^ 0x2055c03a) & src[0xb] & 0xbcf7dfbf) & src[10] ^
                  (~(locals[39] & 0x100402a) & 0x1ba069ee ^ src[10] & locals[83] ^ locals[94] & src[0xb] ^
                   src[9] & locals[71]) & locals[81] ^
                  ((locals[39] ^ 0x215d0002) & src[0xb] & 0xe7ff3947 ^ (locals[39] ^ 0x205cc03a) & 0xa4fec13e) &
                  src[9] ^ (src[0xb] & 0xdea23fc5 ^ 0x1ba069ee) & locals[39] ^ 0xdfa27fef) & locals[12] ^
                 (locals[56] ^ 0x1ba069ee) & locals[81] ^ locals[56];
locals[57] = locals[69] & 0xed17d0cb;
locals[43] = locals[23] & (locals[57] ^ 0xa960ae8e) ^ locals[69] & 0x391011ca;
locals[58] = ((((locals[57] ^ 0x538d0171) & locals[24] ^ locals[69] & 0xea8d80fb ^ 0x50050151) & locals[23] ^
                   (locals[69] & 0xc175be05 ^ 0xe60c8b70) & locals[24] ^ locals[69] & 0xc0e5ae05) & locals[84] ^
                  ((locals[43] ^ 0x64040104) & locals[24] ^ 0xf865afcf) & locals[36] ^ locals[32] & 0x22e12555 ^
                  0xe2048b50) & locals[5] ^ ((locals[43] ^ 0x9973fecb) & locals[24] ^ 0xfd77ffcf) & locals[36] ^
                 ~(locals[24] & 0xff7fffff) & locals[32] & 0xc4e7ee05;
locals[16] = locals[1] & locals[52] ^ locals[25];
locals[17] = locals[16] << 0x12;
locals[18] = (locals[31] & locals[30] ^ locals[25]) >>> 0xe;
locals[44] = ((((locals[10] & 0x71120536 ^ locals[30] & 0xfbf5f7db ^ 0xba278627) & locals[1] ^
                    (locals[10] & 0x5022002e ^ 0x184757ad) & locals[30] ^ ~(locals[10] & 0x2110003a) & 0xf17075fa) &
                     locals[68] ^ ((locals[30] & 0x7130051a ^ 0x30200426) & locals[1] ^
                               ~(locals[30] & 0x10020508) & 0x7132053e) & ~locals[10]) & locals[13] ^ locals[38] ^ locals[37]) &
                 locals[35] ^ (((locals[70] ^ 0xd06075c0) & locals[13] ^ locals[70] ^ 0x29b53212) & locals[68] ^ 0xfddf4ff6) &
                 locals[10] ^
                 (((locals[1] ^ 0x48655783) & ~locals[13] & locals[10] ^ 0xa55a78fe) & locals[68] & 0xfbf5f7db ^
                  0xa15070fa) & locals[30];
locals[38] = ((locals[69] & 0xef9fd0fb ^ locals[24] ^ 0x50050151) & locals[23] ^ src[0x11] & 0xc5f7fe05) &
                 0xfaedafff;
locals[43] = (src[0x11] & 0xf865afcf ^ 0x82088a74) & src[0x10];
locals[101] = locals[43] ^ locals[38];
locals[37] = ~((locals[101] ^ 0x1dfb74af) & locals[18]);
locals[24] = src[9];
locals[85] = (src[0x11] & 0xfd77ffcf ^ 0x861ada74) & src[0x10] ^
                 (src[0x10] & 0xfaedafff ^ locals[69] & 0xef9fd0fb ^ 0x51050151) & locals[23] ^
                 (locals[37] ^ locals[15]) & locals[49] ^ locals[37] & locals[15] ^ src[0x11] & 0xc4e7ee05 ^ 0x1de924af;
locals[70] = locals[24] & src[5] ^ src[4];
locals[19] = locals[70] >>> 0x12;
locals[20] = src[0xb] & 0xfcffdfbf ^ locals[24] ^ 0xf55fdebb;
locals[59] = ~locals[18] & locals[15];
locals[45] = ((locals[83] & locals[12] ^ locals[20] & 0x1ba069ee) & locals[81] ^ src[0xb] & 0xbcf7dfbf ^ locals[93]) &
                 src[10] ^ ((locals[94] & locals[12] ^ locals[24] & 0x3a02946 ^ 0x1aa029c4) & locals[81] ^
                            locals[51] & 0xe7ff3947 ^ 0xdea23fc5) & src[0xb] ^
                 (~(~(locals[81] & 0xc4021601) & locals[12]) ^ locals[81]) & locals[39] ^
                 ((locals[71] & locals[12] ^ 0xa0412e) & locals[81] ^ 0xa4fec13e) & src[9] ^ locals[12] ^ 0x1ba069ee;
locals[93] = ~(locals[59] & 0xfaedafff) & src[0x11];
locals[69] = src[0x14];
locals[51] = src[0x11];
locals[72] = (~locals[59] & src[0x10] & 0xfaedafff ^ ~locals[59] & 0x51050151 ^ locals[93] & 0xef9fd0fb) & locals[23]
                 ^ (~(locals[59] & 0xfbedafff) & 0x861ada74 ^ locals[93] & 0xfd77ffcf) & src[0x10] ^
                 ((locals[101] ^ 0xe716db50) & locals[18] ^ locals[43] ^ locals[38] ^ locals[15] ^ 0xe716db50) & locals[49] ^
                 ~(locals[59] & 0xfbfdbfff) & locals[51] & 0xc4e7ee05 ^ (locals[59] ^ 0xfaffffff) & 0xe716db50;
locals[60] = (locals[69] & 0x40948f6 ^ 0x409a912) & src[0x13];
locals[93] = src[0x12];
locals[86] = ~locals[7];
locals[73] = (((~(src[0x13] & 0xffffbfbb) ^ locals[69] & 0xfffeffdf) & locals[93] & 0x409e9f6 ^ locals[60]) &
                     locals[86] ^ locals[69] & 0x4094832 ^ 0x951f183e) & locals[11] ^
                 ~(locals[7] & 0x40948f6) & locals[69] & 0xddfb5eff;
locals[71] = src[2] << 0x16;
locals[37] = src[0xb];
locals[38] = src[9];
locals[43] = src[10];
locals[61] = (((locals[34] & 0x38550682 ^ 0x9ca21f85) & locals[37] ^
                   (locals[34] & 0x191d0682 ^ 0xdaa23fc5) & locals[38] ^ locals[34] & 0x111c0682 ^ 0x10001e81) &
                  locals[43] ^ ((locals[34] & 0x215d0002 ^ 0xc6a23945) & locals[38] ^
                            ~(locals[34] & 0x18000680) & 0xdea23fc5) & locals[37] ^
                  (locals[34] & 0x205c0002 ^ 0x84a20104) & locals[38] ^ locals[34] & 0x205d0600 ^ 0xc4021601) & locals[4];
locals[62] = ~((((locals[38] ^ 0xdfbee7fe) & locals[37] ^ locals[38] & 0xbcfec7be ^ 0x3a02946) & 0xe7ff3947 ^
                    (locals[38] & 0xc3bf3947 ^ locals[37] & 0xa4f71907 ^ 0xe5430802) & locals[43] ^ locals[61]) & locals[71])
                 ^ (~(locals[43] & 0xe55fd63b) ^ locals[37] & 0x10001e81) & locals[4] & 0xdea23fc5 ^
                 locals[37] & 0x111cdeab ^ locals[43] & 0xe45f9611;
locals[46] = (locals[23] ^ src[5]) >>> 0x16;
locals[83] = ~(locals[8] >>> 0x1c & locals[50] >>> 10) ^ src[2] >>> 10;
  }
}
