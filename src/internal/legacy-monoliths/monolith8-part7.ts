// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[81] = ~locals[3];
locals[56] = locals[72] & locals[81];
locals[36] = (~locals[56] ^ locals[3]) & locals[38];
locals[52] = (~locals[36] ^ locals[56] ^ locals[3]) & locals[96];
locals[36] = (~((~((~((~locals[72] ^ locals[3]) & locals[38]) ^ locals[72] ^ locals[3]) & locals[96]) ^ locals[72] ^ locals[36] ^
                     locals[3]) & locals[95]) ^ locals[52] ^ locals[36] ^ locals[56] ^ locals[3]) & locals[12] ^
                 (~locals[52] ^ locals[36] ^ locals[56] ^ locals[3]) & locals[95] ^ locals[72] ^ locals[3];
locals[84] = (~((~locals[33] & locals[84] ^ (locals[84] ^ locals[33]) & locals[5] ^ locals[33]) & locals[30]) & locals[99] ^ locals[30]) &
                 locals[37] ^ (locals[49] & (locals[84] ^ locals[33]) ^ locals[84] ^ locals[33]) & locals[5] ^
                 (~(locals[76] & locals[84]) ^ locals[99] ^ locals[30]) & locals[33] ^ locals[99] ^ locals[30] ^ locals[84];
locals[30] = (locals[7] ^ locals[32]) << 0x10;
locals[37] = ((locals[72] ^ locals[3]) & locals[38] ^ locals[72] ^ locals[3]) & locals[96];
locals[5] = (~((~(~locals[72] & locals[38]) ^ locals[72]) & locals[96]) ^ locals[72]) & locals[3];
locals[76] = (locals[92] ^ locals[42]) >>> 0x10;
locals[96] = (~((~(locals[81] & locals[38]) & locals[72] ^ ~locals[37] ^ locals[3]) & locals[95]) ^ locals[72] ^ locals[5]) & locals[12] ^
                 (~locals[5] ^ locals[72]) & locals[95] ^ (locals[81] ^ locals[96]) & locals[38] ^ locals[96];
locals[5] = ~locals[18];
locals[102] = ~locals[2];
locals[103] = ~((~(((~((locals[2] ^ locals[5]) & locals[63]) ^ locals[2] & locals[5]) & locals[67] ^
                        (~(locals[18] & locals[102]) ^ locals[2]) & locals[63] ^ locals[2]) & locals[39]) ^
                     (~((~(locals[67] & locals[5]) ^ locals[18]) & locals[2]) ^ locals[18] ^ locals[67]) & locals[63] ^
                     locals[67] & (locals[2] ^ locals[5])) & locals[97]) ^
                  ((~(~locals[63] & locals[39] & locals[2]) ^ locals[63]) & locals[18] ^ locals[39] ^ locals[2]) & locals[67] ^ locals[39] ^
                  locals[2];
locals[49] = locals[7] << 0x10;
locals[56] = ~locals[49] & locals[32] << 0x10;
locals[99] = (locals[56] ^ locals[49]) & locals[79] << 0x10 ^ locals[32] << 0x10;
locals[71] = locals[55] << 0x10;
locals[5] = ~(locals[84] << 0x10);
locals[33] = ~(~(locals[71] & locals[5]) & locals[68] << 0x10) ^ locals[71];
locals[52] = (locals[85] ^ locals[4]) << 0x10;
locals[37] = ((locals[95] ^ locals[38]) & locals[3] ^ (locals[95] ^ locals[3]) & locals[12] ^ locals[38]) & locals[72] ^
                 (~locals[95] & locals[12] ^ locals[95]) & locals[3] ^ locals[37];
locals[95] = ~((locals[84] ^ locals[68]) >>> 0x10) & 0xffff;
locals[12] = (~((locals[40] & locals[26]) << 4) & locals[69] << 4 ^ locals[23]) & 0xfffffff0;
locals[38] = ~(~locals[12] & locals[54] & 0xfffffff7) & locals[44] ^ locals[12];
locals[3] = (~locals[22] ^ locals[82]) & locals[15];
locals[23] = (~locals[3] ^ locals[22] ^ locals[82]) & locals[53] ^ (locals[3] ^ locals[22] ^ locals[82]) & locals[77] ^
                 (~locals[22] ^ locals[82]) & locals[11] ^ locals[15];
locals[81] = (locals[84] ^ locals[68]) << 0x10 ^ 0xffff;
locals[15] = ((locals[22] ^ locals[82]) & locals[70] ^ locals[15] ^ locals[77]) & locals[11] ^
                 (~(locals[70] & locals[22]) ^ locals[15] ^ locals[77]) & locals[82] ^ (~locals[15] & locals[53] ^ locals[15]) & locals[77] ^
                 locals[22] ^ locals[15];
locals[5] = ~((locals[55] & locals[68]) << 0x10 & locals[5]) ^ ~locals[71] & locals[84] << 0x10;
locals[70] = (locals[50] ^ 0xffffffff ^ locals[34]) & locals[51] ^ (locals[50] ^ locals[34]) & locals[94] ^ locals[50] & locals[34] ^
                 locals[16];
locals[71] = (~((locals[16] ^ ~locals[51] ^ locals[52]) & locals[50]) ^ (locals[51] ^ locals[16] ^ locals[52]) & locals[34] ^ locals[16])
                 & locals[94] ^ (~((locals[51] ^ locals[52]) & locals[16]) ^ locals[51] ^ locals[52]) & locals[50] ^
                 ((~locals[51] ^ locals[52]) & locals[16] ^ locals[51] ^ locals[52] ^ locals[50]) & locals[34];
locals[3] = ~(~(locals[84] >>> 0x10) & locals[55] >>> 0x10) & locals[68] >>> 0x10;
locals[11] = locals[3] ^ locals[55] >>> 0x10;
locals[77] = locals[37] ^ locals[36];
locals[49] = ~locals[56] & locals[79] << 0x10 ^ locals[49];
locals[56] = (locals[55] & locals[84]) >>> 0x10 ^ locals[3] ^ 0xffff0000;
locals[82] = ~locals[33];
locals[31] = locals[31] & locals[14];
locals[22] = ((locals[33] ^ locals[76]) & locals[81] ^ (locals[82] ^ locals[14]) & locals[76] ^ locals[31]) & locals[5] ^
                 (locals[82] & locals[81] ^ locals[14] & locals[46] ^ locals[33]) & locals[76] ^ locals[33];
locals[52] = (locals[50] ^ locals[34]) & locals[52];
locals[34] = (~locals[52] ^ locals[50]) & locals[16] ^ (locals[52] ^ locals[16] ^ locals[50]) & locals[94] ^ locals[50] ^ locals[34];
locals[16] = ((locals[54] & 0xfffffff7 ^ 8) & locals[12] ^ locals[54] ^ 8) & locals[44] ^ locals[54] ^ locals[12] ^ 8;
locals[72] = ((~(((~locals[34] ^ locals[71]) & locals[4] ^ locals[34]) & locals[78]) ^ ~locals[4] & locals[71] ^ locals[4]) & locals[70] ^
                  (~((~(~locals[71] & locals[78]) ^ locals[71]) & locals[4]) ^ locals[71]) & locals[34]) & locals[85] ^
                 (~((locals[34] ^ locals[70]) & locals[71]) ^ locals[34] ^ locals[70]) & locals[78] ^ locals[70];
locals[73] = (~(((~locals[41] ^ locals[101]) & locals[35] ^ locals[41] ^ locals[101]) & locals[15]) ^ locals[35]) & locals[1] ^
                 ~(locals[101] & ~locals[35]) & locals[15];
locals[94] = ~locals[96];
locals[53] = (~(locals[94] & locals[37]) ^ locals[96]) & locals[36];
locals[3] = ~(((locals[24] ^ locals[75] ^ locals[13]) & locals[80] ^ locals[24] ^ locals[75] ^ locals[13]) & locals[64]) ^
                (~((locals[64] ^ locals[80]) & locals[24]) ^ locals[64] ^ locals[80]) & locals[62] ^ locals[75];
locals[50] = ~((~locals[76] ^ locals[46]) & (locals[5] ^ locals[33]) & locals[14]) ^ locals[5] ^ locals[76];
locals[52] = ~locals[15] ^ locals[35];
locals[51] = locals[101] & locals[52];
locals[52] = (~((~(locals[41] & locals[52]) ^ locals[51] ^ locals[15] ^ locals[35]) & locals[1]) ^ locals[51] ^ locals[15] ^ locals[35]) &
         locals[23] ^ locals[1] ^ locals[35];
locals[12] = ~((~(~locals[12] & locals[54]) & 0xfffffff7 ^ locals[12]) & locals[44]) ^ locals[54] & 0xfffffff7 ^ locals[12];
locals[51] = ~locals[4] & locals[34];
locals[76] = (~((locals[82] ^ locals[76]) & locals[5]) ^ locals[82] & locals[76] ^ locals[33]) & locals[81] ^
                 ((locals[33] ^ locals[14]) & locals[76] ^ locals[31]) & locals[5] ^
                 (~((locals[19] & (locals[92] ^ locals[42])) >>> 0x10) ^ locals[46]) & locals[14] ^ locals[33] ^ locals[76];
locals[96] = (~locals[80] ^ locals[62]) & locals[24];
locals[19] = ~locals[51];
locals[31] = (locals[64] & locals[13] ^ locals[80] & locals[24]) & locals[62] ^
                 ~((~((~locals[62] ^ locals[13]) & locals[64]) ^ locals[96] ^ locals[62]) & locals[75]) ^ locals[64] ^ locals[80];
locals[51] = (~(((~(locals[85] & ~locals[70]) ^ locals[70]) & locals[71] ^ locals[85]) & locals[34]) ^ locals[85]) & locals[78] ^
                 (~(((locals[19] ^ locals[4]) & locals[71] ^ locals[51] ^ locals[4]) & locals[85]) ^ locals[34]) & locals[70];
locals[14] = (locals[12] ^ locals[38]) & locals[87];
locals[5] = ~((~(((locals[14] ^ locals[38]) & locals[16] ^ locals[12] & locals[87]) & locals[86]) ^
                   ~(locals[83] & locals[38]) & locals[16] ^ locals[87]) & locals[100]) ^
                (locals[86] & locals[83] & locals[38] ^ locals[87]) & locals[16];
locals[15] = (~((((~locals[41] ^ locals[101]) & locals[15] ^ locals[41]) & locals[35] ^ locals[41] & ~locals[15]) & locals[23]) ^
                  ~(locals[41] & ~locals[35]) & locals[15] ^ locals[35]) & locals[1] ^
                 (~(~locals[101] & locals[15] & locals[23]) ^ locals[15]) & locals[35] ^ locals[15];
locals[101] = ~locals[39];
locals[46] = (locals[101] ^ locals[2]) & locals[97];
locals[23] = (~((~((~((locals[97] ^ locals[2]) & locals[67]) ^ locals[97] & locals[102] ^ locals[2]) & locals[63]) ^
                     (~(~locals[97] & locals[67]) ^ locals[97]) & locals[2] ^ locals[97]) & locals[39]) ^
                  (~(~(~locals[67] & locals[2]) & locals[97]) ^ locals[2] ^ locals[67]) & locals[63] ^ (locals[67] ^ locals[102]) & locals[97]
                  ^ locals[2] ^ locals[67]) & locals[18] ^
                 (~((~((~(locals[102] & locals[63]) ^ locals[2]) & locals[39]) ^ locals[102] & locals[63] ^ locals[2]) & locals[97]) ^
                  locals[39] ^ locals[2]) & locals[67] ^ locals[46];
locals[1] = (~locals[11] ^ locals[95]) & locals[56];
locals[82] = (~locals[1] ^ locals[11] ^ locals[30]) & locals[49] ^ (locals[1] ^ locals[11] ^ locals[30]) & locals[99] ^ locals[56];
locals[62] = (~((locals[80] ^ locals[62] ^ locals[13]) & locals[64]) ^ locals[96] ^ locals[80] ^ locals[62]) & locals[75] ^
                 (~(locals[64] & (~locals[80] ^ locals[62])) ^ locals[80] ^ locals[62]) & locals[24] ^
                 (locals[80] ^ locals[62]) & locals[64] & locals[13] ^ locals[62];
locals[94] = locals[94] & locals[36];
locals[24] = ((locals[14] ^ locals[12] ^ locals[38]) & locals[16] ^ locals[12] & locals[83]) & locals[100] ^ locals[16] ^ locals[87];
locals[34] = (~((~(((locals[34] ^ locals[70]) & locals[4] ^ locals[34] ^ locals[70]) & locals[71]) ^
                     (~locals[34] & locals[70] ^ locals[34]) & locals[4] ^ locals[34] ^ locals[70]) & locals[85]) ^ ~locals[70] & locals[34])
         & locals[78] ^ (~(locals[85] & locals[19]) ^ locals[34]) & locals[70] ^ locals[85] ^ locals[34];
locals[19] = ~locals[34] ^ locals[51];
locals[14] = locals[19] & locals[15];
locals[64] = ~locals[51];
locals[81] = ~((~((locals[14] ^ locals[34] ^ locals[51]) & locals[73]) ^ locals[15]) & locals[72]) ^
                 (~(locals[64] & locals[15]) ^ locals[51]) & locals[73] ^ locals[15];
locals[1] = ~locals[55];
locals[80] = ((((~locals[50] ^ locals[55]) & locals[22] ^ locals[1] & locals[50]) & locals[68] ^ (locals[50] ^ locals[22]) & locals[55] ^
                   locals[50] ^ locals[22]) & locals[76] ^ (~((~locals[22] ^ locals[55]) & locals[68]) ^ locals[55]) & locals[50]) &
         locals[84] ^ (~((~(locals[1] & locals[76]) ^ locals[55]) & locals[68]) ^ locals[1] & locals[76] ^ locals[55]) & locals[50] &
         locals[22] ^ locals[76] ^ locals[68];
locals[83] = ((~(locals[45] & locals[16]) ^ locals[100] ^ locals[87]) & locals[12] ^ locals[45] & locals[16] & locals[38]) & locals[86] ^
                 (locals[16] ^ locals[87]) & locals[100] ^ ~locals[16] & locals[87];
locals[13] = ~locals[15];
locals[33] = ((~((locals[14] ^ locals[51]) & locals[52]) ^ locals[14] ^ locals[51]) & locals[72] ^
                  (~(locals[13] & locals[52]) ^ locals[15]) & locals[51] ^ locals[15]) & locals[73] ^
                 (~(locals[13] & locals[72]) ^ locals[15]) & locals[51] & locals[52] ^ locals[13] & locals[72];
locals[96] = ~(((~((~locals[14] ^ locals[34]) & locals[73]) ^ locals[13] & locals[34] ^ locals[15]) & locals[52] ^ locals[64] & locals[73]
         ^ locals[15]) & locals[72]) ^ (~(locals[51] & locals[52]) & locals[15] ^ locals[51]) & locals[73] ^ locals[15];
locals[12] = locals[77] << 0x10;
locals[75] = (~((locals[99] ^ locals[11] ^ locals[95]) & locals[49]) ^ (locals[49] ^ locals[99]) & locals[30] ^ locals[95] ^ locals[99]) &
         locals[56] ^ (~locals[99] & locals[30] ^ locals[11]) & locals[49] ^ locals[99];
locals[16] = ~(~locals[12] & locals[94] << 0x10) & locals[53] << 0x10 ^ locals[12];
locals[30] = (~locals[22] ^ locals[84]) & locals[55];
locals[30] = ~((~((~((~((locals[55] ^ ~locals[84]) & locals[76]) ^ locals[84] ^ locals[55]) & locals[22]) ^
                       (~(locals[84] & ~locals[76]) ^ locals[76]) & locals[55] ^ locals[76]) & locals[68]) ^
                    (~locals[30] ^ locals[22] ^ locals[84]) & locals[76] ^ locals[22] ^ locals[84] ^ locals[30]) & locals[50]) ^
                 (((~(locals[68] & ~locals[84]) ^ locals[84]) & locals[55] ^ locals[84] ^ locals[68]) & locals[76] ^ locals[68]) & locals[22]
                 ^ (locals[76] ^ locals[68]) & locals[84] ^ locals[76] ^ locals[68];
locals[14] = (locals[94] ^ locals[53]) << 0x10 ^ 0xffff;
locals[76] = (~((locals[1] & locals[68] ^ locals[55]) & locals[76]) ^ locals[68]) & locals[22] ^
                 (~(~(locals[50] & ~locals[76]) & locals[68]) ^ locals[76]) & locals[84];
locals[49] = (locals[11] ^ 0xffffffff ^ locals[95]) & locals[56] ^ (~locals[49] ^ locals[99]) & locals[11] ^ locals[49];
locals[1] = (locals[49] ^ locals[75]) & locals[82];
locals[35] = ~((~((~locals[1] ^ locals[49]) & locals[7]) ^ locals[75] ^ locals[32]) & locals[79]) ^
                 (locals[49] ^ locals[75] ^ locals[1] ^ locals[32]) & locals[7] ^ locals[75] ^ locals[32];
locals[22] = (((locals[39] ^ locals[2]) & locals[63] ^ locals[39] ^ locals[2]) & locals[97] ^
                  ~((~locals[97] ^ locals[63]) & locals[18] & (locals[39] ^ locals[2])) ^ locals[39] ^ locals[2]) & locals[67] ^ locals[46] ^
                 locals[39] ^ locals[2];
locals[50] = ~(~(locals[94] << 0x10) & locals[53] << 0x10) & locals[12] ^ (locals[94] & locals[53]) << 0x10 ^ 0xffff;
locals[1] = ~locals[82];
locals[11] = ~((~(locals[82] & (~locals[7] ^ locals[79])) ^ locals[7] ^ locals[79]) & locals[49]);
locals[63] = ~((((~locals[49] ^ locals[79]) & locals[82] ^ locals[49]) & locals[7] ^
                    ~((locals[82] ^ locals[1] & locals[79] ^ locals[11] ^ locals[7]) & locals[32]) ^ locals[79]) & locals[75]) ^
                 (locals[82] & (locals[79] ^ locals[32]) ^ locals[79] ^ locals[32]) & locals[49] & locals[7] ^
                 (locals[7] ^ locals[32]) & locals[79] ^ locals[32];
locals[18] = (~locals[7] ^ locals[79]) & locals[32];
locals[12] = (locals[7] ^ locals[79]) & locals[32];
locals[36] = ~((~((locals[18] ^ locals[7]) & locals[50] & locals[16]) ^ locals[12] ^ locals[7] ^ locals[79]) & locals[14]) ^
                 (~locals[12] ^ locals[7] ^ locals[79]) & locals[16] ^ locals[18] ^ locals[7];
locals[12] = (locals[50] ^ locals[14]) & locals[32];
  }
}
