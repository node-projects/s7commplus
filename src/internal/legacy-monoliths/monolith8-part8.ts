// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[68] = (~(~locals[32] & locals[79]) ^ locals[32]) & locals[7];
locals[68] = (((locals[50] ^ locals[14] ^ locals[12]) & locals[79] ^ locals[50] ^ locals[14] ^ locals[12]) & locals[7] ^ locals[79] ^
                  locals[32]) & locals[16] ^ (locals[68] ^ locals[79] ^ locals[32]) & locals[14] ^ locals[68];
locals[12] = (~(locals[31] & ~locals[3]) ^ locals[3]) & locals[62];
locals[18] = (~locals[12] ^ locals[3]) & locals[42];
locals[56] = (locals[31] & locals[3] & ~locals[62] & locals[17] ^ ~locals[18]) & locals[92] ^ locals[18] ^ locals[17];
locals[84] = ((~locals[26] ^ locals[83] ^ locals[5] ^ locals[69]) & locals[24] ^ locals[83] ^ locals[69]) & locals[40] ^
                 (locals[83] ^ locals[69]) & locals[24] ^ locals[83] ^ locals[69];
locals[46] = ~locals[23];
locals[37] = locals[34] & (locals[103] ^ locals[46]);
locals[95] = ~((~((~(locals[19] & locals[103]) ^ locals[34] ^ locals[51]) & locals[72]) ^ (~locals[37] ^ locals[23]) & locals[51] ^
                    locals[34]) & locals[22]) ^
                 (~((~(locals[19] & locals[23]) ^ locals[34] ^ locals[51]) & locals[103]) ^ locals[34] ^ locals[51] ^ locals[19] & locals[23])
                 & locals[72] ^ (~(locals[103] & locals[46]) & locals[51] ^ locals[23]) & locals[34] ^ locals[23];
locals[49] = (~((locals[1] & locals[7] ^ locals[11] ^ locals[79]) & locals[75]) ^ (~(locals[1] & locals[79]) ^ locals[82]) & locals[49] ^
                  locals[7]) & locals[32] ^ ((locals[49] & locals[1] ^ locals[82]) & locals[7] ^ locals[79]) & locals[75] ^ locals[7] ^ locals[79];
locals[82] = ((locals[51] ^ locals[19] & locals[72]) & locals[23] ^ locals[34] ^ locals[51]) & locals[22] ^
                 (locals[34] ^ locals[19] & locals[72]) & locals[23] ^ locals[34] ^ locals[51];
locals[18] = (locals[22] & locals[103] ^ locals[23]) & 0x80000000;
locals[37] = ~(((~(locals[34] & locals[46]) ^ locals[23]) & locals[103] ^ (locals[23] ^ locals[103] ^ locals[37]) & locals[22] ^
                    locals[34] ^ locals[23]) & locals[51]) ^ (~locals[22] ^ locals[23]) & locals[34] ^ locals[22] ^ locals[23];
locals[11] = ~locals[95];
locals[38] = (~((~((~((locals[3] ^ ~locals[31]) & locals[92]) ^ locals[31] ^ locals[3]) & locals[62]) ^
                     (~(locals[92] & ~locals[31]) ^ locals[31]) & locals[3] ^ locals[92]) & locals[42]) ^ locals[92] ^ locals[3]) & locals[17]
                 ^ locals[92] & ~locals[3] ^ locals[3];
locals[75] = (locals[82] & locals[95] ^ locals[37] & locals[11]) & 0x80000000;
locals[31] = ((~(locals[92] & ~locals[62]) ^ locals[62]) & locals[31] & locals[42] ^ locals[92]) & locals[3] ^
                 (~((locals[3] ^ locals[12]) & locals[92]) ^ locals[3]) & locals[17];
locals[1] = ~((~(locals[26] & ~locals[24]) ^ locals[24]) & locals[83]) & locals[40] ^
                ((~(~locals[40] & locals[69]) ^ locals[40]) & locals[5] ^ locals[40] ^ ~locals[40] & locals[69]) & locals[24];
locals[55] = locals[1] & locals[84];
locals[17] = (locals[22] & (locals[103] ^ locals[46]) ^ locals[103]) & 0x80000000;
locals[99] = ~locals[76] ^ locals[30];
locals[42] = (locals[37] ^ locals[82] & locals[11]) & 0x80000000;
locals[3] = ((~((~(locals[56] & locals[99]) ^ locals[76] ^ locals[30]) & locals[80]) ^ locals[30] & ~locals[56] ^ locals[56]) & locals[38]
                 ^ (~((~(locals[80] & ~locals[56]) ^ locals[56]) & locals[30]) ^ locals[56]) & locals[76]) & locals[31] ^
                (~((~(~locals[80] & locals[38]) ^ locals[80]) & locals[30]) ^ locals[38]) & locals[56] & locals[76];
locals[62] = ~locals[30];
locals[45] = locals[49] & locals[62];
locals[46] = ((locals[63] & (locals[49] ^ locals[30]) ^ locals[30] ^ locals[45]) & locals[35] ^ ~locals[63] & locals[49] & locals[30]) &
                 locals[76] & locals[80] ^
                 ~((~((~(locals[80] & locals[62]) ^ locals[30]) & locals[63]) ^ locals[30] ^ locals[80] & locals[62]) & locals[49]) &
                 locals[35] ^ locals[30];
locals[1] = locals[1] ^ locals[84];
locals[84] = ~(((~((~(locals[40] & ~locals[24]) ^ locals[24]) & locals[69]) ^ locals[24]) & locals[83] ^
                    ((locals[26] & locals[5] ^ locals[69]) & locals[24] ^ locals[26]) & locals[40] ^ (~locals[5] ^ locals[69]) & locals[24]) &
                   locals[1]) ^ locals[84];
locals[24] = (~locals[103] & locals[22] ^ locals[23]) & 0x80000000 ^ 0x7fffffff;
locals[40] = locals[84] << 8;
locals[23] = ~locals[40] & locals[1] << 8;
locals[69] = ~locals[23] & locals[55] << 8 ^ locals[1] << 8;
locals[5] = locals[31] & (locals[13] ^ locals[73]);
locals[83] = ~locals[31];
locals[41] = ((~((~locals[5] ^ locals[15] ^ locals[73]) & locals[38]) ^ locals[15] ^ locals[73]) & locals[56] ^ locals[5]) & locals[52] ^
                 (locals[38] & locals[73] & locals[83] ^ locals[31]) & locals[56] ^ locals[73];
locals[92] = (locals[1] ^ locals[84]) << 8 ^ 0xff;
locals[22] = locals[38] ^ locals[76];
locals[44] = (locals[95] & ~locals[82] ^ locals[37] & locals[11]) & 0x80000000;
locals[70] = locals[30] ^ ~(locals[80] & locals[99]);
locals[12] = (~((~(locals[31] & locals[99]) ^ locals[38] & locals[99] ^ locals[76] ^ locals[30]) & locals[80]) ^
                  locals[30] & (locals[38] ^ locals[83]) ^ locals[31] ^ locals[38]) & locals[56] ^ locals[31] & locals[70];
locals[45] = (~(((~((locals[30] ^ ~locals[49]) & locals[76]) ^ locals[30] ^ locals[45]) & locals[80] ^ locals[30] ^ locals[45]) &
                    locals[35]) ^ (~((~(locals[76] & locals[62]) ^ locals[30]) & locals[80]) ^ locals[30]) & locals[49] ^ locals[30]) &
                 locals[63] ^ (((locals[35] & ~locals[49] ^ locals[49]) & locals[30] ^ locals[49] ^ locals[35]) & locals[76] ^
                           (locals[49] ^ locals[35]) & locals[30] ^ locals[49] ^ locals[35]) & locals[80] ^
                 locals[35] & (locals[49] ^ locals[30]) ^ locals[30];
locals[62] = ~locals[96];
locals[54] = locals[33] ^ locals[62];
locals[5] = (~(locals[22] & locals[54]) ^ locals[96] ^ locals[33]) & locals[12];
locals[26] = (~(((locals[12] ^ locals[3]) & locals[96] ^ locals[12] ^ locals[3]) & locals[22]) ^ locals[12] & locals[62]) & locals[33] ^
                 (locals[3] & locals[22] & locals[54] ^ locals[5]) & locals[81] ^ locals[3];
locals[40] = ~((locals[23] ^ locals[40]) & locals[55] << 8) ^ locals[40];
locals[30] = (locals[49] & locals[70] ^ locals[35] ^ locals[30]) & locals[63] ^ (locals[35] ^ ~(locals[80] & locals[99])) & locals[49] ^
                 locals[35] ^ locals[30];
locals[49] = ~(((~(locals[38] & (locals[13] ^ locals[73])) ^ locals[15] ^ locals[73]) & locals[52] ^ ~locals[38] & locals[73]) &
                   locals[31]) & locals[56] ^ locals[73];
locals[80] = ~locals[22];
locals[5] = (~(((~(locals[33] & locals[62]) ^ locals[96]) & locals[22] ^ locals[5]) & locals[81]) ^
                 (~(locals[22] & locals[62]) ^ locals[96]) & locals[12] & locals[33]) & locals[3] ^
                ~((~((~(locals[80] & locals[81]) ^ locals[22]) & locals[96]) ^ locals[22]) & locals[12]) & locals[33];
locals[32] = (~((~((~(locals[16] & ~locals[32]) ^ locals[32]) & locals[79]) ^ locals[32]) & locals[14]) ^
                  ~(((locals[14] ^ locals[79]) & locals[32] ^ locals[14] ^ locals[79]) & locals[50]) & locals[16] ^
                  (~locals[16] ^ locals[79]) & locals[32] ^ locals[79]) & locals[7] ^
                 (((~(~locals[50] & locals[79]) ^ locals[50]) & locals[14] ^ ~locals[50] & locals[79] ^ locals[50]) & locals[32] ^ locals[79])
                 & locals[16] ^ locals[14] & (locals[79] ^ locals[32]) ^ locals[79] ^ locals[32];
locals[50] = ~((((~(locals[15] & (locals[38] ^ locals[83])) ^ locals[38]) & locals[56] ^ locals[31] & locals[15]) & locals[73] ^
                    (~(locals[13] & locals[38]) ^ locals[15]) & locals[56]) & locals[52]) ^
                 (~(locals[73] & locals[83]) ^ locals[31]) & locals[56] ^ locals[31] ^ locals[73];
locals[23] = ~locals[32];
locals[76] = locals[68] & locals[23];
locals[79] = ~locals[94];
locals[83] = ~(((locals[76] ^ locals[32]) & locals[36] ^ locals[76] ^ locals[32]) & locals[94] & locals[53]) ^
                 ~((~(locals[79] & locals[77]) ^ locals[94]) & locals[68] & locals[32]) & locals[36] ^ locals[94];
locals[7] = ~locals[53] ^ locals[77];
locals[16] = (~(locals[23] & locals[94]) ^ locals[32]) & locals[68];
locals[14] = ~(((locals[79] ^ locals[32]) & locals[68] ^ (locals[7] ^ locals[32]) & locals[94] ^ locals[77] ^ locals[32]) & locals[36]) ^
                 (locals[77] ^ locals[32]) & locals[94] ^ locals[16] ^ locals[77] ^ locals[32];
locals[32] = ((~((locals[7] & locals[32] ^ locals[77]) & locals[68]) ^ locals[23] & locals[77] ^ locals[53]) & locals[94] ^
                  (~locals[76] ^ locals[32]) & locals[77] ^ locals[68] ^ locals[32]) & locals[36] ^
                 (locals[79] & locals[32] ^ locals[16]) & locals[77] ^ ~locals[53] & locals[94] ^ locals[76] ^ locals[32];
locals[23] = locals[41] ^ locals[50];
locals[16] = ~((~locals[30] ^ locals[45]) & locals[49]) ^ locals[30] ^ locals[45];
locals[36] = ~((((locals[41] ^ locals[23] & locals[49]) & locals[45] ^ locals[41] ^ locals[23] & locals[49]) & locals[30] ^ locals[45] ^
                    locals[50]) & locals[46]) ^ (locals[45] ^ locals[50]) & locals[30];
locals[63] = ~locals[49];
locals[7] = ((~(locals[16] & locals[50]) ^ locals[45] & locals[63] ^ locals[49]) & locals[46] ^
                 (~((~locals[45] ^ locals[50]) & locals[49]) ^ locals[45] ^ locals[50]) & locals[30]) & locals[41] ^
                ~(locals[30] & (locals[45] ^ locals[46]) & locals[49]) & locals[50] ^ locals[45];
locals[77] = ~((~(((locals[95] ^ ~locals[82]) & locals[37] ^ locals[82] & locals[11]) & locals[41]) ^ locals[95] ^ locals[49]) &
                   locals[50]) ^ (locals[11] ^ locals[49]) & locals[41];
locals[35] = (locals[40] ^ 0xffffff7f) & locals[69];
locals[53] = locals[92] ^ locals[40] & 0x80 ^ locals[35] ^ 0xffffff7f;
locals[94] = locals[3] ^ locals[33];
locals[31] = (locals[14] ^ locals[83]) & locals[32] ^ locals[83];
locals[79] = (locals[40] ^ 0x80) & locals[92] ^ locals[69] ^ locals[40] & 0x80;
locals[76] = (locals[30] ^ locals[46]) & locals[45];
locals[76] = ~(((locals[30] & locals[63] ^ locals[46] & locals[16]) & locals[41] ^ (locals[30] ^ locals[46] ^ locals[76]) & locals[49] ^
                    locals[30] ^ locals[46]) & locals[50]) ^
                 ~(((locals[45] ^ locals[46]) & locals[49] ^ locals[45] ^ locals[46]) & locals[41]) & locals[30] ^ locals[46] ^ locals[76];
locals[16] = ~((~locals[50] ^ locals[49]) & locals[95]) ^ locals[50] ^ locals[49];
locals[46] = (((locals[11] ^ locals[50]) & locals[41] ^ (locals[41] ^ locals[95] & locals[23]) & locals[49]) & locals[82] ^
                  locals[41] & locals[16]) & locals[37] ^ ~(locals[82] & locals[16]) & locals[41] ^ locals[50];
locals[35] = locals[40] & 0xffffff7f ^ locals[92] ^ locals[35];
locals[16] = (locals[41] ^ locals[49]) & locals[95] ^ locals[41] ^ locals[49];
locals[30] = (~locals[35] ^ locals[79]) & locals[93];
locals[92] = (((locals[95] & locals[23] ^ locals[50]) & locals[49] ^ (locals[95] ^ locals[50]) & locals[41]) & locals[82] ^
                  locals[16] & locals[50]) & locals[37] ^ (locals[82] & locals[16] ^ locals[95] ^ locals[49]) & locals[50] ^
                 (locals[95] ^ locals[49]) & locals[41] ^ locals[95] ^ locals[49];
locals[68] = locals[65] & locals[53];
locals[95] = (~((locals[30] ^ locals[35] ^ locals[79]) & locals[53]) ^ locals[65] & locals[35] ^ locals[93]) & locals[6] ^ locals[68] ^
                 locals[93];
locals[11] = ~((~(((~locals[30] ^ locals[79]) & locals[53] ^ locals[35] & locals[93]) & locals[43]) ^
                    (locals[65] & locals[79] ^ locals[93]) & locals[53] ^ locals[93]) & locals[6]) ^
                 ((~(locals[65] & locals[79]) ^ locals[93]) & locals[43] ^ locals[93]) & locals[53];
locals[16] = ~(~(~locals[92] & locals[46]) & locals[77] & 0x80000000) ^ locals[92] & 0x80000000;
locals[69] = ~(~locals[32] & locals[83]) & locals[14] ^ locals[83];
locals[30] = (~locals[46] ^ locals[77]) & 0x80000000;
locals[46] = (locals[92] & locals[77] ^ locals[46]) & 0x80000000;
locals[32] = ~(~(locals[32] & locals[83]) & locals[14]) ^ locals[32];
locals[68] = (((~(~locals[79] & locals[43]) ^ locals[79]) & locals[93] ^ locals[79]) & locals[53] ^ locals[93]) & locals[6] ^
                 (~((~locals[68] ^ locals[93]) & locals[6]) ^ locals[68] ^ locals[93]) & locals[35] & locals[43] ^ locals[68];
locals[6] = (~locals[84] ^ locals[55]) & locals[1];
locals[82] = ~((locals[6] ^ locals[55] ^ locals[68]) & locals[11]) ^ (~locals[6] ^ locals[55]) & locals[68];
locals[6] = ~locals[68];
locals[92] = (~((~((~locals[84] ^ locals[55]) & locals[68]) ^ locals[84] ^ locals[55]) & locals[11]) ^ locals[84] ^ locals[55]) &
         locals[1] ^ (~(locals[6] & locals[55]) ^ locals[68] ^ locals[95]) & locals[11] ^ locals[6] & locals[95] ^ locals[55];
locals[11] = ((~(locals[84] & (locals[6] ^ locals[11])) ^ locals[68] ^ locals[11]) & locals[1] ^
                  (~(locals[1] & (locals[6] ^ locals[11])) ^ locals[68] ^ locals[11]) & locals[55]) & locals[95] ^ locals[68] ^ locals[11];
locals[14] = ~(~locals[82] & locals[92]) & locals[11] ^ locals[82];
locals[95] = (~(~locals[11] & locals[82]) ^ locals[11]) & locals[92] ^ locals[11] & locals[82];
locals[82] = ~locals[92] ^ locals[82];
locals[93] = ~(~(locals[95] >>> 0x10) & locals[82] >>> 0x10) & locals[14] >>> 0x10 ^ locals[82] >>> 0x10;
locals[6] = (locals[95] ^ locals[82]) << 0x10;
locals[53] = ~(~((locals[82] & locals[95]) >>> 0x10) & locals[14] >>> 0x10) ^ locals[95] >>> 0x10;
locals[84] = (locals[95] ^ locals[82]) >>> 0x10;
  }
}
