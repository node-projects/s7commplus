// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[19] = (locals[24] ^ locals[42]) << 2;
locals[35] = ((~((~((locals[22] ^ locals[92]) & locals[97]) ^ locals[22] & locals[92] ^ locals[54]) & locals[35]) ^
                   (~(locals[22] & locals[92]) ^ locals[54]) & locals[97] ^ locals[54] ^ locals[92]) & locals[95] ^
                  (~locals[92] & locals[35] & locals[97] ^ locals[92]) & locals[54] ^ locals[35]) & locals[99] ^
                 (~(~(~(locals[5] & locals[92]) & locals[97]) & locals[35]) ^ locals[5] & locals[92]) & locals[54] ^ locals[35];
locals[86] = ((~((~(locals[68] & (locals[69] ^ locals[83])) ^ locals[2] ^ locals[69] & locals[83]) & locals[82]) ^
                   (~(locals[68] & locals[83]) ^ locals[2]) & locals[69] ^ locals[2] ^ locals[68]) & locals[70] ^
                  ~(locals[2] & locals[40]) & locals[68] ^ locals[2]) & locals[71] ^ ~(locals[68] & ~(locals[70] & locals[40])) & locals[2];
locals[94] = ~(locals[33] << 2) & locals[42] << 2 ^ locals[24] << 2;
locals[40] = (~(locals[11] << 2) & locals[1] << 2 ^ ~(locals[26] << 2)) & 0xfffffffc;
locals[30] = (~locals[65] ^ locals[49]) & locals[40] ^ locals[65] ^ 0xfffffffd;
locals[2] = locals[3] ^ ~locals[13];
locals[54] = (~((locals[36] & locals[2] ^ locals[13] ^ locals[3]) & locals[34]) ^ (locals[13] ^ locals[3]) & locals[36] ^ locals[13] ^
                  locals[3]) & locals[15] ^
                 (~((~(~locals[36] & locals[34]) ^ locals[36]) & locals[3]) ^ locals[36] ^ ~locals[36] & locals[34]) & locals[13] ^ locals[34];
locals[69] = (((~((locals[85] ^ locals[13]) & locals[3]) ^ locals[13] & ~locals[85] ^ locals[85]) & locals[15] ^
                   (~(locals[3] & ~locals[85]) ^ locals[85]) & locals[13] ^ locals[85]) & locals[36] ^
                  (~((~(~locals[15] & locals[3]) ^ locals[15]) & locals[85]) ^ locals[3] ^ locals[15]) & locals[13] ^
                  (locals[85] ^ locals[3]) & locals[15] ^ locals[85]) & locals[34] ^
                 (~((~(locals[85] & locals[36] & ~locals[13]) ^ locals[13]) & locals[3]) ^ locals[36]) & locals[15] ^ locals[36];
locals[22] = ~(locals[35] << 4);
locals[41] = locals[39] << 4 & locals[22] ^ locals[35] << 4;
locals[92] = (locals[93] ^ (locals[17] << 2 & ~(locals[37] << 2) ^ ~(locals[18] << 2)) & 0xfffffffc) &
                 (locals[37] & locals[17] ^ locals[18]) << 2;
locals[96] = (~(((~locals[6] ^ locals[96]) & locals[18] ^ locals[6] ^ locals[96]) & locals[23]) ^ locals[96] & locals[18]) & locals[17] ^
                 (~locals[23] ^ locals[96]) & locals[18] ^ locals[23] ^ locals[96];
locals[23] = locals[52] ^ locals[93] ^ locals[92];
locals[83] = (~locals[92] ^ locals[52] ^ locals[93]) & locals[51] ^ locals[77] & locals[23];
locals[6] = locals[52] ^ locals[83];
locals[63] = (locals[12] & locals[14] ^ locals[16] ^ locals[63]) & locals[72] ^ ~(~locals[63] & locals[64]) & locals[16] ^
                 ~(locals[12] & (~locals[72] ^ locals[14]) & locals[32]) ^ locals[63];
locals[95] = ~locals[62] ^ locals[76];
locals[84] = (~(locals[96] & locals[95]) ^ locals[7] & locals[95] ^ locals[62] ^ locals[76]) & locals[75] ^
                 (~((locals[7] ^ ~locals[96]) & locals[76]) ^ locals[96] ^ locals[7]) & locals[62] ^ locals[7] & ~locals[96] ^ locals[96];
locals[16] = (locals[35] ^ locals[39]) & locals[44];
locals[64] = locals[16] << 4;
locals[79] = (((locals[96] ^ locals[7]) & locals[76] ^ locals[96] ^ locals[7]) & locals[62] ^
                  (locals[96] ^ locals[7]) & locals[75] & locals[95]) & locals[78] ^ locals[96] ^ locals[7];
locals[5] = ((locals[19] ^ ~locals[4]) & locals[94] ^ (locals[53] ^ locals[80]) & locals[4] ^ locals[53] & locals[80] ^ locals[19]) &
         locals[45] ^ (~(locals[50] & locals[53]) ^ ~locals[94] & locals[19] ^ locals[80]) & locals[4] ^ locals[80];
locals[14] = ~locals[53];
locals[50] = ((locals[80] ^ locals[94] ^ locals[14]) & locals[4] ^ locals[80] & locals[14]) & locals[45] ^
                 (~((locals[45] ^ ~locals[4]) & locals[94]) ^ locals[4] ^ locals[45]) & locals[19] ^
                 (locals[4] & locals[14] ^ locals[53]) & locals[80] ^ locals[4];
locals[32] = ~(((locals[63] ^ locals[46]) & locals[12] ^ locals[46]) & locals[38]) & locals[67] ^ locals[38];
locals[14] = locals[85] & (locals[36] ^ locals[34]);
locals[2] = ~(locals[85] & locals[2]) ^ locals[13] ^ locals[3];
locals[14] = ~((~(locals[36] & locals[2]) ^ locals[34] & locals[2]) & locals[15]) ^
                 ((locals[36] ^ locals[34] ^ locals[14]) & locals[3] ^ locals[36] ^ locals[34] ^ locals[14]) & locals[13] ^ locals[34] ^
                 locals[14];
locals[77] = (locals[93] ^ locals[92]) & locals[52] ^ ~(locals[51] & locals[23]) ^ locals[77];
locals[13] = (locals[14] ^ locals[54]) << 4;
locals[15] = locals[39] >>> 0x1c;
locals[82] = ~locals[15] & locals[44] >>> 0x1c ^ locals[15];
locals[23] = locals[86] << 4 & ~(locals[100] << 4);
locals[3] = ~(locals[87] << 4) & locals[100] << 4 ^ ~locals[23];
locals[92] = locals[93] ^ locals[83] ^ locals[92];
locals[15] = ~(locals[44] >>> 0x1c) ^ locals[15];
locals[93] = (locals[100] & locals[86] ^ locals[87]) << 4;
locals[22] = locals[39] << 4 ^ locals[22];
locals[83] = ((~(locals[75] & locals[95]) ^ ~locals[76] & locals[62]) & locals[96] ^ locals[78]) & locals[7] ^ locals[96] & locals[78] ^
                 ~locals[76] & locals[62] ^ locals[75] & locals[95];
locals[78] = (~(locals[77] & locals[43]) ^ locals[17] ^ locals[18]) & locals[37];
locals[76] = (~(~locals[77] & locals[17]) ^ locals[77]) & locals[18];
locals[55] = ~((~locals[78] ^ locals[76]) & locals[92]) ^ (~locals[92] ^ locals[77]) & locals[6];
locals[76] = locals[76] ^ locals[78];
locals[56] = ((locals[44] ^ locals[39]) & locals[35]) >>> 0x1c;
locals[75] = ~(locals[87] >>> 0x1c) & locals[86] >>> 0x1c ^ (locals[100] & locals[87]) >>> 0x1c;
locals[95] = ((locals[77] ^ locals[76]) & locals[92] ^ locals[77]) & locals[6] ^ locals[92] & ~locals[77];
locals[62] = locals[83] ^ locals[84];
locals[96] = (~((locals[69] & locals[54]) << 4) & locals[14] << 4 ^ ~(locals[69] << 4)) & 0xfffffff0;
locals[23] = (locals[100] & locals[87]) << 4 ^ locals[23];
locals[7] = locals[38] ^ locals[67];
locals[78] = locals[38] ^ locals[67] ^ locals[81] & locals[7];
locals[38] = ~((locals[12] & locals[78] ^ locals[38] ^ locals[67] ^ locals[81] & locals[7]) & locals[46]) ^
                 locals[63] & locals[12] & locals[78];
locals[53] = (locals[19] ^ locals[45]) & locals[94] ^ locals[53];
locals[45] = (locals[80] ^ locals[19] ^ locals[45] ^ locals[53]) & locals[4] ^ (locals[19] ^ locals[45] ^ locals[53]) & locals[80] ^
                 locals[45];
locals[2] = ~locals[24] & locals[50];
locals[78] = (~(((locals[45] ^ locals[50]) & locals[24] ^ locals[45] ^ locals[50]) & locals[5]) ^ locals[2] ^ locals[24]) & locals[42] ^
                 (~(locals[5] & (locals[45] ^ locals[50])) ^ locals[50]) & locals[24] & locals[33];
locals[12] = (locals[38] & locals[32] ^ locals[7]) >>> 0x1c;
locals[2] = (~((~(locals[5] & ~locals[45]) ^ locals[45]) & locals[50]) ^ locals[45]) & locals[24] & locals[33] ^
                (~((~locals[2] ^ locals[24]) & locals[5]) ^ locals[2] ^ locals[24]) & locals[45] & locals[42];
locals[77] = ~((~(((~(locals[43] & locals[6]) ^ locals[17] ^ locals[18]) & locals[37] ^
                       (~(~locals[6] & locals[17]) ^ locals[6]) & locals[18] ^ locals[6]) & locals[77]) ^ locals[6]) & locals[92]) ^
                 locals[6] & locals[76] ^ locals[77];
locals[51] = ~((locals[77] ^ locals[55]) << 4) & locals[95] << 4 ^ ~(locals[55] << 4) & locals[77] << 4;
locals[17] = (locals[69] & locals[54]) >>> 0x1c ^ 0xfffffff0;
locals[24] = ~locals[45] ^ locals[24];
locals[18] = locals[69] ^ locals[54];
locals[42] = locals[49] ^ 0xffffffff;
locals[5] = (~(locals[32] << 4) & locals[38] << 4 ^ ~(locals[7] << 4)) & 0xfffffff0;
locals[19] = locals[18] >>> 0x1c;
locals[49] = (~locals[40] & locals[65] ^ 2) & locals[49];
locals[4] = ((((locals[30] ^ locals[31]) & locals[42] ^ locals[71]) & locals[49] ^ (~(locals[30] & locals[31]) ^ locals[71]) & locals[42])
                 & locals[70] ^ ~(locals[71] & ~(locals[42] & locals[30])) & locals[49] ^ locals[71]) & locals[68] ^
                ~(~(locals[70] & ~(locals[42] & locals[30])) & locals[49]) & locals[71];
locals[76] = ~(locals[32] >>> 0x1c) & locals[7] >>> 0x1c ^ locals[38] >>> 0x1c ^ 0xfffffff0;
locals[75] = (~(locals[86] >>> 0x1c) & locals[87] >>> 0x1c ^ locals[75] ^ locals[100] >>> 0x1c) &
                 (locals[86] & locals[87] ^ locals[100]) >>> 0x1c ^
                 (~(~(locals[7] << 4) & locals[32] << 4) ^ locals[5] ^ locals[38] << 4) & (locals[38] ^ locals[7] & locals[32]) << 4 ^
                 locals[5] ^ locals[75];
locals[99] = ((locals[14] & locals[18]) >>> 0x1c ^ ~(locals[54] >>> 0x1c)) & 0xf;
locals[46] = (~(locals[7] & locals[32]) & locals[75] ^ locals[32]) & locals[38] ^ locals[75];
locals[34] = ~((locals[2] & locals[78]) << 4) & locals[24] << 4 ^ locals[2] << 4;
locals[92] = (~locals[83] & locals[84] ^ locals[83]) & locals[79] ^ locals[83];
locals[52] = locals[24] >>> 0x1c;
locals[5] = ~((~((~((~locals[30] ^ locals[49]) & locals[42]) ^ locals[49]) & locals[71]) ^ locals[49]) & locals[68]) ^
                locals[71] & locals[49];
locals[36] = ~(~(locals[14] << 4) & locals[54] << 4) & locals[69] << 4 ^ locals[54] << 4;
locals[53] = ~(~(locals[78] >>> 0x1c) & locals[2] >>> 0x1c) ^ locals[52];
locals[50] = ~(locals[38] >>> 0x1c) & locals[32] >>> 0x1c ^ locals[7] >>> 0x1c ^ 0xfffffff0;
locals[73] = (~((locals[22] ^ locals[64]) & locals[50]) ^ locals[22] ^ locals[64]) & locals[12] ^
                 (locals[12] & (locals[22] ^ locals[64]) ^ locals[22] ^ locals[64]) & locals[76] ^ locals[22] ^ locals[64] ^ locals[41];
locals[79] = ~((~locals[84] & locals[79] ^ locals[84]) & locals[83]) ^ locals[79];
locals[83] = ~locals[87];
locals[80] = (locals[24] ^ locals[2]) >>> 0x1c;
locals[94] = locals[93] & locals[83];
locals[6] = (~(locals[23] & (~locals[94] ^ locals[87])) ^ locals[94] ^ locals[87]) & locals[3];
locals[6] = (~((~((~((~locals[93] ^ locals[87]) & locals[23]) ^ locals[93] ^ locals[87]) & locals[3]) ^
                    ~(locals[23] & locals[87]) & locals[93] ^ locals[87]) & locals[100]) ^ locals[6] ^ locals[94] ^ locals[87]) & locals[86] ^
                (~locals[6] ^ locals[94] ^ locals[87]) & locals[100] ^ (locals[93] ^ locals[87]) & locals[23] ^ ~locals[93] & locals[87];
locals[63] = (locals[24] ^ locals[78]) << 4;
locals[43] = ((~((~((locals[93] ^ locals[3]) & locals[87]) ^ locals[93]) & locals[100]) ^ locals[94] ^ locals[87]) & locals[86] ^
                  locals[100] & (~locals[94] ^ locals[87]) ^ locals[93] ^ locals[87]) & locals[23] ^
                 (~locals[3] & locals[100] & locals[86] ^ locals[93]) & locals[87] ^ locals[93];
locals[7] = ~((~(locals[38] & ~locals[32]) ^ locals[32]) & locals[7]) & locals[75] ^ (~locals[38] ^ locals[75]) & locals[32];
locals[52] = ~(~locals[52] & locals[2] >>> 0x1c) & locals[78] >>> 0x1c ^ locals[52];
locals[94] = (~(~locals[49] & locals[30]) ^ locals[49]) & locals[42] & locals[71];
locals[49] = (((~locals[42] & locals[49] ^ locals[42]) & locals[71] ^ (locals[71] ^ locals[49]) & locals[42] & locals[30] ^ locals[49]) &
         locals[68] ^ locals[94]) & locals[70] ^ ~locals[94] & locals[68] ^ locals[49];
locals[30] = locals[15] ^ locals[82];
locals[37] = ~(locals[78] << 4 & ~(locals[2] << 4)) ^ locals[24] << 4;
locals[31] = ~(((locals[30] ^ locals[34]) & locals[37] ^ locals[56] & locals[82] ^ locals[15] & (locals[56] ^ locals[82])) & locals[63]) ^
                 ((locals[56] ^ locals[34]) & locals[82] ^ (locals[56] ^ locals[82] ^ locals[34]) & locals[15] ^ locals[34]) & locals[37] ^
                 locals[15] ^ locals[82] ^ locals[56] & locals[30];
locals[45] = ~locals[100] ^ locals[87];
locals[93] = (~((~((~(locals[23] & locals[45]) ^ locals[100] ^ locals[87]) & locals[3]) ^ locals[100] ^ locals[87]) & locals[86]) ^
                  (~((~(locals[23] & locals[83]) ^ locals[87]) & locals[3]) ^ locals[87]) & locals[100] ^ locals[23] ^ locals[87]) &
         locals[93] ^ (~(locals[45] & locals[86]) ^ locals[100] & locals[83] ^ locals[87]) & locals[23] ^ locals[87];
locals[3] = ~locals[5];
locals[68] = (locals[3] ^ locals[4]) & locals[49];
  }
}
