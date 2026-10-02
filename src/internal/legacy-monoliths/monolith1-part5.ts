// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[75] = ~((locals[3] & locals[95]) >>> 0x18) & 0xff;
locals[71] = (~(locals[23] << 4) & locals[69] << 4 ^ ~(locals[24] << 4)) & 0xfffffff0;
locals[33] = (locals[53] ^ locals[90]) & locals[2];
locals[33] = (locals[53] ^ locals[90] ^ locals[33]) & locals[48] ^ locals[33];
locals[34] = (locals[69] & locals[23] ^ locals[24]) << 4;
locals[47] = ~(locals[6] & locals[40]) ^ locals[106];
locals[13] = ~((~((~(~locals[40] & locals[18]) ^ locals[40]) & locals[49]) ^ locals[18]) & locals[110]) & locals[106] ^
                 ~((~(locals[47] & locals[49]) ^ locals[106] ^ locals[6] & locals[40]) & locals[73]) & locals[18];
locals[57] = (locals[17] ^ locals[7] ^ locals[36]) & locals[102];
locals[12] = (locals[102] ^ locals[15]) & locals[17] & locals[67] ^ (locals[17] ^ locals[57] ^ locals[7]) & locals[15] ^
                 ~locals[36] & locals[102] ^ locals[7];
locals[56] = (~(~locals[71] & locals[19]) ^ locals[71]) & locals[34] ^ locals[71] ^ 8;
locals[6] = locals[89] >>> 0x18;
locals[60] = (~((locals[90] & ~locals[53] ^ locals[53]) & locals[2]) ^ locals[53] ^ locals[90]) & locals[48] ^
                 (locals[90] ^ ~locals[53]) & locals[2];
locals[39] = locals[60] >>> 0x18;
locals[93] = ~((locals[33] & locals[60]) >>> 0x18) & locals[6] ^ locals[33] >>> 0x18;
locals[50] = ~locals[39] ^ locals[6];
locals[62] = ~(~(locals[84] >>> 0x1c) & locals[72]) ^ (locals[2] & locals[84]) >>> 0x1c;
locals[39] = ~(~(~locals[6] & locals[39]) & locals[33] >>> 0x18) ^ locals[39];
locals[6] = locals[106] & (locals[110] ^ locals[73]);
locals[73] = ((~((~locals[6] ^ locals[73]) & locals[40]) ^ locals[6] ^ locals[73]) & locals[49] ^
                  ~(~locals[110] & locals[106]) & locals[40]) & locals[18] ^ (locals[47] & locals[73] ^ locals[106] & ~locals[40]) & locals[49]
                                                           ^ locals[6] ^ locals[73];
locals[47] = ((locals[34] ^ 8) & locals[71] ^ 8) & locals[19] ^ locals[71];
locals[34] = locals[37] & ~locals[88];
locals[18] = (~((~locals[17] ^ locals[7] ^ locals[36]) & locals[102]) ^ locals[17] ^ locals[7] ^ locals[36]) & locals[15] ^
                 ~((~locals[102] ^ locals[15]) & locals[67]) & locals[17] ^ locals[57] ^ locals[36];
locals[44] = ~((~((~(~locals[105] & locals[44]) ^ locals[105]) & locals[43]) ^ locals[105]) & locals[88]) & locals[37] ^
                 (~((~locals[34] ^ locals[88]) & locals[43]) ^ locals[34] ^ locals[88]) & locals[32] & locals[44] ^ locals[88];
locals[53] = (locals[33] ^ locals[89]) << 8;
locals[88] = ~locals[37] ^ locals[88];
locals[105] = locals[88] << 4;
locals[49] = ~(locals[111] << 4) & locals[105] ^ locals[44] << 4;
locals[37] = (~locals[2] & locals[47] ^ locals[2]) & locals[71] ^ locals[2];
locals[34] = ~(locals[5] << 4);
locals[90] = (locals[25] & locals[5]) << 4 ^ locals[34] & locals[68];
locals[57] = ~((~locals[47] ^ locals[71]) & locals[56]) & locals[2] ^ locals[47];
locals[15] = (~locals[67] ^ locals[102]) & (locals[15] ^ locals[7]) & locals[17] ^ ~locals[15] & locals[7] & locals[36] ^ locals[102] ^
                 locals[15];
locals[32] = locals[60] << 8;
locals[36] = ~(~((locals[60] & locals[89]) << 8) & locals[33] << 8) ^ locals[32];
locals[102] = ~(~(locals[34] & locals[25] << 4) & locals[68]) ^ locals[5] << 4;
locals[34] = (~locals[76] ^ locals[104]) & locals[12];
locals[59] = ((~locals[34] ^ locals[76] ^ locals[104]) & locals[18] ^ locals[34] & locals[15]) & locals[9] ^
                 (locals[15] ^ locals[104]) & locals[76] ^ ~locals[15] & locals[104];
locals[7] = locals[111] >>> 0x1c;
locals[40] = ~((locals[44] & locals[88]) >>> 0x1c) ^ locals[7];
locals[6] = ~locals[104];
locals[106] = ~((~(((~((~locals[15] ^ locals[104]) & locals[12]) ^ locals[15] ^ locals[104]) & locals[9] ^
                        (~(locals[12] & locals[6]) ^ locals[104]) & locals[15]) & locals[18]) ^
                     ~(~(~locals[9] & locals[104]) & locals[12]) & locals[15] ^ locals[104]) & locals[76]) ^
                  (~((~(locals[6] & locals[15]) ^ locals[104]) & locals[12]) ^ locals[6] & locals[15] ^ locals[104]) & locals[18] & locals[9]
                  ^ locals[15] & locals[104];
locals[19] = ~locals[45];
locals[34] = (~((locals[45] ^ locals[21]) & locals[61]) ^ locals[19] & locals[21]) & locals[54] ^
                 ~((locals[19] ^ locals[61]) & locals[90]) & locals[102] ^ (locals[102] ^ locals[21]) & locals[45] & locals[61];
locals[32] = ~(~(~(locals[89] << 8) & locals[32]) & locals[33] << 8) ^ locals[32];
locals[67] = (~locals[13] ^ locals[38]) & locals[73];
locals[15] = (~(((locals[15] ^ locals[18]) & locals[104] ^ locals[15] ^ locals[18]) & locals[12]) ^ locals[6] & locals[18]) & locals[76] ^
                 locals[15];
locals[18] = locals[59] << 8;
locals[72] = locals[15] << 8;
locals[48] = locals[15] >>> 0x18;
locals[68] = ~(~locals[18] & locals[72]) & locals[106] << 8 ^ locals[72];
locals[9] = locals[59] >>> 0x18;
locals[74] = (~(~locals[48] & locals[9] & locals[106] >>> 0x18) ^ ~locals[9] & locals[48]) & 0xff;
locals[12] = (~((locals[45] ^ locals[90] ^ locals[21] ^ locals[61]) & locals[54]) ^ locals[21] & locals[61]) & locals[102] ^
                 ~(~locals[54] & locals[21]) & locals[61] ^ locals[45] ^ locals[54];
locals[6] = ~(~(locals[88] >>> 0x1c) & locals[7]) ^ locals[44] >>> 0x1c;
locals[17] = locals[73] ^ locals[38];
locals[2] = (~(~(locals[56] & locals[2]) & locals[47]) ^ locals[2]) & locals[71] ^ locals[47] & locals[2];
locals[71] = (locals[15] ^ locals[59]) << 8 ^ 0xff;
locals[18] = (~locals[72] & locals[18] ^ locals[72]) & locals[106] << 8 ^ locals[18];
locals[61] = ~(((locals[45] ^ locals[54] ^ locals[61]) & locals[90] ^ (locals[19] ^ locals[21]) & locals[61] ^
                    (locals[45] ^ locals[21] ^ locals[61]) & locals[54]) & locals[102]) ^
                 (~((locals[103] ^ locals[61]) & locals[54]) ^ locals[21] & locals[61]) & locals[45] ^ locals[61];
locals[38] = ~(~(locals[13] & locals[38]) & locals[73]) ^ locals[38];
locals[7] = ~(~(locals[44] >>> 0x1c) & locals[88] >>> 0x1c) ^ locals[7];
locals[90] = locals[67] << 4;
locals[54] = ~((locals[111] & locals[44]) << 4) ^ locals[105];
locals[56] = (locals[107] ^ locals[25]) & locals[5];
locals[21] = ~(locals[38] << 4 & ~locals[90]) & locals[17] << 4 ^ locals[90];
locals[43] = locals[34] & (~locals[56] ^ locals[107]) ^ locals[107] ^ locals[56];
locals[102] = (locals[38] ^ locals[67]) << 4;
locals[92] = ~((locals[61] ^ locals[43]) & locals[12]) ^ (locals[61] ^ ~locals[56] ^ locals[107]) & locals[34] ^ locals[107] ^ locals[56];
locals[90] = ~((locals[38] & locals[67]) << 4) & locals[17] << 4 ^ locals[90];
locals[103] = ~(((locals[57] & (locals[69] ^ locals[24]) ^ locals[69] ^ locals[24]) & locals[37] ^
                     locals[2] & locals[57] & (locals[69] ^ locals[24])) & locals[23]) ^ locals[69] ^ locals[24];
locals[13] = (locals[2] ^ locals[37]) & locals[57];
locals[73] = (~locals[13] ^ locals[37]) & locals[24];
locals[19] = ~(~locals[73] & locals[69]) ^ locals[24];
locals[72] = locals[40] ^ ~locals[6];
locals[47] = locals[7] & locals[72];
locals[45] = (locals[22] ^ locals[55] ^ locals[6] ^ locals[40] ^ locals[47]) & locals[31] ^
                 (locals[55] ^ locals[6] ^ locals[40] ^ locals[47]) & locals[22] ^ locals[6];
locals[13] = ((locals[29] & locals[57] ^ locals[24] ^ locals[23]) & locals[37] ^ locals[29] & locals[2] & locals[57] ^ locals[23]) &
            locals[69] ^ locals[23] & locals[73] ^ locals[37] ^ locals[13];
locals[23] = (~locals[61] ^ locals[34]) & locals[12] ^ locals[61] & locals[43];
locals[58] = (~(locals[22] & locals[72]) ^ locals[6] ^ locals[40]) & locals[7] ^ (~locals[47] ^ locals[22] ^ locals[40]) & locals[31] ^
                 ~locals[22] & locals[40] ^ locals[6];
locals[29] = ~(~locals[19] & locals[13] & locals[103]) ^ locals[19] ^ locals[103];
locals[69] = (~locals[25] ^ locals[21]) & locals[5];
locals[2] = ~locals[5];
locals[57] = ~(locals[2] & locals[21]) ^ locals[5];
locals[47] = locals[60] ^ locals[33];
locals[76] = ~(((~((~locals[69] ^ locals[25] ^ locals[21]) & locals[90]) ^ locals[25] ^ locals[69] ^ locals[21]) & locals[102] ^
                    locals[25] & locals[90] & locals[57]) & locals[107]) ^
                 (~((~(~locals[90] & locals[21]) ^ locals[90]) & locals[102]) & locals[5] ^ locals[21]) & locals[25] ^
                 locals[90] & (locals[5] ^ locals[21]) ^ locals[5] ^ locals[21];
locals[37] = (~locals[36] ^ locals[53]) & locals[32];
locals[103] = ~(locals[19] & locals[103]) & locals[13] ^ locals[103];
locals[109] = ~(locals[33] & (~locals[37] ^ locals[53])) & locals[60] ^ locals[89] & locals[47];
locals[13] = locals[13] ^ locals[19];
locals[105] = ~(locals[44] << 4) & locals[111] << 4 ^ locals[105];
locals[69] = locals[60] & (~locals[36] ^ locals[53]);
locals[110] = ~(((locals[37] ^ locals[53]) & locals[89] ^ locals[37] ^ locals[53]) & locals[60]) & locals[33] ^ locals[60];
locals[19] = ~locals[60];
locals[24] = ((~((~locals[69] ^ locals[36] ^ locals[53]) & locals[89]) ^ locals[69] ^ locals[36] ^ locals[53]) & locals[32] ^
                  (~(locals[89] & locals[19]) ^ locals[60]) & locals[53] ^ locals[60] ^ locals[89]) & locals[33] ^
                 ~(locals[60] & (~locals[37] ^ locals[53])) & locals[89];
locals[36] = ~(locals[13] << 8);
locals[104] = locals[29] << 8 & locals[36] ^ locals[13] << 8;
locals[36] = locals[29] << 8 ^ locals[36];
locals[37] = locals[109] >>> 0x10;
locals[53] = ~(~(locals[110] >>> 0x10) & locals[37]) & locals[24] >>> 0x10 ^ locals[37];
locals[73] = locals[13] ^ locals[29];
  }
}
