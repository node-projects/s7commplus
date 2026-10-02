// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[84] = (locals[49] ^ locals[76] & locals[14]) & locals[1] ^ locals[84];
locals[49] = (~(((~(locals[56] & locals[7]) ^ locals[37]) & locals[17] ^ locals[7]) & locals[33]) ^ locals[7]) & locals[66] ^
                 ((~(locals[33] & locals[23]) ^ locals[24]) & locals[37] & locals[17] ^ locals[33]) & locals[7];
locals[76] = ~locals[42];
locals[43] = (~(~((~(locals[17] & locals[23]) ^ locals[24]) & locals[33]) & locals[7]) ^
                  (~((locals[33] ^ locals[24]) & locals[7]) ^ locals[33]) & locals[37] & locals[17] ^ locals[33]) & locals[66] ^
                 ~(((~(locals[37] & locals[23]) ^ locals[24]) & locals[17] ^ locals[24]) & locals[33]) & locals[7] ^ locals[33];
locals[23] = ~((locals[81] ^ locals[67]) >>> 0x1e) & locals[38] >>> 0x1e;
locals[44] = ((locals[76] ^ locals[63]) & locals[40] ^ ~locals[63] & locals[93] ^ locals[42] ^ locals[16]) & locals[99] ^
                 (~(~locals[40] & locals[42]) ^ locals[93] & locals[75]) & locals[63] ^ locals[75];
locals[62] = ~(((~locals[32] ^ locals[11]) & locals[62] ^ locals[32] ^ locals[11]) & locals[95]) ^ locals[62];
locals[14] = (locals[42] ^ locals[40] ^ locals[31] ^ locals[3]) & locals[79];
locals[24] = ~((locals[42] & locals[40] ^ locals[14] ^ locals[31]) & locals[99]) ^
                 (locals[40] & locals[76] ^ locals[42] ^ locals[3]) & locals[79] ^ locals[31] ^ locals[3];
locals[6] = locals[67] << 2;
locals[32] = (locals[81] & locals[38]) << 2 ^ locals[6] & ~(locals[81] << 2);
locals[82] = ~(locals[71] << 2) & locals[70] << 2 ^ (locals[68] ^ locals[71]) << 2;
locals[1] = ~locals[22] ^ locals[15];
locals[7] = locals[49] & locals[1];
locals[1] = (~(locals[39] & locals[1]) ^ locals[7] ^ locals[22] ^ locals[15]) & locals[43] ^
                (~(~locals[15] & locals[22]) ^ locals[15]) & locals[65] ^ (~locals[7] ^ locals[22] ^ locals[15]) & locals[39];
locals[83] = ~locals[2];
locals[100] = (~((locals[82] & (locals[69] ^ locals[83]) ^ locals[69] & locals[83]) & locals[71]) ^ locals[2]) & locals[68] ^
                  locals[2] & locals[71];
locals[7] = locals[68] & locals[71] ^ locals[70];
locals[16] = locals[7] >>> 0x1e;
locals[45] = (~(locals[42] & locals[12]) ^ locals[31] ^ locals[3]) & locals[40] ^
                 ((locals[42] ^ locals[40]) & locals[12] ^ locals[31] ^ locals[3]) & locals[99] ^
                 (locals[42] ^ locals[79] ^ locals[3]) & locals[31] ^ (locals[42] ^ locals[79]) & locals[3] ^ locals[42];
locals[95] = locals[5] & (~locals[23] ^ locals[92]);
locals[95] = ~((~(locals[13] & (~locals[23] ^ locals[92])) ^ locals[23] ^ locals[92] ^ locals[95]) & locals[55]) ^
                 (locals[23] ^ locals[92] ^ locals[95]) & locals[13] ^ locals[19] ^ locals[95];
locals[46] = locals[40] & (locals[99] ^ locals[42]);
locals[12] = locals[42] ^ locals[46];
locals[66] = ~((locals[12] ^ locals[63]) & locals[75]) ^ locals[12] & locals[63] ^ locals[99];
locals[12] = (~locals[39] ^ locals[49]) & locals[15];
locals[96] = locals[49] & ~locals[22];
locals[64] = ~locals[96] ^ locals[22];
locals[86] = ~(locals[64] & locals[65]);
locals[26] = (~((~((~locals[12] ^ locals[39] ^ locals[49]) & locals[22]) ^ locals[39] ^ locals[49] ^ locals[12]) & locals[65]) ^
                  locals[39] ^ locals[49]) & locals[43] ^ ((~(locals[39] & locals[64]) ^ locals[22]) & locals[65] ^ locals[22]) & locals[15] ^
                 (locals[49] ^ locals[86]) & locals[39] ^ locals[22];
locals[12] = (locals[71] ^ locals[70]) & locals[68] ^ locals[71];
locals[64] = locals[12] >>> 0x1e;
locals[11] = locals[1] ^ locals[26];
locals[79] = ~(((locals[42] ^ locals[31] ^ locals[3]) & locals[40] ^ locals[42] & (locals[31] ^ locals[3]) ^ ~locals[14] ^ locals[31]) &
                   locals[99]) ^ ((locals[79] ^ locals[31] ^ locals[3]) & locals[42] ^ locals[79] ^ locals[31] ^ locals[3]) & locals[40] ^
                 (locals[76] ^ locals[79] ^ locals[3]) & locals[31] ^ (locals[79] ^ locals[3]) & locals[42] ^ locals[79];
locals[14] = ~(locals[38] << 2 & ~(locals[81] << 2)) ^ locals[6];
locals[76] = ~locals[62] ^ locals[78];
locals[93] = ~((locals[99] ^ locals[42] ^ locals[46] ^ locals[93] ^ locals[63]) & locals[75]) ^
                 ((locals[99] ^ locals[42]) & locals[63] ^ locals[99] ^ locals[42]) & locals[40] ^
                 (~locals[99] ^ locals[42] ^ locals[93]) & locals[63] ^ locals[42] ^ locals[93];
locals[63] = ~(~(locals[71] >>> 0x1e) & locals[68] >>> 0x1e) ^ locals[70] >>> 0x1e;
locals[72] = ~locals[6] & locals[81] << 2 ^ locals[38] << 2;
locals[17] = (~((~(locals[18] & locals[66]) ^ locals[37] ^ locals[33]) & locals[44]) ^
                  (~(locals[18] & locals[93]) ^ locals[37] ^ locals[33]) & locals[66] ^ locals[37] ^ locals[33]) & locals[17];
locals[31] = ~locals[71];
locals[40] = ~(locals[82] & locals[69]);
locals[87] = ~(((~((~((locals[71] ^ locals[83]) & locals[69]) ^ locals[71] ^ locals[2] & locals[31]) & locals[82]) ^
                     (~(locals[2] & locals[31]) ^ locals[71]) & locals[69] ^ locals[2] ^ locals[71]) & locals[70] ^
                    ~(locals[71] & locals[40]) & locals[2] ^ locals[71]) & locals[68]) ^
                 ~(locals[2] & ~(locals[70] & locals[40])) & locals[71];
locals[1] = locals[1] & locals[26];
locals[73] = (locals[88] & 0x10000110 ^ 0xec77fe8f) & locals[90];
locals[3] = locals[88] & 0xabe8aefe ^ locals[73];
locals[6] = locals[45] ^ locals[24];
locals[99] = (locals[88] & 0xee9fd0ab ^ 0xc4e7ee05) & locals[90];
locals[46] = ~(locals[88] & 0x40040150) & 0xe216db50;
locals[101] = (locals[3] ^ 0xc61edb74) & locals[91];
locals[42] = locals[46] ^ locals[99] ^ locals[101];
locals[75] = ~(~(locals[62] & locals[84]) & locals[78]) ^ locals[84];
locals[42] = ((locals[3] ^ 0x971bda25) & locals[91] ^ locals[6] & locals[42] ^ locals[88] & 0x11010001 ^ locals[99] ^
                  0xe216db50) & locals[79] ^ (locals[24] & locals[42] ^ locals[46] ^ locals[99] ^ locals[101]) & locals[45] ^
                 (locals[88] & 0xfaedafaf ^ locals[73] ^ 0xc61edb74) & locals[91] ^ locals[88] & 0x11010001 ^ locals[99] ^
                 0xe216db50;
locals[73] = ~locals[92];
locals[46] = locals[19] ^ locals[92];
locals[101] = (locals[5] ^ locals[73]) & locals[19];
locals[99] = ((locals[19] ^ locals[5]) & locals[55] ^ locals[23] & locals[46] ^ locals[92] ^ locals[101]) & locals[13] ^
                 (~(locals[55] & ~locals[5]) ^ locals[23] & locals[73] ^ locals[5]) & locals[19] ^ locals[23] ^ locals[92];
locals[37] = ((~((~locals[44] ^ locals[93]) & locals[37]) ^ locals[44] ^ locals[93]) & locals[66] ^ locals[56] & locals[44] ^ locals[37])
         & locals[33] ^ locals[37];
locals[56] = locals[90] & 0x1000050;
locals[44] = locals[56] ^ 0x11010001;
locals[66] = ((locals[88] ^ 0x50) & 0x50050151 ^ locals[90] & 0x51050141) & locals[91];
locals[3] = (locals[24] & locals[44] ^ locals[56] ^ 0x11010001) & locals[45] ^ locals[56];
locals[93] = ((((locals[90] & 0x51050141 ^ 0x50) & locals[91] ^ locals[90] & 0x40050001 ^ 0x40040150) & ~locals[88] ^
                   (((locals[88] ^ 0xfeffffaf) & locals[90] & 0xeffffeff ^ locals[88] ^ 0xeefefffe) & 0x51050151 ^
                    locals[66]) & locals[45]) & locals[24] ^
                  ~(~locals[45] & locals[88] & (locals[90] ^ 0xfeffffbf) & 0xffffffef) & locals[91] & 0x51050151 ^
                  (locals[45] & locals[44] ^ locals[56] ^ 0x40040150) & locals[88]) & locals[79] ^
                 (((~locals[24] & locals[45] & (locals[90] ^ 0xfeffffbf) ^ locals[90]) & 0x51050141 ^ 0x1000050) & locals[88]
                  ^ 0x51050151) & locals[91];
locals[33] = locals[93] ^ (locals[3] ^ 0x11010001) & locals[88];
locals[62] = ~(~(~locals[78] & locals[62]) & locals[84]) ^ locals[62];
locals[78] = locals[19] ^ locals[23] ^ locals[92];
locals[92] = ~(((locals[5] ^ locals[78]) & locals[13] ^ locals[5] & locals[78] ^ locals[19] ^ locals[23] ^ locals[92]) & locals[55]) ^
                 (~((locals[5] ^ locals[46]) & locals[23]) ^ locals[92] & ~locals[5] ^ locals[101]) & locals[13] ^
                 (locals[19] & locals[73] ^ locals[92] ^ locals[5]) & locals[23] ^ locals[5] & locals[46] ^ locals[92];
locals[78] = (~locals[39] ^ locals[49]) & locals[22];
locals[26] = ~((~((~((~((~locals[78] ^ locals[39] ^ locals[49]) & locals[65]) ^ locals[39] ^ locals[49] ^ locals[78]) & locals[43]) ^
                       (locals[86] ^ locals[96] ^ locals[22]) & locals[39]) & locals[15]) ^ locals[22]) & locals[11]) ^ locals[26];
locals[78] = (locals[88] ^ 0xeefefffe) & 0x51050101;
locals[5] = (locals[88] & 0x10000110 ^ 0x11000140) & locals[90];
locals[24] = (((locals[78] ^ locals[5]) & locals[6] ^ locals[78] ^ locals[5]) & locals[91] ^
                  (locals[44] & locals[6] ^ locals[56] ^ 0x11010001) & locals[88] ^ 0x51050151) & locals[79] ^
                 ((locals[24] & (locals[78] ^ locals[5]) ^ locals[78] ^ locals[5]) & locals[45] ^ locals[78] ^ locals[5]) & locals[91] ^
                 (locals[3] ^ 0x40040150) & locals[88];
locals[49] = (locals[26] ^ locals[1]) << 2;
locals[46] = (locals[7] ^ locals[12]) >>> 0x1e & locals[63] ^ ~locals[14] & locals[72] ^ (~locals[72] ^ locals[14]) & locals[32] ^
                 locals[64];
locals[12] = locals[42] >>> 0x1e;
locals[13] = locals[12] ^ ~(locals[24] >>> 0x1e);
locals[22] = ~locals[54];
locals[3] = locals[22] & locals[95];
locals[5] = ~locals[95];
locals[78] = locals[76] << 2;
locals[39] = ~((~((~((~((locals[22] ^ locals[95]) & locals[99]) ^ locals[54] ^ locals[3]) & locals[97]) ^ ~locals[3] & locals[99] ^
                       locals[95]) & locals[35]) ^ (~((locals[54] ^ ~locals[3]) & locals[99]) ^ locals[54] ^ locals[3]) & locals[97] ^
                    locals[5] & locals[99] ^ locals[95]) & locals[92]) ^
                 ((~((locals[97] & locals[5] ^ locals[95]) & locals[99]) ^ locals[97]) & locals[35] ^ locals[97] & ~locals[99] ^ locals[99]) &
                 locals[54] ^ (~(locals[35] & ~locals[99]) ^ locals[99]) & locals[97] ^ locals[35];
locals[96] = (~(locals[62] << 2) & locals[78] ^ ~(locals[75] << 2)) & 0xfffffffc;
locals[6] = ~((locals[62] & locals[75]) << 2) ^ locals[78];
locals[23] = ~(locals[75] << 2) & locals[62] << 2 ^ locals[78] ^ 3;
locals[93] = locals[93] >>> 0x1e;
locals[45] = ~((locals[24] & locals[33]) << 2) & locals[42] << 2 ^ locals[33] << 2;
locals[43] = ~locals[17] ^ locals[18];
locals[78] = ~locals[17] & locals[6];
locals[84] = ~(~((locals[33] & locals[24]) >>> 0x1e) & locals[12]) ^ locals[93];
locals[7] = ~(((~((~(locals[43] & locals[96]) ^ locals[17] ^ locals[18]) & locals[6]) ^ locals[17] ^ locals[18]) & locals[23] ^
                   locals[43] & locals[96]) & locals[37]) ^
                (~(((locals[78] ^ locals[17]) & locals[18] ^ locals[6] ^ locals[17]) & locals[96]) ^ locals[43] & locals[6]) & locals[23] ^
                locals[96];
locals[44] = ~((~(((locals[5] ^ locals[92]) & locals[35] ^ locals[95] ^ locals[92]) & locals[54]) ^ locals[35]) & locals[99]) ^
                 (~(locals[35] & locals[5]) ^ locals[95]) & locals[54] & locals[92] ^ locals[35];
locals[93] = ~(locals[93] & ~(locals[24] >>> 0x1e)) & locals[12] ^ locals[93];
locals[15] = (~((locals[30] ^ locals[84]) & locals[94]) ^ ~locals[84] & locals[30]) & locals[41] ^
                 ((~locals[94] ^ locals[84]) & locals[93] ^ locals[94] ^ locals[84]) & locals[13] ^
                 ~((locals[30] ^ locals[93]) & locals[84]) & locals[94] ^ locals[84];
locals[78] = ~((~((~((~(locals[43] & locals[6]) ^ locals[17] ^ locals[18]) & locals[37]) ^ (~locals[78] ^ locals[17]) & locals[18] ^
                       locals[6]) & locals[23]) ^ locals[17] ^ locals[18]) & locals[96]) ^ locals[43] & locals[23];
locals[12] = locals[16] ^ locals[63];
locals[19] = ~locals[30] ^ locals[93];
locals[3] = ~((~((locals[30] ^ locals[13]) & locals[41]) ^ ~locals[13] & locals[30]) & locals[94]) ^
                ~((~locals[41] ^ locals[13]) & locals[93]) & locals[84] ^ locals[19] & locals[41] & locals[13];
locals[13] = (~(locals[19] & locals[84]) ^ locals[19] & locals[13]) & locals[41] ^
                 (locals[41] ^ locals[30] ^ locals[93]) & (locals[84] ^ locals[13]) & locals[94] ^ locals[13];
locals[65] = (~((locals[26] & locals[1]) << 2) & locals[11] << 2 ^ ~(locals[1] << 2)) & 0xfffffffc;
locals[93] = (~(locals[17] << 2) & locals[18] << 2 ^ ~(locals[37] << 2)) & 0xfffffffc;
  }
}
