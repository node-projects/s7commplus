// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[60] = ~locals[107] ^ locals[40] >>> 0x1e;
locals[5] = (locals[74] ^ locals[73]) << 2;
locals[107] = (locals[40] & locals[73]) >>> 0x1e ^ locals[107];
locals[75] = ~(locals[44] >>> 0x1e) & locals[43] >>> 0x1e;
locals[33] = locals[107] ^ locals[89];
locals[6] = locals[60] & locals[33];
locals[23] = (locals[21] ^ locals[107] ^ locals[6]) & locals[105] ^ (locals[107] ^ locals[6]) & locals[21] ^ locals[103];
locals[47] = ~((locals[88] ^ locals[43]) << 2) & locals[44] << 2 ^ locals[88] << 2 & ~(locals[43] << 2);
locals[69] = locals[42] << 2;
locals[61] = ~(locals[46] << 2 & ~locals[69]) & locals[45] << 2 ^ locals[69];
locals[62] = ~((locals[74] & locals[73]) << 2 & ~(locals[40] << 2));
locals[15] = ~((locals[46] & locals[45]) << 2) & locals[69] ^ locals[45] << 2;
locals[56] = locals[15] ^ 3;
locals[24] = (locals[42] ^ ~locals[45]) & locals[46];
locals[53] = (~locals[24] ^ locals[45]) & locals[13];
locals[48] = ~locals[46];
locals[49] = ~(((locals[46] & locals[42] ^ ~locals[53]) & locals[18] ^ locals[45] & locals[48]) & locals[52]) ^
                 (~(locals[36] & locals[46] & locals[42]) ^ locals[46]) & locals[18] ^ locals[46];
locals[76] = (locals[40] & locals[74]) << 2 & ~(locals[73] << 2);
locals[36] = locals[46] * 2;
locals[67] = ~((locals[45] ^ locals[42]) * 2) & locals[36];
locals[2] = locals[45] * 2;
locals[37] = ~locals[2];
locals[50] = (~((~((locals[92] ^ locals[45]) * 2) ^ locals[67]) & locals[58] * 2) ^ locals[92] * 2 & (locals[37] ^ locals[67])) &
                 0xfffffffe;
locals[69] = locals[5] ^ locals[90] ^ locals[76];
locals[57] = ((locals[90] ^ locals[5]) & (locals[20] ^ locals[8]) ^ locals[20] ^ locals[8]) & locals[76] ^
                 (~(locals[20] & locals[69]) ^ locals[8] & locals[69]) & locals[62] ^ locals[20];
locals[32] = (locals[46] ^ locals[42]) << 2;
locals[103] = (locals[21] ^ locals[107] ^ ~locals[6]) & locals[103];
locals[55] = (locals[107] ^ ~locals[6]) & locals[21] ^ locals[105] ^ locals[103];
locals[6] = locals[3] * 2 & (locals[37] ^ locals[67]);
locals[93] = locals[42] * 2 ^ locals[37];
locals[108] = ~(locals[3] * 2);
locals[69] = locals[92] * 2;
locals[67] = ((locals[93] & locals[36] ^ locals[2]) & ~(locals[92] * 2) ^ locals[6]) & locals[58] * 2 ^
                 (locals[6] ^ locals[2] ^ locals[67]) & locals[69] ^ 0xfffffffe;
locals[6] = (locals[92] ^ locals[3]) * 2;
locals[25] = ~locals[6];
locals[103] = ~((locals[21] & locals[33] ^ locals[107] ^ locals[89]) & locals[60]) ^ locals[105] ^ locals[103];
locals[33] = ((locals[45] ^ locals[53] ^ locals[24]) & locals[18] ^ locals[46]) & locals[52] ^ locals[18] & locals[48];
locals[2] = (((~(locals[6] & locals[37]) ^ locals[25] & locals[42] * 2) & 0xfffffffe ^ locals[2]) & locals[36] ^
                 ~(locals[25] & locals[2]) & 0xfffffffe) & locals[58] * 2 ^ ~(locals[108] & locals[69]) & locals[93] & locals[36] ^
                ~(locals[108] & locals[2]) & locals[69] ^ locals[2];
locals[53] = ~((locals[72] ^ locals[54]) & locals[19] & (locals[50] ^ locals[2])) ^ ~locals[2] & locals[67] & locals[50] ^ locals[72] ^
                 locals[2];
locals[69] = ~locals[55];
locals[89] = locals[55] & ~locals[104];
locals[60] = (~((~((locals[104] ^ ~locals[34]) & locals[55]) ^ locals[34] ^ locals[104]) & locals[106]) ^
                  (locals[34] & locals[69] ^ locals[55]) & locals[104] ^ locals[55]) & locals[23] ^ locals[104] ^ locals[89];
locals[37] = ~(((~locals[19] ^ locals[67] ^ locals[50]) & locals[2] ^ locals[19] ^ locals[67] ^ locals[50]) & locals[72]) ^
                 (locals[72] ^ locals[2]) & locals[54] & locals[19] ^ locals[50];
locals[6] = (~((locals[56] & 0xfffffffd ^ 2) & locals[32]) ^ locals[56]) & locals[61] ^ locals[56] ^ 2;
locals[105] = ~(((locals[20] ^ locals[76]) & locals[62] ^ locals[76] & ~locals[20]) & locals[5]) ^
                  ((locals[62] ^ ~locals[20]) & locals[90] ^ locals[20] ^ locals[62]) & locals[8] ^
                  locals[20] & locals[62] & (locals[90] ^ locals[76]) ^ locals[76];
locals[19] = (~((locals[71] ^ locals[50]) & locals[2]) ^ locals[72] ^ locals[50]) & locals[67] ^
                 ~((locals[19] ^ locals[2]) & locals[72]) & locals[50] ^ locals[54] & locals[19] & (locals[71] ^ locals[50]) ^ locals[2];
locals[93] = ~((~((~((~((locals[23] ^ locals[69]) & locals[106]) ^ locals[23] & locals[69] ^ locals[55]) & locals[103]) ^
                       (~locals[106] ^ locals[23]) & locals[55] ^ locals[106] ^ locals[23]) & locals[34]) ^
                    ((~(locals[106] & ~locals[103]) ^ locals[103]) & locals[55] ^ locals[106] ^ locals[103]) & locals[23] ^
                    locals[69] & locals[103]) & locals[104]) ^
                 ((~((~(locals[34] & ~locals[103]) ^ locals[103]) & locals[55]) ^ locals[34]) & locals[106] ^ locals[55]) & locals[23] ^
                 locals[55];
locals[76] = (~(locals[5] & (~locals[8] ^ locals[76])) ^ locals[8] & locals[76]) & locals[62] ^
                 ~((~locals[90] ^ locals[5]) & locals[76]) & locals[8] ^ ~(locals[90] & (~locals[8] ^ locals[76])) & locals[20] ^ locals[76];
locals[54] = locals[46] & ~locals[45];
locals[36] = ~locals[54] ^ locals[45];
locals[5] = (~(locals[59] & locals[46] & locals[42]) ^ locals[18] ^ locals[46]) & locals[52] ^
                (~(locals[36] & locals[13]) ^ locals[45] & locals[48]) & locals[18];
locals[13] = locals[61] ^ locals[56];
locals[52] = ~locals[33] & locals[5];
locals[18] = (~((locals[33] ^ locals[12] ^ locals[7]) & locals[49]) ^ (locals[49] ^ locals[33]) & locals[5] ^ locals[12]) & locals[9] ^
                 (~locals[52] ^ locals[33] ^ locals[7]) & locals[49];
locals[90] = (~((~((~((locals[55] ^ ~locals[104]) & locals[23]) ^ locals[104] ^ locals[89]) & locals[103]) ^ locals[104] ^ locals[89])
                    & locals[34]) ^ (~((~locals[89] ^ locals[104]) & locals[23]) ^ locals[104] ^ locals[89]) & locals[103] ^ locals[104] ^
                  locals[89]) & locals[106] ^ (~(locals[55] & ~locals[34] & locals[103]) & locals[104] ^ locals[55]) & locals[23] ^
                 locals[104] & locals[69];
locals[55] = ~locals[76];
locals[107] = (~(locals[40] & ~locals[105]) ^ locals[105]) & locals[76];
locals[62] = (~((locals[45] ^ locals[24]) & locals[19]) ^ locals[46]) & locals[53] ^
                 (locals[46] & (locals[45] ^ locals[42]) ^ locals[45]) & locals[19] ^ locals[46];
locals[104] = ~((~((((~locals[40] ^ locals[73]) & locals[76] ^ locals[73]) & locals[105] ^ locals[40] & locals[55] ^ locals[76]) &
                       locals[57]) ^ locals[107]) & locals[74]) ^ (locals[55] & locals[73] & locals[105] ^ locals[40]) & locals[57] ^
                  locals[40];
locals[72] = ~(locals[90] << 4) & locals[93] << 4 ^ (locals[90] & locals[60]) << 4 ^ 0xf;
locals[34] = locals[88] >>> 0x1e & ~locals[70];
locals[71] = ~locals[34];
locals[8] = (locals[44] ^ locals[43]) << 2;
locals[89] = ((locals[15] ^ 0xfffffffe) & locals[32] ^ 0xfffffffd) & locals[61] ^ locals[56] & 0xfffffffd;
locals[61] = ~(locals[93] >>> 0x1c) ^ locals[60] >>> 0x1c;
locals[106] = (~((~((~locals[24] ^ locals[45]) & locals[19]) ^ locals[54] ^ locals[45]) & locals[53]) ^ locals[36] & locals[19] ^
                   locals[54] ^ locals[45]) & locals[37] ^ (locals[36] & locals[53] ^ locals[54] ^ locals[45]) & locals[19] ^ locals[53];
locals[52] = ~((~(~locals[49] & locals[9]) ^ locals[49]) & locals[5] & locals[33] & locals[7]) ^
                 ~((locals[52] ^ locals[33]) & locals[12] & locals[9]) & locals[49] ^ locals[9];
locals[69] = locals[92] & (locals[50] ^ locals[2]);
locals[20] = ~(locals[3] & locals[29]) ^ locals[92];
locals[59] = locals[58] & (locals[92] ^ locals[3]);
locals[54] = ~((locals[60] & locals[93]) >>> 0x1c) & 0xf;
locals[69] = ((locals[69] ^ locals[50] ^ locals[2]) & locals[3] ^ locals[69] ^ locals[50] ^ locals[2]) & locals[67] ^
                 (locals[20] & locals[2] ^ locals[92] ^ locals[3]) & locals[50] ^ locals[59];
locals[19] = ((~locals[19] & locals[37] ^ locals[19]) & locals[53] ^ ~locals[19] & locals[37] ^ locals[19]) & locals[46] & locals[42] ^
                 (~(locals[36] & locals[37]) & locals[19] ^ locals[46]) & locals[53] ^ locals[48] & locals[19];
locals[49] = (~(((~((locals[12] ^ locals[7]) & locals[49]) ^ locals[12]) & locals[33] ^ locals[41] & locals[49]) & locals[5]) ^
                  (locals[41] & locals[33] ^ locals[12] ^ locals[7]) & locals[49] ^ locals[7]) & locals[9] ^
                 ((locals[41] & locals[33] ^ locals[7]) & locals[49] ^ locals[33]) & locals[5] ^ ~(~locals[33] & locals[49]) & locals[7] ^
                 locals[49];
locals[103] = ((locals[93] ^ locals[60]) & locals[90]) >>> 0x1c;
locals[21] = ~locals[103];
locals[9] = ~((~(((~((~locals[73] ^ locals[76]) & locals[40]) ^ ~locals[73] & locals[76] ^ locals[73]) & locals[74] ^
                      (~locals[40] ^ locals[76]) & locals[73]) & locals[105]) ^
                   ~((~(locals[55] & locals[74]) ^ locals[76]) & locals[73]) & locals[40] ^ locals[74]) & locals[57]) ^
                (~((~((~(~locals[105] & locals[74]) ^ locals[105]) & locals[76]) ^ locals[74]) & locals[73]) ^ locals[74]) & locals[40] ^
                locals[74];
locals[32] = (~(locals[93] << 4) & locals[90] << 4 ^ ~(locals[60] << 4)) & 0xfffffff0;
locals[5] = ~locals[39];
locals[109] = ((locals[70] ^ locals[71]) & locals[75] ^ (locals[39] ^ locals[70]) & locals[68] ^ ~locals[70] & locals[71] ^ locals[39] ^
                   locals[70]) & locals[38] ^ (locals[34] & locals[75] ^ locals[68] & locals[5] ^ locals[39]) & locals[70] ^ locals[75];
locals[105] = ~((locals[55] ^ locals[105]) & locals[40]) ^ locals[76] ^ locals[105];
locals[12] = ~(locals[44] << 2) & locals[43] << 2;
locals[76] = (~((~(locals[105] & locals[57]) ^ locals[40] ^ locals[107]) & locals[73]) ^ locals[40] ^ locals[57]) & locals[74] ^
                 (locals[105] & locals[73] ^ locals[40]) & locals[57] ^ (~locals[107] ^ locals[40]) & locals[73];
locals[40] = ~(~(~locals[49] & locals[18]) & locals[52]) ^ locals[18];
locals[18] = ~(locals[49] & locals[18]) & locals[52] ^ locals[18];
locals[55] = (locals[90] & locals[93] ^ locals[60]) << 4;
locals[57] = ~(locals[76] >>> 0x1c) & locals[9] >>> 0x1c ^ locals[104] >>> 0x1c;
locals[36] = ~(locals[104] << 4) & locals[9] << 4 ^ locals[76] << 4;
locals[71] = (~(locals[39] & (~locals[75] ^ locals[70])) ^ locals[38] & (~locals[75] ^ locals[70]) ^ locals[75] ^ locals[70]) & locals[68]
                 ^ (locals[39] ^ locals[71]) & locals[70] ^ (locals[5] ^ locals[71]) & locals[75] ^ locals[39] ^ locals[38] ^ locals[71];
locals[7] = ~(~(locals[76] << 4) & locals[104] << 4) ^ locals[9] << 4;
locals[68] = (locals[38] ^ locals[5]) & locals[68];
locals[38] = (~locals[68] ^ locals[39] ^ locals[38]) & locals[70] ^ (locals[39] ^ locals[68] ^ locals[38]) & locals[75] ^ locals[38];
locals[74] = ~(locals[9] >>> 0x1c) & locals[104] >>> 0x1c ^ locals[76] >>> 0x1c;
locals[23] = (locals[76] & locals[9] ^ locals[104]) >>> 0x1c;
locals[34] = (locals[92] ^ locals[58]) & locals[50];
locals[24] = ~(locals[19] << 2 & ~(locals[62] << 2) & ~(locals[106] << 2));
locals[5] = ~(locals[92] & locals[58]) & locals[3] ^ locals[92] ^ locals[58];
locals[70] = ~locals[74] ^ locals[57];
locals[59] = ~(((~((locals[58] & locals[29] ^ ~locals[34] ^ locals[92]) & locals[3]) ^ ~(~locals[50] & locals[92]) & locals[58] ^
                     locals[92] ^ locals[50]) & locals[2] ^ locals[5] & locals[50]) & locals[67]) ^
                 (locals[5] & locals[2] ^ locals[92] ^ locals[3]) & locals[50] ^ locals[92] ^ locals[3] ^ locals[59];
locals[39] = ~((~(locals[70] & locals[32]) ^ locals[70] & locals[72] ^ locals[74] ^ locals[57]) & locals[55]) ^
                 ~(locals[74] & locals[23]) & locals[57] ^ locals[72];
  }
}
