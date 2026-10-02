// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part8 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[48] = ((locals[62] ^ locals[21]) & locals[12] ^ locals[62] & ~locals[21]) & locals[19] ^
                 ~((~locals[21] ^ locals[12]) & locals[48]) & locals[22] ^ ~((locals[62] ^ locals[48]) & locals[21]) & locals[12] ^ locals[21]
                 ^ locals[48];
locals[88] = ~locals[24] & locals[112];
locals[90] = (locals[24] ^ locals[105]) & locals[112];
locals[43] = ~((~((~(locals[67] & ~locals[105]) ^ locals[105]) & locals[24] & locals[112]) ^ locals[67]) & locals[61]) ^
                 ~((locals[88] ^ locals[24]) & locals[105]) & locals[9] & locals[67] ^ locals[24] & locals[105] ^ locals[90];
locals[12] = ~locals[70];
locals[17] = (locals[12] ^ locals[69]) & locals[13];
locals[102] = ~locals[13];
locals[62] = ~locals[17] ^ locals[69];
locals[38] = locals[70] ^ locals[102];
locals[92] = (~((~(locals[62] & locals[48]) ^ locals[38] & locals[69] ^ locals[13] ^ locals[70]) & locals[7]) ^
                  ((locals[102] ^ locals[69]) & locals[48] ^ locals[13] ^ locals[69]) & locals[70] ^ locals[69]) & locals[54] ^
                 ((~((locals[102] ^ locals[69]) & locals[7]) ^ locals[13] ^ locals[69]) & locals[48] ^ locals[69]) & locals[70] ^ locals[13] ^
                 locals[102] & locals[69];
locals[22] = ~locals[40];
locals[21] = (~(((~locals[58] ^ locals[40]) & locals[113] ^ locals[58] ^ locals[40]) & locals[74]) ^ locals[113]) & locals[6] ^
                 (~((~(locals[22] & locals[113]) ^ locals[40]) & locals[58]) ^ locals[113]) & locals[74] ^ locals[113];
locals[103] = ~(~locals[33] & locals[34]) ^ locals[33];
locals[72] = (~((locals[55] ^ locals[56] ^ locals[79]) & locals[33]) ^ (locals[33] ^ locals[79]) & locals[34] ^ locals[56] ^ locals[79]) &
            locals[23] ^ locals[103] & locals[79] ^ ~locals[33] & locals[56] ^ locals[33];
locals[19] = locals[22] & locals[74];
locals[29] = ~(((~((~((locals[40] ^ locals[74]) & locals[58]) ^ locals[19] ^ locals[40]) & locals[113]) ^
                     (~(~locals[74] & locals[58]) ^ locals[74]) & locals[40] ^ locals[74]) & locals[57] ^
                    ((~(~locals[113] & locals[58]) ^ locals[113]) & locals[40] ^ locals[113]) & locals[74] ^ locals[113]) & locals[6]) ^
                 ~(~(locals[22] & locals[58] & locals[57]) & locals[113]) & locals[74];
locals[107] = ~locals[34];
locals[52] = ~(~((~((~(locals[107] & locals[23]) ^ locals[34]) & locals[55]) ^ locals[107] & locals[23] ^ locals[34]) & locals[79]) &
                   locals[33]) ^ ~((~((~(~locals[79] & locals[33]) ^ locals[79]) & locals[34]) ^ locals[33]) & locals[56]) & locals[23];
locals[40] = (((~((locals[22] ^ locals[74]) & locals[113]) ^ locals[19] ^ locals[40]) & locals[57] ^
                   ~locals[113] & locals[40] & locals[74]) & locals[6] ^
                  (~((~locals[19] ^ locals[40]) & locals[113]) ^ locals[19] ^ locals[40]) & locals[57]) & locals[58] ^
                 (~(((~(locals[22] & locals[57]) ^ locals[40]) & locals[113] ^ locals[40]) & locals[74]) ^ locals[113]) & locals[6] ^
                 locals[74] & locals[113];
locals[94] = ~((~(((~locals[48] ^ locals[7]) & locals[69] ^ locals[48] ^ locals[7]) & locals[54]) ^
                    (~(~locals[7] & locals[69]) ^ locals[7]) & locals[48] ^ locals[13] ^ locals[69]) & locals[70]) ^
                 (locals[13] ^ locals[54]) & locals[69] ^ locals[13] ^ locals[54];
locals[76] = ~((~(locals[8] & locals[59]) ^ (~locals[60] ^ locals[15]) & locals[80] ^ locals[60] ^ locals[15]) & locals[106]) ^
                 (~((locals[49] ^ locals[59]) & locals[75]) ^ locals[15] ^ locals[59]) & locals[80] ^ locals[76] & locals[59] & locals[32] ^
                 (locals[15] ^ locals[59]) & locals[75] ^ locals[15];
locals[74] = locals[21] << 0x10;
locals[19] = ~(locals[40] << 0x10) & locals[74] ^ locals[29] << 0x10 ^ 0xffff;
locals[22] = ~(locals[29] << 0x10) & locals[40] << 0x10 ^ locals[74] ^ 0xffff;
locals[3] = ((~((locals[37] & locals[114] ^ locals[71]) & locals[47]) ^ locals[37] & locals[46] & locals[114]) & locals[3] ^
                 (locals[39] ^ locals[37]) & locals[114] & locals[47] ^ locals[37]) & locals[50] ^
                (~(~locals[3] & locals[114] & locals[47]) & locals[37] ^ locals[3]) & locals[46] ^ locals[37] ^ locals[3];
locals[37] = ~((((~(locals[24] & locals[45]) ^ locals[61]) & locals[105] ^ ~locals[9] & locals[24]) & locals[112] ^
                    (locals[61] & ~locals[24] ^ locals[9] ^ locals[24]) & locals[105] ^ locals[9]) & locals[67]) ^
                 ((~locals[88] ^ locals[24]) & locals[61] ^ locals[88] ^ locals[24]) & locals[105];
locals[71] = (locals[21] & locals[29]) >>> 0x10 ^ 0xffff0000;
locals[34] = ((~(((~locals[55] ^ locals[56]) & locals[79] ^ locals[55]) & locals[34]) ^ ~locals[79] & locals[56] ^ locals[79]) &
                     locals[33] ^ (locals[107] & locals[56] ^ locals[34]) & locals[79] ^ locals[56] ^ locals[34]) & locals[23] ^
                 (locals[107] & locals[79] ^ locals[55]) & locals[33] ^ locals[103] & locals[56] & locals[79];
locals[30] = (~(((~(~locals[80] & locals[32]) ^ locals[80]) & locals[75] ^ locals[80]) & locals[15]) ^ locals[80]) & locals[59] ^
                 (~((~locals[60] ^ locals[15]) & locals[106]) ^ locals[60] ^ locals[15]) & locals[80] & locals[32] ^ locals[30];
locals[33] = (locals[29] ^ locals[21]) >>> 0x10;
locals[46] = (~((~(locals[62] & locals[7]) ^ locals[13] ^ locals[102] & locals[69]) & locals[48]) ^
                  (~(locals[70] & locals[7]) ^ locals[69]) & locals[13] ^ locals[70]) & locals[54] ^
                 (~((~(locals[102] & locals[7]) ^ locals[13]) & locals[69]) ^ locals[13] ^ locals[102] & locals[7]) & locals[48] ^
                 locals[13] & locals[12] ^ locals[69];
locals[54] = (locals[76] ^ locals[83]) >>> 0x10;
locals[74] = ~((locals[40] & locals[29]) << 0x10) ^ locals[74];
locals[48] = ~locals[22];
locals[23] = ~locals[74];
locals[103] = ~(((locals[22] ^ locals[14]) & locals[93] ^ locals[14] & locals[48]) & locals[18]) ^
                  ((locals[48] ^ locals[93]) & locals[74] ^ locals[22] ^ locals[93]) & locals[19] ^
                  (~((locals[14] ^ locals[23]) & locals[22]) ^ locals[74]) & locals[93] ^ locals[22] & locals[23];
locals[57] = ~locals[2];
locals[49] = (((locals[40] ^ locals[21]) & locals[29]) >>> 0x10 ^ ~((locals[40] & locals[21]) >>> 0x10)) & 0xffff;
locals[15] = ~locals[34] & locals[52] & locals[72];
locals[107] = locals[30] << 0x10;
locals[75] = ((~((~(locals[53] & locals[57]) ^ locals[2]) & locals[104]) ^ locals[2] ^ locals[53] & locals[57]) & locals[77] ^ locals[2] ^
                  locals[53]) & locals[3] ^ ((~(locals[2] & locals[104] & ~locals[3]) ^ locals[2]) & locals[53] ^ locals[2]) & locals[5] ^
                 locals[2] ^ locals[53];
locals[39] = (locals[76] & locals[83]) << 0x10 & ~locals[107] ^ ~(locals[83] << 0x10) & locals[107];
locals[88] = locals[53] ^ ~locals[104];
locals[32] = ((~(locals[2] & locals[88]) ^ locals[104] ^ locals[53]) & locals[3] ^ (~(locals[104] & locals[57]) ^ locals[2]) & locals[53])
                 & locals[5];
locals[6] = locals[2] & (locals[3] ^ locals[53]);
locals[6] = ((locals[3] ^ locals[53] ^ locals[6]) & locals[104] ^ locals[3] ^ locals[53] ^ locals[6] ^ locals[32]) & locals[77] ^
                ((~(locals[104] & (locals[3] ^ locals[53])) ^ locals[3] ^ locals[53]) & locals[2] ^ locals[53]) & locals[5] ^
                (locals[2] ^ locals[53]) & locals[3];
locals[105] = (~((locals[24] ^ locals[45]) & locals[105]) ^ locals[61] ^ locals[90]) & locals[67] ^
                  (locals[24] & locals[112] ^ locals[61]) & ~locals[105] ^ locals[105];
locals[7] = ~(~(locals[83] >>> 0x10) & locals[30] >>> 0x10) & locals[76] >>> 0x10;
locals[56] = (locals[30] & locals[83]) >>> 0x10 ^ locals[7];
locals[8] = locals[105] ^ locals[37];
locals[7] = locals[7] ^ locals[30] >>> 0x10;
locals[45] = (locals[3] & locals[53] & locals[57] ^ locals[32]) & locals[77] ^ ~(locals[3] & locals[2] & locals[53]) & locals[5] ^ locals[3];
locals[2] = locals[105] & locals[43] ^ locals[37];
locals[43] = ~(~locals[43] & locals[37]) & locals[105] ^ locals[43];
locals[37] = locals[104] ^ ~locals[3];
locals[88] = locals[43] & locals[88];
locals[5] = locals[52] ^ locals[72];
locals[102] = ~(((locals[104] ^ locals[88]) & locals[3] ^ locals[43] & locals[53] & ~locals[104] ^ locals[104]) & locals[8]) ^
                  (~(locals[43] & locals[37]) ^ locals[8] & locals[37] ^ locals[3] ^ locals[104]) & locals[2] & locals[53] ^
                  (locals[3] ^ locals[104]) & locals[43] ^ locals[3] ^ locals[104];
locals[24] = (~((locals[7] ^ locals[54] ^ locals[73] ^ locals[108]) & locals[20]) ^ locals[108]) & locals[56] ^ locals[7] ^
                 ~locals[20] & locals[108];
locals[50] = (~(~locals[45] & locals[6]) & locals[75] ^ locals[6]) & 0x80000000;
locals[60] = ~locals[6];
locals[59] = (locals[75] & locals[60] ^ locals[45]) & 0x80000000;
locals[58] = ((locals[56] ^ locals[73] ^ locals[108]) & locals[20] ^ locals[108]) & locals[7] ^
                 ~((~locals[7] ^ locals[20]) & locals[54]) & locals[56] ^ ~locals[20] & locals[108] ^ locals[20];
locals[37] = locals[8] ^ ~locals[43];
locals[55] = (~(locals[37] & locals[104]) ^ locals[43] ^ locals[8]) & locals[2];
locals[90] = ~((locals[8] & locals[104] ^ locals[43] ^ locals[55]) & locals[3]) ^ (locals[43] ^ locals[8]) & locals[104] ^ locals[43] ^
                 locals[8];
locals[52] = ~((locals[34] ^ locals[72]) & locals[52]);
locals[107] = ~(~(locals[76] << 0x10 & ~locals[107]) & locals[83] << 0x10) ^ locals[107];
locals[57] = locals[107] ^ locals[49];
locals[32] = (locals[45] ^ locals[75]) & 0x80000000;
locals[23] = locals[19] ^ locals[23];
locals[72] = ~(((~(locals[104] & ~locals[43]) ^ locals[43]) & locals[53] ^ (locals[53] ^ locals[88]) & locals[3]) & locals[8]) ^
                 ~locals[55] & locals[3] ^ locals[104];
locals[88] = ((locals[74] ^ locals[19] ^ locals[22] ^ locals[14]) & locals[18] ^ (locals[19] ^ locals[22]) & locals[14] ^
                  (~locals[19] ^ locals[22] ^ locals[14]) & locals[74] ^ locals[19] ^ locals[22]) & locals[93] ^
                 (locals[23] ^ locals[22]) & locals[14] & locals[18] ^ locals[74] & (~locals[19] ^ locals[22]) ^ locals[19];
locals[34] = (locals[76] ^ locals[83]) << 0x10;
locals[9] = locals[34] ^ locals[39];
locals[55] = ((locals[33] ^ locals[71] ^ locals[9]) & locals[107] ^ locals[39] ^ locals[33]) & locals[49] ^
                 (locals[34] ^ locals[71]) & locals[107];
locals[34] = (~((~(~locals[72] & locals[82]) ^ locals[72]) & locals[90]) ^ locals[82]) & locals[89] ^
                 ((locals[102] & ~locals[25] ^ locals[90]) & locals[72] ^ locals[90] ^ locals[25]) & locals[82] ^ locals[72] & locals[102];
locals[67] = (locals[52] & locals[5] & locals[15]) << 0x10;
locals[56] = ~(((~locals[73] ^ locals[108]) & locals[20] ^ (locals[54] ^ locals[20]) & locals[56] ^ locals[108]) & locals[7]) ^
                 (~locals[54] & locals[56] ^ locals[73]) & locals[20] ^ locals[56];
locals[105] = ~((~(~locals[72] & locals[25]) ^ locals[72]) & locals[90]) & locals[82] ^
                  ~((~(~locals[89] & locals[82]) ^ locals[89]) & locals[102]) & locals[72];
locals[102] = ((locals[90] ^ locals[102] ^ locals[25] ^ locals[89]) & locals[72] ^ locals[90] ^ locals[89]) & locals[82] ^
                  (locals[90] ^ locals[89]) & locals[72] ^ locals[90] ^ locals[89];
locals[71] = (locals[33] ^ locals[71]) & locals[49] ^ ~(locals[107] & locals[9]) ^ locals[39] ^ locals[71];
locals[7] = ~(locals[37] & locals[44]);
locals[22] = ((locals[47] & locals[114] ^ locals[68]) >>> 0x10 & locals[23] ^ locals[74] ^ locals[19]) & locals[93] ^
                 locals[74] & locals[19] & locals[48] ^ locals[23] & locals[14] & locals[18] ^ locals[22];
locals[18] = ~(~locals[31] & locals[44]);
locals[14] = ~((((locals[8] ^ locals[7]) & locals[2] ^ locals[8] & ~locals[44] ^ locals[44]) & locals[31] ^
                    (~(locals[43] & locals[44]) ^ locals[8]) & locals[2] ^ locals[8] ^ locals[44]) & locals[42]) ^
                 (~(locals[43] & locals[18]) ^ locals[8]) & locals[2] ^ locals[8] ^ ~locals[31] & locals[44];
locals[54] = locals[103] ^ ~locals[22];
locals[49] = (~((~(locals[88] & locals[54]) ^ locals[22] ^ locals[103]) & locals[40]) ^
                  (~(locals[54] & locals[21]) ^ locals[22] ^ locals[103]) & locals[88] ^ locals[22] ^ locals[103] ^ locals[54] & locals[21]) &
            locals[29] ^ (~((~(locals[54] & locals[40]) ^ locals[22] ^ locals[103]) & locals[21]) ^ locals[22] ^ locals[103]) &
            locals[88] ^ (locals[22] ^ locals[103] ^ locals[54] & locals[40]) & locals[21] ^ locals[22];
locals[54] = ~(~(locals[102] & locals[105]) & locals[34]) ^ locals[105];
locals[33] = ~(~((locals[5] ^ locals[15]) << 0x10) & locals[52] << 0x10);
locals[37] = ~locals[30];
locals[68] = locals[55] & (locals[37] ^ locals[83]);
locals[72] = locals[71] & ~locals[57];
locals[90] = ~((~((~((~locals[68] ^ locals[83]) & locals[57]) ^ locals[68] ^ locals[83]) & locals[71]) ^
                    (~locals[55] & locals[83] ^ locals[55]) & locals[57] ^ locals[30]) & locals[76]) ^
                 (~(locals[30] & locals[72]) ^ locals[57] ^ locals[30]) & locals[55] ^ locals[57] ^ locals[30];
locals[105] = (~locals[105] & locals[34] ^ locals[105]) & locals[102] ^ locals[105];
locals[73] = (~((~((~locals[41] ^ locals[36]) & locals[58]) ^ locals[41] ^ locals[36]) & locals[96]) ^
                  (~(~locals[58] & locals[41]) ^ locals[58]) & locals[36] ^ locals[58]) & locals[24];
locals[68] = ~(~locals[36] & locals[58]) ^ locals[36];
locals[20] = (~(locals[24] & locals[68]) ^ locals[36]) & locals[41];
locals[102] = locals[102] ^ locals[34];
locals[47] = ((~(locals[58] & ~locals[96]) & locals[36] ^ locals[96]) & locals[41] ^ locals[96] & locals[36] ^ locals[73]) & locals[56] ^
                 (~(locals[96] & locals[68]) ^ ~locals[36] & locals[58] ^ locals[36]) & locals[24] ^ ~locals[20] & locals[96] ^ locals[36];
  }
}
