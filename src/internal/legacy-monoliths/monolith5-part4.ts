// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[81] = (~((~locals[4] ^ locals[108]) & locals[67]) ^ locals[4] ^ locals[108]) & locals[40] ^
               ((locals[4] ^ locals[108]) & (locals[67] ^ locals[40]) ^ locals[67] ^ locals[40]) & locals[39] ^ locals[67] ^ locals[108];
locals[29] = (locals[126] & locals[11] ^ locals[119]) << 0x1f;
locals[30] = locals[2] & locals[12] & 0xfffffffd;
locals[31] = ~(((locals[15] ^ locals[3] & locals[13] ^ locals[103] ^ 0x8082850) & 0x4b1828f4 ^
                 (locals[71] & 0x1e429ade ^ 0xd642a2b9) & locals[70]) & locals[72]) ^
               ((locals[71] & 0x10001208 ^ locals[15] ^ locals[3] & locals[13] ^ 0x1040b008) & locals[70] ^ locals[77]) &
               0xd442b2ab;
locals[32] = ~(locals[11] >>> 1) & locals[119] >>> 1;
locals[119] = ~(~((locals[2] ^ locals[87]) * 2) & locals[12] * 2);
locals[51] = ((~locals[99] ^ locals[78]) & locals[8] ^ ~(locals[22] & locals[78]) ^ ~locals[51] & locals[106] ^ locals[99]) & locals[80] ^
               (locals[55] ^ locals[8] & locals[99] ^ locals[106]) & locals[78] ^ locals[99] ^ locals[51];
locals[1] = ~(((locals[48] ^ locals[14] ^ locals[85] ^ locals[124]) & locals[1] ^ locals[66] & locals[124] ^ locals[26]) & locals[97]) ^
              (~((~locals[48] ^ locals[14]) & locals[1]) ^ locals[48] & locals[14]) & locals[85] ^
              (~locals[1] ^ locals[48] ^ locals[85]) & locals[124] ^ locals[1];
locals[33] = ~(locals[54] >>> 1) & locals[58] >>> 1 ^ locals[6] >>> 1;
locals[70] = (locals[53] ^ locals[43]) & locals[42];
locals[11] = ~locals[62];
locals[34] = ~((~((locals[11] ^ locals[43]) & locals[53]) ^ (locals[62] ^ locals[53]) & locals[51] ^ locals[70] ^ locals[62]) & locals[16]
                ) ^ (~locals[43] & locals[42] ^ locals[11] & locals[51] ^ locals[43]) & locals[53] ^ locals[51] ^ locals[43];
locals[77] = locals[39] & (locals[67] ^ locals[40]);
locals[80] = ~locals[67] & locals[40];
locals[8] = ((~locals[108] ^ locals[40]) & locals[67] ^ (~locals[67] ^ locals[108]) & locals[83] ^ locals[77] ^ locals[108] ^ locals[40])
              & locals[4] ^ (~locals[40] & locals[39] ^ locals[83] & locals[108]) & locals[67] ^ locals[108];
locals[124] = (locals[12] & locals[87] ^ locals[2]) >>> 1;
locals[71] = locals[87] * 2 ^ ~(locals[2] * 2);
locals[67] = (~locals[77] ^ locals[80] ^ locals[67] ^ locals[83]) & locals[4] ^
               (locals[80] ^ locals[77] ^ locals[67] ^ locals[83]) & locals[108] ^ locals[67];
locals[22] = (locals[58] & locals[54] ^ locals[6]) >>> 1;
locals[24] = locals[60] ^ locals[63];
locals[13] = (~((locals[10] ^ locals[65] ^ locals[50]) & locals[92]) ^ (locals[92] ^ locals[50]) & locals[49]) & locals[112] ^
               (~locals[50] & locals[49] ^ locals[10] ^ locals[65] ^ locals[50]) & locals[92] ^ locals[10];
locals[26] = (locals[44] & locals[100] ^ locals[56]) >>> 1;
locals[72] = ~locals[8];
locals[85] = (locals[72] ^ locals[81]) & (locals[118] ^ locals[35]) & locals[67] ^ locals[81] ^ locals[118];
locals[3] = (((locals[73] & 0xfb58e7fd ^ locals[36] ^ 0xdcfc6ffc) & locals[37] ^ locals[36] & 0xa69906) & 0x77bf9bd7 ^
               (locals[36] & 0x37bf9913 ^ 0x50bd0bd0) & locals[73] ^ (locals[4] & 0x77bf9bd7 ^ 0x23a52d0d) & locals[108]
              ^ 0x67a33e09) & locals[83];
locals[94] = locals[3] ^ ((locals[4] ^ locals[9] ^ 0x1018a0da) & 0x541ab6da ^ locals[28]) & locals[108] ^ locals[47];
locals[28] = ~(~(locals[58] >>> 1) & locals[6] >>> 1) ^ locals[54] >>> 1;
locals[97] = ((~locals[81] ^ locals[35]) & locals[125] ^ (locals[67] ^ locals[35]) & locals[81] ^ locals[72] & locals[67]) & locals[118] ^
               (~(locals[72] & locals[81]) ^ locals[8]) & locals[67] ^ (~(~locals[35] & locals[81]) ^ locals[35]) & locals[125] ^ locals[81]
               ^ locals[35];
locals[59] = ~locals[79] ^ locals[127];
locals[6] = (locals[79] ^ locals[68]) & locals[91];
locals[66] = ((~locals[127] ^ locals[68]) & locals[79] ^ locals[59] & locals[84] ^ locals[6] ^ locals[127] ^ locals[68]) & locals[113] ^
               (~(~locals[68] & locals[91]) ^ locals[84] & locals[127]) & locals[79] ^ locals[84] ^ locals[91];
locals[46] = ((~locals[88] ^ locals[38]) & locals[5] ^ ~locals[38] & locals[88] ^ locals[25] ^ locals[75]) & (~locals[60] ^ locals[63]) ^
               locals[116] ^ locals[60];
locals[105] = (locals[7] ^ locals[31]) << 0x1f;
locals[115] = locals[31] >>> 1;
locals[10] = ~(((locals[49] ^ locals[50]) & (~locals[92] ^ locals[10]) ^ locals[92] ^ locals[10]) & locals[112]) ^
               (~((~locals[92] ^ locals[10]) & locals[50]) ^ locals[92] ^ locals[10]) & locals[49] ^
               (locals[10] & locals[65] ^ locals[50]) & locals[92] ^ ~locals[10] & locals[50] ^ locals[10];
locals[38] = ~((locals[27] ^ locals[1]) & locals[76]) ^ (~locals[90] ^ locals[101]) & locals[110] ^ ~locals[27] & locals[1];
locals[106] = (locals[2] ^ locals[12]) & locals[87];
locals[92] = (locals[106] ^ locals[12]) >>> 1;
locals[77] = (~((locals[110] ^ locals[1]) & locals[90]) ^ (~locals[90] ^ locals[1]) & locals[76] ^ ~locals[101] & locals[110]) &
               locals[27] ^ (~(~locals[76] & locals[1]) ^ locals[101] & locals[110]) & locals[90];
locals[90] = locals[90] ^ locals[27];
locals[58] = (~((locals[7] & locals[52]) >>> 1) & locals[115] ^ ~(locals[52] >>> 1)) & 0x7fffffff;
locals[80] = (~locals[116] ^ locals[63]) & locals[60] ^ locals[116] & locals[63];
locals[73] = (((~(locals[36] & 0x541a92d2) ^ locals[73] & 0x5018a6d8) & 0xdc5af6fa ^ locals[108] & 0x88e6d926) &
                locals[37] ^ locals[9] ^ locals[82] ^ locals[108] ^ 0xefe77b2d) & locals[83] ^
               ((locals[108] & 0x29002 ^ locals[36]) & 0xffffdbf7 ^ (locals[36] & 0x88e6d922 ^ 0xfbfc2fd9) & locals[73]
               ^ 0xdc1ca7de) & locals[37] ^ (locals[83] & 0x541ab6da ^ ~locals[47]) & locals[4] & locals[108] ^
               (locals[36] & 0xbffffd3b ^ 0xd8fd0bd0) & locals[73];
locals[56] = locals[73] ^ locals[36] & 0x88e6d926 ^ 0x981ca1de;
locals[35] = ~(((~locals[67] ^ locals[35]) & locals[81] ^ (locals[81] ^ locals[35]) & locals[125] ^ locals[72] & locals[67]) & locals[118]
                ) ^ (locals[67] & locals[8] ^ ~locals[35] & locals[125] ^ locals[35]) & locals[81] ^ locals[35];
locals[25] = locals[87] * 2 & ~(locals[2] * 2);
locals[36] = ~(locals[73] << 0x1f);
locals[123] = locals[123] << 0x1f;
locals[72] = locals[123] ^ locals[36];
locals[73] = (~locals[69] ^ locals[92]) & locals[19];
locals[37] = (~locals[69] ^ locals[92]) & locals[124];
locals[65] = (~locals[73] ^ locals[69] ^ locals[92]) & locals[124] ^ (locals[37] ^ locals[69] ^ locals[92]) & locals[20] ^ locals[73] ^
               locals[92];
locals[60] = (~((locals[79] ^ locals[91]) & locals[127]) ^ (~locals[91] ^ locals[68]) & locals[113] ^ locals[6] ^ locals[79]) & locals[84]
               ^ (~(~locals[79] & locals[127]) ^ ~locals[113] & locals[68]) & locals[91] ^ locals[113] ^ locals[79];
locals[82] = ~((locals[56] ^ locals[95]) << 0x1f) & locals[3] << 0x1f ^ 0x7fffffff;
locals[73] = (locals[7] ^ locals[31]) >>> 1;
locals[113] = ((locals[59] ^ locals[91] ^ locals[68]) & locals[113] ^ (locals[79] ^ locals[127] ^ locals[68]) & locals[91] ^ locals[79] ^
                locals[127]) & locals[84] ^
                (~((~locals[127] ^ locals[91] ^ locals[68]) & locals[113]) ^ (locals[127] ^ locals[68]) & locals[91] ^ locals[127]) &
                locals[79] ^ (~locals[113] ^ locals[91]) & locals[127] ^ locals[113];
locals[31] = locals[31] << 0x1f;
locals[27] = ((locals[11] ^ locals[53]) & locals[43] ^ (locals[62] ^ locals[43]) & locals[16] ^ locals[70] ^ locals[62]) & locals[51] ^
               (~(locals[11] & locals[16]) ^ ~locals[53] & locals[42] ^ locals[53]) & locals[43] ^ locals[16] ^ locals[53];
locals[70] = ~(locals[52] << 0x1f) & locals[7] << 0x1f ^ locals[31] ^ 0x7fffffff;
locals[31] = ~(~locals[31] & locals[7] << 0x1f) & locals[52] << 0x1f ^ locals[31];
locals[59] = ((locals[56] ^ locals[94]) & locals[95] ^ locals[56]) >>> 1 ^ 0x80000000;
locals[63] = locals[44] >>> 1 ^ locals[64] ^ 0x80000000;
locals[115] = ~(~locals[115] & locals[7] >>> 1) & locals[52] >>> 1 ^ locals[115];
locals[67] = (~((locals[31] ^ locals[105]) & locals[70]) ^ locals[17]) & locals[32] ^ locals[70] ^ locals[105];
locals[64] = ~locals[17];
locals[68] = (~((locals[70] ^ locals[17] ^ locals[96]) & locals[32]) ^ (~locals[31] ^ locals[17]) & locals[70] ^ locals[64] & locals[96] ^
               locals[17]) & locals[105] ^
               (~((locals[31] ^ locals[17] ^ locals[96]) & locals[32]) ^ (~locals[31] ^ locals[96]) & locals[17] ^ locals[96]) & locals[70]
               ^ (locals[64] ^ locals[32]) & locals[96];
locals[43] = ~((~((locals[62] ^ locals[16] ^ locals[42] ^ locals[43]) & locals[53]) ^ (locals[11] ^ locals[16] ^ locals[42]) & locals[43])
                & locals[51]) ^ ((locals[11] ^ locals[42] ^ locals[43]) & locals[53] ^ (locals[62] ^ locals[42]) & locals[43]) & locals[16]
               ^ locals[43];
locals[106] = locals[106] & 0xfffffffd;
locals[105] = ~((~((locals[64] ^ locals[96]) & locals[70]) ^ (locals[64] ^ locals[96]) & locals[105]) & locals[32]) ^
                ((locals[70] ^ locals[105]) & locals[17] ^ locals[70] ^ locals[105]) & locals[96] ^
                ~(~locals[105] & locals[31]) & locals[70] ^ locals[17] ^ locals[105];
locals[7] = (~locals[37] ^ locals[45] ^ locals[92]) & locals[20] ^ (locals[37] ^ locals[45] ^ locals[92]) & locals[19] ^ locals[69];
locals[31] = (~(~locals[41] & locals[13]) & locals[10] ^ locals[13]) & 0x7fffffff;
locals[69] = ~(((locals[18] ^ locals[69]) & locals[20] ^ locals[19] & locals[69]) & locals[45]) ^
               ((locals[20] ^ locals[69]) & locals[124] ^ locals[20] ^ locals[69]) & locals[92] ^
               ((locals[19] ^ locals[124]) & locals[69] ^ locals[19] ^ locals[124]) & locals[20] ^ locals[19] ^ locals[69];
locals[17] = (~locals[61] ^ locals[29]) & locals[28];
locals[55] = ~((~((~locals[122] ^ locals[61] ^ locals[28] ^ locals[29]) & locals[33]) ^
                  (~locals[122] ^ locals[61] ^ locals[29]) & locals[28] ^ locals[122] ^ locals[61] ^ locals[29]) & locals[22]) ^
               (~locals[17] ^ locals[29]) & locals[122] ^ (locals[61] ^ locals[28]) & locals[29] ^ locals[28];
locals[4] = ~(locals[41] & 0x7fffffff) ^ locals[10] & 0x7fffffff;
locals[8] = ~locals[68];
locals[124] = locals[8] & locals[90];
locals[70] = (~(locals[8] & locals[38]) ^ locals[68]) & locals[90];
locals[127] = ((~((~((locals[8] ^ locals[90]) & locals[77]) ^ locals[124] ^ locals[68]) & locals[67]) ^
                  (~locals[124] ^ locals[68]) & locals[77] ^ locals[124] ^ locals[68]) & locals[38] ^
                (~((locals[8] ^ locals[77]) & locals[67]) ^ locals[8] & locals[77] ^ locals[68]) & locals[90]) & locals[105] ^
                ~(locals[77] & locals[70]) & locals[67] ^ locals[77];
locals[124] = ~locals[69];
locals[37] = ~(((locals[113] ^ ~locals[7]) & locals[66] ^ locals[7] & locals[113]) & locals[60]) ^
               ((locals[65] ^ locals[66] ^ locals[124]) & locals[113] ^ locals[65] ^ locals[66]) & locals[7] ^
               (locals[65] ^ locals[66]) & locals[113] ^ locals[65] ^ locals[66];
locals[11] = ~locals[113];
locals[124] = (((~(locals[113] & (locals[69] ^ locals[65])) ^ locals[65]) & locals[7] ^ locals[113] & ~locals[65] ^ locals[65]) &
                 locals[66] ^ ~(locals[7] & locals[124]) & locals[113]) & locals[60] ^
                (~((~(locals[7] & locals[11]) ^ locals[113]) & locals[66]) ^ locals[7]) & locals[65] ^
                ((locals[66] ^ locals[124]) & locals[113] ^ locals[69] ^ locals[66]) & locals[7] ^ locals[113];
locals[81] = locals[25] ^ ~locals[106];
locals[62] = (~((~(locals[60] & locals[11]) ^ locals[113]) & locals[66]) ^ locals[113]) & locals[69] & locals[7] ^
               (~(locals[66] & ~locals[7]) ^ locals[7]) & locals[113] & locals[60] & locals[65] ^ locals[7] ^ locals[113];
locals[92] = locals[93] ^ locals[106] ^ locals[25];
locals[32] = (locals[71] ^ locals[92]) & locals[30];
locals[12] = locals[93] & locals[81];
locals[1] = ((locals[71] ^ locals[81]) & locals[93] ^ locals[106] ^ locals[71] ^ locals[32]) & locals[119] ^
              (~(locals[30] & locals[92]) ^ locals[106] ^ locals[12]) & locals[71] ^ (~locals[93] ^ locals[30]) & locals[106] ^ locals[93];
locals[64] = ~locals[90];
locals[45] = locals[77] ^ locals[64];
locals[19] = ~locals[38];
locals[92] = (~((~((~(locals[105] & locals[45]) ^ locals[90] ^ locals[77] & locals[64]) & locals[38]) ^
                   (~locals[105] ^ locals[77]) & locals[90] ^ locals[105] ^ locals[77]) & locals[68]) ^
               (~((~(locals[105] & locals[19]) ^ locals[38]) & locals[90]) ^ locals[105]) & locals[77]) & locals[67] ^
               ((~locals[70] ^ locals[68]) & locals[105] ^ locals[90] & locals[19]) & locals[77];
locals[2] = locals[90] ^ locals[38] & locals[45];
locals[83] = ~(((~(locals[38] & locals[45]) ^ locals[68] ^ locals[90] ^ locals[77]) & locals[105] ^ (locals[77] ^ locals[2]) & locals[68]
                 ^ locals[77]) & locals[67]) ^
               (~((~(locals[68] & locals[45]) ^ locals[90] ^ locals[77]) & locals[38]) ^ locals[90] ^ locals[77] ^ locals[68] & locals[45])
               & locals[105] ^ (~(locals[77] & locals[64]) ^ locals[90]) & locals[38] ^ ~locals[77] & locals[90];
locals[123] = locals[123] & locals[36];
locals[94] = locals[94] >>> 1;
locals[36] = locals[72] ^ locals[114];
locals[48] = ~((~locals[114] ^ locals[26]) & locals[63]) ^ (locals[123] ^ locals[72]) & locals[82] ^ locals[123] & ~locals[72] ^
               locals[72] ^ locals[26];
locals[18] = (~(locals[41] & locals[13]) & locals[10] ^ locals[13]) & 0x7fffffff;
  }
}
