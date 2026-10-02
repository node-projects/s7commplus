// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[102] = ((~locals[57] ^ locals[7]) & locals[42] ^ locals[59] ^ locals[71] ^ locals[7]) & locals[8] ^
                  (~(~locals[22] & locals[7]) ^ locals[22]) & locals[59] ^ (~(~locals[57] & locals[7]) ^ locals[57]) & locals[42] ^ locals[57]
                  ^ locals[7];
locals[42] = ~((locals[58] ^ locals[43]) & locals[16]);
locals[113] = (locals[58] ^ locals[43] ^ locals[42]) & locals[2] ^ (locals[58] ^ locals[43] ^ locals[42]) & locals[15] ^ locals[113];
locals[7] = (~locals[71] ^ locals[59] ^ locals[7]) & locals[8] ^ locals[7];
locals[43] = ((~locals[43] ^ locals[16] ^ locals[15] ^ locals[37]) & locals[58] ^ (~locals[16] ^ locals[15] ^ locals[37]) & locals[43] ^
                  locals[15]) & locals[2] ^ locals[58] & ~locals[43] ^ locals[43];
locals[91] = locals[91] << 0x1f;
locals[22] = ~locals[91] & locals[24] << 0x1f ^ locals[32] << 0x1f;
locals[44] = ((locals[112] ^ locals[128]) & (locals[44] ^ locals[106]) ^ locals[112] ^ locals[128]) & locals[3] ^ locals[112] ^ locals[44];
locals[5] = locals[36] ^ locals[78];
locals[2] = ((locals[47] ^ locals[32]) & locals[24] ^ locals[47]) << 0x1f;
locals[3] = ~locals[43];
locals[45] = (~(((locals[5] & locals[18] ^ locals[36] ^ locals[78]) & locals[30] ^ locals[36] & locals[78] & ~locals[18] ^ locals[18]) &
                    locals[44]) ^ locals[18]) & locals[77] ^ locals[36] & locals[78] ^ locals[30] & locals[5] ^ locals[44];
locals[26] = ~locals[66];
locals[91] = ~(locals[24] << 0x1f) & locals[32] << 0x1f ^ locals[91];
locals[112] = ~(((~((~((locals[3] ^ locals[66]) & locals[49]) ^ locals[3] & locals[66] ^ locals[43]) & locals[31]) ^
                      (locals[26] ^ locals[49]) & locals[43] ^ locals[66] ^ locals[49]) & locals[113] ^
                     ~(locals[43] & ~locals[31]) & locals[66] & locals[49]) & locals[97]) ^
                  ~((~((~(locals[3] & locals[31]) ^ locals[43]) & locals[49]) ^ locals[43] ^ locals[3] & locals[31]) & locals[66]) &
                  locals[113] ^ locals[49];
locals[57] = (locals[7] & ~locals[102] ^ locals[12]) & 0xfffffff3;
locals[15] = ((locals[22] ^ ~locals[39]) & locals[2] ^ (locals[22] ^ ~locals[29] ^ locals[75]) & locals[39] ^ ~locals[75] & locals[29] ^
                  locals[75]) & locals[91] ^ (~locals[2] & locals[22] ^ locals[29] & locals[75]) & locals[39] ^ locals[22];
locals[47] = ~(locals[6] & locals[1] & 0x7fffffff) ^ locals[60] & 0x7fffffff;
locals[42] = ~locals[113];
locals[3] = ~(locals[42] & locals[31]) ^ locals[113];
locals[16] = locals[113] & locals[26];
locals[55] = ~(((((locals[43] ^ locals[66]) & locals[113] ^ locals[43] & locals[26]) & locals[31] ^ locals[43] & (locals[42] ^ locals[66])
                                                                              ^ locals[113] ^ locals[66]) & locals[97] ^
                    (locals[43] & locals[3] ^ locals[113]) & locals[66]) & locals[49]) ^
                 (~((~((~locals[16] ^ locals[66]) & locals[31]) ^ locals[16] ^ locals[66]) & locals[97]) ^ locals[3] & locals[66] ^ locals[31]
                 ) & locals[43] ^ (locals[97] & locals[26] ^ locals[66] ^ locals[31]) & locals[113];
locals[111] = (locals[76] ^ locals[90]) & locals[111];
locals[90] = (~locals[111] ^ locals[76] ^ locals[90]) & locals[48] ^ (locals[76] ^ locals[90] ^ locals[111]) & locals[51] ^ locals[90];
locals[33] = ~(locals[12] & ~locals[102] & 0xfffffff3) ^ locals[7] & locals[102] & 0xfffffff3;
locals[24] = ~locals[23];
locals[3] = ~locals[47] ^ locals[14];
locals[60] = (locals[23] ^ ~locals[61]) & locals[4];
locals[111] = locals[23] & locals[3];
locals[106] = ~((~((~(locals[61] & locals[3]) ^ locals[47] ^ locals[111] ^ locals[14]) & locals[4]) ^
                     (~locals[111] ^ locals[47] ^ locals[14]) & locals[61] ^ locals[47] ^ locals[14]) & locals[19]) ^
                  (locals[61] & locals[24] ^ locals[60]) & locals[14] ^ locals[23];
locals[59] = locals[7] << 2;
locals[48] = ~(locals[102] << 2) & locals[59] ^ locals[12] << 2;
locals[58] = ~locals[28] ^ locals[96];
locals[37] = ~locals[96];
locals[20] = ~((locals[37] & locals[28] ^ locals[58] & locals[46]) & locals[90] & locals[35]) ^
                 (~((~(~locals[35] & locals[28]) ^ locals[35]) & locals[96]) ^ locals[35]) & locals[46];
locals[32] = ~(~locals[28] & locals[90]) ^ locals[28];
locals[3] = (~((~(locals[32] & locals[96]) ^ locals[90]) & locals[46]) ^ locals[90]) & locals[35] ^
                (~(locals[37] & locals[46]) ^ locals[96]) & locals[28] ^ (locals[20] ^ locals[35]) & locals[10];
locals[111] = (~locals[91] ^ locals[22]) & locals[75];
locals[75] = ((locals[91] ^ locals[22]) & (~locals[29] ^ locals[75]) ^ locals[29] ^ locals[75]) & locals[39] ^
                 (~locals[111] ^ locals[91] ^ locals[22]) & locals[29] ^ locals[111] ^ locals[91];
locals[71] = ~locals[44];
locals[50] = ~(locals[30] & (locals[71] ^ locals[77]) & locals[5]) ^ locals[36] & locals[78] & (locals[71] ^ locals[77]) ^
                 locals[44] & locals[77] & ~locals[18];
locals[59] = ~(locals[12] << 2) & locals[59] ^ ~locals[59] & locals[102] << 2;
locals[111] = ~(((~(~(~locals[19] & locals[23]) & locals[61]) ^ locals[23]) & locals[4] ^
                     (~locals[60] ^ locals[61] & locals[24]) & locals[47] & locals[19] ^ (~locals[61] ^ locals[19]) & locals[23] ^ locals[61])
                    & locals[14]) ^ ~((~(locals[4] & locals[61] & ~locals[47]) ^ locals[47]) & locals[19]) & locals[23];
locals[56] = (~((locals[42] ^ locals[49]) & locals[31]) ^ locals[113] ^ locals[49]) & locals[43] ^
                 (~((locals[42] ^ locals[66]) & locals[49]) ^ locals[16] ^ locals[66]) & locals[97] ^
                 ((locals[66] ^ locals[31]) & locals[113] ^ locals[66]) & locals[49] ^ locals[42] & locals[66];
locals[42] = (locals[23] ^ locals[14]) * 2;
locals[16] = locals[111] * 2;
locals[60] = ~((locals[111] & locals[106]) * 2) & locals[42] ^ locals[16];
locals[111] = (locals[111] ^ locals[106]) * 2;
locals[128] = (~locals[12] & locals[102] ^ locals[7]) & 0xfffffff3;
locals[76] = ~locals[48] & locals[128];
locals[102] = (locals[12] ^ locals[7] & locals[102]) << 2;
locals[76] = (~((locals[48] ^ locals[57]) & locals[128]) ^ ~locals[48] & locals[57]) & locals[33] ^
                 ~((~((~locals[128] ^ locals[48]) & locals[59]) ^ locals[76] ^ locals[48]) & locals[102]) ^
                 (~locals[76] ^ locals[48]) & locals[57] ^ locals[48];
locals[51] = ((~(locals[32] & locals[35]) ^ locals[28]) & locals[96] ^ ~locals[90] & locals[35]) & locals[46] ^ locals[20] & locals[10];
locals[16] = ~(~(~(locals[106] * 2) & locals[16]) & locals[42]) ^ locals[16];
locals[42] = ~locals[90] ^ locals[10];
locals[20] = locals[42] & locals[35];
locals[42] = locals[42] & locals[96];
locals[32] = ~locals[20];
locals[62] = ~((~((locals[32] ^ locals[96]) & locals[28]) ^ locals[42] & locals[35] ^ locals[10]) & locals[46]) ^
                 (~((~locals[42] ^ locals[90] ^ locals[10]) & locals[35]) ^ locals[96]) & locals[28] ^ locals[90] & locals[10] & locals[35];
locals[1] = ~(((locals[44] & locals[5] ^ locals[36] ^ locals[78]) & locals[30] ^ locals[36] & locals[78] & locals[71]) & locals[18]) &
            locals[77] ^ locals[44];
locals[29] = ((~locals[102] ^ locals[57]) & locals[48] ^ (locals[48] ^ locals[57]) & locals[33] ^ locals[102]) & locals[128] ^
                 (~locals[57] & locals[33] ^ locals[57]) & locals[48] ^ (locals[128] ^ locals[48]) & locals[102] & locals[59] ^ locals[33];
locals[12] = locals[40] ^ locals[85];
locals[91] = (locals[91] ^ locals[22]) & locals[2] ^ 0xffffffff ^ locals[39] ^ locals[91];
locals[2] = (locals[75] ^ locals[15]) & locals[91];
locals[63] = (((locals[91] ^ locals[15]) & locals[12] ^ locals[40] ^ locals[85]) & locals[75] ^ locals[91] & locals[12] & locals[15] ^
                  locals[40] ^ locals[85]) & locals[130] ^
                 (~((~locals[91] ^ locals[15]) & locals[75]) ^ locals[91] & locals[15]) & locals[40] & locals[85] ^ locals[2] ^ locals[15];
locals[48] = ~(((locals[128] ^ locals[33]) & (locals[59] ^ locals[48]) ^ locals[128] ^ locals[33]) & locals[102]) ^ locals[128] ^
                 locals[48];
locals[42] = ~(locals[12] & locals[130]) ^ locals[40] & locals[85];
locals[27] = ~(~(locals[42] & locals[15]) & locals[75]) ^ locals[15];
locals[128] = ~(locals[76] << 4);
locals[79] = ~((locals[91] ^ locals[40] & locals[85] ^ locals[12] & locals[130] ^ locals[15]) & locals[75]) ^
                 (locals[91] ^ locals[42]) & locals[15];
locals[106] = ~(locals[48] & 0xffffff0f) ^ locals[29] & 0xffffff0f;
locals[42] = (locals[29] << 4 & locals[128] ^ ~((locals[48] & locals[76]) << 4)) & 0xfffffff0;
locals[22] = (~locals[76] & locals[29] ^ locals[48] & locals[76]) & 0xffffff0f ^ 0xf0;
locals[59] = locals[48] << 4;
locals[57] = ~(locals[48] & locals[29]) & 0xffffff0f;
locals[33] = ~(~(locals[59] & locals[128]) & locals[29] << 4) ^ locals[59];
locals[29] = ~((locals[48] & locals[29]) << 4) & locals[76] << 4 ^ locals[59] ^ 0xf;
locals[59] = (~locals[57] ^ locals[22]) & locals[106];
locals[76] = ~locals[29] ^ locals[42];
locals[128] = locals[76] & locals[22];
locals[48] = ~((~locals[29] & locals[42] ^ ~locals[59] ^ locals[22]) & locals[33]) ^ (locals[59] ^ locals[22]) & locals[29] ^ locals[42];
locals[59] = ~((~(locals[76] & locals[57]) ^ locals[128] ^ locals[29] ^ locals[42]) & locals[106]) ^
                 ~(locals[29] & locals[42]) & locals[33] ^ locals[128] ^ locals[29];
locals[42] = ((locals[57] ^ locals[22]) & (locals[33] ^ locals[42]) ^ locals[33] ^ locals[42]) & locals[106] ^
                 (locals[33] ^ locals[42]) & locals[22] ^ locals[29] ^ locals[42];
locals[33] = ~(~locals[42] & locals[59] & 0xffff00ff) ^ locals[48] & 0xffff00ff;
locals[57] = locals[59] ^ locals[48];
locals[22] = locals[59] & locals[48];
locals[128] = (locals[57] & locals[42] ^ locals[22]) << 8;
locals[76] = locals[22] << 8;
locals[29] = (locals[42] & locals[59] ^ locals[48]) & 0xffff00ff;
locals[59] = (~locals[59] & locals[42] ^ locals[22]) & 0xffff00ff;
locals[48] = locals[57] << 8;
locals[42] = ~(((~locals[128] ^ locals[29]) & locals[33] ^ (locals[57] & locals[42] & locals[57]) << 8 ^ locals[76] ^ locals[29]) &
                   locals[59]) ^ (~(~locals[76] & locals[48]) ^ ~locals[33] & locals[29] ^ locals[76]) & locals[128] ^ locals[29];
locals[22] = (~locals[59] ^ locals[29]) & locals[48];
locals[57] = ((~locals[76] ^ locals[29]) & locals[48] ^ (locals[59] ^ locals[29]) & locals[33] ^ locals[76] ^ locals[29]) & locals[128] ^
                 (~locals[48] & locals[76] ^ ~locals[59] & locals[33]) & locals[29] ^ locals[59];
locals[29] = (~locals[22] ^ locals[59] ^ locals[29]) & locals[76] ^ (locals[22] ^ locals[59] ^ locals[29]) & locals[128] ^ locals[29];
locals[22] = ((locals[57] ^ locals[29]) & locals[42] ^ locals[57]) & 0xffff;
locals[33] = (locals[57] ^ locals[42]) << 0x10;
locals[76] = ~((locals[57] ^ locals[29]) << 0x10) & locals[42] << 0x10 ^ ~(locals[29] << 0x10) & locals[57] << 0x10;
locals[59] = (locals[57] & locals[42] ^ locals[29]) & 0xffff;
locals[29] = ~(~locals[57] & locals[42] & 0xffff) ^ locals[29] & 0xffff;
  }
}
