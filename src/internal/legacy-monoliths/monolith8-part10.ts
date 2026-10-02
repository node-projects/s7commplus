// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part10 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[64] = ((locals[77] & (locals[42] ^ locals[75]) ^ locals[42] ^ locals[75]) & locals[1] ^ locals[42] ^ locals[75]) & locals[44] ^
                 (~locals[42] & locals[77] ^ locals[42] ^ locals[5]) & locals[1] ^ locals[42] ^ locals[64];
locals[11] = (~locals[3] & locals[4] ^ locals[3]) & locals[2] ^ ~locals[3] & locals[4];
locals[62] = ~locals[13] & locals[6] ^ locals[13];
locals[17] = ~((~locals[24] & locals[80] & locals[13] ^ locals[62] & locals[53] ^ locals[24]) & locals[82]) ^
                 (locals[24] & locals[80] ^ locals[6]) & locals[13] ^ locals[24] ^ locals[6];
locals[23] = locals[5] & locals[23];
locals[50] = (((locals[41] ^ locals[23] ^ locals[50]) & locals[1] ^ locals[41] ^ locals[23] ^ locals[50]) & locals[49] ^
                  (~locals[5] & locals[1] ^ locals[5]) & locals[41] ^ locals[50]) & locals[77] ^ locals[41] ^ locals[23] ^ locals[50];
locals[75] = ((locals[22] ^ 0xffffffd0) & locals[19] ^ ~locals[22] & 0x2f) & locals[83] ^ (locals[93] ^ locals[22]) & 0x2f;
locals[77] = ~(~locals[78] & locals[14]) & locals[64] ^ locals[78];
locals[5] = ~locals[46];
locals[19] = ~locals[52];
locals[1] = locals[5] & locals[52];
locals[15] = (~(locals[5] & locals[50]) ^ locals[46]) & locals[30];
locals[23] = ~((~((locals[19] ^ locals[50]) & locals[46]) ^ locals[52] ^ locals[50]) & locals[30]);
locals[49] = ~locals[15];
locals[15] = (((~(locals[19] & locals[50]) ^ locals[52]) & locals[46] ^ locals[23] ^ locals[52] ^ locals[50]) & locals[16] ^
                  (~((~locals[1] ^ locals[46]) & locals[50]) ^ locals[1] ^ locals[46]) & locals[30] ^ (locals[1] ^ locals[46]) & locals[50] ^
                  locals[19] & locals[46]) & locals[68] ^
                 ((locals[49] ^ locals[5] & locals[50] ^ locals[46]) & locals[16] ^ ~locals[50] & locals[46] ^ locals[15]) & locals[52] ^
                 (~locals[30] ^ locals[16]) & locals[46] ^ locals[30];
locals[93] = (locals[93] & 0x2f ^ locals[22]) & locals[83] ^ locals[93];
locals[22] = locals[93] ^ 0x2f;
locals[19] = locals[19] & locals[68];
locals[19] = (~((~locals[16] ^ locals[50]) & locals[46]) ^ locals[16] ^ locals[50]) & locals[30] ^
                 ((locals[52] ^ locals[68] ^ locals[46]) & locals[50] ^ locals[52] ^ locals[46] ^ locals[19]) & locals[16] ^
                 (locals[52] ^ locals[46] ^ locals[19]) & locals[50] ^ locals[52] ^ locals[46] ^ locals[19];
locals[4] = ~locals[2] & locals[3] ^ locals[4];
locals[52] = ~((~((~(locals[52] & locals[46]) & locals[50] ^ locals[23] ^ locals[52]) & locals[68]) ^
                    (locals[49] ^ locals[50]) & locals[52]) & locals[16]) ^
                 ~((~(locals[5] & locals[30]) ^ locals[46]) & locals[52] & locals[68]) & locals[50];
locals[62] = locals[62] & locals[24];
locals[62] = ~(((~(locals[53] & locals[80]) ^ locals[6]) & locals[13] ^ locals[53] ^ locals[6] ^ locals[62]) & locals[82]) ^
                 locals[80] & locals[13] ^ locals[62];
locals[2] = ~(locals[51] * 2);
locals[13] = locals[11] * 2;
locals[30] = ~((locals[4] ^ locals[11]) >>> 0x1f) & 1;
locals[68] = (locals[4] & locals[11]) * 2 & locals[2] ^ ~locals[13] & locals[51] * 2;
locals[53] = locals[10] & 0xfddf4ff6;
locals[49] = (locals[8] ^ locals[53] ^ 0xa15175fa) & locals[9] ^ locals[8] & 0xb793a558;
locals[3] = (locals[53] ^ 0x7fbe8a55) & locals[9] ^ locals[10] & 0xc91d3b3c;
locals[5] = (locals[8] ^ 0xdeeefaaf) & locals[22];
locals[24] = (locals[8] & 0xdae4f28b ^ 0x12e8c8a7) & locals[10];
locals[83] = (((locals[93] ^ 0xfbf5f7f4) & 0xdeeefaaf ^ locals[8]) & locals[75] ^
                  (locals[49] ^ 0x5022002e) & 0xdeeefaaf ^ locals[5] ^ locals[24]) & locals[94] ^
                 ((locals[93] ^ 0x40a080b) & locals[8] ^ 0xfbf5f7db) & locals[75] ^ (locals[3] ^ 0xe7b1a036) & locals[8] ^
                 locals[22];
locals[1] = ~(locals[11] >>> 0x1f);
locals[95] = ~(locals[51] >>> 0x1f) & locals[11] >>> 0x1f ^ (locals[51] ^ locals[4]) >>> 0x1f;
locals[6] = (locals[10] & 0xf9d547d2 ^ locals[8] & 0xdae4f28b ^ 0xa15070da) & locals[9];
locals[16] = (locals[8] & 0xdeeefaaf ^ locals[53] ^ 0xa15070fa) & locals[9] ^
                 (locals[8] & 0xfbf5f7db ^ 0x32e8cce7) & locals[10];
locals[23] = (locals[8] ^ 0x32e0c4c3) & locals[10];
locals[1] = (~(locals[4] >>> 0x1f & locals[1]) & locals[51] >>> 0x1f ^ locals[1]) & 1;
locals[53] = ((~(locals[22] & 0xfbf5f7db) & 0xdeeefaaf ^ locals[8]) & locals[75] ^
                  (locals[49] ^ 0xafddffd1) & 0xdeeefaaf ^ locals[5] ^ locals[24]) & locals[94] ^
                 ((locals[93] ^ 0x968bad03) & locals[8] ^ locals[23] & 0xfbf5f7db ^ locals[6] ^ locals[22] ^ 0x753a0d3e) &
                 locals[75] ^ ((locals[53] ^ 0xa15070fa) & locals[9] ^ locals[10] & 0x32e8cce7) & ~locals[8] ^
                 (locals[8] & 0x9683a508 ^ locals[16] ^ 0x7132053e) & locals[22] ^ locals[8] & 0x8ecdfac1 ^ 0x7132053e;
locals[24] = locals[14] ^ locals[78];
locals[13] = ~(locals[13] & locals[2]) & locals[4] * 2 ^ locals[13];
locals[11] = (locals[51] ^ locals[4]) * 2 ^ 1;
locals[64] = ~((locals[14] ^ locals[64]) & locals[78]) ^ locals[64];
locals[5] = locals[24] * 2;
locals[2] = locals[77] * 2;
locals[78] = ~(locals[64] * 2 & ~locals[2]) & locals[5] ^ locals[2];
locals[5] = ~(locals[5] & ~locals[2]) & locals[64] * 2 ^ ~locals[5] & locals[2] ^ locals[5];
locals[96] = locals[84] ^ locals[62];
locals[4] = (locals[64] ^ locals[24]) << 1 ^ 1;
locals[26] = ~(~locals[84] & locals[62]) & locals[17] ^ locals[62];
locals[49] = ((locals[22] & 0x40a0824 ^ 0x21110550) & locals[75] ^ locals[22] & 0x21110550 ^ 0xdeeefaaf) & locals[94]
                 ^ ((locals[8] & 0x697452d3 ^ locals[23] ^ 0x7130051a) & 0xfbf5f7db ^ locals[6]) & locals[75] ^
                 ~((locals[8] & 0x697c5af7 ^ locals[16] ^ 0x7132053e) & locals[22]) ^ locals[8];
locals[22] = ~locals[24] ^ locals[77];
locals[82] = ~locals[24] & locals[76];
locals[50] = locals[22] & locals[76];
locals[51] = ~locals[50] ^ locals[24] ^ locals[77];
locals[6] = locals[51] & locals[64];
locals[16] = (~locals[52] ^ locals[15]) & locals[19] ^ locals[52];
locals[75] = (locals[8] & 0xc80c3a2c ^ locals[10] & 0xc91d0b34 ^ 0x81103038) & locals[9];
locals[80] = locals[8] & 0x5eaf8f05;
locals[93] = (locals[8] & 0xc9153318 ^ 0x80824) & locals[10];
locals[94] = ((locals[83] & 0xc91d3b3c ^ locals[80] ^ 0x36e2c4c3) & locals[49] ^
                  (locals[83] & 0x5eaf8f05 ^ 0x5bb49631) & locals[8] ^ locals[83] & 0x36e2c4c3 ^ locals[93] ^ locals[75] ^
                  0x41180918) & locals[53] ^
                 (~(locals[8] & 0x5c8f0f04) & locals[10] & 0xfddf4ff6 ^ ~(locals[8] & 0xdeefffaf) & 0xa15070fa) &
                 locals[9] ^ (locals[8] & 0xb3f8fcdf ^ 0x32e8cce7) & locals[10] ^ ~locals[80] & locals[49] & locals[83] ^
                 locals[8] & 0x8e8daa09 ^ 0x8ecdfac1;
locals[2] = ~locals[5] ^ locals[78];
locals[14] = ~(locals[18] & locals[2]);
locals[2] = (locals[12] & locals[2] ^ locals[14] ^ locals[5] ^ locals[78]) & locals[92] ^ (locals[18] ^ locals[4] ^ locals[78]) & locals[5] ^
                (locals[14] ^ locals[5] ^ locals[78]) & locals[12] ^ (~locals[18] ^ locals[4]) & locals[78] ^ locals[4];
locals[14] = (~locals[7] ^ locals[36]) & locals[24];
locals[14] = (((~locals[7] ^ locals[36]) & locals[77] ^ ~locals[14] ^ locals[7] ^ locals[36]) & locals[64] ^ locals[14]) & locals[76] ^
                 ~((locals[22] & locals[64] ^ locals[24]) & locals[7]) & locals[36] ^ locals[7];
locals[23] = locals[49] & locals[83];
locals[22] = (((locals[10] ^ 0xef77f3fb) & 0x30c84ce6 ^ locals[8] & 0x12e8c8a7) & locals[9] ^
                  (~(locals[8] & 0xfff7f7db) & locals[10] ^ locals[83]) & 0x32e8cce7 ^
                  (~locals[83] & 0x32e8cce7 ^ locals[8]) & locals[49] ^ (locals[83] ^ 0xc9353339) & locals[8] ^ 0xf935373e) &
         locals[53] ^ (locals[23] ^ locals[3] ^ 0xe7b1a036) & locals[8];
locals[17] = (~(~locals[62] & locals[17]) ^ locals[62]) & locals[84] ^ locals[62] & locals[17];
locals[62] = (locals[14] ^ ~(((locals[82] ^ locals[6] ^ locals[24]) & locals[7] ^ locals[76]) & locals[36]) ^
                  (~locals[6] ^ ~locals[76] & locals[24]) & locals[7] ^ locals[76]) &
                 ((~(locals[51] & locals[36]) ^ locals[50] ^ locals[24] ^ locals[77]) & locals[64] ^ (~locals[82] ^ locals[24]) & locals[36] ^
                  ~locals[76] & locals[24] ^ locals[7]);
locals[50] = (locals[14] ^ locals[62]) & locals[31];
locals[84] = (~((~locals[50] ^ locals[14] ^ locals[62]) & locals[32]) ^ locals[31]) & locals[69] ^ locals[14] ^ locals[62] ^ locals[31];
locals[6] = (locals[26] ^ locals[96]) * 2;
locals[3] = (locals[12] ^ ~locals[18]) & locals[92];
locals[82] = locals[19] ^ locals[15];
locals[76] = ~(((~locals[12] ^ locals[5]) & locals[18] ^ (locals[18] ^ locals[5]) & locals[4] ^ locals[12] ^ locals[3] ^ locals[5]) &
                   locals[78]) ^ (~locals[5] & locals[4] ^ locals[92] & locals[12]) & locals[18] ^ locals[5];
locals[51] = ((~locals[62] ^ locals[14] ^ locals[31]) & locals[32] ^ locals[50]) & locals[69] ^ locals[14] ^ locals[62];
locals[7] = (locals[17] & locals[96] ^ locals[26]) * 2;
locals[78] = ((locals[12] ^ locals[78]) & locals[18] ^ (locals[18] ^ locals[78]) & locals[4] ^ locals[12] ^ locals[3]) & locals[5] ^
                 (~(~locals[78] & locals[4]) ^ locals[92] & locals[12] ^ locals[78]) & locals[18] ^ locals[78];
locals[19] = (~locals[19] & locals[15] ^ locals[19]) & locals[52] ^ locals[19];
locals[15] = ~(~(locals[77] >>> 0x1f) & locals[24] >>> 0x1f) & locals[64] >>> 0x1f;
locals[18] = (~((locals[24] & locals[77]) >>> 0x1f) ^ locals[15]) & 1;
locals[75] = ~(((~locals[83] & 0xc91d3b3c ^ locals[80]) & locals[49] ^ (locals[83] & 0x5eaf8f05 ^ 0x80012108) & locals[8]
                                                             ^ locals[93] ^ locals[83] & 0xc91d3b3c ^ locals[75] ^ 0x73f8cddb) &
                   locals[53]) ^
                 ((locals[10] & 0x5c8f0f04 ^ 0x5eae8a05) & locals[9] ^ (locals[10] & 0xe95d7bfe ^ locals[23]) & 0x5eaf8f05
                                                             ^ 0xb95e7ffb) & locals[8];
locals[80] = locals[19] >>> 0x1f;
locals[5] = ~(locals[16] >>> 0x1f);
locals[93] = locals[82] >>> 0x1f & locals[5] ^ (locals[19] & locals[16]) >>> 0x1f ^ 0xfffffffe;
locals[12] = locals[19] * 2;
locals[92] = (~((locals[19] & locals[82]) >>> 0x1f) & locals[16] >>> 0x1f ^ ~locals[80]) & 1;
locals[17] = locals[17] * 2;
locals[3] = (~((locals[19] & locals[16]) * 2) & locals[82] * 2 ^ ~locals[12]) & 0xfffffffe;
locals[17] = ~(locals[96] * 2 & ~locals[17]) & locals[26] * 2 ^ locals[17];
locals[15] = locals[15] ^ locals[24] >>> 0x1f;
locals[77] = (locals[64] ^ locals[77]) >>> 0x1f ^ 0xfffffffe;
locals[4] = (locals[15] ^ locals[77]) & locals[18];
locals[24] = (~locals[4] ^ locals[77] ^ locals[68]) & locals[13] ^ (locals[4] ^ locals[77] ^ locals[68]) & locals[11] ^ locals[15];
locals[31] = ~((locals[14] ^ locals[50] ^ locals[62]) & locals[32]) & locals[69] ^ locals[31];
locals[8] = ~(locals[51] & locals[84]) & locals[31] ^ locals[51];
locals[12] = ~(~(~(locals[16] * 2) & locals[12]) & locals[82] * 2) ^ locals[12];
locals[16] = (locals[82] ^ locals[16]) * 2;
  }
}
