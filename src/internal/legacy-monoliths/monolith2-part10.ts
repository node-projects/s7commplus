// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part10 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[29] = locals[98] ^ locals[76];
locals[38] = ~((~(((locals[9] ^ locals[68]) & locals[20] ^ locals[52]) & locals[74] & locals[13]) ^ locals[13] ^ locals[20]) & locals[78])
                 ^ locals[13] & locals[20];
locals[15] = ~locals[34] ^ locals[35];
locals[23] = ~(~((locals[77] & locals[22]) >>> 0x1f) & locals[37] >>> 0x1f) ^ locals[23];
locals[35] = ((~(locals[15] & locals[79]) ^ locals[15] & locals[21] ^ locals[34] ^ locals[35]) & locals[36] ^ locals[21] ^ locals[35]) &
               locals[66] ^ (~((~locals[21] ^ locals[35]) & locals[79]) ^ ~locals[35] & locals[21] ^ locals[35]) & locals[36] ^ locals[35];
locals[36] = ~(locals[6] & locals[53]) & locals[35] ^ locals[6];
locals[15] = locals[67] ^ locals[42];
locals[22] = ((locals[46] & 0x7d9e0a54 ^ locals[7] & 0x7bb48251 ^ 0x32a88845) & locals[8] ^
                  ~(locals[96] & 0x7fbe8a55) & locals[12] ^ (locals[46] ^ 0x16828000) & locals[7] & 0x5eae8a05 ^
                  0xd06375ee) & locals[55] ^ (locals[7] & 0xfbf5f7db ^ 0x32e8cce7) & locals[8] ^
                 (locals[7] & 0xdeeefaaf ^ locals[8] & 0xfddf4ff6 ^ 0xa15070fa) & locals[46] ^ ~locals[96] & locals[12] ^
                 locals[7] & 0x9683a508 ^ 0x8ecdfac1;
locals[66] = ~(locals[67] & locals[42] & locals[25]);
locals[13] = ~((~(locals[20] & locals[17]) ^ locals[78]) & locals[13] & locals[52]) ^ ~(~locals[9] & locals[74] & locals[78]) & locals[20]
                                                                    ^ locals[13];
locals[20] = (locals[30] ^ 0xfbf5f7db) & locals[24];
locals[74] = (locals[30] ^ locals[14] ^ 0xed173758) & locals[8];
locals[37] = (locals[8] & 0xfddf4ff6 ^ locals[7] ^ 0xa15175fa) & locals[46];
locals[12] = locals[30] & 0x21110550;
locals[67] = (locals[67] ^ locals[25]) & locals[42] ^ locals[67];
locals[6] = locals[6] ^ ~(~locals[53] & locals[6]) & locals[35];
locals[79] = ((locals[7] & 0xdeeefaaf ^ 0x5c8f3f0c) & locals[46] ^ locals[7] & 0x6d7652d3 ^ locals[12] ^ 0xbc253626) &
                 locals[8] ^ ((locals[7] & 0xb793a558 ^ locals[20] ^ locals[37] ^ locals[30] ^ 0x5022002e) & 0xdeeefaaf ^
                          locals[74]) & locals[22] ^ ((locals[30] ^ 0xfbf5f7db) & locals[8] ^ 0xfbf5f7db) & locals[24] ^
                 locals[30] & 0xdeeefaaf;
locals[21] = ((~((~locals[38] ^ locals[28]) & locals[26]) ^ locals[38] ^ locals[28]) & locals[13] ^ locals[38] & ~locals[26]) & locals[59];
locals[9] = (~(~locals[13] & locals[59]) ^ locals[13]) & locals[38];
locals[34] = (~(locals[13] & ~locals[26]) ^ locals[26]) & locals[38] & locals[28];
locals[76] = ~((locals[40] ^ ~locals[76]) & locals[98]) ^ locals[76];
locals[96] = (~(locals[9] & locals[28]) ^ locals[59]) & locals[26] ^ (~locals[21] ^ locals[34] ^ locals[26]) & locals[27] ^
                 locals[13] & (~locals[38] ^ locals[28]) ^ locals[38];
locals[37] = locals[7] & 0xb793a558 ^ locals[37];
locals[52] = (locals[8] & 0xf9d547d2 ^ locals[14] ^ 0xa15070da) & locals[46];
locals[68] = (((locals[7] ^ 0xcd1f3b3c) & locals[8] ^ locals[7] & 0x968bad2c ^ 0x7130051a) & 0xfbf5f7db ^ locals[52] ^
                  locals[30] & 0xdeeefaaf) & locals[24] ^
                 ((locals[14] ^ 0xcc063208) & locals[8] ^ (locals[37] ^ 0xafddffd1) & 0xdeeefaaf) & locals[30] ^
                 ((locals[30] ^ 0x21110550) & locals[24] & 0xfbf5f7db ^ ~locals[30] & 0xdeeefaaf) & locals[22] ^ locals[8];
locals[14] = ~locals[2] & locals[10];
locals[78] = (((locals[44] ^ locals[29]) & locals[18] ^ locals[44] ^ locals[29]) & locals[2] ^
                  (~locals[18] ^ locals[2]) & (locals[44] ^ locals[29]) & locals[10]) & locals[76] ^
                 ((locals[2] ^ locals[10]) & locals[18] ^ locals[14] ^ locals[2]) & locals[44];
locals[17] = ((locals[14] ^ locals[2]) & locals[18] ^ locals[14] ^ locals[2]) & locals[76] & locals[29] ^
                 ~locals[76] & locals[44] & locals[18] & locals[2] & locals[10];
locals[2] = ~((locals[67] ^ locals[15]) >>> 0x1f) & 1;
locals[14] = (locals[6] ^ locals[36]) * 2;
locals[10] = (((locals[30] & 0xfddf4ff6 ^ locals[7]) & 0xdeeefaaf ^ 0xa15070fa) & locals[8] ^
                  ~(locals[30] & 0xdeefffaf) & 0xa15070fa ^ ~locals[30] & locals[7] & 0xdeeefaaf) & locals[46] ^
                 (((locals[7] ^ 0xcd1f3b3c) & 0xfbf5f7db ^ locals[30]) & locals[8] ^ locals[7] & 0x9281a508 ^ locals[52] ^
                  locals[12] ^ 0x8ac5f2c1) & locals[24] ^
                 (~locals[12] & 0x7133057e ^ locals[37] & 0xdeeefaaf ^ locals[20] & 0x251b0d74 ^ locals[74]) & locals[22] ^
                 ((locals[30] & 0xdae4f28b ^ 0x9683a508) & locals[7] ^ locals[30] & 0x33f9cdf7 ^ 0x7132053e) & locals[8] ^
                 ~locals[30] & locals[7] & 0x9683a508 ^ (locals[30] ^ 0xdeeffaef) & 0xafddffd1;
locals[46] = ~(locals[66] >>> 0x1f);
locals[52] = locals[67] >>> 0x1f & locals[46];
locals[77] = (~(locals[15] >>> 0x1f & locals[52]) ^ ~(locals[67] >>> 0x1f) & locals[66] >>> 0x1f) & 1;
locals[20] = (~locals[27] ^ locals[59]) & locals[26];
locals[37] = ~(locals[9] & locals[26]) & locals[28] ^ (locals[34] ^ locals[21]) & locals[27] ^ locals[59];
locals[12] = ((locals[20] ^ locals[28] ^ locals[27] ^ locals[59]) & locals[38] ^ (locals[20] ^ locals[27] ^ locals[59]) & locals[28] ^
                  locals[20] ^ locals[27] ^ locals[59]) & locals[13] ^
                 ((locals[38] ^ locals[28] ^ locals[59]) & locals[26] ^ locals[38] ^ locals[28] ^ locals[59]) & locals[27] ^
                 ((locals[38] ^ locals[28]) & locals[59] ^ locals[38] ^ locals[28]) & locals[26] ^ (locals[28] ^ locals[59]) & locals[38];
locals[7] = locals[37] & locals[96] ^ locals[12];
locals[9] = ~(locals[67] * 2);
locals[20] = locals[66] * 2 & locals[9];
locals[21] = ~locals[20] & locals[15] * 2 ^ locals[20] ^ locals[67] * 2;
locals[74] = (locals[35] ^ locals[53]) * 2;
locals[6] = locals[6] * 2;
locals[36] = locals[36] * 2;
locals[8] = ~(~locals[74] & locals[36]) ^ locals[6];
locals[18] = locals[76] ^ locals[18];
locals[35] = ~(~locals[18] & locals[78]);
locals[55] = ~(((~locals[78] ^ locals[19]) & locals[18] ^ (~locals[39] ^ locals[95]) & locals[19] ^ locals[78] ^ locals[95]) & locals[17])
                 ^ (locals[35] ^ locals[39]) & locals[19];
locals[37] = ~((~locals[12] & locals[37] ^ locals[12]) & locals[96]) ^ locals[12];
locals[20] = ~(~(locals[29] >>> 0x1f) & locals[44] >>> 0x1f) ^ locals[76] >>> 0x1f;
locals[6] = ~(~locals[6] & locals[36]) & locals[74] ^ locals[6];
locals[36] = (~locals[39] ^ locals[95]) & locals[78];
locals[53] = (~((~((~locals[36] ^ locals[39]) & locals[18]) ^ locals[39] ^ locals[95] ^ locals[36]) & locals[19]) ^
                  locals[35] & locals[95] ^ locals[18]) & locals[17] ^
                 (~((~(locals[18] & ~locals[19]) ^ locals[19]) & locals[95]) ^ locals[18]) & locals[78] ^ locals[39] & locals[19];
locals[46] = (~locals[52] & locals[15] >>> 0x1f ^ locals[46]) & 1;
locals[34] = (locals[76] ^ locals[44]) >>> 0x1f;
locals[74] = ~(locals[15] * 2 & locals[9]) & locals[66] * 2 ^ locals[67] * 2;
locals[15] = (locals[15] ^ locals[66]) * 2 ^ 1;
locals[95] = ~(((~((locals[95] ^ locals[36]) & locals[18]) ^ locals[39] ^ locals[95] ^ locals[36]) & locals[19] ^
                    (~(~locals[78] & locals[18]) ^ locals[78]) & locals[95] ^ locals[18]) & locals[17]) ^
                 (~((~(~locals[18] & locals[39]) ^ locals[18]) & locals[19]) ^ locals[18]) & locals[78] ^ locals[95] & ~locals[19];
locals[19] = ~((locals[76] & locals[29]) >>> 0x1f) & locals[44] >>> 0x1f ^ locals[29] >>> 0x1f;
locals[9] = ~(locals[76] * 2);
locals[44] = locals[44] * 2;
locals[36] = locals[29] * 2;
locals[52] = ~(~(locals[36] & locals[9]) & locals[44]) ^ locals[36];
locals[12] = locals[12] ^ locals[96];
locals[17] = ~((locals[76] & locals[29]) * 2) & locals[44] ^ locals[36];
locals[96] = ~(locals[44] & locals[9]) & locals[36] ^ locals[76] * 2;
locals[18] = ~locals[21];
locals[44] = (locals[7] & locals[37] ^ locals[12]) >>> 0x1f;
locals[13] = ~((~((locals[34] ^ locals[21] ^ locals[19]) & locals[20]) ^ (locals[20] ^ locals[18]) & locals[15] ^ locals[21] ^ locals[19])
                   & locals[74]) ^ (~(~locals[20] & locals[21]) ^ locals[20]) & locals[15] ^ locals[20] & (locals[21] ^ locals[19]) ^
                 locals[19];
locals[76] = ~(locals[12] >>> 0x1f & ~(locals[37] >>> 0x1f)) & locals[7] >>> 0x1f ^ locals[37] >>> 0x1f;
locals[9] = locals[12] * 2;
locals[35] = locals[7] * 2;
locals[37] = locals[37] * 2;
locals[66] = ~locals[35] & locals[9] ^ locals[37] & ~locals[9];
locals[67] = (locals[21] ^ 0xffffffff ^ locals[74]) & locals[20] ^ locals[74];
locals[38] = ~(~(~locals[37] & locals[35]) & locals[9]) ^ locals[35];
locals[36] = ~((~(locals[95] & ~locals[55]) ^ locals[55]) & locals[53]) ^ locals[95] ^ locals[55];
locals[39] = ~(locals[35] & ~locals[9]) & locals[37] ^ (locals[7] & locals[12]) * 2 ^ 1;
locals[78] = (locals[53] & ~locals[55] ^ locals[55]) & locals[95] ^ locals[53];
locals[37] = locals[23] ^ locals[31];
locals[35] = ~(((~locals[23] ^ locals[31]) & locals[96] ^ locals[17] & (locals[96] ^ locals[37]) ^ locals[31]) & locals[52]) ^
                 (locals[17] ^ locals[52]) & locals[3] & locals[37] ^ (~locals[31] ^ locals[17] ^ locals[96]) & locals[23] ^
                 (~locals[31] ^ locals[17]) & locals[96] ^ locals[17];
locals[9] = (~locals[3] ^ locals[96]) & locals[52];
locals[95] = (~(locals[52] & (locals[96] ^ locals[37])) ^ locals[3] & locals[37] ^ locals[23] ^ locals[31] ^ locals[96]) & locals[17] ^
                 (~locals[9] ^ locals[3] ^ locals[96]) & locals[31] ^ (locals[3] ^ locals[9] ^ locals[96]) & locals[23];
locals[52] = ((~locals[3] ^ locals[17] ^ locals[96]) & locals[52] ^ locals[3] ^ locals[17] ^ locals[96]) & locals[31] ^
                 ~((locals[31] ^ locals[52]) & locals[3]) & locals[23] ^ locals[17] ^ locals[52];
locals[21] = ((locals[19] ^ locals[34] ^ locals[18]) & locals[20] ^ (locals[21] ^ locals[20]) & locals[15] ^ locals[21] ^ locals[19]) &
               locals[74] ^ (locals[15] & locals[18] ^ locals[34]) & locals[20] ^ locals[21];
locals[37] = ~((locals[7] ^ locals[12]) >>> 0x1f) & 1;
locals[20] = (locals[2] ^ locals[39] ^ locals[46]) & locals[77];
locals[31] = (locals[53] ^ locals[55]) * 2;
locals[17] = ~(((locals[38] ^ locals[46]) & locals[39] ^ (~locals[39] ^ locals[46]) & locals[2] ^ locals[20] ^ locals[38] ^ locals[46]) &
                   locals[66]) ^ (~((locals[2] ^ ~locals[77] ^ locals[46]) & locals[39]) ^ locals[77] ^ locals[2] ^ locals[46]) & locals[38] ^
                 ~(~locals[77] & locals[46]) & locals[2] ^ locals[46];
locals[9] = locals[78] * 2;
locals[74] = locals[36] * 2;
locals[7] = ~locals[9] & locals[74] ^ locals[31];
locals[34] = locals[32] & 0xe7ff3947;
locals[15] = ~locals[39] & locals[38];
locals[3] = ((locals[32] & 0xa4f71907 ^ locals[63] & 0x98b7dfbf ^ 0x3c411e81) & locals[64] ^
                 ((locals[32] ^ 0x3454deab) & 0xbcf7dfbf ^ locals[95] & 0xe7ff3947) & locals[63] ^
                 (locals[63] ^ 0x43082040) & locals[52] & 0xe7ff3947 ^ locals[32] & 0x9ca21f85 ^ locals[95] ^ 0x7fe869ee)
                & locals[35] ^ ((locals[34] ^ 0x7f41fef9) & locals[63] ^ locals[34] ^ 0xa4fec13e) & locals[64] ^
                (locals[95] & 0xe7ff3947 ^ locals[32] & 0xdea2fffd ^ 0xf45fd6a9) & locals[63] ^ locals[32] & 0xdea23fc5 ^
                locals[95] ^ 0xe45f9611;
locals[96] = (~locals[46] & locals[2] ^ ~locals[20] ^ locals[15] ^ locals[39] ^ locals[46]) & locals[66] ^
                 (locals[2] & locals[46] ^ ~locals[15]) & locals[77] ^ locals[2] ^ locals[46];
locals[15] = locals[32] & 0x98b7dfbf;
locals[19] = locals[32] & 0x191d0682 ^ locals[95];
locals[20] = (((locals[63] ^ locals[34] ^ locals[95] ^ 0xe7f6e17e) & locals[64] ^ ~locals[64] & locals[52] ^
                   locals[32] & 0xfee23fc5) & 0xdbbfffff ^ (locals[15] ^ 0xd2a3e7ec) & locals[63] ^ 0x3fe069ee) &
                 locals[35] ^ ((locals[15] ^ 0x91c1813) & locals[63] ^ (locals[19] ^ 0x40a1572f) & 0xdbbfffff) & locals[64] ^
                 locals[63] & 0xe7ff3947;
locals[9] = ~locals[74] & locals[31] ^ locals[9];
  }
}
