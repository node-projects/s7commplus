// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[94] = locals[93] >>> 0xe;
locals[12] = (~((~locals[30] ^ locals[10] ^ locals[84]) & locals[59]) ^ locals[30] ^ locals[10] ^ locals[84]) & locals[13] ^
               ((locals[13] ^ locals[59]) & locals[84] ^ locals[13] ^ locals[59]) & locals[122] ^ locals[59] ^ locals[10];
locals[33] = (locals[77] ^ locals[88]) << 0x12;
locals[18] = locals[18] >>> 0xe;
locals[84] = ~(~((locals[85] & locals[93]) >>> 0xe) & locals[18]) ^ locals[94];
locals[5] = (~locals[29] ^ locals[32]) & locals[48];
locals[5] = ~((~((~(((locals[56] ^ locals[48]) & locals[32] ^ locals[48]) & locals[82]) ^ locals[56] ^ locals[99] & locals[48]) &
                  locals[36]) ^ locals[5] ^ locals[56]) & locals[119]) ^ (locals[5] ^ locals[56]) & locals[36] ^ locals[5];
locals[56] = ((locals[37] ^ locals[50]) & locals[20] ^ (locals[41] ^ locals[50]) & locals[37] ^ locals[124] & locals[41] ^ locals[62] ^
               locals[50]) & locals[113] ^ (~locals[50] & locals[20] ^ locals[124] & locals[41]) & locals[37] ^ locals[50];
locals[36] = ~(~locals[94] & locals[85] >>> 0xe) & locals[18] ^ locals[94];
locals[24] = locals[24] & locals[127];
locals[38] = locals[123] >>> 0x16;
locals[48] = ((locals[92] ^ locals[1]) & locals[90] ^ locals[64] & locals[1] ^ ~locals[24]) & locals[6] ^
               (locals[83] & locals[127] ^ ~locals[1] & locals[90]) & locals[92] ^ locals[90];
locals[47] = ~(~(locals[63] >>> 0x16) & locals[96] >>> 0x16) ^ locals[38];
locals[77] = (locals[88] & locals[71] ^ locals[77]) >>> 10;
locals[39] = locals[39] << 0x12;
locals[41] = ~(locals[88] << 0x12) & locals[39] ^ locals[71] << 0x12;
locals[45] = ~((locals[96] & locals[63]) >>> 0x16) ^ locals[38];
locals[29] = (locals[62] ^ locals[50]) & locals[37];
locals[46] = (~((~locals[37] ^ locals[50]) & locals[113]) ^ ~locals[50] & locals[37] ^ locals[50]) & locals[20] ^
               (~((~locals[113] ^ locals[37]) & locals[62]) ^ locals[113] ^ locals[37]) & locals[124] ^
               (~locals[29] ^ locals[62] ^ locals[50]) & locals[113] ^ locals[29] ^ locals[62];
locals[60] = ~locals[44];
locals[29] = (locals[60] ^ locals[79]) & locals[14];
locals[29] = (~locals[54] & locals[81] ^ ~locals[29] ^ locals[60] & locals[79]) & locals[3] ^
               (locals[60] & locals[79] ^ locals[29] ^ locals[54]) & locals[81] ^ locals[79] ^ locals[14];
locals[21] = ((locals[44] ^ locals[79] ^ locals[81]) & locals[3] ^ (locals[60] ^ locals[79]) & locals[81] ^ locals[79]) & locals[14] ^
               ((locals[44] ^ locals[81]) & locals[3] ^ locals[60] & locals[81]) & locals[79] ^
               (~((~locals[79] ^ locals[14] ^ locals[81]) & locals[3]) ^ locals[79] ^ locals[14] ^ locals[81]) & locals[54] ^ locals[3] ^
               locals[81];
locals[81] = (~((locals[81] ^ locals[54]) & locals[3]) ^ locals[44] ^ locals[81] ^ locals[54]) & (locals[79] ^ locals[14]) ^ locals[3] ^
               locals[81];
locals[66] = locals[96] << 6;
locals[60] = ~(~(locals[63] << 6) & locals[123] << 6) ^ locals[66];
locals[122] = (locals[13] ^ locals[28] ^ locals[30] ^ locals[122]) & locals[59] ^ (locals[13] ^ locals[19] ^ locals[122]) & locals[10] ^
                locals[28] ^ locals[30] ^ locals[122];
locals[30] = ~locals[94] ^ locals[85] >>> 0xe;
locals[82] = (((~((locals[99] ^ locals[34]) & locals[119]) ^ locals[99] & locals[34] ^ locals[32]) & locals[82] ^
                 (~(locals[119] & ~locals[34]) ^ locals[34]) & locals[32] ^ locals[119] ^ locals[34]) & locals[43] ^
                (~(locals[32] & locals[82] & ~locals[34]) ^ locals[34]) & locals[119] ^ locals[82]) & locals[27] ^
               (~((~(locals[32] & locals[34] & locals[114]) ^ locals[32]) & locals[82]) ^ locals[43] ^ locals[34] & locals[114]) &
               locals[119] ^ locals[43] ^ locals[82];
locals[43] = (~((locals[115] ^ locals[25]) & locals[53]) ^ (locals[25] ^ ~locals[124]) & locals[37] ^ locals[115] ^ locals[25]) &
               locals[62] ^ (locals[124] & locals[37] ^ locals[115] & locals[87] ^ locals[53]) & locals[25] ^ locals[37] ^ locals[53];
locals[18] = ~((~(locals[7] & (~locals[15] ^ locals[22])) ^ locals[15] ^ locals[22]) & locals[12]) ^
               ~(locals[122] & (~locals[15] ^ locals[22])) & locals[7] ^ ~locals[22] & locals[15] ^ locals[55] ^ locals[22];
locals[32] = ~(locals[88] >>> 10) ^ locals[71] >>> 10;
locals[62] = (locals[37] ^ ~locals[124]) & locals[62];
locals[37] = (~locals[62] ^ locals[124] ^ locals[37]) & locals[113] ^ (locals[124] ^ locals[37] ^ locals[62]) & locals[50] ^ locals[37];
locals[13] = (locals[65] ^ locals[75]) & (~locals[37] ^ locals[56]) & locals[46] ^ locals[75] ^ locals[56];
locals[14] = ((locals[22] ^ locals[12] ^ locals[15] ^ locals[122]) & locals[7] ^ locals[12] ^ locals[15]) & locals[55] ^
               locals[7] & (locals[12] ^ locals[15]) ^ locals[12] ^ locals[22];
locals[124] = ~(~(locals[123] << 6) & locals[66]) ^ locals[63] << 6;
locals[34] = ~(locals[96] >>> 0x16) & locals[38] ^ locals[63] >>> 0x16;
locals[62] = locals[116] >>> 0x1a;
locals[20] = ~(~(locals[106] >>> 0x1a) & locals[43] >>> 0x1a) ^ locals[62];
locals[114] = ~((locals[73] & locals[95]) << 10) ^ locals[57];
locals[27] = ~(locals[93] << 0xe) ^ locals[35];
locals[94] = ~(((locals[70] ^ locals[82]) & (locals[74] ^ locals[42]) ^ locals[9] ^ locals[74]) & locals[51]) ^
               (~(locals[74] & locals[42]) ^ locals[9]) & locals[91] ^ locals[70];
locals[19] = ~(~locals[39] & locals[71] << 0x12) ^ locals[88] << 0x12;
locals[119] = (locals[81] ^ locals[21]) >>> 0x11;
locals[39] = (~(locals[29] >>> 0x11 & ~(locals[81] >>> 0x11)) ^ ~((locals[81] ^ locals[29]) >>> 0x11) & locals[21] >>> 0x11) &
               0x7fff;
locals[55] = ~((~((locals[55] ^ locals[15] ^ locals[22]) & locals[122]) ^ (locals[15] ^ locals[22]) & locals[55] ^ locals[22]) & locals[7]
                ) ^ (~((~locals[55] ^ locals[15] ^ locals[22]) & locals[7]) ^ locals[55] ^ locals[15] ^ locals[22]) & locals[12] ^
               (locals[55] ^ locals[22]) & locals[15] ^ locals[55];
locals[22] = ~(~(locals[43] >>> 0x1a) & locals[62]) ^ locals[106] >>> 0x1a;
locals[50] = (~((locals[25] ^ locals[76]) & locals[115]) ^ locals[105] ^ locals[25] ^ locals[4]) & locals[67] ^
               (locals[105] ^ locals[115]) & locals[68] ^ locals[105] ^ locals[115];
locals[122] = ~(locals[21] >>> 0x11) & locals[81] >>> 0x11;
locals[21] = locals[21] << 0xb;
locals[96] = ~((locals[81] & locals[29]) << 0xb) ^ locals[21];
locals[64] = ((locals[64] ^ locals[1]) & locals[90] ^ ~locals[1] & locals[92] ^ locals[1]) & locals[6] ^
               (~(locals[83] & locals[64]) ^ locals[92]) & locals[127] ^ (locals[92] & locals[1] ^ ~locals[24]) & locals[90];
locals[38] = locals[55] >>> 0xd;
locals[113] = ~(locals[14] >>> 0xd);
locals[10] = (~((locals[18] & locals[14]) >>> 0xd) ^ locals[38] & locals[113]) & 0x7ffff;
locals[73] = (~(locals[73] << 10) & locals[57] ^ ~(locals[95] << 10)) & 0xfffffc00;
locals[12] = (locals[2] ^ locals[56]) & locals[65];
locals[28] = (locals[2] ^ locals[46]) & locals[56];
locals[28] = ~((~locals[56] & locals[2] ^ ~locals[12]) & locals[75]) ^ ~((~locals[65] ^ locals[56]) & locals[37]) & locals[46] ^
               (~locals[28] ^ locals[2] ^ locals[46]) & locals[65] ^ locals[2] ^ locals[28];
locals[59] = ~(locals[14] << 0xf);
locals[71] = locals[18] << 0xf;
locals[3] = locals[71] ^ locals[59];
locals[57] = ((locals[51] ^ locals[42]) & locals[70] ^ (locals[9] ^ locals[82]) & locals[51] ^ locals[9]) & locals[74] ^
               (~((locals[42] ^ locals[82]) & locals[70]) ^ locals[42] & locals[82] ^ locals[9]) & locals[51] ^
               ((locals[9] ^ locals[70] ^ locals[51]) & locals[74] ^ locals[9] ^ locals[70] ^ locals[51]) & locals[91] ^ locals[9];
locals[66] = ~((locals[63] & locals[123]) << 6) ^ locals[66];
locals[38] = ~locals[38];
locals[113] = (locals[18] >>> 0xd & locals[113] ^ locals[38]) & 0x7ffff;
locals[65] = ((~locals[2] ^ locals[46]) & locals[56] ^ ~locals[37] & locals[46] ^ locals[12]) & locals[75] ^
               (locals[65] & ~locals[2] ^ locals[37] & locals[46] ^ locals[2]) & locals[56] ^ locals[65];
locals[93] = (~locals[11] ^ locals[27]) & (~(~(~(locals[93] << 0xe) & locals[35]) & locals[49]) ^ locals[35]);
locals[15] = ~((~(locals[61] & (locals[11] ^ locals[27])) ^ locals[11] ^ locals[72] ^ locals[93]) & locals[17]) ^
               (locals[72] & (locals[11] ^ locals[27]) ^ locals[11] ^ locals[27]) & locals[61] ^ (locals[93] ^ locals[27]) & locals[72] ^
               ~locals[27] & locals[11];
locals[37] = (locals[38] & locals[14] >>> 0xd ^ ~(locals[18] >>> 0xd)) & 0x7ffff;
locals[63] = locals[43] << 2;
locals[56] = ~(~(locals[106] << 2) & locals[116] << 2) ^ locals[63];
locals[35] = (locals[9] ^ locals[91]) & locals[74];
locals[92] = (locals[24] ^ locals[90] ^ locals[1]) & locals[6] ^ (locals[24] ^ locals[1]) & locals[90] ^ locals[92];
locals[74] = (~locals[82] & locals[51] ^ ~locals[35] ^ locals[9] ^ locals[91]) & locals[70] ^
               (locals[9] ^ locals[91] ^ locals[35] ^ locals[82]) & locals[51] ^ locals[9] ^ locals[74];
locals[42] = ~((locals[72] ^ locals[61] ^ locals[11] ^ locals[93]) & locals[17]) ^ (locals[61] ^ locals[11] ^ locals[93]) & locals[72] ^
               locals[61] ^ locals[93] ^ locals[27];
locals[24] = locals[52] ^ locals[74];
locals[2] = ((locals[114] ^ locals[45]) & locals[34] ^ locals[114] ^ locals[45]) & locals[40] ^
              ~(((locals[40] ^ locals[34]) & locals[45] ^ locals[40] ^ locals[34]) & locals[47]) ^
              ~((locals[40] ^ locals[34]) & locals[73]) & locals[114] ^ locals[34];
locals[62] = ~((locals[43] & locals[106]) >>> 0x1a) ^ locals[62];
locals[70] = locals[69] ^ locals[50];
locals[67] = locals[70] & ((~((~(locals[105] & locals[76]) ^ locals[8] & locals[53]) & locals[67]) ^
                          (~locals[4] ^ locals[25]) & locals[105] ^ locals[68]) & locals[115] ^
                         ((locals[67] & locals[89] ^ locals[25]) & locals[68] ^ locals[67] ^ locals[25]) & locals[105] ^ locals[68] ^
                        locals[67]);
locals[4] = ~((locals[92] ^ locals[64]) & locals[48]) ^ ~locals[64] & locals[92] ^ locals[69] & locals[50] ^ locals[67] ^ locals[64];
locals[38] = ~(locals[13] >>> 0x19) & locals[28] >>> 0x19;
locals[68] = (locals[65] ^ locals[13]) >>> 0x19 ^ locals[38];
locals[1] = ~locals[84];
locals[6] = locals[33] & (locals[30] ^ locals[36]);
locals[12] = (~locals[33] ^ locals[30] ^ locals[36]) & locals[84];
locals[93] = ((locals[33] ^ locals[1] ^ locals[30] ^ locals[36]) & locals[19] ^ locals[6] ^ locals[12] ^ locals[36]) & locals[41] ^
               ((locals[84] ^ locals[30] ^ locals[36]) & locals[19] ^ locals[84] ^ locals[30] ^ locals[36]) & locals[33] ^
               (locals[1] ^ locals[36]) & locals[30] ^ locals[84];
locals[82] = ~locals[86] ^ locals[26];
locals[35] = ~(locals[82] & locals[58]) ^ ~locals[86] & locals[26];
locals[7] = ~((locals[80] ^ locals[35]) & locals[32]) ^ locals[80] & locals[35] ^ locals[77];
locals[25] = ~(locals[81] << 0xb) & locals[29] << 0xb ^ locals[21] ^ 0x7ff;
locals[115] = ~locals[94] & locals[57];
locals[123] = (locals[52] ^ locals[5]) & locals[16];
locals[35] = ((~locals[94] ^ locals[5]) & locals[52] ^ (locals[52] ^ locals[94]) & locals[57] ^ locals[123] ^ locals[5]) & locals[74] ^
               (~(~locals[5] & locals[16]) ^ locals[115] ^ locals[94]) & locals[52];
locals[105] = ~locals[69] ^ locals[50];
locals[94] = (locals[57] ^ locals[94]) & locals[74] ^ ~locals[52] & locals[5] ^ locals[115] ^ locals[123] ^ locals[52] ^ locals[94];
locals[81] = ~(locals[29] << 0xb) & locals[21] ^ (locals[81] ^ locals[29]) << 0xb;
locals[29] = (~(locals[65] >>> 0x19) & locals[13] >>> 0x19 ^ ~(locals[28] >>> 0x19)) & 0x7f;
  }
}
