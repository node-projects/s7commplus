// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part9 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[68] = ~locals[102];
locals[48] = (locals[105] ^ locals[68]) & locals[54];
locals[9] = locals[102] & ~locals[54];
locals[19] = ~locals[32];
locals[34] = ~(((locals[105] ^ locals[32]) & locals[59] ^ locals[102] & locals[105] ^ locals[48]) & locals[50]) ^
                 (locals[59] & locals[19] ^ locals[9]) & locals[105];
locals[93] = (~((~locals[22] & locals[40] ^ locals[22]) & locals[103]) ^ locals[22]) & locals[21] ^
                 (~((~locals[40] ^ locals[21]) & locals[22]) ^ locals[40] ^ locals[21]) & locals[103] & locals[29] ^ locals[22];
locals[23] = locals[15] << 0x10 ^ ~(locals[52] << 0x10);
locals[103] = (((~((~locals[88] ^ locals[21]) & locals[40]) ^ ~locals[21] & locals[88] ^ locals[21]) & locals[29] ^
                    ~(~locals[40] & locals[21]) & locals[88] ^ locals[21]) & locals[103] ^
                   ~((~(~locals[88] & locals[29]) ^ locals[88]) & locals[40]) & locals[21]) & locals[22] ^
                  ((~((~(~locals[103] & locals[29]) ^ locals[103]) & locals[88]) ^ locals[29]) & locals[40] ^ locals[103]) & locals[21] ^
                  locals[103];
locals[29] = locals[13] & (~locals[23] ^ locals[67]);
locals[88] = (~((~(locals[23] & locals[38]) ^ locals[67] & locals[38] ^ locals[13] ^ locals[70]) & locals[69]) ^
                  (~locals[29] ^ locals[23] ^ locals[67]) & locals[70] ^ locals[23] ^ locals[67] ^ locals[29]) & locals[33] ^
                 ~(locals[67] & locals[12]) & locals[69] ^ (locals[70] ^ locals[67] & locals[62] ^ locals[69]) & locals[23] ^ locals[70];
locals[33] = locals[33] & (~locals[23] ^ locals[67]);
locals[29] = ~((((~(locals[41] & ~locals[96]) ^ locals[96]) & locals[58] ^ locals[96] ^ locals[41]) & locals[36] ^
                    (locals[41] ^ locals[58]) & locals[96] ^ ~locals[73] ^ locals[58]) & locals[56]) ^ (locals[20] ^ locals[36]) & locals[96]
                                                                             ^ locals[36];
locals[13] = ~((~((locals[56] ^ locals[24]) & locals[58]) ^ locals[24]) & locals[41]) ^ locals[56];
locals[56] = (locals[13] ^ locals[36]) & locals[96] ^ locals[13] & locals[36] ^ locals[56];
locals[107] = (~((locals[43] ^ locals[8] ^ locals[44]) & locals[2]) ^ (~locals[2] ^ locals[44]) & locals[31] ^ locals[8]) & locals[42] ^
                  (locals[43] ^ locals[18]) & locals[2];
locals[73] = ~(((locals[67] ^ locals[33]) & locals[70] ^ locals[23] ^ locals[67]) & locals[69]) ^ (locals[23] ^ locals[33]) & locals[70] ^
                 locals[23] ^ locals[67];
locals[69] = ~((~(locals[67] & locals[62]) ^ locals[70] ^ locals[69]) & locals[23]) ^ (locals[70] ^ locals[17]) & locals[67] ^ locals[70]
                 ^ locals[69];
locals[13] = (locals[25] ^ locals[89]) & locals[93];
locals[38] = ~locals[93];
locals[36] = (~locals[25] ^ locals[82]) & locals[93];
locals[23] = ~locals[103];
locals[67] = (((locals[13] ^ locals[89]) & locals[49] ^ locals[13] ^ locals[25] ^ locals[89]) & locals[82] ^
                  (~((locals[38] ^ locals[25]) & locals[49]) ^ locals[93]) & locals[89]) & locals[103] ^
                 (~((~locals[36] ^ locals[25] ^ locals[82]) & locals[49]) ^ locals[36] ^ locals[25] ^ locals[82]) & locals[89] ^ locals[25] ^
                 locals[82];
locals[58] = locals[49] & (locals[93] ^ locals[23]);
locals[12] = (((~locals[58] ^ locals[93]) & locals[82] ^ locals[93] ^ locals[58]) & locals[89] ^ locals[103]) & locals[25] ^
                 (locals[103] ^ locals[89]) & locals[82] ^ locals[103] ^ locals[89];
locals[70] = locals[103] & locals[38];
locals[33] = ~locals[49];
locals[17] = (~(locals[33] & locals[104]) ^ locals[49]) & locals[93] ^ locals[104];
locals[13] = ~((~((~((~((locals[93] ^ locals[23]) & locals[3]) ^ locals[93] ^ locals[70]) & locals[49]) ^
                       (locals[23] ^ locals[3]) & locals[93] ^ locals[103] ^ locals[3]) & locals[104]) ^
                    ((~(locals[33] & locals[3]) ^ locals[49]) & locals[93] ^ locals[49] ^ locals[3]) & locals[103] ^ locals[93] ^
                    locals[49] & locals[38] ^ locals[3]) & locals[53]) ^ ~(locals[103] & locals[17]) & locals[3];
locals[2] = ~((~(((locals[43] ^ locals[7]) & locals[2] ^ locals[8] & locals[44]) & locals[31]) ^
                   (~(locals[2] & ~locals[44]) ^ locals[44]) & locals[8]) & locals[42]) ^
                (~((~(locals[31] & ~locals[2]) ^ locals[2]) & locals[44]) ^ locals[2]) & locals[8] ^ locals[2];
locals[8] = locals[105] & locals[68];
locals[36] = locals[102] & locals[19];
locals[31] = (~(((~((locals[32] ^ locals[68]) & locals[105]) ^ locals[32] ^ locals[36]) & locals[54] ^ locals[32] & locals[8]) &
                    locals[59]) ^ ~locals[9] & locals[105]) & locals[50] ^
                 (~((~locals[36] ^ locals[32]) & locals[105]) ^ locals[32] ^ locals[36]) & locals[54] & locals[59] ^ locals[105];
locals[24] = ((~((~((locals[38] ^ locals[53]) & locals[103]) ^ ~locals[53] & locals[93] ^ locals[53]) & locals[49]) ^
                   (locals[23] ^ locals[53]) & locals[93] ^ locals[103] ^ locals[53]) & locals[104] ^
                  ((~(~locals[53] & locals[49]) ^ locals[53]) & locals[93] ^ locals[49] ^ locals[53]) & locals[103] ^ locals[93] ^
                  locals[49] & locals[38] ^ locals[53]) & locals[3] ^ ~(locals[17] & locals[53]) & locals[103] ^ locals[53];
locals[36] = (~locals[5] ^ locals[15]) & locals[52];
locals[18] = ((locals[36] ^ locals[88] ^ locals[15]) & locals[73] ^ (~locals[36] ^ locals[15]) & locals[88] ^ locals[52]) & locals[69] ^
                 ((~((~locals[5] ^ locals[15]) & locals[73]) ^ locals[5] ^ locals[15]) & locals[88] ^ locals[15]) & locals[52] ^
                 (~(~locals[15] & locals[73]) ^ locals[15]) & locals[88] ^ locals[15];
locals[20] = ~locals[88];
locals[21] = ~(((~((~(locals[88] & (locals[5] ^ locals[15])) ^ locals[15]) & locals[73]) ^ locals[20] & locals[5] ^ locals[88]) &
                     locals[69] ^ (~(~locals[73] & locals[5]) ^ locals[73]) & locals[88] ^ locals[5]) & locals[52]) ^
                 ~((~(locals[20] & locals[15]) ^ locals[88]) & locals[73]) & locals[69];
locals[7] = locals[107] ^ locals[14];
locals[40] = ~((~((~((~locals[70] ^ locals[93]) & locals[49]) ^ locals[93] ^ locals[70]) & locals[82]) ^
                    (locals[93] ^ locals[58]) & locals[89] ^ locals[103]) & locals[25]) ^
                 ((~((~(locals[33] & locals[82]) ^ locals[49]) & locals[93]) ^ locals[82]) & locals[89] ^ locals[82]) & locals[103] ^
                 ~locals[89] & locals[82];
locals[25] = locals[29] & locals[47];
locals[9] = (((~((~locals[71] ^ locals[55]) & locals[30]) ^ locals[55]) & locals[83] ^ locals[30] ^ locals[55] & locals[37]) & locals[76]
                 ^ locals[71] & locals[30] ^ locals[55]) & locals[57] ^
                (~(locals[71] & locals[83]) & locals[76] ^ locals[71] ^ locals[55]) & locals[30] ^ locals[55] ^ locals[76];
locals[33] = (locals[29] ^ locals[47]) & locals[56];
locals[22] = ((locals[46] ^ locals[94]) & (locals[25] ^ locals[33]) ^ locals[46] ^ locals[94]) & locals[92] ^
                 (~locals[33] ^ locals[25]) & locals[46] & locals[94] ^ locals[25] ^ locals[33];
locals[41] = ~locals[29];
locals[17] = locals[56] & locals[47] & locals[41];
locals[17] = ~(((((locals[29] ^ locals[46]) & locals[47] ^ locals[29] & ~locals[46]) & locals[56] ^
                     ~(locals[47] & ~locals[46]) & locals[29] ^ locals[46]) & locals[94] ^
                    ((~(~locals[47] & locals[56]) ^ locals[47]) & locals[46] ^ locals[56] ^ locals[47]) & locals[29] ^ locals[56] & locals[47]
            ) & locals[92]) ^ (~locals[17] ^ locals[29]) & locals[46] & locals[94] ^ locals[17];
locals[30] = (((~(locals[57] & (locals[37] ^ locals[83])) ^ locals[30] ^ locals[83]) & locals[55] ^
                   (~(~locals[57] & locals[83]) ^ locals[57]) & locals[30]) & locals[71] ^
                  ((~(locals[55] & locals[37]) ^ locals[30]) & locals[83] ^ locals[55]) & locals[57] ^ locals[30]) & locals[76] ^
                 ((~locals[72] ^ locals[57]) & locals[30] ^ locals[57]) & locals[55] ^ locals[57] & locals[37] ^ locals[30];
locals[89] = ~(locals[107] & locals[2]) & locals[14] ^ locals[2];
locals[37] = ~locals[56] & locals[29] & locals[47];
locals[71] = (locals[56] ^ locals[37]) & locals[30];
locals[92] = locals[29] ^ locals[92];
locals[36] = ((~((~((locals[29] ^ locals[30]) & locals[47]) ^ locals[29] & locals[30]) & locals[56]) ^
                   locals[47] & ~locals[30] & locals[29] ^ locals[30]) & locals[9] ^ locals[56] ^ locals[71]) & locals[90] ^
                 ~(~((~(locals[47] & locals[41]) ^ locals[29]) & locals[9]) & locals[56]) & locals[30];
locals[23] = ~(((locals[93] ^ locals[58]) & locals[53] ^ locals[103]) & locals[3]) ^ locals[23] & locals[53];
locals[3] = ~locals[73] & locals[69];
locals[52] = (~((~locals[3] ^ locals[73]) & locals[52]) ^ locals[73] ^ locals[3]) & locals[88] & locals[15] ^
                 ~(~(locals[20] & locals[73]) & locals[52] & locals[5]) & locals[69] ^ locals[52];
locals[3] = ~locals[18] & locals[52] ^ locals[21];
locals[39] = ~locals[31] & locals[34] ^ locals[31];
locals[55] = locals[34] & locals[31];
locals[42] = ~((~(((~((locals[30] ^ locals[41]) & locals[47]) ^ ~locals[30] & locals[29]) & locals[56] ^ ~locals[25] & locals[30]) &
                      locals[9]) ^ locals[56] ^ locals[71]) & locals[90]) ^
                 (~((~locals[37] ^ locals[56]) & locals[9]) ^ locals[56]) & locals[30] ^ locals[56];
locals[57] = (~(locals[30] & (locals[25] ^ locals[33])) ^ locals[56]) & locals[90] ^ locals[56] & locals[30];
locals[72] = locals[40] & (locals[42] ^ locals[36]);
locals[41] = ((~(~(locals[40] & ~locals[12]) & locals[67]) ^ locals[40]) & locals[42] ^ locals[67] ^ locals[40]) & locals[36] ^
                 ~((locals[42] ^ locals[36] ^ locals[72]) & locals[12] & locals[57]) & locals[67] ^ (locals[67] ^ locals[40]) & locals[42] ^
                 locals[40];
locals[29] = locals[52] ^ locals[21];
locals[14] = ~locals[2] & locals[107] ^ locals[14];
locals[33] = locals[23] ^ locals[24];
locals[44] = ~(((locals[33] & locals[13] ^ locals[23] & locals[24]) & locals[42] ^ locals[13]) & locals[57]) ^ ~locals[13] & locals[42];
locals[2] = locals[93] & (locals[90] ^ locals[9]);
locals[70] = (~(((locals[103] & (locals[90] ^ locals[9]) ^ locals[90] ^ locals[9]) & locals[93] ^ locals[90] ^ locals[9]) & locals[30]) ^
                  ~(locals[70] & locals[9]) & locals[90] ^ locals[9]) & locals[49] ^ (locals[90] ^ locals[2] ^ locals[9]) & locals[30] ^
                 (~locals[90] ^ locals[9]) & locals[93] ^ locals[90] ^ locals[9];
locals[69] = (locals[90] & (~locals[58] ^ locals[93]) ^ locals[93] ^ locals[49]) & locals[9] ^ (locals[93] ^ locals[49]) & locals[90];
locals[73] = ~(~(locals[89] >>> 0x1f) & locals[7] >>> 0x1f) & locals[14] >>> 0x1f;
locals[107] = locals[73] ^ locals[7] >>> 0x1f;
locals[71] = ((locals[89] ^ locals[7]) & locals[14]) * 2 ^ 1;
locals[21] = ~(~locals[21] & locals[52]) & locals[18] ^ locals[21];
locals[34] = (~(((~(locals[59] & ~locals[54]) ^ locals[54]) & locals[102] & locals[105] ^
                     ~((~locals[48] ^ locals[8]) & locals[32] & locals[59]) ^ locals[59]) & locals[50]) ^
                  (~((~(locals[54] & locals[19]) ^ locals[32]) & locals[102] & locals[105]) ^ locals[32]) & locals[59] ^
                  (~locals[8] ^ locals[102]) & locals[54] ^ locals[105]) & (locals[34] ^ locals[31]) ^ locals[34];
locals[20] = ((((locals[57] ^ locals[42]) & locals[40] ^ locals[57] ^ locals[42]) & locals[36] ^ ~locals[40] & locals[57] & locals[42]) &
            locals[12] ^ locals[42] ^ locals[36]) & locals[67] ^ locals[42] ^ locals[36] ^ locals[72];
locals[46] = ~((locals[34] & locals[39]) * 2) ^ locals[55] * 2;
locals[5] = ~locals[42] & locals[23];
locals[8] = (~((~(((~locals[42] ^ locals[23]) & locals[36] ^ locals[42] & locals[23]) & locals[24]) ^ ~locals[5] & locals[36] ^ locals[42]
                    ) & locals[13]) ^ (~locals[36] & locals[23] & locals[24] ^ locals[36]) & locals[42]) & locals[57] ^
                ((~(~locals[13] & locals[23] & locals[24]) ^ locals[13]) & locals[36] ^ locals[13]) & locals[42];
locals[32] = locals[33] & locals[89];
locals[52] = ~locals[89];
locals[9] = ((((locals[90] ^ locals[30]) & locals[93] ^ locals[90] ^ locals[30]) & locals[9] ^ locals[90] & locals[38] & locals[30]) &
            locals[103] ^ locals[90] ^ locals[9]) & locals[49] ^ locals[90] ^ locals[2] ^ locals[9];
locals[2] = (locals[52] ^ locals[7]) & locals[14];
locals[25] = (((locals[89] ^ locals[7]) & locals[33] ^ locals[23] ^ locals[24]) & locals[14] ^ locals[32] ^ locals[23] ^ locals[24]) &
            locals[13] ^ (~locals[2] ^ locals[89]) & locals[23] & locals[24] ^ locals[2] ^ locals[89];
locals[88] = ~locals[70];
locals[30] = ~locals[69];
locals[18] = ~(locals[88] & locals[92]) ^ locals[70];
locals[49] = ((~((locals[30] ^ locals[70]) & locals[92]) ^ locals[69] ^ locals[70]) & locals[9] ^ locals[18] & locals[69]) & locals[22];
locals[90] = ~locals[9] ^ locals[70];
locals[19] = ~(locals[88] & locals[22]) ^ locals[70];
locals[38] = (~((((locals[42] ^ locals[23]) & locals[57] ^ ~locals[23] & locals[42]) & locals[24] ^
                     ~(~locals[57] & locals[23]) & locals[42] ^ locals[57]) & locals[36]) ^
                  (~(~locals[23] & locals[24]) ^ locals[23]) & locals[57] & locals[42]) & locals[13] ^
                 ~((~(locals[5] & locals[24]) ^ locals[42]) & locals[36]) & locals[57];
locals[37] = (locals[34] ^ locals[55]) & locals[39];
locals[2] = locals[45] & (locals[30] ^ locals[70]);
locals[5] = ~(locals[37] * 2) ^ locals[34] * 2;
locals[31] = (locals[14] ^ locals[89]) >>> 0x1f ^ 0xfffffffe;
locals[33] = locals[34] & locals[39] ^ locals[55];
locals[15] = locals[33] >>> 0x1f;
locals[2] = (~locals[2] ^ locals[69] ^ locals[70]) & locals[6] & locals[9] ^ (locals[9] & locals[2] ^ locals[69] ^ locals[70]) & locals[75] ^
                locals[30] & locals[70];
locals[56] = locals[39] * 2 & ~(locals[34] * 2) ^ locals[55] * 2;
locals[103] = ~(locals[34] >>> 0x1f) & locals[39] >>> 0x1f ^ locals[55] >>> 0x1f;
locals[53] = locals[12] & ~locals[40];
  }
}
