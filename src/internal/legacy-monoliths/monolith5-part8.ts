// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[5] = ~((~((~locals[20] ^ locals[124]) & locals[60]) ^ locals[20] ^ locals[124]) & locals[66]) ^
              ~((locals[62] ^ locals[60]) & locals[20]) & locals[124] ^ (~locals[20] ^ locals[124]) & locals[62] & locals[22] ^ locals[60];
locals[123] = ~(((~locals[62] ^ locals[66] ^ locals[124]) & locals[60] ^ locals[62] ^ locals[66] ^ locals[124]) & locals[20]) ^
                (locals[20] ^ locals[60]) & locals[62] & locals[22] ^ locals[124];
locals[12] = ~(((locals[84] ^ locals[33]) & locals[19] ^ locals[33] ^ locals[12] ^ locals[30]) & locals[41]) ^
               ~(locals[1] & locals[19]) & locals[33] ^ (locals[33] ^ locals[30]) & locals[84] ^ locals[36];
locals[21] = ~(locals[65] << 3) & locals[13] << 3 ^ ~(locals[28] << 3);
locals[67] = ~(((locals[64] ^ locals[48]) & locals[70] ^ locals[69] ^ locals[50]) & locals[92]) ^
               (locals[70] & locals[48] ^ locals[69] ^ locals[50]) & locals[64] ^ locals[67];
locals[69] = ~((locals[14] ^ locals[18]) << 0xf) & locals[55] << 0xf ^ locals[71] & locals[59] ^ 0x7fff;
locals[92] = locals[67] << 0x13;
locals[59] = locals[65] >>> 0x19 ^ locals[38] ^ 0xffffff80;
locals[115] = (locals[94] ^ locals[24]) << 7;
locals[64] = locals[67] >>> 9;
locals[44] = ~(locals[105] << 0x13 & ~locals[92]) & locals[4] << 0x13 ^ locals[92] ^ 0x7ffff;
locals[38] = ~(~(locals[4] >>> 9) & locals[64]) & locals[105] >>> 9 ^ (locals[67] & locals[4]) >>> 9;
locals[64] = ~(~(locals[105] >>> 9) & locals[64]) & locals[4] >>> 9 ^ locals[64];
locals[70] = ~locals[71] & locals[14] << 0xf;
locals[71] = ~((locals[105] ^ locals[4]) >>> 9) & 0x7fffff;
locals[67] = ~(~(locals[24] << 7) & locals[94] << 7) & locals[35] << 7 ^ locals[24] << 7;
locals[57] = ((~locals[38] ^ locals[31]) & locals[64] ^ (locals[38] ^ locals[23]) & locals[31] ^ ~((locals[23] ^ locals[31]) & locals[98])
               ^ locals[38]) & locals[71] ^ (~locals[23] & locals[98] ^ locals[64] & locals[38] ^ locals[23]) & locals[31] ^ locals[38];
locals[1] = (~((locals[35] & locals[24]) << 7) & locals[94] << 7 ^ ~(locals[35] << 7)) & 0xffffff80;
locals[8] = (locals[67] ^ ~locals[1]) & locals[115];
locals[76] = (~((locals[1] ^ locals[59] ^ locals[29]) & locals[67]) ^ locals[1] ^ locals[8] ^ locals[59] ^ locals[29]) & locals[68] ^
               ~(locals[1] & locals[67]) & locals[115] ^ locals[67] ^ locals[29];
locals[9] = (locals[4] << 0x13 & ~locals[92] ^ locals[92]) & locals[105] << 0x13 ^ locals[92] ^ 0x7ffff;
locals[43] = ~(locals[94] >>> 0x15) ^ locals[35] >>> 0x15;
locals[14] = ~((locals[122] ^ locals[39]) & locals[119]) ^ (~((locals[122] ^ locals[39]) & locals[119]) ^ locals[70]) & locals[69] ^
               locals[70] ^ locals[3] ^ locals[39];
locals[92] = (locals[105] ^ locals[4]) << 0x13 ^ 0x7ffff;
locals[16] = ((locals[38] ^ ~locals[71]) & locals[23] ^ locals[71] ^ locals[38]) & locals[31] ^
               ~(((locals[71] ^ locals[38]) & (locals[23] ^ locals[31]) ^ locals[23] ^ locals[31]) & locals[98]) ^ locals[71];
locals[50] = ((~locals[9] ^ locals[44]) & locals[10] ^ locals[9] ^ locals[44]) & locals[113] ^
               ((locals[9] ^ locals[44]) & (locals[113] ^ locals[10]) ^ locals[113] ^ locals[10]) & locals[37] ^ locals[44];
locals[105] = (locals[70] ^ locals[69] ^ locals[119]) & locals[3];
locals[4] = (~locals[3] ^ locals[39]) & locals[122] & locals[119] ^ (locals[105] ^ locals[69]) & locals[39] ^ locals[69] & locals[3] ^
              locals[70];
locals[46] = locals[67] & ~locals[1];
locals[18] = ~((locals[35] & locals[94]) >>> 0x15) & 0x7ff;
locals[35] = ((locals[94] ^ locals[35]) & locals[24] ^ locals[35]) >>> 0x15 ^ 0xfffff800;
locals[94] = ~locals[35] & locals[43];
locals[8] = ((~locals[115] ^ locals[59]) & locals[68] ^ ~locals[67] & locals[1] ^ locals[8]) & locals[29] ^
              (locals[59] & locals[68] ^ ~locals[46]) & locals[115] ^ locals[67] ^ locals[68];
locals[24] = (~((~locals[35] ^ locals[25]) & locals[96]) ^ locals[35] ^ locals[25]) & locals[81] ^
               ((locals[18] ^ locals[43] ^ locals[96]) & locals[35] ^ locals[43]) & locals[25] ^ locals[18] ^ locals[94] ^ locals[35];
locals[62] = (locals[22] ^ locals[20]) & locals[62];
dst[0] = ((~((locals[106] & locals[116]) << 2) ^ locals[63]) & ~locals[56] ^
             (~(locals[116] << 2) & locals[63] ^ locals[106] << 2) & locals[56]) & 0x3ffffffc;
dst[1] = (((~locals[60] & locals[66] ^ locals[62]) & locals[124] ^ ~locals[62] & locals[60] ^ locals[20]) & (~locals[123] ^ locals[5])
               ^ ~(~locals[5] & locals[123])) & 0x3ffffffc;
locals[61] = (~locals[17] ^ locals[72]) & locals[61];
dst[2] = ((~(((locals[114] ^ locals[34]) & locals[45] ^ locals[114] ^ locals[34]) & locals[47]) ^
                 ((~locals[40] ^ locals[73] ^ locals[45]) & locals[114] ^ locals[40]) & locals[34] ^ (locals[73] ^ locals[45]) & locals[114]
                ^ locals[40]) &
                ((~((~locals[114] ^ locals[34]) & locals[45]) ^ locals[114] ^ locals[34]) & locals[47] ^
                 ((locals[40] ^ locals[73] ^ locals[45]) & locals[114] ^ locals[45]) & locals[34] ^ ~locals[114] & locals[45] ^ locals[40] ^
                 locals[2] ^ locals[114]) ^ locals[2]) & 0x3ffffffc;
locals[19] = (locals[30] ^ locals[36]) & locals[19];
dst[3] = ((~((~locals[61] ^ locals[11] ^ locals[17]) & locals[27]) ^ (locals[61] ^ locals[17]) & locals[11] ^ locals[17] ^ locals[72])
                & (~locals[42] ^ locals[15]) ^ ~locals[15] & locals[42]) & 0x3ffffffc;
dst[4] = ((~((~locals[6] ^ locals[19]) & locals[41]) ^ (locals[19] ^ locals[30] ^ locals[36]) & locals[33] ^ ~locals[30] & locals[36]
                ^ locals[84]) & (locals[12] ^ locals[93]) ^ locals[12] & locals[93]) & 0x3ffffffc;
dst[5] = (((~(locals[80] & locals[82]) ^ locals[82] & locals[32] ^ locals[86] ^ locals[26]) & locals[58] ^
                 (~((~locals[80] ^ locals[32]) & locals[86]) ^ locals[80] ^ locals[32]) & locals[26] ^ locals[80] ^ locals[77]) & locals[7]
               ^ ~((~(~locals[80] & locals[77]) & locals[32] ^ locals[77]) & ~locals[7])) & 0x3ffffffc;
dst[6] = (((locals[65] & locals[28]) << 3 ^ locals[21] & 0xfffffff8) & 0x3ffffffc ^ (locals[13] & 0x7ffffff) << 3)
               & (~(locals[28] << 3) & locals[65] << 3 ^ locals[13] << 3 ^ 7) ^ locals[21] & 0x3ffffff8;
dst[7] = ((~((~((locals[1] ^ locals[67] ^ locals[59]) & locals[115]) ^ (locals[67] ^ locals[115] ^ locals[59]) & locals[29] ^
                    locals[67] & (locals[1] ^ locals[59]) ^ locals[1]) & locals[68]) ^ (locals[1] ^ locals[67]) & locals[115] ^ locals[1] ^
                locals[46]) & (~locals[8] ^ locals[76]) ^ ~(~locals[76] & locals[8])) & 0x3ffffffc;
locals[77] = ~((locals[81] ^ locals[25]) & locals[96]);
dst[8] = (~((((~locals[18] ^ locals[43] ^ locals[96]) & locals[35] ^ locals[18] ^ locals[43] ^ locals[96]) & locals[25] ^
                   ((locals[35] ^ locals[25]) & locals[96] ^ locals[35] ^ locals[25]) & locals[81] ^ locals[18]) & ~locals[24]) ^
               (~((locals[77] ^ locals[94] ^ locals[35] ^ locals[81] ^ locals[25]) & locals[18]) ^
                (locals[77] ^ locals[81] ^ locals[25]) & locals[35] ^ locals[25]) & locals[24]) & 0x3ffffffc;
locals[35] = (locals[113] ^ locals[10]) & locals[37];
dst[9] = (((~locals[70] ^ locals[69] ^ locals[3] ^ locals[39]) & locals[122] & locals[119] ^
                 ((locals[70] ^ locals[69]) & locals[119] ^ ~locals[105] ^ locals[70]) & locals[39] ^ (locals[70] ^ locals[3]) & locals[69]
                ^ locals[3]) & (~locals[4] ^ locals[14]) ^ ~locals[14] & locals[4]) & 0x3ffffffc;
dst[10] = ((~((~((locals[10] ^ ~locals[44]) & locals[113]) ^ (locals[113] ^ ~locals[44]) & locals[92] ^ locals[35]) & locals[9]) ^
                  (~(~locals[10] & locals[37]) ^ ~locals[92] & locals[44] ^ locals[10]) & locals[113] ^ locals[50] ^ locals[44]) &
                 ((locals[113] & locals[10] ^ locals[92] ^ locals[35]) & (locals[9] ^ locals[44]) ^ locals[44] ^ locals[113]) ^ ~locals[50])
                & 0x3ffffffc;
dst[0xb] = ((((locals[71] ^ locals[23]) & locals[38] ^ (~locals[38] ^ locals[23]) & locals[98] ^
                    ~(locals[64] & (locals[71] ^ locals[38])) ^ locals[23]) & locals[31] ^
                   (locals[23] & locals[98] ^ locals[64] & ~locals[71] ^ locals[71]) & locals[38] ^ locals[71]) & (~locals[16] ^ locals[57])
                 ^ ~(~locals[57] & locals[16])) & 0x3ffffffc;
  }
}
