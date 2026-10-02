// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part7 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[54] = ~locals[39] ^ locals[93];
locals[52] = ~(locals[54] & locals[73]);
locals[60] = (locals[54] & locals[74] ^ locals[52] ^ locals[39] ^ locals[93]) & locals[103] ^
                 (locals[52] ^ locals[39] ^ locals[93]) & locals[74] ^ ~locals[39] & locals[93] ^ locals[50];
locals[76] = ((locals[50] ^ locals[93]) & locals[73] ^ locals[50] ^ locals[93]) & locals[74] ^
                 ((locals[73] ^ locals[74]) & (locals[50] ^ locals[93]) ^ locals[50] ^ locals[93]) & locals[103] ^ ~locals[93] & locals[50] ^
                 locals[39] ^ locals[93];
locals[42] = ~locals[5] & ~locals[77] & locals[2] & 0x80000000;
locals[19] = locals[20] ^ locals[36] ^ locals[22] & locals[95];
locals[96] = (~(((~locals[36] ^ locals[47]) & locals[95] ^ locals[36] ^ locals[47]) & locals[20]) ^
                  (~locals[47] & locals[95] ^ locals[47]) & locals[36] ^ locals[95]) & locals[94] ^ ~(~locals[95] & locals[36]) & locals[20] ^
                 locals[47] & locals[19] ^ locals[95] ^ locals[36];
locals[46] = locals[61] << 0x10;
locals[105] = ~((locals[9] & locals[67]) << 0x10) & locals[46] ^ locals[9] << 0x10;
locals[52] = ~((locals[33] ^ locals[56]) << 8) & 0xffffff00;
locals[90] = locals[49] >>> 0x18;
locals[102] = locals[30] >>> 0x18;
locals[43] = ~locals[90] & locals[102] & locals[8] >>> 0x18 ^ ~locals[102] & locals[90];
locals[54] = (locals[61] & locals[9]) >>> 0x10;
locals[31] = locals[5] & locals[2] & locals[77] & 0x80000000;
locals[32] = locals[33] << 8;
locals[21] = locals[67] << 0x10;
locals[48] = ~locals[46] ^ locals[21];
locals[88] = (locals[55] & locals[56]) << 8 & ~locals[32] ^ ~(locals[55] << 8) & locals[32] ^ 0xff;
locals[12] = ~((~locals[17] & locals[12] ^ locals[17]) & locals[69] << 0x10) ^ locals[12];
locals[17] = ~(locals[9] >>> 0x10) & locals[61] >>> 0x10 ^ locals[9] >>> 0x10;
locals[102] = ~(~(locals[8] >>> 0x18) & locals[102]) & locals[90] ^ locals[102];
locals[44] = ~(locals[2] & 0x80000000) ^ locals[77] & 0x80000000;
locals[90] = locals[3] & (locals[95] ^ locals[94]);
locals[45] = locals[9] ^ locals[61];
locals[36] = (~((locals[95] ^ locals[94] ^ locals[90]) & locals[36]) ^ locals[90]) & locals[20] ^
                 (locals[94] & locals[19] ^ locals[20] ^ locals[36] ^ locals[22] & locals[95]) & locals[47] ^
                 (locals[36] & (locals[95] ^ locals[94]) ^ locals[95] ^ locals[94]) & locals[3] ^ locals[36];
locals[90] = (locals[67] & locals[45] ^ locals[61]) >>> 0x10;
locals[19] = (locals[13] ^ locals[70]) << 0x10 ^ 0xffff;
locals[21] = ~(~(~locals[21] & locals[46]) & locals[9] << 0x10) ^ locals[21];
locals[50] = ((locals[73] ^ locals[74]) & (locals[39] ^ locals[93]) ^ locals[39] ^ locals[93]) & locals[103] ^
                 (locals[73] & (locals[39] ^ locals[93]) ^ locals[39] ^ locals[93]) & locals[74] ^ locals[39] & locals[93] ^ locals[50];
locals[95] = (locals[105] ^ 0x8000) & locals[48] ^ (locals[48] ^ ~locals[105] & 0xffff7fff) & locals[21] ^ locals[105] ^
                 0x8000;
locals[103] = (locals[21] & 0x8000 ^ ~locals[105] & 0xffff7fff) & locals[48] ^ locals[105];
locals[111] = (~(~(locals[56] << 8) & locals[32]) & locals[55] << 8 ^ ~(locals[56] << 8)) & 0xffffff00;
locals[73] = ~((locals[40] & (locals[58] ^ locals[6])) >>> 0x18);
locals[32] = ~(((~locals[18] ^ locals[71]) & locals[68] ^ (locals[7] ^ locals[71]) & locals[18] ^ (locals[7] ^ locals[18]) & locals[73] ^
                    locals[7]) & locals[75]) ^ (~locals[68] & locals[71] ^ ~locals[7] & locals[73]) & locals[18] ^ locals[71] ^ locals[73];
locals[39] = (locals[89] ^ locals[57]) & locals[107];
locals[108] = locals[41] << 0x10 & ~(locals[36] << 0x10) ^ locals[96] << 0x10 ^ 0xffff;
locals[94] = ~locals[57] & locals[29];
locals[74] = (~locals[48] & locals[21] & 0xffff7fff ^ locals[48]) & locals[105] ^ ~locals[48] & locals[21] ^ 0xffff7fff;
locals[113] = (~(~locals[14] & locals[102]) ^ locals[107] & locals[29] ^ locals[14]) & locals[57] ^
                  ((locals[14] ^ locals[57]) & locals[102] ^ locals[14] ^ locals[57] ^ locals[94] ^ locals[39]) & locals[43] ^ locals[29] ^
                  locals[102];
locals[3] = (locals[24] ^ locals[109]) & locals[74];
locals[105] = ~locals[74];
locals[46] = locals[25] & locals[95];
locals[112] = (~(((locals[109] ^ locals[3]) & locals[103] ^ locals[24] ^ locals[109] ^ locals[3]) & locals[95]) ^
                   (locals[105] & locals[103] ^ locals[74]) & locals[109] ^ locals[74]) & locals[110] ^
                  ~((~(~locals[95] & locals[74]) ^ locals[95]) & locals[103]) & locals[109] ^ (locals[109] ^ locals[46]) & locals[74] ^
                  locals[95];
locals[114] = locals[30] & (locals[76] ^ locals[60]);
locals[21] = ~locals[76];
locals[3] = (locals[30] ^ locals[21]) & locals[60];
locals[89] = ~locals[30] & locals[60];
locals[20] = (locals[76] ^ locals[60] ^ locals[114]) & locals[50];
locals[47] = (~((locals[49] & (locals[76] ^ locals[60]) ^ locals[76] ^ locals[60]) & locals[30] & locals[50]) ^
                  (~locals[3] ^ locals[76] ^ locals[30]) & locals[49] ^ locals[76] ^ locals[30] ^ locals[3]) & locals[8] ^
                 ((locals[30] ^ locals[89]) & locals[76] ^ locals[60] ^ locals[20]) & locals[49] ^ locals[76] ^ locals[60] ^ locals[114];
locals[48] = (locals[96] ^ locals[41] & locals[36]) >>> 0x10;
locals[3] = (locals[30] ^ locals[49]) & (locals[60] ^ locals[21]) ^
                (~((~locals[20] ^ locals[30] ^ locals[89]) & locals[49]) ^ locals[30] ^ locals[89] ^ locals[20]) & locals[8];
locals[78] = locals[88] & (~locals[23] ^ locals[92]) ^ locals[23];
locals[50] = locals[88] & locals[38];
locals[89] = ~(~locals[88] & locals[23]) & locals[34];
locals[79] = ~((~((locals[78] & locals[34] ^ locals[50]) & locals[111]) ^ locals[88] ^ locals[89]) & locals[52]) ^
                 (~locals[89] ^ locals[88]) & locals[111];
locals[22] = ~locals[75];
locals[89] = locals[7] ^ locals[22] ^ locals[18];
locals[80] = ~(((locals[18] ^ locals[73]) & locals[68] ^ locals[89] & locals[73] ^ locals[75] & ~locals[7]) & locals[71]) ^
                 (~(locals[7] & locals[22]) ^ ~locals[18] & locals[68] ^ locals[18]) & locals[73] ^ locals[75] ^ locals[18];
locals[20] = ~((locals[41] & locals[36]) << 0x10) ^ locals[96] << 0x10;
locals[114] = (~(((~locals[8] ^ locals[30]) & locals[76] ^ locals[8] ^ locals[30]) & locals[60]) ^ (locals[8] ^ locals[30]) & locals[76] ^
                   locals[8] ^ locals[30]) & locals[49] ^ (~(locals[60] & locals[21]) ^ locals[76]) & locals[8] ^ locals[114];
locals[81] = locals[114] ^ locals[47];
locals[21] = locals[41] >>> 0x10 & ~(locals[36] >>> 0x10) ^ locals[96] >>> 0x10 ^ 0xffff0000;
locals[82] = ~((locals[54] ^ locals[17]) & locals[114] & locals[47] & locals[90]) ^ ~(locals[81] & locals[3] & locals[17]) & locals[54] ^
                 locals[114];
locals[75] = (~((locals[7] ^ locals[22] ^ locals[68]) & locals[73]) ^ (locals[7] ^ locals[68]) & locals[75] ^ locals[68]) & locals[18] ^
                 ((locals[89] ^ locals[68]) & locals[73] ^ (locals[7] ^ locals[18] ^ locals[68]) & locals[75] ^ locals[18] ^ locals[68]) &
                 locals[71] ^ (locals[22] ^ locals[73]) & locals[68] ^ locals[75];
locals[71] = (locals[114] & locals[47] ^ locals[3]) << 0x10;
locals[49] = ~locals[15];
locals[60] = locals[49] & locals[75];
locals[8] = ~((~((~locals[75] ^ locals[32]) & locals[15]) ^ locals[75] ^ locals[32]) & locals[80]) ^
                (~(locals[49] & locals[32]) ^ locals[15]) & locals[75] ^ locals[15];
locals[89] = (locals[75] ^ locals[80]) & locals[15];
locals[76] = locals[89] ^ locals[75] ^ locals[80];
locals[30] = (locals[49] ^ locals[80]) & locals[75];
locals[104] = ~locals[114];
locals[83] = ((locals[60] ^ locals[15] ^ locals[32]) & locals[80] ^ (locals[49] ^ locals[32]) & locals[75] ^ locals[8] & locals[106]) &
                 locals[59] ^ (locals[76] & locals[106] ^ locals[89] ^ locals[75] ^ locals[80]) & locals[32] ^ locals[30] ^ locals[15] ^
                 locals[80];
locals[89] = (~((((locals[104] ^ locals[90]) & locals[54] ^ locals[114] & locals[90]) & locals[17] ^ locals[54] & locals[104] & locals[90]
                     ) & locals[3]) ^ ~(~locals[54] & locals[90] & locals[17]) & locals[114] ^ locals[54]) & locals[47] ^
                 (~(~locals[54] & locals[114] & locals[3] & locals[90]) ^ locals[54] ^ locals[114]) & locals[17];
locals[93] = ~(locals[114] >>> 0x10) & locals[47] >>> 0x10 ^ locals[114] >>> 0x10;
locals[68] = locals[114] & locals[47] ^ locals[81] & locals[3];
locals[18] = locals[68] >>> 0x10;
locals[22] = (~(locals[41] >>> 0x10) & locals[96] >>> 0x10 ^ ~(locals[36] >>> 0x10)) & 0xffff;
locals[73] = (((locals[96] ^ locals[36]) & locals[41]) << 0x10 ^ ~(locals[36] << 0x10)) & 0xffff0000;
locals[105] = ((~((locals[105] ^ locals[95]) & locals[103]) & locals[109] ^ (locals[109] ^ locals[95]) & locals[74] ^ locals[95]) &
                locals[24] ^ ~(locals[105] & locals[95]) & locals[109] ^ locals[74]) & locals[110] ^ ~locals[46] & locals[74] ^ locals[109];
locals[23] = ~(((~((~locals[23] ^ locals[92]) & locals[34]) ^ locals[92]) & locals[111] ^ locals[88] ^ locals[34]) & locals[52]) ^
                 (locals[88] ^ locals[34]) & locals[111];
locals[97] = ~(locals[114] << 0x10) & locals[47] << 0x10 ^ locals[3] << 0x10;
locals[24] = (~((~((locals[25] ^ locals[95]) & locals[74]) ^ locals[109] ^ locals[46]) & locals[103]) ^ locals[25] & locals[74] ^
                  locals[109]) & locals[24] & locals[110] ^
                 (~(~locals[110] & locals[109] & locals[103]) & locals[95] ^ locals[110]) & locals[74] ^
                 (locals[110] ^ locals[95]) & locals[109];
locals[34] = ~(((locals[78] & locals[111] ^ locals[50] ^ locals[92]) & locals[34] ^ (locals[38] & locals[111] ^ locals[92]) & locals[88] ^
                    locals[92]) & locals[52]) ^ ((locals[50] ^ locals[92]) & locals[34] ^ ~locals[88] & locals[92]) & locals[111] ^ locals[88]
                 ^ locals[34];
locals[52] = ~(locals[47] << 0x10) & locals[3] << 0x10 ^ locals[81] << 0x10;
locals[25] = (~(locals[114] & locals[17]) & locals[54] ^ locals[114]) & locals[47] ^ (locals[54] ^ locals[114]) & locals[17] ^
                 (locals[54] ^ locals[17]) & locals[81] & locals[3] & locals[90] ^ locals[54] ^ locals[114];
locals[46] = ((~locals[52] ^ locals[37] ^ locals[53] ^ locals[71]) & locals[97] ^ (locals[37] ^ locals[53]) & locals[52] ^ locals[53] ^
                  locals[71]) & locals[72] ^ (~((~locals[37] ^ locals[71]) & locals[97]) ^ locals[37] & locals[53] ^ locals[71]) & locals[52] ^
                 ((~locals[53] ^ locals[71]) & locals[97] ^ locals[53] ^ locals[71]) & locals[37];
locals[7] = (locals[52] ^ locals[71]) & locals[37];
locals[50] = ~(((locals[52] ^ locals[71]) & locals[97] ^ locals[52] ^ locals[37] ^ locals[71]) & locals[72]) ^
                 (~locals[7] ^ locals[52] ^ locals[71]) & locals[97] ^ locals[7] ^ locals[71];
locals[74] = (~((locals[107] ^ locals[14] ^ locals[57]) & locals[29]) ^ (locals[107] ^ locals[14]) & locals[57] ^ locals[107]) &
            locals[102] ^ (~((locals[29] ^ locals[57] ^ ~locals[14]) & locals[102]) ^ locals[14] ^ locals[57] ^ locals[94] ^ locals[39])
            & locals[43] ^ (locals[29] ^ locals[57]) & locals[14] ^ locals[29];
locals[57] = ~(((locals[43] ^ locals[14] ^ locals[57]) & locals[29] ^ locals[43] ^ locals[14] ^ locals[39]) & locals[102]) ^
                 (~locals[94] ^ locals[57]) & locals[107] ^ locals[29] & (locals[43] ^ locals[14]) ^ locals[14] ^ locals[57];
locals[7] = (locals[22] ^ 0xffffffff ^ locals[48]) & locals[12] ^ ~(~locals[48] & locals[22]) & locals[21] ^
                (locals[62] ^ locals[12]) & (locals[22] ^ locals[48]) & locals[19];
locals[54] = ((~locals[62] ^ locals[22] ^ locals[21] ^ locals[48]) & locals[12] ^ (locals[22] ^ locals[21] ^ locals[48]) & locals[62]) &
                 locals[19] ^ ((locals[62] ^ locals[22] ^ locals[21]) & locals[48] ^ (~locals[22] ^ locals[21]) & locals[62]) & locals[12] ^
                 locals[22] ^ locals[48];
locals[37] = (~locals[71] & locals[97] ^ locals[71]) & locals[52] ^ 0xffffffff ^
                 ~((locals[52] ^ locals[97]) & locals[37]) & locals[72] ^ locals[97] ^ locals[37];
locals[71] = (locals[37] ^ locals[114]) & locals[46];
locals[39] = ~locals[37] & locals[46];
locals[53] = ((~((locals[104] & locals[37] ^ locals[71]) & locals[47]) ^ ~locals[46] & locals[37] & locals[114]) & locals[3] ^
                  locals[39] & locals[114] & locals[47] ^ locals[37]) & locals[50] ^
                 (~((locals[104] & locals[47] ^ locals[114]) & locals[37]) & locals[3] ^ locals[37]) & locals[46];
locals[14] = (locals[47] & locals[114]) >>> 0x10;
locals[104] = ~((~(locals[68] & locals[46]) ^ locals[37] ^ locals[3]) & locals[50]) ^ (~locals[37] ^ locals[3]) & locals[46];
  }
}
