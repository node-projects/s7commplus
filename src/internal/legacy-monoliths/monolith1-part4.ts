// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[75] = ~locals[14];
locals[70] = (~locals[38] ^ locals[109]) & locals[14];
locals[5] = locals[70] ^ locals[38];
locals[49] = locals[49] ^ locals[52];
locals[37] = locals[75] & locals[71];
locals[52] = ((locals[5] ^ locals[109]) & locals[71] ^ locals[75] & locals[109]) & locals[102] ^ locals[37] ^ locals[14];
locals[33] = locals[106] ^ locals[62];
locals[15] = (locals[76] & locals[104] ^ locals[9]) << 4;
locals[56] = locals[18] << 2 & ~(locals[49] << 2) ^ locals[40] << 2 ^ 3;
locals[20] = locals[58] & locals[20];
locals[53] = (~((~locals[74] ^ locals[23] ^ locals[55]) & locals[72]) ^ locals[74] ^ locals[23] ^ locals[55]) & locals[57] ^
                 (locals[57] ^ locals[72]) & locals[55] & locals[32] ^ locals[74] ^ locals[72];
locals[92] = ~(((~((~locals[58] & locals[92] ^ locals[34]) & locals[3]) ^ ~(locals[92] & locals[58]) & locals[50] ^ locals[58]) &
                     locals[2] ^ locals[20] & locals[50]) & locals[67]) ^ (~(locals[20] & locals[2]) ^ locals[92] ^ locals[3]) & locals[50] ^
                 (locals[3] ^ locals[29]) & locals[58];
locals[2] = (locals[92] & locals[59]) << 2 ^ 3;
locals[68] = (~((locals[18] & locals[40]) << 2) & locals[49] << 2 ^ ~(locals[40] << 2)) & 0xfffffffc;
locals[34] = (~((~locals[59] ^ locals[69]) & locals[6]) ^ locals[59] ^ locals[69]) & locals[92];
locals[3] = (((locals[89] ^ locals[6]) & locals[59] ^ locals[89] ^ locals[6]) & locals[13] ^ locals[59] ^ locals[6]) & locals[69] ^
                ((locals[59] ^ locals[69]) & locals[6] ^ ~locals[34] ^ locals[59]) & locals[89] ^ locals[34] ^ locals[59];
locals[67] = locals[19] << 2 & ~(locals[106] << 2) ^ ~(locals[62] << 2) & locals[106] << 2;
locals[29] = (locals[18] ^ locals[40]) << 2;
locals[105] = ((~(~locals[6] & locals[59]) ^ locals[6]) & locals[89] ^ ~locals[6] & locals[59] ^ locals[6]) & locals[69] ^
                  (~((~locals[59] ^ locals[69]) & locals[92]) ^ locals[59] ^ locals[69]) & (locals[89] ^ locals[6]) & locals[13] ^ locals[6];
locals[73] = (locals[19] ^ locals[106]) & locals[62];
locals[41] = locals[19] ^ locals[106] ^ locals[73];
locals[73] = ~((locals[33] & locals[56] ^ locals[106] ^ locals[62]) & locals[68]) & locals[19] ^
                 (locals[29] & locals[41] ^ locals[19] ^ locals[106]) & locals[56] ^ locals[106] ^ locals[73];
locals[25] = ~((locals[92] ^ locals[69]) << 2) & locals[59] << 2 ^ ~(locals[69] << 2) & locals[92] << 2 ^ 3;
locals[108] = (~((~((~locals[70] ^ locals[109]) & locals[71]) ^ locals[75] & locals[109] ^ locals[14]) & locals[102]) ^
                   (~locals[37] ^ locals[14]) & locals[109] ^ locals[37] ^ locals[14]) & locals[17] ^
                  ((locals[102] & locals[38] ^ locals[109]) & locals[14] ^ locals[102] ^ locals[109]) & locals[71] ^
                  (~locals[102] ^ locals[109]) & locals[14] ^ locals[109];
locals[50] = locals[33] << 2;
locals[70] = locals[92] ^ locals[59];
locals[20] = (~((locals[31] ^ locals[67] ^ locals[24] ^ ~locals[22]) & locals[50]) ^ locals[67] ^ locals[24]) & locals[30] ^ locals[22] ^
                 locals[67];
locals[37] = locals[70] << 2;
locals[34] = ~locals[31];
locals[107] = ((locals[67] ^ locals[50] ^ locals[34]) & locals[30] ^ (locals[67] ^ locals[24]) & locals[50] ^ locals[31] ^ locals[24]) &
                  locals[22] ^ ((locals[50] ^ locals[34]) & locals[67] ^ (locals[24] ^ locals[34]) & locals[50] ^ locals[24]) & locals[30] ^
                  (~locals[50] & locals[24] ^ locals[31]) & locals[67] ^ locals[50] & locals[34];
locals[110] = ((~(((locals[29] ^ locals[68]) & locals[19] ^ locals[29] ^ locals[68]) & locals[62]) ^ locals[29] ^ locals[68]) & locals[56]
                   ^ ~(~locals[19] & locals[62]) & locals[68] ^ locals[62]) & locals[106] ^
                  ((~locals[29] ^ locals[68]) & locals[56] ^ locals[68] ^ locals[62]) & locals[19] ^ locals[56] ^ locals[62];
locals[34] = locals[70] >>> 0x1e;
locals[72] = ((locals[74] ^ locals[23]) & locals[57] ^ (locals[74] ^ locals[32]) & locals[55] ^ locals[74]) & locals[72];
locals[57] = locals[72] ^ (~locals[32] & locals[55] ^ ~locals[23] & locals[57]) & locals[74] ^ locals[57];
locals[55] = locals[67] ^ ~locals[22];
locals[32] = ~locals[90];
locals[50] = ~((~(locals[30] & locals[55]) ^ locals[22] ^ locals[67]) & locals[31]) ^
                 (~((locals[30] ^ locals[50]) & locals[67]) ^ locals[30]) & locals[22] ^
                 (~(locals[50] & locals[55]) ^ locals[22] ^ locals[67]) & locals[24] ^ ~locals[30] & locals[67] ^ locals[50];
locals[94] = ~((((locals[32] ^ locals[93]) & locals[60] ^ locals[32] & locals[93]) & locals[57] ^ locals[90]) & locals[39]) ^
                 locals[57] & locals[32];
locals[23] = ~locals[92] ^ locals[69];
locals[58] = ~locals[69];
locals[89] = ~(((~((~(locals[23] & locals[89]) ^ locals[92] & locals[58] ^ locals[69]) & locals[59]) ^
                     (~(locals[58] & locals[89]) ^ locals[69]) & locals[92] ^ locals[69] ^ locals[89]) & locals[13] ^
                    (~(~locals[89] & locals[92] & locals[59]) ^ locals[89]) & locals[69] ^ locals[59] ^ locals[89]) & locals[6]) ^
                 (~((~locals[13] & locals[92] & locals[59] ^ locals[13]) & locals[89]) ^ locals[59] & ~locals[92]) & locals[69] ^ locals[59] ^
                 locals[89];
locals[14] = ~((~((~locals[109] & locals[14] ^ locals[5] & locals[71]) & locals[17]) ^
                    (locals[75] & locals[38] ^ locals[109]) & locals[71] ^ locals[109] ^ locals[14]) & locals[102]) ^
                 ((~(locals[75] & locals[17]) ^ locals[14]) & locals[38] ^ locals[14]) & locals[71] ^ locals[14];
locals[6] = (locals[69] & locals[70]) >>> 0x1e;
locals[38] = ~locals[105];
locals[13] = (locals[105] ^ locals[3] & locals[38]) & locals[42] ^ locals[105] ^ locals[3] & locals[38];
locals[30] = ~(locals[89] & locals[38]) ^ locals[105];
locals[24] = ~((~(locals[89] & locals[13]) ^ locals[42]) & locals[45]) ^ ~(locals[3] & locals[30]) & locals[46] & locals[42] ^
                 (locals[89] ^ locals[3]) & locals[105] ^ locals[3];
locals[13] = ~(~(locals[45] & locals[13]) & locals[89]) ^ ~(locals[46] & locals[3] & locals[30]) & locals[42];
locals[30] = (~locals[50] ^ locals[107]) & locals[106];
locals[70] = ~locals[30] ^ locals[50] ^ locals[107];
locals[71] = ~locals[106];
locals[17] = ~locals[62];
locals[5] = ((~((~locals[50] ^ locals[107]) & locals[62]) ^ locals[50] ^ locals[107]) & locals[20] ^
                 (~(locals[107] & locals[17]) ^ locals[62]) & locals[50]) & locals[106] ^
                ~(((~(locals[107] & locals[71]) ^ locals[106]) & locals[50] ^ locals[20] & locals[70]) & locals[19]) & locals[62] ^ locals[50];
locals[102] = ~(locals[14] >>> 0x1c) & locals[108] >>> 0x1c ^ (locals[14] ^ locals[52]) >>> 0x1c;
locals[31] = (locals[108] & locals[52]) << 4 ^ 0xf;
locals[22] = (locals[108] ^ locals[52]) << 4;
locals[55] = ~(locals[14] << 4) & locals[22];
locals[23] = locals[37] & locals[23];
locals[67] = (locals[108] ^ locals[14] & locals[52]) >>> 0x1c;
locals[2] = ~((~((~locals[23] ^ locals[92] ^ locals[69]) & locals[2]) ^ locals[25] & locals[23] ^ locals[92] ^ locals[69]) & locals[59]) ^
                (~(((locals[25] ^ locals[2]) & locals[69] ^ locals[25] ^ locals[2]) & locals[37]) ^ locals[2] & locals[58] ^ locals[69]) &
                locals[92] ^ locals[37] & (locals[25] ^ locals[2]) ^ locals[2];
locals[69] = (locals[45] ^ locals[48]) & locals[105];
locals[69] = ~(((~locals[69] ^ locals[46] ^ locals[45]) & locals[3] ^ (locals[46] ^ locals[45] ^ locals[69]) & locals[89] ^ locals[46]) &
                   locals[42]) ^ ((locals[89] ^ locals[45]) & locals[105] ^ locals[89] ^ locals[45]) & locals[3] ^
                 (locals[45] & locals[38] ^ locals[105]) & locals[89];
locals[23] = (~locals[69] & locals[13] ^ locals[69]) & locals[24] ^ locals[13];
locals[24] = (~(~locals[24] & locals[69]) ^ locals[24]) & locals[13] ^ locals[69] ^ locals[24];
locals[3] = ~(locals[57] & locals[32]) ^ locals[90];
locals[89] = ~((~locals[53] & locals[93] & locals[60] ^ locals[53]) & locals[90]);
locals[95] = ((~((~(locals[57] & (locals[53] ^ locals[90])) ^ locals[53] & locals[32] ^ locals[90]) & locals[93]) ^ locals[3] & locals[53]
                      ^ locals[90]) & locals[60] ^ (~(locals[3] & locals[93]) ^ locals[57] ^ locals[90]) & locals[53] ^
                  (locals[57] ^ locals[93]) & locals[90] ^ locals[57] ^ locals[93]) & locals[39] ^ locals[57] & locals[89] ^ locals[90];
locals[25] = ((~((~(locals[71] & locals[62]) ^ locals[106]) & locals[107]) ^ locals[71] & locals[62] ^ locals[106]) & locals[19] ^
                  locals[106] ^ locals[62]) & locals[50] ^
                 (~(locals[70] & locals[62]) ^ locals[50] ^ locals[107] ^ locals[30]) & locals[20] & locals[19] ^ locals[17] & locals[106];
locals[70] = ~((locals[92] & locals[59]) >>> 0x1e) & 3;
locals[107] = (~(((~(locals[20] & locals[17]) ^ locals[62]) & locals[107] ^ locals[62]) & locals[106]) ^ locals[62]) & locals[50] ^
                  (~((~(locals[50] & locals[71]) ^ locals[106]) & locals[107]) ^ locals[50] & locals[71] ^ locals[106]) & locals[20] &
                  locals[19] ^ locals[106] & locals[62];
locals[105] = locals[6] ^ locals[12];
locals[48] = ~(~(locals[45] << 4) & locals[64] << 4) ^ ~(locals[2] << 4) & locals[45] << 4;
locals[71] = ~locals[34] & locals[12];
locals[37] = ((~locals[6] ^ locals[12]) & locals[8] ^ locals[6] ^ locals[12]) & locals[47] ^
                 (~((~locals[34] ^ locals[12]) & locals[6]) ^ locals[34] ^ locals[71]) & locals[70] ^ ~locals[8] & locals[12] ^ locals[8];
locals[3] = ~(locals[39] & locals[32]) ^ locals[90];
locals[3] = ~((~((~((~((locals[53] ^ locals[90]) & locals[39]) ^ locals[53] & locals[32] ^ locals[90]) & locals[93]) ^
                      locals[3] & locals[53] ^ locals[90]) & locals[60]) ^ (~(locals[3] & locals[93]) ^ locals[39] ^ locals[90]) & locals[53]
                                                         ^ (locals[39] ^ locals[93]) & locals[90] ^ locals[39] ^ locals[93]) & locals[57]) ^
                locals[89] & locals[39];
locals[90] = (locals[2] & locals[45]) << 4 ^ ~(locals[2] << 4) & locals[64] << 4;
locals[42] = (locals[3] ^ locals[95]) >>> 0x18;
locals[30] = ~(locals[94] >>> 0x18) & locals[42];
locals[46] = ~(~(locals[3] << 8) & locals[95] << 8) ^ (locals[3] ^ locals[94]) << 8;
locals[53] = (locals[64] & locals[45] ^ locals[2]) << 4;
locals[89] = ~((~locals[90] ^ locals[48]) & locals[2]) & locals[53] ^ locals[90];
locals[68] = locals[68] & locals[41];
locals[106] = (locals[33] & locals[29] & locals[19] ^ locals[68]) & locals[56] ^ locals[68] ^ locals[19] ^ locals[106];
locals[32] = (~((locals[34] ^ locals[8]) & locals[12]) ^ locals[34] ^ locals[8]) & locals[6] ^
                 ((locals[34] ^ locals[12]) & locals[6] ^ locals[71]) & locals[70] ^ ~((locals[6] ^ locals[12]) & locals[8]) & locals[47];
locals[8] = (locals[84] & locals[57] ^ locals[2]) >>> 0x1c;
locals[6] = ~locals[106];
locals[38] = (~((locals[6] ^ locals[18]) & locals[40]) ^ locals[106] ^ locals[18]) & locals[49] ^
                 ((locals[110] ^ locals[73] ^ locals[40]) & locals[106] ^ locals[73]) & locals[18] ^ locals[6] & locals[73];
locals[69] = locals[69] ^ locals[13];
locals[68] = locals[107] << 4;
locals[45] = ~(~((locals[107] & locals[5]) << 4) & locals[25] << 4) ^ locals[68];
locals[72] = locals[72] >>> 0x1c;
locals[41] = ~((locals[84] ^ locals[2]) >>> 0x1c) & locals[72] ^ locals[84] >>> 0x1c;
locals[13] = locals[105] & ~locals[88];
locals[111] = ~((~((~locals[13] ^ locals[88]) & locals[43]) ^ locals[13] ^ locals[88]) & locals[37] & locals[44]) ^
                  (~((~(~locals[37] & locals[44]) ^ locals[37]) & locals[43]) ^ locals[37]) & locals[32] & locals[88];
locals[29] = locals[24] ^ locals[23];
locals[19] = locals[69] << 4 & ~(locals[24] << 4) ^ locals[29] << 4;
locals[20] = ~(locals[94] << 8) & locals[3] << 8 ^ locals[95] << 8 ^ 0xff;
locals[70] = (locals[3] & locals[94] ^ locals[95]) << 8;
locals[17] = (~(locals[52] >>> 0x1c) & locals[14] >>> 0x1c ^ ~(locals[108] >>> 0x1c)) & 0xf;
  }
}
