// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith11Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[14] = locals[14] & src[0x1c];
locals[88] = ((locals[57] ^ locals[14]) & locals[13] & locals[104] ^ (locals[72] ^ locals[104] ^ locals[74]) & locals[53]) &
            src[0x16] ^ (~locals[10] & locals[81] & locals[57] ^ locals[16]) & src[0x1c];
locals[9] = ~locals[27] ^ locals[33];
locals[15] = locals[9] & locals[106];
locals[74] = (locals[108] & locals[45] ^ locals[15] ^ locals[27] ^ locals[33]) & locals[91] ^
                 (~locals[15] ^ locals[45] ^ locals[27] ^ locals[33]) & locals[108] ^ locals[27];
locals[89] = (~locals[27] ^ locals[106]) & locals[33];
locals[21] = ~locals[34];
locals[101] = (((locals[75] & 0x5da724ba ^ ~(locals[87] & 0x5da724ba)) & locals[56] ^
                    (locals[87] ^ 0xa258db45) & locals[75] ^ 0xa258db45) & (locals[21] ^ locals[47]) ^ locals[47]) & src[0];
locals[87] = locals[89] ^ locals[27];
locals[75] = ((locals[27] ^ locals[106]) & (locals[64] ^ 0x1d9aeb51) ^ locals[64] ^ 0x1d9aeb51) & locals[33];
locals[22] = ((locals[27] ^ 0x9daf5c9c) & locals[64] ^ locals[27] & 0x1d9aeb51 ^ locals[75] ^ 0xffef5cbe) & locals[30] ^
                 ~((locals[87] ^ 0x9daf5c9c) & locals[49]) & locals[64] ^ (locals[87] ^ 0x9dbfffdd) & 0xe26514ae;
locals[16] = ~(locals[94] & ~locals[90]) & src[10] ^ locals[90];
locals[60] = locals[60] ^ ~(locals[60] & locals[100] & 0xa258db45) & locals[71];
locals[17] = locals[77] & 0xa258db45;
locals[24] = ((locals[17] ^ 0x5da724ba) & locals[61] ^ locals[77]) & locals[97] ^ ~(locals[61] & locals[77]) & 0x5da724ba;
locals[55] = (~locals[50] & locals[73] ^ locals[42] & locals[55] ^ locals[11]) & locals[92] ^
                 (locals[42] & locals[55] ^ locals[11] ^ locals[50]) & locals[73] ^ locals[55];
locals[11] = src[0] & locals[21] & locals[47];
locals[50] = (~(locals[49] & 0xe26514ae) & locals[30] ^ locals[89] ^ locals[27] ^ 0x7fca4832) & locals[64] ^
                 (locals[87] & 0xe26514ae ^ 0x7fdaeb73) & locals[30] ^ 0xe26514ae;
locals[21] = (locals[61] ^ locals[17]) & locals[97] ^ ~(locals[61] & locals[77]) & 0xa258db45;
locals[71] = ~(locals[6] & src[0x15] & ~locals[67] & locals[60]) ^ locals[6] ^ src[0x15];
locals[98] = (locals[8] & ~src[6] ^ locals[98]) & locals[3] ^ (locals[98] ^ src[6]) & locals[8] ^ locals[98];
locals[3] = (locals[64] ^ locals[49]) & locals[30] ^ locals[49];
locals[42] = ~(((~(locals[94] & ~locals[4]) ^ locals[4]) & src[10] ^ locals[94]) & locals[90]) ^ src[10];
locals[56] = ((locals[3] ^ 0xc6d87455) & locals[35] ^ (locals[3] ^ 0x39278baa) & locals[68] ^ locals[30] ^ 0xe26514ae) &
            locals[41] ^ ((locals[68] ^ 0x1d9aeb51) & locals[49] ^ (locals[68] ^ 0xe26514ae) & locals[64] ^ 0xc6d87455) &
            locals[30] ^ (locals[49] ^ 0xfb679fae) & 0x1d9aeb51 ^ (locals[49] ^ 0x39278baa) & locals[68];
locals[12] = ((locals[20] ^ locals[12] ^ locals[48]) & locals[70] ^ locals[37] ^ locals[12]) & locals[36] ^
                 (locals[37] ^ locals[12]) & locals[70] ^ locals[78] ^ locals[12];
locals[3] = ~locals[45];
locals[48] = (~((locals[59] ^ locals[56]) & locals[76]) ^ locals[59] & locals[56]) & src[0x19];
locals[73] = ((locals[108] ^ locals[35] ^ locals[91]) & locals[45] ^ (locals[3] ^ locals[35]) & locals[41] ^ locals[35] ^ locals[91]) &
            locals[68] ^ (~(locals[41] & locals[35]) ^ locals[108]) & locals[45] ^ locals[91];
locals[37] = locals[59] ^ locals[48];
locals[20] = ~locals[48] ^ locals[59];
locals[48] = locals[29] & locals[20];
locals[36] = ~locals[59] ^ locals[29];
locals[4] = locals[59] & locals[29];
locals[8] = (~((locals[36] & locals[56] ^ locals[4]) & locals[76]) ^ ~(locals[29] & locals[56]) & locals[59] ^ locals[29]) &
                src[0x19] ^
                (((locals[29] ^ locals[37]) & locals[43] ^ locals[48]) & locals[31] ^ locals[43] & locals[48]) & src[0xb] ^ locals[59]
                ^ locals[29];
locals[48] = src[0x1b];
locals[70] = ~(((~(locals[32] & locals[25]) ^ locals[1]) & locals[54] ^ locals[32] ^ locals[1]) & locals[48]) ^ ~locals[32] & locals[1];
locals[25] = (~locals[48] & locals[1] ^ locals[48]) & locals[32] ^ locals[48] & locals[25];
locals[54] = ~locals[102];
locals[14] = ~(((~locals[14] ^ locals[57]) & locals[13] & locals[104] ^ (locals[72] ^ locals[13] & locals[104]) & locals[53]) &
                   src[0x16]) ^ locals[53] ^ locals[57];
locals[48] = ((locals[18] ^ locals[102] ^ locals[88]) & locals[14] ^ (locals[102] ^ locals[14]) & locals[38] ^ locals[18] ^ locals[102]) &
            locals[19] ^ (~(locals[54] & locals[38]) ^ locals[88]) & locals[14] ^ locals[88];
locals[94] = ((locals[49] & 0xe26514ae ^ locals[27] ^ 0x9daf5c9c) & locals[64] ^ locals[27] & 0x1d9aeb51 ^ locals[75] ^
                  0xffef5cbe) & locals[30] ^ ((locals[87] ^ 0x6250a363) & locals[49] ^ 0xe26514ae) & locals[64] ^
                 (locals[87] ^ 0xffef5cbe) & 0x1d9aeb51;
locals[34] = locals[34] ^ locals[47];
locals[90] = (~((~locals[18] ^ locals[102] ^ locals[88]) & locals[14]) ^ (locals[54] ^ locals[14]) & locals[38] ^ locals[18] ^ locals[88])
            & locals[19] ^ (~(locals[54] & locals[14]) ^ locals[102]) & locals[38] ^ (locals[18] ^ locals[88]) & locals[14] ^ locals[18];
locals[1] = locals[105] ^ locals[28];
locals[87] = (~(locals[9] & locals[91]) ^ locals[108] & locals[9] ^ locals[27] ^ locals[33]) & locals[106] ^
                 (~(~locals[108] & locals[45]) ^ locals[33]) & locals[91] ^ (locals[45] ^ locals[33]) & locals[108] ^ locals[45] ^ locals[27]
                 ^ locals[33];
locals[64] = (~(locals[1] & locals[18]) ^ locals[105] ^ locals[28]) & locals[14] ^ locals[1] & (locals[18] ^ locals[14]) & locals[88] ^
                 locals[28];
locals[78] = ~(~locals[99] & locals[7]) & 0x5da724ba ^ (locals[99] & 0x5da724ba ^ 0xa258db45) & locals[12];
locals[83] = ~((~((~((~(locals[26] & locals[83]) ^ locals[2] ^ locals[96]) & locals[103]) ^
                       (~locals[23] ^ locals[2] ^ locals[96]) & locals[26] ^ locals[2] ^ locals[96]) & locals[62]) ^
                    (~(locals[26] & locals[107]) ^ locals[103]) & locals[96] ^ locals[103]) & src[0x10]) ^
                 locals[26] & locals[103] & locals[80];
locals[26] = ~locals[84];
locals[72] = ~(((locals[59] ^ locals[83] ^ locals[56] ^ locals[79]) & locals[84] ^ locals[83]) & locals[76]) ^ locals[26] & locals[83] ^
                 locals[84] ^ locals[59];
locals[75] = (~locals[106] & locals[33] ^ locals[45] & ~locals[91]) & locals[27] ^
                 ~(((locals[3] ^ locals[27]) & locals[91] ^ locals[15] ^ locals[45] ^ locals[27] ^ locals[33]) & locals[108]) ^ locals[91];
locals[33] = ~locals[59] & locals[83];
locals[89] = ((locals[76] ^ locals[83] ^ locals[79]) & locals[59] ^ locals[83]) & locals[84] ^
                 ~((locals[26] ^ locals[59]) & locals[56]) & locals[76] ^ locals[59] ^ locals[33];
locals[49] = (~locals[77] & locals[61] & 0xa258db45 ^ 0x5da724ba) & locals[97] ^ ~locals[17] & locals[61];
locals[27] = ~((~(locals[12] & 0xa258db45) & locals[99] ^ 0xa258db45) & locals[7]) ^ locals[12];
locals[7] = ~((~(locals[7] & 0xa258db45) & locals[99] ^ 0x5da724ba) & locals[12]) ^ locals[99] & 0x5da724ba ^ locals[7];
locals[47] = (locals[94] ^ locals[50]) & locals[22];
locals[32] = ~locals[47] ^ locals[94];
locals[92] = src[7] & locals[32];
locals[47] = ~(locals[105] & locals[92]) ^ locals[94] ^ locals[47];
locals[12] = (((locals[1] & locals[22] ^ locals[105] ^ locals[28]) & locals[94] ^ locals[1] & locals[50] & locals[22] ^ locals[105] ^
                   locals[28]) & locals[82] & src[7] ^ locals[47] & locals[28]) & src[1] ^ locals[28] ^ src[7];
locals[1] = ~(((locals[66] ^ src[4]) & locals[58] ^ locals[66] ^ src[4]) & locals[44] & src[0xd]) ^ locals[66]
            ^ src[4];
locals[106] = src[0xc];
locals[77] = (~(~locals[49] & locals[106]) & locals[24] ^ locals[106]) & locals[21] ^ locals[24];
locals[15] = (locals[24] & ~locals[106] ^ locals[106]) & locals[21] ^ locals[106];
locals[17] = ((locals[80] ^ locals[95]) & (locals[84] ^ locals[83]) ^ locals[80] ^ locals[95]) & locals[103] ^
                 (locals[84] ^ locals[95] ^ locals[79]) & locals[83] ^ ~(locals[95] & (locals[26] ^ locals[83])) & locals[80] ^
                 (locals[95] ^ locals[79]) & locals[84] ^ locals[95];
locals[91] = ~(((locals[45] ^ locals[35]) & locals[68] ^ locals[3] & locals[35]) & locals[41]) ^
                 ~((~locals[108] ^ locals[35] ^ locals[91]) & locals[68]) & locals[45] ^ locals[91];
locals[33] = (~(locals[84] & (~locals[83] ^ locals[79])) ^ locals[59] & locals[56] ^ locals[83]) & locals[76] ^
                 (locals[59] & (~locals[83] ^ locals[79]) ^ locals[83] ^ locals[79]) & locals[84] ^ locals[33];
locals[3] = (locals[75] ^ locals[74]) & locals[87] ^ locals[75] ^ 0xecb2d69e;
locals[37] = locals[29] & locals[37];
locals[20] = ~((((locals[29] ^ locals[20]) & locals[43] ^ locals[37]) & locals[31] ^ locals[43] & locals[37]) & src[0xb]) ^
                 locals[59];
locals[30] = locals[20] ^ locals[29];
locals[32] = locals[32] & src[1];
locals[9] = ~(((locals[105] ^ locals[32]) & locals[28] ^ ~locals[32] & locals[105]) & locals[82] & src[7]) ^
                (~(locals[47] & src[1]) ^ src[7]) & locals[28] ^ locals[32];
locals[47] = ((locals[27] ^ ~locals[7]) & locals[78] ^ locals[7] ^ locals[27]) & src[0xf] ^ locals[27] & ~locals[7];
locals[61] = ((locals[18] ^ locals[14]) & locals[88] ^ locals[18] & locals[14] ^ locals[82]) & (locals[28] ^ ~locals[105]) ^
                 locals[105] & ~locals[28] ^ locals[14];
locals[23] = ~((~((locals[102] ^ locals[38]) & locals[14]) ^ (locals[102] ^ locals[38]) & locals[88]) & locals[19]) ^
                 ((locals[14] ^ locals[88]) & locals[102] ^ locals[14] ^ locals[88]) & locals[38] ^ ~(~locals[14] & locals[18]) & locals[88];
locals[35] = ((locals[74] ^ 0xecb2d69e) & locals[75] ^ locals[74] & 0xecb2d69e ^ 0x134d2961) & locals[87] ^
                 ~(locals[74] & 0x134d2961) & locals[75];
locals[21] = ~((~(~locals[24] & locals[21]) ^ locals[24]) & locals[49] & locals[106]) ^ (locals[21] ^ ~locals[106]) & locals[24] ^
                 locals[21];
locals[37] = ~(((locals[91] ^ 0x134d2961) & locals[51] ^ ~locals[91] & 0xecb2d69e) & locals[73]) ^ locals[91] & 0xecb2d69e;
locals[88] = (~locals[28] & locals[14] ^ locals[18] & (locals[28] ^ locals[14])) & locals[88] ^
                 ((~locals[18] ^ locals[82]) & locals[28] ^ locals[18] ^ locals[82]) & locals[14] ^
                 ~(locals[82] & (locals[28] ^ locals[14])) & locals[105];
locals[14] = (locals[73] & 0x134d2961 ^ 0xecb2d69e) & locals[51] ^ ~locals[73] & locals[91] & 0x134d2961 ^ locals[73] ^
                 0xecb2d69e;
locals[87] = (locals[75] & locals[74] ^ 0xecb2d69e) & locals[87] ^ locals[75] ^ locals[74] & 0x134d2961 ^ 0xecb2d69e;
locals[97] = ((~locals[67] ^ locals[60]) & src[0x15] ^ locals[67] ^ locals[60]) & locals[6] ^
                 (locals[67] ^ locals[60]) & src[0x15];
locals[41] = ~(((~locals[61] ^ locals[25] ^ locals[70]) & locals[88] ^ locals[61] ^ locals[25] ^ locals[70]) & locals[69]) ^
                 (locals[88] ^ locals[69]) & locals[61] & locals[64] ^ locals[25];
locals[49] = src[0x12];
locals[68] = (~((~locals[3] & locals[35] ^ locals[3]) & locals[49]) ^ locals[35]) & locals[87] ^ locals[35] & locals[49];
locals[5] = ~((((src[4] ^ src[0xd]) & locals[66] ^ ~src[4] & src[0xd] ^ src[4]) &
                    locals[58] ^ (locals[5] ^ locals[66]) & src[4]) & locals[44]) ^ (locals[5] ^ src[4]) & locals[66] ^
                src[0xd];
locals[106] = (~((~locals[38] ^ locals[5]) & locals[1]) ^ locals[38] ^ locals[5]) & locals[40] ^
                  ((locals[54] ^ locals[19] ^ locals[1]) & locals[38] ^ locals[102]) & locals[5] ^ locals[54] & locals[38] ^ locals[102] ^
                  locals[1];
locals[24] = ~(((locals[102] ^ locals[19]) & locals[38] ^ (locals[40] ^ locals[38]) & locals[1] ^ locals[40] ^ locals[102]) & locals[5]) ^
                 (~(~locals[40] & locals[1]) ^ locals[40] ^ locals[19]) & locals[38] ^ locals[1];
locals[44] = (~(locals[3] & locals[49]) ^ locals[87]) & locals[35] ^ (locals[87] ^ locals[3]) & locals[49] ^ locals[87];
locals[74] = ~locals[29];
locals[60] = ~((~((~(~locals[6] & locals[60]) ^ locals[6]) & src[0x15]) ^ locals[6]) & locals[67]) ^
                 (src[0x15] ^ locals[60]) & locals[6] ^ locals[60];
locals[54] = (((locals[59] ^ locals[29]) & locals[56] ^ locals[59] & locals[74]) & locals[76] ^ ~(locals[74] & locals[56]) & locals[59] ^
                  locals[29]) & src[0x19] ^
                 ((locals[36] & locals[43] ^ locals[4]) & locals[31] ^ locals[4] & locals[43]) & src[0xb];
locals[45] = (~(~locals[27] & locals[7]) ^ locals[27]) & locals[78] & src[0xf] ^ locals[7] ^ locals[27];
locals[6] = ~((~((locals[40] ^ locals[102] ^ locals[19] ^ locals[5]) & locals[38]) ^ locals[102]) & locals[1]) ^
                (locals[40] ^ locals[19] ^ locals[5]) & locals[38] ^ locals[5];
locals[4] = (locals[54] ^ locals[30]) & (locals[31] ^ locals[29]);
locals[56] = (~(locals[54] & (locals[31] ^ locals[29])) ^ locals[31] ^ locals[29]) & locals[30] ^ locals[4] & locals[8] ^ locals[29];
locals[58] = ~((~((locals[84] ^ locals[79]) & locals[83]) ^ (locals[26] ^ locals[95]) & locals[79] ^
                    locals[103] & (locals[46] ^ locals[79])) & locals[80]) ^
                 (~locals[103] & locals[95] ^ locals[26] & locals[83] ^ locals[84]) & locals[79] ^ locals[84] ^ locals[83];
locals[59] = ~locals[88] ^ locals[64];
  }
}
