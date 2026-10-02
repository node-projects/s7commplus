// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[69] = (locals[103] & locals[73]) << 8;
locals[72] = (locals[24] ^ locals[110]) >>> 0x10;
locals[32] = ~((~locals[104] & 0x80 ^ locals[69]) & locals[36]) ^ (locals[69] ^ 0x80) & locals[104];
locals[34] = (~((locals[5] & (locals[12] ^ locals[34]) ^ locals[12] ^ locals[34]) & locals[107]) ^
                  locals[25] & locals[5] & (locals[12] ^ locals[34])) & locals[61] ^ locals[34];
locals[43] = locals[36] ^ 0xffffffff ^ locals[104];
locals[69] = ~(locals[106] >>> 0x18);
locals[36] = (locals[104] ^ 0x80) & locals[36] ^ 0x80;
locals[37] = ~(~((locals[24] & locals[109]) >>> 0x10) & locals[110] >>> 0x10) ^ locals[37];
locals[12] = (~(locals[48] & locals[69]) & locals[9] ^ locals[69]) & 0xff;
locals[55] = ~((~(locals[55] & (locals[22] ^ locals[6])) ^ locals[22] & ~locals[6]) & locals[31]) ^
                 (~((locals[55] ^ locals[7]) & locals[6]) ^ locals[55] ^ locals[7]) & locals[22] ^
                 ((locals[22] ^ locals[6]) & locals[7] ^ locals[22] ^ locals[6]) & locals[40];
locals[48] = ~(~(locals[110] << 0x10) & locals[24] << 0x10) & locals[109] << 0x10 ^ locals[110] << 0x10;
locals[69] = locals[33] & ~locals[43];
locals[22] = ((~((~((~locals[33] ^ locals[43]) & locals[36]) ^ locals[69] ^ locals[43]) & locals[32]) ^ locals[69] ^ locals[43]) &
                     locals[89] ^ locals[33] ^ locals[43]) & locals[60] ^
                 (~(~locals[89] & locals[36] & locals[43]) & locals[33] ^ locals[43]) & locals[32];
locals[7] = (locals[43] & locals[47] ^ locals[60] ^ locals[33]) & locals[89];
locals[9] = ~((~(~locals[43] & locals[32]) ^ locals[43]) & locals[60]) & locals[33] ^
                ((locals[43] ^ locals[19]) & locals[33] ^ locals[7]) & locals[36] & locals[32] ^ locals[43];
locals[31] = (~(locals[90] & locals[2]) ^ locals[5]) & locals[107];
locals[69] = (~(((~((~locals[102] ^ locals[21]) & locals[5]) ^ locals[102] ^ locals[21]) & locals[90] ^ locals[102] & locals[2]) &
                    locals[107]) ^ ~(~locals[21] & locals[90]) & locals[5] ^ locals[21]) & locals[25] ^ (locals[2] ^ locals[21]) & locals[90] ^
                 locals[31] & locals[102];
locals[7] = ~((~(((locals[60] ^ locals[43]) & locals[36] ^ locals[43] & locals[19] ^ locals[60]) & locals[33]) ^
                   ((locals[36] & locals[47] ^ locals[60] ^ locals[33]) & locals[43] ^ locals[60] ^ locals[33]) & locals[89] ^ locals[43]) &
                  locals[32]) ^ (~(locals[33] & locals[19]) ^ locals[60]) & locals[43] ^ locals[60] ^ locals[7];
locals[89] = ~((locals[15] ^ locals[106]) >>> 0x18) & 0xff;
locals[6] = (~((~(locals[14] & ~locals[58]) ^ locals[58]) & locals[108] & locals[52]) ^ locals[14] & locals[58]) & locals[55] ^
                (~((~(~locals[52] & locals[108]) ^ locals[52]) & locals[58]) & locals[14] ^ locals[58]) & locals[45];
locals[32] = (locals[34] ^ locals[23]) << 8 ^ 0xff;
locals[40] = ~((~((~(locals[108] & (locals[14] ^ locals[52])) ^ locals[14] & locals[52]) & locals[45]) ^ locals[14] ^ locals[58]) &
                   locals[55]) ^ (~locals[14] ^ locals[58]) & locals[45];
locals[2] = ~(~(locals[23] << 8) & locals[92] << 8) & locals[34] << 8;
locals[104] = locals[2] ^ locals[92] << 8;
locals[57] = (((locals[107] ^ locals[56]) & locals[90] ^ locals[107] ^ locals[56]) & locals[21] ^ locals[31]) & locals[102] ^
                 (locals[107] & locals[57] ^ locals[5] ^ locals[21]) & locals[90] ^ locals[25] & (locals[5] ^ locals[21]);
locals[5] = ~((locals[110] & locals[109]) << 0x10) & locals[24] << 0x10 ^ locals[109] << 0x10;
locals[36] = (locals[24] ^ locals[109]) & locals[110];
locals[31] = (locals[36] ^ locals[109]) << 0x10;
locals[43] = (~locals[20] ^ locals[12]) & locals[89];
locals[60] = (~((locals[23] & locals[92]) << 8) ^ locals[2]) & 0xffffff00;
locals[47] = ~((~((locals[20] ^ locals[89] ^ locals[12]) & locals[74]) ^ locals[20] & ~locals[46] ^ locals[43]) & locals[70]) ^
                 ((locals[46] ^ locals[89] ^ locals[12]) & locals[74] ^ (~locals[46] ^ locals[12]) & locals[89]) & locals[20] ^ locals[89];
locals[56] = ~locals[22] & locals[7];
locals[21] = (~locals[56] ^ locals[22]) & locals[9];
locals[102] = ~((~locals[7] ^ locals[9]) & locals[103] & locals[73]) ^ (~locals[7] ^ locals[9]) & locals[13] & locals[29] ^ locals[21] ^
                  locals[56] ^ locals[22];
locals[90] = (~((locals[60] ^ ~locals[30]) & locals[32]) ^ (locals[32] ^ ~locals[30]) & locals[42] ^ locals[30]) & locals[75] ^
                 (~(locals[30] & locals[42]) ^ locals[60]) & locals[32] ^ (locals[75] ^ locals[32]) & locals[60] & locals[104] ^ locals[30];
locals[77] = ((~locals[36] ^ locals[109]) & locals[31] ^ locals[24]) & locals[5] ^ ~locals[24] & locals[31];
locals[25] = ~locals[76] & locals[57];
locals[2] = (~locals[57] ^ locals[76]) & locals[69];
locals[19] = ~((locals[25] ^ locals[2]) & locals[38]) & locals[17] ^ locals[38];
locals[33] = locals[22] & locals[73];
locals[36] = (locals[33] ^ locals[13] ^ locals[29]) & locals[7];
locals[21] = ~(((locals[36] ^ locals[33] ^ locals[13] ^ locals[29]) & locals[9] ^ locals[36] ^ locals[33]) & locals[103]) ^
                 (locals[21] ^ locals[56] ^ locals[22]) & locals[13] & locals[29] ^ ~(~locals[9] & locals[22]) & locals[7] ^ locals[9];
locals[61] = (locals[105] ^ locals[49]) & locals[54];
locals[107] = (locals[41] ^ locals[61] ^ locals[105]) & locals[62] ^ locals[8];
locals[112] = ~locals[76] & locals[38];
locals[33] = (~locals[57] ^ locals[76]) & locals[38];
locals[58] = (((~(~locals[52] & locals[58]) ^ locals[52] ^ locals[45]) & locals[14] ^ locals[52] & locals[45]) & locals[108] ^
                  ((~locals[58] ^ locals[45]) & locals[52] ^ locals[58]) & locals[14] ^ locals[58] ^ locals[45]) & locals[55] ^
                 ((~locals[14] & locals[108] & locals[52] ^ locals[14]) & locals[58] ^ locals[14]) & locals[45] ^ locals[14] ^ locals[58];
locals[14] = ~locals[38] ^ locals[67];
locals[56] = ~(locals[14] & locals[76]);
locals[36] = ((~locals[89] ^ locals[12]) & locals[74] ^ locals[20] ^ locals[43]) & locals[70] ^
                 ((~locals[70] ^ locals[89]) & locals[46] ^ locals[89]) & locals[20] ^ (~locals[12] & locals[89] ^ locals[12]) & locals[74];
locals[55] = ((~locals[33] ^ locals[57] ^ locals[76]) & locals[69] ^ (~locals[112] ^ locals[76]) & locals[57] ^ locals[38] ^ locals[67]) &
            locals[17] ^ (~locals[2] ^ locals[25] ^ locals[67]) & locals[38];
locals[52] = ~locals[31];
locals[25] = ~locals[109];
locals[2] = ~(~((((locals[31] ^ locals[109]) & locals[24] ^ locals[52] & locals[109]) & locals[110] ^
                     (locals[52] ^ locals[24]) & locals[109]) & locals[48]) & locals[5]) ^
                ~(((~(locals[25] & locals[48]) ^ locals[109]) & locals[110] ^ ~locals[48] & locals[109]) & locals[31]) & locals[24];
locals[33] = ~locals[55] & (~((~((locals[14] & locals[57] ^ locals[56] ^ locals[38] ^ locals[67]) & locals[17]) ^ locals[33] & locals[67]
                                ^ locals[57] ^ locals[76]) & locals[69]) ^
                            (~((locals[56] ^ locals[38] ^ locals[67]) & locals[17]) ^ locals[112] & locals[67] ^ locals[76]) & locals[57]
                            ^ ~locals[38] & locals[17] ^ locals[38]);
locals[14] = (locals[62] ^ ~locals[61] ^ locals[105]) & locals[41] ^ (locals[62] ^ locals[61] ^ locals[105]) & locals[8] ^ locals[62];
locals[56] = ~locals[33] & locals[19] ^ locals[55];
locals[57] = ~(locals[40] << 8) ^ locals[6] << 8;
locals[8] = (locals[105] ^ locals[49]) & locals[54] ^ (locals[41] ^ ~locals[61] ^ locals[105]) & locals[62] ^ ~locals[41] & locals[105] ^
                locals[8];
locals[104] = locals[104] ^ locals[32];
locals[54] = (~locals[75] ^ locals[30]) & locals[104] & locals[60] ^ locals[75] ^ locals[32];
locals[104] = locals[104] & locals[60];
locals[67] = ~locals[14] ^ locals[107];
locals[32] = (~locals[104] ^ locals[32] ^ locals[42]) & locals[30] ^ (locals[104] ^ locals[32] ^ locals[42]) & locals[75] ^ locals[32];
locals[30] = ~locals[8] ^ locals[107];
locals[17] = ~locals[8] ^ locals[14];
locals[69] = locals[30] & locals[88];
locals[105] = ~(locals[111] & locals[17]) ^ locals[8] ^ locals[14];
locals[49] = (~((~((~(locals[67] & locals[88]) ^ locals[14]) & locals[8]) ^ (~locals[107] ^ locals[88]) & locals[14] ^ locals[107] ^
                     locals[88]) & locals[111]) ^ (~locals[69] ^ locals[8] ^ locals[107]) & locals[14] ^ locals[69] ^ locals[8] ^ locals[107])
            & locals[44] ^ ~(locals[105] & locals[88]) & locals[107] ^ locals[88];
locals[9] = ~(~(((locals[9] & locals[73] ^ locals[13] ^ locals[29]) & locals[103] ^ ~locals[9] & locals[13] & locals[29]) & locals[22]) &
                  locals[7]) ^ locals[9];
locals[38] = ~locals[92];
locals[13] = locals[38] & locals[54];
locals[69] = (~((~(~(~locals[32] & locals[92]) & locals[54]) ^ locals[92]) & locals[23]) ^ locals[13] ^ locals[92]) & locals[34] ^
                 (~((~((~locals[54] ^ locals[92]) & locals[23]) ^ locals[13] ^ locals[92]) & locals[34]) ^ locals[13] ^ locals[92]) &
                 locals[32] & locals[90] ^ (locals[54] ^ locals[92]) & locals[23] ^ locals[92];
locals[30] = (((~(locals[67] & locals[8]) ^ locals[14]) & locals[111] ^ locals[17] & locals[107]) & locals[44] ^
                  (~(locals[30] & locals[14]) ^ locals[8] ^ locals[107]) & locals[111] ^ (locals[8] ^ locals[107]) & locals[14] ^ locals[107])
            & locals[88] ^ (~(locals[105] & locals[44]) ^ locals[8] ^ locals[14]) & locals[107] ^ locals[8] ^ locals[14];
locals[55] = locals[55] ^ locals[19];
locals[7] = (locals[58] ^ locals[6]) >>> 0x18;
locals[20] = (~((locals[70] ^ locals[46] ^ locals[12]) & locals[20]) ^ locals[43]) & locals[74] ^
                 (locals[20] & ~locals[12] ^ locals[12]) & locals[89] ^ locals[70] ^ locals[20];
locals[89] = ~(locals[6] << 8) & locals[40] << 8;
locals[29] = ~locals[89];
locals[75] = (locals[58] & locals[6]) >>> 0x18;
locals[70] = ~((((locals[54] ^ locals[90]) & locals[92] ^ locals[54] ^ locals[90]) & locals[32] ^ locals[54] & locals[92]) & locals[23]) ^
                 locals[13] ^ locals[92];
locals[67] = ~(locals[9] & locals[102]) ^ locals[21];
locals[8] = (~((~((~((~locals[111] ^ locals[88]) & locals[14]) ^ locals[111] ^ locals[88]) & locals[44]) ^
                    (~(locals[111] & ~locals[14]) ^ locals[14]) & locals[88]) & locals[8]) ^ locals[14]) & locals[107] ^
                locals[17] & locals[88];
locals[103] = locals[30] << 8;
locals[61] = locals[21] ^ locals[102];
locals[73] = locals[49] << 8;
locals[74] = locals[73] ^ ~locals[103];
locals[88] = locals[73] & ~locals[103];
locals[14] = (locals[8] ^ locals[49]) >>> 0x18;
locals[103] = (locals[88] ^ locals[103]) & locals[8] << 8 ^ locals[103];
locals[5] = (~(((locals[52] ^ locals[109]) & locals[110] ^ locals[109]) & locals[48]) & locals[5] ^
                 ~((~(~locals[48] & locals[110]) ^ locals[48]) & locals[109]) & locals[31]) & locals[24] ^
                ((~((~(~locals[5] & locals[110]) ^ locals[5]) & locals[48]) ^ locals[110]) & locals[109] ^ locals[5]) & locals[31] ^ locals[5];
locals[9] = (~locals[9] & locals[21] ^ locals[9]) & locals[102] ^ locals[9];
locals[107] = ~(~((locals[40] ^ locals[6]) << 8) & locals[58] << 8);
locals[13] = ~((((~locals[90] ^ locals[92]) & locals[54] ^ locals[90] & locals[92]) & locals[32] ^ ~locals[54] & locals[92]) & locals[34])
                 & locals[23] ^
                 ~((~((~(locals[38] & locals[90]) ^ locals[92]) & locals[34]) ^ locals[38] & locals[90] ^ locals[92]) & locals[32]) &
                 locals[54];
locals[22] = locals[20] ^ locals[36];
locals[41] = (~(locals[22] & locals[3] & locals[47]) ^ locals[20] ^ locals[36]) & locals[95] ^
                 (~(locals[22] & (locals[3] ^ locals[95]) & locals[47]) ^ locals[20] ^ locals[36]) & locals[94] ^ locals[22] & locals[47];
locals[12] = locals[70] << 0x10;
locals[17] = locals[13] << 0x10;
locals[62] = ~(~locals[12] & locals[17]) & locals[69] << 0x10 ^ locals[17];
locals[73] = ~locals[88] & locals[8] << 8 ^ locals[73];
  }
}
