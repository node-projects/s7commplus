// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[52] = (locals[64] ^ locals[11]) << 0x1f ^ locals[55];
locals[87] = ~locals[34] ^ locals[69];
locals[40] = (~((locals[87] ^ locals[13] ^ locals[41]) & locals[78]) ^ locals[87] & locals[13] ^ locals[34] ^ locals[41]) & locals[22] ^
                 (~((~locals[34] ^ locals[13]) & locals[78]) ^ locals[34] ^ locals[13]) & locals[41] ^
                 ((locals[27] ^ locals[13]) & locals[34] ^ locals[13]) & locals[78] ^ ~(locals[27] & locals[13]) & locals[34];
locals[14] = ~(~(locals[11] * 2 & ~(locals[64] * 2)) & locals[39] * 2) ^ locals[11] * 2;
locals[55] = locals[64] << 0x1f ^ locals[55];
locals[73] = ~((locals[64] & locals[11]) << 0x1f) ^ locals[39] << 0x1f;
locals[92] = locals[85] >>> 1 ^ locals[92];
locals[74] = locals[11] >>> 1;
locals[29] = locals[64] >>> 1;
locals[87] = (~locals[74] & locals[39] >>> 1 ^ locals[74]) & locals[29];
locals[85] = ~locals[87];
locals[9] = locals[68] & (~locals[90] ^ locals[20]);
locals[6] = ~locals[9];
locals[86] = locals[63] & (~locals[90] ^ locals[20]);
locals[27] = ~locals[86] ^ locals[90] ^ locals[20];
locals[7] = locals[68] & locals[27];
locals[24] = ~locals[63];
locals[25] = locals[24] & locals[90];
locals[7] = ~((~((locals[90] ^ locals[20] ^ locals[6]) & locals[38]) ^ locals[90] ^ locals[20] ^ locals[7] ^ locals[86]) & locals[92]) ^
                (~((locals[25] ^ locals[63]) & locals[20]) ^ locals[90] ^ locals[9]) & locals[38] ^ (locals[90] ^ locals[20]) & locals[63] ^
                locals[90] ^ locals[7];
locals[64] = (locals[64] ^ locals[39]) & locals[11] & 0xfffffffd ^ 2;
locals[74] = (~locals[29] & locals[39] >>> 1 ^ locals[29]) & locals[74] ^ 0x80000000;
locals[5] = ((locals[37] ^ locals[60]) & locals[1] ^ locals[5] ^ locals[37] ^ locals[56]) & locals[88] ^
                (~locals[54] & locals[5] ^ locals[53]) & locals[37] ^ locals[5];
locals[78] = ((locals[69] ^ locals[13]) & locals[78] ^ locals[2] & locals[69]) & locals[34] ^
                 ((locals[72] ^ locals[13] ^ locals[41]) & locals[78] ^ locals[72] & locals[13] ^ locals[69] ^ locals[41]) & locals[22] ^
                 ((locals[34] ^ locals[13]) & locals[78] ^ locals[34] ^ locals[13]) & locals[41] ^ locals[13] ^ locals[78];
locals[1] = (~((~((locals[19] ^ locals[36]) & locals[43]) ^ locals[58] ^ locals[19] ^ locals[36]) & locals[50]) ^
                 ((~locals[19] ^ locals[36]) & locals[58] ^ locals[19] ^ locals[36]) & locals[43] ^ locals[58] ^ locals[19]) & locals[10] ^
                ((locals[50] ^ ~locals[58]) & locals[43] ^ 0xffffffff ^ locals[50]) & locals[19] ^
                (~locals[43] & locals[58] ^ locals[43]) & locals[50] ^ locals[58];
locals[41] = (~locals[23] ^ locals[15]) & locals[12];
locals[43] = ~((~((locals[50] ^ locals[43]) & locals[36]) ^ locals[10]) & locals[19]) ^
                 (~locals[43] & locals[58] ^ locals[10]) & locals[50] ^ (locals[43] ^ locals[36]) & locals[10] ^ locals[58] ^ locals[43];
locals[87] = locals[87] & locals[74];
locals[50] = ~locals[41];
locals[9] = (locals[87] ^ locals[50] ^ locals[23]) & locals[17] ^ (locals[85] ^ locals[41] ^ locals[23]) & locals[74] ^ locals[23] ^
                locals[15];
locals[10] = ~locals[1] ^ locals[70];
locals[36] = ~locals[70];
locals[67] = ~locals[49] ^ locals[26];
locals[44] = ((~(locals[36] & locals[49]) ^ locals[70]) & locals[1] ^ locals[49]) & locals[26] ^
                 (~((locals[1] ^ ~(locals[10] & locals[49]) ^ locals[70]) & locals[26]) ^ locals[1] ^ locals[70]) & locals[43] ^
                 locals[67] & locals[61] ^ locals[1] & locals[36] ^ locals[49];
locals[19] = (~locals[38] ^ locals[63]) & locals[68];
locals[41] = (locals[39] ^ locals[11]) & 0xfffffffd;
locals[27] = ((locals[19] ^ locals[38] ^ locals[63]) & locals[20] ^ locals[38] & locals[24] ^ locals[63]) & locals[90] ^
                 (~((locals[28] ^ locals[63]) & locals[38]) ^ locals[24] & locals[68] ^ locals[63]) & locals[20] ^
                 ~(locals[92] & locals[27]) & locals[38];
locals[72] = ~locals[74];
locals[46] = ~((~((locals[74] ^ locals[85] ^ locals[12]) & locals[23]) ^ (locals[85] ^ locals[72] ^ locals[12]) & locals[15] ^
                    locals[85] & locals[72] ^ locals[12]) & locals[17]) ^ (locals[85] ^ locals[23] ^ locals[12]) & locals[15] ^
                 (locals[85] ^ locals[50] ^ locals[23]) & locals[74] ^ (locals[85] ^ locals[12]) & locals[23] ^ locals[85] ^ locals[12];
locals[24] = locals[27] * 2;
locals[86] = locals[7] * 2;
locals[37] = ~locals[24] ^ locals[86];
locals[39] = locals[78] ^ locals[57] ^ locals[66];
locals[50] = (locals[33] ^ locals[45]) & locals[66];
locals[31] = ((locals[78] ^ locals[57]) & locals[66] ^ locals[40] & locals[39] ^ locals[57]) & locals[45] ^
                 (~locals[78] ^ locals[40] ^ locals[57] ^ locals[45]) & locals[33] & locals[66] ^ (~locals[40] ^ locals[57]) & locals[78] ^
                 locals[57];
locals[11] = (~locals[50] ^ locals[78] ^ locals[40]) & locals[57] ^ (locals[40] ^ locals[50]) & locals[78] ^ locals[40] ^ locals[45];
locals[54] = ~locals[5] ^ locals[4];
locals[56] = locals[54] & locals[89];
locals[53] = (locals[56] ^ locals[4]) & locals[1];
locals[56] = ~locals[56];
locals[13] = ~((locals[1] ^ locals[56] ^ locals[4]) & locals[43]) ^ locals[53];
locals[12] = (~locals[15] ^ locals[12]) & locals[23] ^ (locals[92] ^ locals[20]) & locals[90] ^ locals[20] ^ locals[12];
locals[72] = (~((locals[52] ^ locals[72]) & locals[55]) ^ locals[74] ^ locals[52]) & locals[73] ^
                 ~((locals[85] ^ locals[55] ^ locals[17]) & locals[52]) & locals[74] ^ locals[17];
locals[50] = (~(~locals[32] & locals[3]) ^ locals[12] ^ locals[32]) & locals[8] ^ locals[12] & locals[3];
locals[2] = ((locals[85] ^ locals[52]) & locals[74] ^ (locals[73] ^ locals[52]) & locals[55] ^ locals[73] ^ locals[52]) & locals[17] ^
                (~locals[73] & locals[55] ^ locals[73] ^ locals[87]) & locals[52] ^ locals[74];
locals[58] = (locals[16] ^ locals[41] ^ locals[14] ^ locals[51]) & locals[64] & locals[21] ^ locals[41] ^ locals[14];
locals[22] = ~locals[12] & locals[3];
locals[87] = (~((~(((~(~locals[20] & locals[68]) ^ locals[20]) & locals[90] ^
                        (~locals[20] & locals[90] ^ locals[20] ^ locals[6]) & locals[92] ^ locals[68] ^ locals[20]) & locals[38]) ^
                     (~(locals[92] & locals[28] & locals[90]) ^ locals[68]) & locals[20] ^ locals[90]) & locals[63]) ^
                  (~(~(~locals[38] & locals[68]) & locals[92]) & locals[90] ^ locals[28] & locals[38] ^ locals[68]) & locals[20] ^ locals[38]
                  ^ locals[90]) * 2;
locals[34] = (~((~locals[22] ^ locals[12]) & locals[8]) ^ locals[12] ^ locals[22]) & locals[32] ^ (~locals[8] ^ locals[3]) & locals[12];
locals[86] = ~(~(~locals[86] & locals[24]) & locals[87]) ^ locals[86];
locals[24] = ~((locals[27] & locals[7]) * 2) & locals[87] ^ locals[24];
locals[52] = ~((~((~locals[52] ^ locals[17]) & locals[55]) ^ locals[52] ^ locals[17]) & locals[73]) ^
                 (~locals[52] ^ locals[17]) & locals[74] & locals[85] ^ locals[74] ^ locals[52];
locals[57] = (locals[39] & locals[45] ^ locals[33] & locals[66] ^ locals[57]) & locals[40] ^
                 (~locals[33] & locals[66] ^ locals[78]) & locals[45] ^ locals[78] ^ locals[57];
locals[55] = (locals[18] ^ locals[84]) & locals[42];
locals[47] = ~locals[72];
locals[28] = locals[18] & locals[84];
locals[73] = ~locals[42] & locals[18] & locals[84];
locals[22] = ~locals[55] ^ locals[28];
locals[45] = ~locals[18];
locals[87] = ((~((~locals[2] & locals[72] ^ locals[2]) & locals[18]) ^ locals[72]) & locals[84] ^ (locals[45] ^ locals[2]) & locals[72] ^
                  locals[18] ^ locals[2]) & locals[42] ^ (locals[22] & locals[72] ^ locals[73] ^ locals[42]) & locals[52] & locals[2] ^
                 ~(locals[47] & locals[2]) & locals[18] & locals[84] ^ locals[72];
locals[6] = ((locals[45] ^ locals[84] ^ locals[2]) & locals[42] ^ locals[28] ^ locals[2]) & locals[72] ^
                ~((locals[47] ^ locals[42]) & locals[52]) & locals[2] ^ (locals[28] ^ locals[2]) & locals[42] ^ locals[28];
locals[66] = ~locals[41];
locals[40] = (locals[66] ^ locals[51]) & locals[14];
locals[27] = ~(((locals[66] ^ locals[14] ^ locals[21]) & locals[16] ^ (locals[66] ^ locals[21]) & locals[14] ^
                    (locals[41] ^ locals[51]) & locals[21] ^ locals[41]) & locals[64]) ^
                 (locals[66] & locals[51] ^ locals[40] ^ locals[41]) & locals[21];
locals[14] = (~locals[14] & locals[41] ^ ~(locals[16] & (locals[41] ^ locals[14]))) & locals[64] ^
                 (locals[41] & locals[51] ^ ~locals[40]) & locals[21] ^ locals[41] ^ locals[14];
locals[88] = ((~((~((locals[47] ^ locals[18]) & locals[52]) ^ locals[45] & locals[72] ^ locals[18]) & locals[84]) ^
                   (~(locals[47] & locals[52]) ^ locals[72]) & locals[18] ^ locals[72] ^ locals[52]) & locals[42] ^
                  ~locals[28] & locals[72] & locals[52]) & locals[2] ^ (locals[73] ^ locals[42]) & locals[72] ^ locals[42];
locals[40] = ~(locals[14] << 2) & locals[27] << 2 ^ locals[58] << 2 ^ 3;
locals[66] = locals[1] ^ ~locals[43];
locals[21] = ~(((locals[5] & locals[66] ^ ~(locals[4] & locals[66]) ^ locals[43] ^ locals[1]) & locals[89] ^ locals[4] & locals[66]) &
                   locals[70]) ^ ~locals[53] & locals[43] ^ locals[1];
locals[7] = (~((~(locals[43] & locals[54]) ^ locals[5] ^ locals[4]) & locals[1]) ^ locals[5] ^ locals[4]) & locals[89] ^
                ~(locals[1] & ~locals[43]) & locals[4] ^ locals[70] & locals[66] ^ locals[1];
locals[66] = (locals[74] ^ locals[85]) & locals[17];
locals[17] = ~((locals[74] ^ locals[85] ^ locals[23] ^ locals[66]) & locals[15]) ^ (~locals[66] ^ locals[74] ^ locals[85]) & locals[23] ^
                 locals[74] ^ locals[17];
locals[51] = ~(locals[58] << 2) & locals[27] << 2 ^ (locals[14] ^ locals[58]) << 2;
locals[75] = ((~locals[32] & locals[3] ^ locals[32]) & locals[12] ^ locals[3]) & locals[8] ^ (~locals[12] ^ locals[32]) & locals[3] ^
                 locals[12] ^ locals[32];
locals[73] = (locals[58] ^ locals[14] & locals[27]) << 2;
locals[41] = locals[14] & locals[27] & 0xfffffff3 ^ 0xc;
locals[45] = ~locals[31] ^ locals[57];
locals[64] = locals[46] & locals[45] ^ locals[31] ^ locals[57] ^ ~(locals[17] & locals[45]);
locals[23] = locals[17] ^ ~locals[46];
locals[74] = (~(locals[14] & locals[58]) ^ locals[27] & (locals[14] ^ locals[58])) & 0xfffffff3;
locals[66] = ~(locals[57] & locals[23]) ^ locals[46] ^ locals[17];
locals[27] = (locals[14] ^ locals[27]) & 0xfffffff3;
locals[33] = (~(locals[11] & locals[64]) ^ locals[31] & locals[66] ^ locals[46] ^ locals[17]) & locals[9] ^ locals[46] ^ locals[17];
locals[85] = ((~locals[74] ^ locals[41] ^ locals[73] ^ locals[51]) & locals[40] ^ locals[41] ^ locals[73] ^ locals[51]) & locals[27] ^
                 (~locals[41] ^ locals[73] ^ locals[51]) & locals[40] ^ locals[41] ^ locals[73];
locals[35] = (locals[70] & (locals[49] ^ locals[26]) ^ locals[49] ^ locals[26]) & locals[1] ^
                 locals[43] & locals[10] & (locals[49] ^ locals[26]) ^ ~locals[26] & locals[49];
locals[14] = ~((~(locals[9] & locals[64]) ^ locals[31] ^ locals[57]) & locals[11]) ^ (~(locals[9] & locals[66]) ^ locals[57]) & locals[31]
                                                                   ^ locals[17] & ~locals[46];
locals[64] = ~(((locals[40] ^ locals[74] ^ locals[41]) & locals[51] ^ locals[74] ^ ~locals[40] & locals[73]) & locals[27]) ^
                 (~(~locals[40] & locals[73]) ^ locals[41] ^ locals[40]) & locals[51] ^ locals[40];
locals[74] = locals[27] & (locals[74] ^ locals[41]);
locals[66] = ~((~((locals[10] & locals[26] ^ locals[1] ^ ~(locals[10] & locals[49]) ^ locals[70]) & locals[43]) ^
                    (~(locals[67] & locals[70]) ^ locals[49] ^ locals[26]) & locals[1] ^ locals[49] ^ locals[26]) & locals[61]) ^ locals[49] ^
                 locals[26];
locals[27] = (locals[73] & locals[51] ^ ~locals[74] ^ locals[41]) & locals[40] ^ (locals[41] ^ locals[73] ^ locals[74]) & locals[51] ^
                 locals[27];
locals[39] = locals[27] & locals[85];
  }
}
