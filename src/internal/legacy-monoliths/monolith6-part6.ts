// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith6Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[128] = ~(locals[29] & (locals[59] ^ locals[22]));
locals[106] = (locals[57] & locals[42]) << 0x10;
locals[48] = (locals[59] ^ locals[76] ^ ~locals[76] & locals[33] ^ locals[128] ^ locals[22]) & locals[106] ^
                 (locals[59] ^ locals[128] ^ locals[22]) & locals[76] ^ locals[59];
locals[42] = ~((locals[76] ^ ~locals[106]) & locals[29] & (locals[59] ^ locals[22])) ^
                 (~(~locals[76] & locals[33]) ^ locals[76] ^ locals[22]) & locals[106] ^ (locals[22] ^ locals[33]) & locals[76] ^ locals[59] ^
                 locals[22] ^ locals[33];
locals[106] = ((locals[29] ^ ~locals[106] ^ locals[33]) & locals[76] ^ locals[106] ^ locals[29] ^ locals[33]) & locals[59] ^
                  ((locals[59] ^ locals[76]) & locals[29] ^ locals[59] ^ locals[76]) & locals[22] ^ locals[106];
locals[92] = (~((locals[106] & 0x80000000 ^ 0x16) & locals[48]) ^ locals[106] & 0x80000016) & locals[42] ^ locals[48];
locals[52] = ~locals[106];
locals[80] = locals[92] ^ 0x16;
locals[128] = ~locals[42];
locals[76] = locals[48] ^ locals[128];
locals[22] = locals[52] & locals[96];
locals[101] = ~((~(locals[48] & (locals[42] ^ locals[52])) ^ locals[106] ^ locals[42]) & locals[91] & locals[75]) ^
                  (~(locals[76] & locals[91]) ^ locals[42] ^ locals[48]) & locals[106] & locals[15] ^ locals[42] ^ locals[48];
locals[57] = locals[48] & locals[37];
locals[65] = ~locals[48];
locals[118] = (~((~((~((locals[52] ^ locals[96]) & locals[48]) ^ locals[106] ^ locals[22]) & locals[42]) ^ locals[57] ^ locals[96]) &
                     locals[28]) ^ (~((~locals[22] ^ locals[106]) & locals[48]) ^ locals[106] ^ locals[22]) & locals[42] ^ locals[57] ^
                   locals[96]) & locals[46] ^
                  (~((~(locals[106] & locals[37]) & locals[48] ^ locals[106]) & locals[28]) ^ locals[65] & locals[106]) & locals[42] ^
                  locals[48];
locals[117] = locals[48] ^ locals[52];
locals[29] = (~(((~(locals[117] & locals[11]) ^ locals[106] ^ locals[48]) & locals[42] ^ locals[48] & locals[89] ^ locals[11]) & locals[9]
                     ) ^ ((~(locals[42] & locals[89]) ^ locals[11]) & locals[48] ^ locals[11]) & locals[106]) & locals[17] ^
                 (~((~((~(locals[128] & locals[9]) ^ locals[42]) & locals[48]) ^ locals[9]) & locals[11]) ^ locals[9]) & locals[106] ^
                 locals[9];
locals[89] = locals[117] & locals[42];
locals[33] = (~((locals[89] ^ locals[48]) & locals[9]) ^ locals[89] ^ locals[106] ^ locals[48]) & locals[17] ^ locals[106] & locals[21];
locals[102] = (~((~((~(locals[48] & locals[58]) ^ locals[28] ^ locals[96]) & locals[46]) ^ (~locals[57] ^ locals[96]) & locals[28] ^
                      locals[48]) & locals[106]) ^ locals[48] ^ locals[28]) & locals[42] ^ locals[65] & locals[28] ^ locals[48];
locals[21] = (locals[52] ^ locals[9]) & locals[11];
locals[6] = (~((~(locals[48] & locals[52]) ^ locals[106]) & locals[42]) ^ locals[106] ^ locals[48] & locals[52]) & locals[11];
locals[6] = ~(((~((~(locals[52] & locals[9]) ^ locals[106]) & locals[42]) ^ locals[106] ^ locals[9]) & locals[11] ^
                   ~(((locals[21] ^ locals[106]) & locals[42] ^ locals[21] ^ locals[106]) & locals[48]) ^ locals[9]) & locals[17]) ^
                (locals[106] ^ locals[6]) & locals[9] ^ locals[6];
locals[21] = locals[52] & locals[54];
locals[39] = (~((~((~((locals[52] ^ locals[54]) & locals[48]) ^ locals[106] ^ locals[21]) & locals[42]) ^ locals[54] ^
                     locals[48] & locals[116]) & locals[68]) ^
                  (~((~locals[21] ^ locals[106]) & locals[48]) ^ locals[106] ^ locals[21]) & locals[42] ^ locals[54] ^
                  locals[48] & locals[116]) & locals[38] ^
                 (~((~(~(locals[106] & locals[25]) & locals[54]) ^ locals[106]) & locals[48]) ^ locals[106] ^ locals[21]) & locals[42] ^
                 (locals[48] ^ locals[54]) & locals[106] ^ locals[54];
locals[57] = (~((locals[48] & 0xffffffe9 ^ 0x16) & locals[106]) ^ locals[48]) & locals[42] ^ locals[48];
locals[28] = ((~((locals[117] & locals[96] ^ locals[106]) & locals[46]) ^ locals[65] & locals[96] ^ locals[106]) & locals[42] ^
                  (~(locals[65] & locals[46]) ^ locals[48]) & locals[96] ^ locals[48]) & locals[28] ^
                 (locals[106] & ~(locals[37] & locals[46]) ^ locals[48]) & locals[42] ^ locals[48];
locals[37] = ((locals[106] & 0x80000000 ^ 0x7fffffff) & locals[48] ^ locals[106] ^ 0x7fffffff) & locals[42] ^
                 locals[65] & 0x7fffffff;
locals[22] = locals[62] ^ locals[51];
locals[59] = locals[80] ^ ~locals[37];
locals[21] = ~(locals[57] & locals[59]) ^ locals[80];
locals[11] = ~locals[57];
locals[58] = locals[80] & locals[11];
locals[17] = locals[37] & ~locals[31];
locals[46] = ((~(locals[21] & locals[66]) ^ locals[57] ^ locals[58]) & locals[49] ^ ~(locals[37] & locals[26]) & locals[57] ^ locals[66])
            & locals[97] ^ (~(~locals[49] & locals[66]) & locals[37] ^ locals[66]) & locals[57] ^ locals[66];
locals[64] = ~locals[80];
locals[116] = locals[57] & locals[64];
locals[7] = ~(locals[43] & locals[21]);
locals[96] = (~locals[17] & locals[57] ^ locals[80]) & locals[43] ^ (locals[57] ^ locals[7] ^ locals[58]) & locals[113] & locals[31] ^
                 locals[116];
locals[67] = ~((~((locals[59] & locals[66] ^ locals[37] ^ locals[80]) & locals[97]) ^ (locals[37] ^ locals[80]) & locals[66] ^ locals[37]
                    ^ locals[80]) & locals[57]) ^ (~(locals[97] & locals[26]) ^ locals[66]) & locals[80] ^ locals[66];
locals[5] = locals[44] & locals[11];
locals[69] = (~(((locals[80] ^ locals[37] & locals[64]) & locals[57] ^ locals[37] ^ locals[80]) & locals[18]) ^
                  ~(locals[80] & (~locals[5] ^ locals[57])) & locals[37] ^ locals[57]) & locals[77] ^
                 (~((locals[57] ^ locals[5]) & locals[37]) ^ locals[57]) & locals[80];
locals[59] = locals[78] & (locals[80] ^ locals[11]);
locals[53] = ~(locals[78] & ~locals[116]) & locals[37];
locals[9] = (((~locals[59] ^ locals[116]) & locals[37] ^ locals[78] & locals[58]) & locals[30] ^ locals[78] ^ locals[53]) & locals[36] ^
                ((~(locals[37] & locals[11]) ^ locals[57]) & locals[80] & locals[30] ^ locals[37]) & locals[78] ^ locals[37];
locals[21] = ~((~((~((locals[25] ^ locals[54]) & locals[38]) ^ locals[25] & locals[54]) & locals[106] & locals[42]) ^
                    (~(locals[128] & locals[38]) ^ locals[42]) & locals[68] & locals[54]) & locals[48]) ^
                 (~((~(locals[52] & locals[38]) ^ locals[106]) & locals[42]) ^ locals[38]) & locals[68] & locals[54] ^ locals[106];
locals[71] = (locals[71] ^ locals[18]) & locals[57];
locals[128] = ~(((locals[44] ^ locals[71] ^ locals[18]) & locals[77] ^ locals[57] ^ locals[80] ^ locals[5]) & locals[37]) ^
                  (locals[77] ^ locals[64]) & locals[57] ^ locals[80] ^ locals[77];
locals[77] = ~((~((~((locals[71] ^ locals[18]) & locals[80]) ^ locals[57] ^ locals[5]) & locals[77]) ^
                    (~(locals[44] & locals[64]) ^ locals[80]) & locals[57] ^ locals[44]) & locals[37]) ^
                 (locals[77] & (~locals[5] ^ locals[57]) ^ locals[57] ^ locals[5]) & locals[80] ^ locals[77];
locals[8] = ~((((locals[37] & (locals[43] ^ locals[113]) ^ locals[43] ^ locals[113]) & locals[57] ^ locals[43] ^ locals[113]) & locals[80]
                   ^ locals[57] & (locals[43] ^ locals[113]) ^ locals[43] ^ locals[113]) & locals[31]) ^
                (~(locals[57] & locals[43] & ~locals[37]) ^ locals[57]) & locals[80] ^ locals[43];
locals[12] = ((~((~(locals[106] & locals[12]) ^ locals[85]) & locals[48]) ^ ~locals[40] & locals[106] ^ locals[85]) & locals[130] ^
                  (~(locals[65] & locals[40]) & locals[106] ^ locals[48]) & locals[85] ^ locals[106] & locals[48]) & locals[42] ^
                 ~(~locals[130] & locals[85]) & locals[48] ^ locals[85];
locals[18] = (locals[42] ^ locals[52]) & locals[91];
locals[75] = (~((~locals[18] ^ locals[106] ^ locals[42]) & locals[48]) ^ locals[106] ^ locals[42] ^ locals[18]) & locals[15] ^
                 (locals[75] & locals[106] & locals[76] ^ locals[42] ^ locals[48]) & locals[91] ^ (locals[42] ^ locals[48]) & locals[106] ^
                 locals[42] ^ locals[48];
locals[71] = (~((locals[65] & locals[68] ^ locals[48]) & locals[106]) ^ locals[48]) & locals[54] ^
                 ~((~(locals[48] & (locals[25] ^ locals[54])) ^ locals[68] ^ locals[54]) & locals[38]) & locals[106];
locals[18] = (~(locals[65] & locals[90]) ^ locals[48]) & locals[35];
locals[18] = (~(((~(locals[117] & locals[90]) ^ locals[48]) & locals[35] ^ locals[106]) & locals[42]) ^ locals[106] ^ locals[48] ^
                  locals[18]) & locals[10] ^ (~locals[18] ^ locals[106] ^ locals[48]) & locals[42] ^ locals[18];
locals[5] = (~(((~locals[89] ^ locals[48]) & locals[90] ^ locals[106] & locals[76]) & locals[35]) ^
                 (locals[106] ^ locals[42]) & locals[48] ^ locals[42]) & locals[10] ^
                (~(locals[76] & locals[90]) ^ locals[42] ^ locals[48]) & locals[106] & locals[35] ^ (locals[106] ^ locals[48]) & locals[42];
locals[10] = ~((~((locals[20] ^ locals[10]) & locals[106]) ^ locals[42] ^ locals[10]) & locals[48]) ^
                 (locals[42] ^ locals[32]) & locals[106] ^ locals[42] ^ locals[10];
locals[91] = ((~((locals[2] ^ locals[15]) & locals[48]) ^ locals[2] ^ locals[15]) & locals[106] ^ locals[91]) & locals[42] ^
                 (locals[106] ^ locals[91]) & locals[48] ^ locals[106] ^ locals[91];
locals[35] = ~((~(locals[39] & (~locals[119] ^ locals[34])) ^ (~locals[119] ^ locals[34]) & locals[71] ^ locals[119] ^ locals[34]) &
                   locals[21]) ^ (locals[39] ^ locals[71] ^ locals[41]) & locals[34] ^ (~locals[39] ^ locals[71] ^ locals[41]) & locals[119] ^
                 locals[71] ^ locals[41];
locals[17] = ((~(locals[37] & locals[64]) ^ locals[80]) & locals[57] ^ locals[80] ^ locals[7]) & locals[113] & locals[31] ^
                 (~(locals[57] & locals[80] & locals[17]) ^ locals[57] ^ locals[80]) & locals[43] ^ locals[57] & locals[80];
locals[31] = ~((((~(locals[78] & locals[11]) ^ locals[57]) & locals[80] ^ (locals[59] ^ locals[58]) & locals[37]) & locals[30] ^
                    locals[78] ^ locals[53]) & locals[36]) ^ ~(~(locals[30] & ~locals[116]) & locals[37]) & locals[78];
locals[15] = ~locals[56];
locals[43] = locals[15] ^ locals[112];
locals[59] = (~((~((~locals[58] ^ locals[57]) & locals[97]) ^ locals[57] ^ locals[58]) & locals[49]) ^ locals[57] ^ locals[97]) &
                 locals[66] ^ ~((~((~(locals[26] & locals[49]) ^ locals[66]) & locals[97]) ^ locals[66]) & locals[37]) & locals[57] ^
                 locals[97] & locals[11];
locals[38] = (~((locals[15] ^ locals[59]) & locals[67]) ^ (locals[112] ^ locals[59]) & locals[56] ^ locals[43] & locals[55] ^ locals[112]
                  ^ locals[59]) & locals[46] ^ (locals[67] & locals[59] ^ locals[55] & locals[112]) & locals[56] ^ locals[67];
locals[76] = locals[21] & (~locals[39] ^ locals[71]);
locals[113] = (~locals[21] & locals[71] ^ ~locals[34] & locals[41]) & locals[39] ^
                  ((locals[39] ^ locals[34]) & locals[41] ^ locals[39] ^ locals[76] ^ locals[71]) & locals[119] ^ locals[34];
locals[90] = ~((~((~((~(locals[117] & locals[85]) ^ locals[48]) & locals[42]) ^ ~locals[85] & locals[48] ^ locals[85]) & locals[40]) ^
                    (~(~locals[85] & locals[48]) ^ locals[106] ^ locals[85]) & locals[42] ^ locals[48] & locals[85]) & locals[130]) ^
                 (~(locals[106] & locals[40]) & locals[85] ^ locals[106] ^ locals[48]) & locals[42] ^ locals[48] ^ locals[85];
locals[32] = ~((~(locals[67] & locals[43]) ^ locals[46] & locals[43] ^ locals[56] ^ locals[112]) & locals[55]) ^
                 (~((~locals[67] ^ locals[46]) & locals[56]) ^ locals[67] ^ locals[46]) & locals[112] ^ ~locals[46] & locals[67] ^ locals[56];
locals[30] = ((locals[28] ^ locals[102]) & locals[22] ^ locals[62] ^ locals[51]) & locals[118] ^
                 (locals[28] & locals[22] ^ locals[62] ^ locals[51]) & locals[102] ^ locals[62] ^ locals[51] ^ locals[3] & locals[22];
locals[71] = ~locals[76] ^ locals[71];
locals[102] = (locals[102] ^ ~locals[28]) & locals[118] ^ locals[102] & ~locals[28] ^ locals[62] & locals[51] ^ locals[3] & locals[22];
locals[21] = (locals[6] ^ locals[33]) & locals[35];
locals[39] = (locals[71] ^ locals[34]) & locals[119] ^ locals[71] & locals[34] ^ locals[39];
locals[21] = (~((locals[6] ^ locals[33]) & locals[113]) ^ locals[21]) & locals[39] ^ locals[6] ^ locals[21];
locals[43] = locals[15] & locals[112] ^ locals[43] & locals[55];
locals[28] = (locals[46] ^ locals[43] ^ locals[56] ^ locals[59]) & locals[67] ^ (locals[43] ^ locals[56] ^ locals[59]) & locals[46] ^
                 locals[56];
locals[43] = locals[48] & (locals[85] ^ locals[130]);
locals[85] = (((locals[106] & (locals[85] ^ locals[130]) ^ locals[85] ^ locals[130]) & locals[48] ^ locals[85] ^ locals[130]) & locals[42]
                  ^ locals[43] ^ locals[85] ^ locals[130]) & locals[40] ^
                 (~((~(~(locals[65] & locals[85]) & locals[130]) ^ locals[48] ^ locals[85]) & locals[106]) ^ locals[43] ^ locals[85] ^
                  locals[130]) & locals[42] ^ locals[43] ^ locals[85];
locals[43] = (locals[90] ^ locals[12]) & locals[85];
locals[71] = ~locals[79];
locals[40] = (locals[63] ^ locals[43] ^ locals[12]) & locals[79] ^ (locals[43] ^ locals[12]) & locals[63] ^ locals[12];
locals[59] = (locals[27] ^ locals[43]) & (locals[63] ^ locals[71]) ^ locals[63] ^ locals[12];
locals[78] = (~((~(locals[37] & (locals[80] ^ locals[11])) ^ locals[58]) & locals[78]) ^ locals[37]) & locals[36] ^
                 locals[37] & locals[78];
locals[76] = locals[28] ^ locals[8];
locals[97] = ~(((locals[71] ^ locals[90]) & locals[12] ^ locals[79] & locals[90]) & locals[85]) ^
                 ((locals[63] ^ locals[71]) & locals[12] ^ locals[79] & locals[63]) & locals[27] ^ locals[79] ^ locals[63];
locals[46] = (~locals[102] ^ locals[30] ^ locals[18]) & locals[22];
locals[7] = ((~locals[22] ^ locals[18]) & locals[5] ^ ~locals[46] ^ locals[30] ^ locals[18]) & locals[10] ^
                (locals[5] & locals[18] ^ locals[102]) & locals[22] ^ locals[102] ^ locals[30];
locals[36] = ((~locals[29] ^ locals[113] ^ locals[35]) & locals[6] ^ (locals[29] ^ ~locals[6]) & locals[33] ^ locals[29] ^ locals[113]) &
            locals[39] ^ (locals[33] & locals[29] ^ locals[35]) & locals[6] ^ locals[33];
locals[12] = (~locals[96] ^ locals[8]) & locals[17];
locals[90] = ~((~locals[28] ^ locals[38]) & locals[32]) ^ ~locals[8] & locals[96] ^ locals[12] ^ locals[28];
locals[43] = (~locals[50] ^ locals[45]) & locals[1];
locals[20] = (~locals[43] ^ locals[78] ^ locals[31]) & locals[9] ^ (locals[43] ^ locals[78]) & locals[31] ^ locals[45] ^ locals[78];
locals[130] = locals[29] & ~locals[6];
locals[43] = (~(~locals[38] & locals[32]) ^ locals[96] & locals[17]) & locals[8] ^
                 ((locals[38] ^ locals[8]) & locals[32] ^ ~locals[8] & locals[96] ^ locals[12] ^ locals[8]) & locals[28];
locals[17] = ~locals[22] ^ locals[102];
locals[35] = ((locals[6] ^ locals[29] ^ locals[113] ^ locals[35]) & locals[33] ^ locals[130] ^ locals[35]) & locals[39] ^
                 (~locals[130] ^ locals[35]) & locals[33] ^ locals[6] ^ locals[130] ^ locals[35];
locals[46] = ((locals[22] ^ locals[102] ^ locals[30] ^ locals[18]) & locals[10] ^ (locals[17] ^ locals[30]) & locals[18]) & locals[5] ^
                 ((locals[102] ^ locals[30]) & locals[18] ^ locals[46] ^ locals[30]) & locals[10] ^ locals[17] & locals[30] ^ locals[102];
locals[17] = locals[36] * 2;
  }
}
