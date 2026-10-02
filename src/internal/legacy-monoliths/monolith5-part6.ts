// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[25] = ~locals[36] & locals[119];
locals[52] = (~((~((~(locals[14] & locals[36]) ^ locals[32] ^ locals[119]) & locals[82]) ^ (~locals[25] ^ locals[36]) & locals[32] ^
                  locals[36]) & locals[48]) ^ locals[36] ^ locals[119]) & locals[56] ^ locals[25] ^ locals[36];
locals[73] = ~locals[29];
locals[25] = (~(locals[73] & locals[55]) ^ locals[29]) & locals[32];
locals[22] = (~((~(locals[14] & locals[29]) ^ locals[32] ^ locals[119]) & locals[55]) ^ locals[14] & locals[29] ^ locals[32] ^ locals[119]
               ) & locals[82] ^ (locals[25] ^ locals[29] ^ locals[55]) & locals[119] ^ locals[25] ^ locals[55];
locals[72] = locals[32] ^ locals[119];
locals[25] = ((locals[32] ^ 0xffffffe9) & locals[119] ^ locals[99] & 0xffffffe9) & locals[82] ^
               ~((~((~locals[32] & locals[119] ^ locals[99]) & locals[82]) ^ locals[72]) & 0x7fffffe9) & 0xffffffe9;
locals[53] = ((locals[32] & 0x80000000 ^ 0x16) & locals[119] ^ locals[99] & 0x16) & locals[82] ^
               (locals[32] ^ 0x7fffffe9) & locals[119] ^ locals[99] & 0x16;
locals[21] = ~locals[119];
locals[54] = (~((locals[21] & locals[3] ^ locals[119]) & locals[17]) ^ ~locals[3] & locals[119]) & locals[32] ^
               (~((~(locals[14] & locals[3]) ^ locals[32] ^ locals[119]) & locals[17]) ^ locals[14] & locals[3] ^ locals[32] ^ locals[119])
               & locals[82] ^ locals[17];
locals[115] = locals[32] ^ ~locals[55];
locals[15] = locals[29] & locals[115];
locals[28] = locals[14] & locals[82];
locals[15] = ~(((~((~((locals[73] ^ locals[32]) & locals[119]) ^ locals[99] & locals[29] ^ locals[32]) & locals[82]) ^
                   (~(locals[73] & locals[119]) ^ locals[29]) & locals[32] ^ locals[29] ^ locals[119]) & locals[55] ^
                 ~(locals[32] & locals[82]) & locals[29] & locals[119]) & locals[94]) ^
               (~((~(~(locals[55] & locals[32]) & locals[29]) ^ locals[32]) & locals[119]) ^ locals[99] & locals[29] ^ locals[32]) &
               locals[82] ^ (locals[55] ^ locals[32] ^ locals[15]) & locals[119] ^ locals[32] ^ locals[15];
locals[59] = locals[21] & locals[32];
locals[63] = locals[59] ^ ~locals[28];
locals[16] = (((~((locals[32] ^ locals[33]) & locals[119]) ^ locals[32] ^ locals[99] & locals[48]) & locals[82] ^
                 (~(locals[119] & locals[33]) ^ locals[48]) & locals[32] ^ locals[48] ^ locals[119]) & locals[36] ^ locals[48] & locals[63]
               ^ locals[119]) & locals[56] ^
               ((~(~locals[36] & locals[32] & locals[82]) ^ locals[36]) & locals[48] ^ locals[36]) & locals[119] ^ locals[36];
locals[33] = locals[99] & locals[119];
locals[73] = locals[99] & locals[55];
locals[55] = ((~((~(locals[119] & locals[115]) ^ locals[32] ^ locals[73]) & locals[94]) ^ locals[55] & (~locals[33] ^ locals[32]) ^
                 locals[32] ^ locals[119]) & locals[82] ^
                ((~(locals[94] & ~locals[55]) ^ locals[55]) & locals[32] ^ locals[94] ^ locals[55]) & locals[119] ^
                (~locals[73] ^ locals[32]) & locals[94] ^ locals[32] ^ locals[73]) & locals[29] ^
               (~(~(locals[94] & locals[55]) & locals[32] & locals[82]) ^ locals[94] & locals[55]) & locals[119] ^ locals[55];
locals[73] = locals[99] & locals[20];
locals[29] = locals[99] & locals[82];
locals[57] = locals[82] & (~locals[33] ^ locals[32]);
locals[115] = (~(locals[82] & 0x16) & locals[32] & 0x80000016 ^ locals[82] ^ 0x7fffffff) & locals[119] ^ locals[32] ^
                locals[29];
locals[81] = ~((((~((locals[30] ^ locals[32]) & locals[119]) ^ locals[32] ^ locals[73]) & locals[82] ^ locals[20] & ~locals[59] ^
                  locals[32]) & locals[3] ^ ((locals[20] ^ locals[30] & locals[82]) & locals[32] ^ locals[82]) & locals[119] ^ locals[29]) &
                locals[17]) ^
               (~((~((~locals[73] ^ locals[32]) & locals[119]) ^ locals[32] ^ locals[73]) & locals[82]) ^ locals[73]) & locals[3] ^
               locals[32] ^ locals[57];
locals[73] = (locals[60] ^ locals[11]) & locals[53];
locals[87] = ~locals[53];
locals[47] = ~locals[73] ^ locals[113] ^ locals[60];
locals[88] = ~(locals[60] & locals[87]) ^ locals[53];
locals[50] = ~(((locals[115] & locals[47] ^ locals[113] ^ locals[60] ^ locals[73]) & locals[66] ^
                  (~(locals[113] & locals[88]) ^ locals[53]) & locals[115] ^ (locals[53] ^ locals[60] & locals[87]) & locals[113] ^
                 locals[53]) & locals[25]) ^ (locals[66] ^ locals[11]) & locals[53] ^ locals[113] ^ locals[66];
locals[42] = ~locals[9];
locals[96] = locals[72] & locals[91] & (locals[74] ^ locals[42]) ^ locals[9] ^ locals[32];
locals[123] = (~locals[91] ^ locals[119]) & locals[32];
locals[123] = ~((~(locals[119] & (locals[32] ^ locals[42])) ^ locals[32] ^ locals[99] & locals[9]) & locals[82]) ^
                (locals[91] ^ locals[119] ^ locals[123]) & locals[9] ^ ~(locals[74] & (locals[32] ^ locals[42])) & locals[91] ^ locals[123];
locals[10] = (~((locals[14] & locals[46] ^ locals[32] ^ locals[119]) & locals[80]) ^ locals[72] & locals[46] ^ locals[32] ^ locals[119]) &
               locals[82] ^ (~((~locals[70] ^ locals[46]) & locals[119]) ^ locals[70] ^ locals[46]) & locals[32] ^ locals[80];
locals[94] = (~locals[115] ^ locals[25]) & locals[53];
locals[70] = locals[115] ^ ~locals[94];
locals[75] = ((locals[65] & locals[70] ^ locals[115] ^ locals[94]) & locals[69] ^ locals[65] & (locals[115] ^ locals[94])) & locals[7] ^
               (locals[69] ^ locals[115] ^ ~locals[94]) & locals[65] ^ locals[69];
locals[11] = ~locals[82];
locals[3] = ((~(locals[3] & locals[63]) ^ locals[32] ^ locals[57]) & locals[20] ^
              (~(locals[3] & locals[11]) ^ locals[82]) & locals[32] & locals[119]) & locals[17] ^
              ~((~((~(locals[30] & locals[82]) ^ locals[20]) & locals[3]) ^ locals[82]) & locals[119]) & locals[32] ^ locals[3];
locals[30] = (~locals[13] ^ locals[122]) & locals[84];
locals[73] = locals[13] & ~locals[122];
locals[18] = (~locals[30] ^ locals[73] ^ locals[122]) & locals[32] ^ (locals[73] ^ locals[30] ^ locals[122]) & locals[119] ^ locals[13];
locals[20] = (locals[60] & locals[70] ^ locals[53] ^ locals[25]) & (locals[113] ^ locals[66]) ^ locals[53] ^ locals[25];
locals[12] = (~((~((~(locals[99] & locals[35]) ^ locals[32]) & locals[119]) ^ locals[32] ^ locals[99] & locals[35]) & locals[82]) ^
               locals[35] & locals[32]) & locals[85] ^
               (~((~(locals[61] & locals[82]) ^ locals[97]) & locals[32]) & locals[35] ^ locals[32]) & locals[119] ^ locals[35] ^ locals[32];
locals[1] = ~((~((~(locals[115] & locals[19]) ^ locals[38]) & locals[90]) & locals[77] ^ ~(locals[53] & locals[2]) & locals[115]) &
               locals[25]) ^
              ((~((~(locals[38] & locals[87]) ^ locals[53]) & locals[115]) ^ locals[38]) & locals[90] ^ locals[115]) & locals[77] ^
              locals[115];
locals[73] = (~((locals[51] ^ locals[32] ^ locals[119]) & locals[82]) ^ locals[71] & locals[51] ^ locals[59]) & locals[44] ^
               (locals[106] & locals[51] ^ locals[33]) & locals[82] ^ locals[106];
locals[2] = ~(locals[69] & (locals[115] ^ locals[94])) & locals[65] ^ locals[7] & (locals[69] ^ locals[65]);
locals[78] = locals[25] ^ locals[87];
locals[19] = (~(locals[72] & locals[82]) ^ locals[51] ^ locals[59]) & locals[106] ^
               (locals[51] ^ locals[72] & locals[82] ^ locals[59]) & locals[44] ^ locals[82];
locals[76] = locals[53] ^ locals[68] & locals[78];
locals[89] = ~locals[25];
locals[4] = locals[68] & locals[89];
locals[5] = ~(((~((~(locals[14] & locals[85]) ^ locals[32] ^ locals[119]) & locals[97]) ^ locals[32] ^ locals[119]) & locals[82] ^
                 ((locals[61] & locals[119] ^ locals[97]) & locals[32] ^ locals[119] ^ locals[97]) & locals[85] ^ locals[14] & locals[97] ^
                 locals[32] ^ locals[119]) & locals[35]) ^ (locals[32] ^ locals[119] ^ ~locals[28]) & locals[85] ^ locals[32];
locals[30] = (~(locals[93] & locals[119]) ^ locals[46]) & locals[32];
locals[30] = ((~((~((locals[32] ^ locals[46]) & locals[119]) ^ locals[99] & locals[46] ^ locals[32]) & locals[82]) ^ locals[30] ^
                locals[46]) & locals[24] ^ locals[82] ^ locals[46]) & locals[80] ^
               (((locals[99] & locals[24] ^ locals[32]) & locals[46] ^ locals[32]) & locals[119] ^ locals[93] & locals[32]) & locals[82] ^
               locals[30] ^ locals[46];
locals[6] = (~(((locals[90] & locals[78] ^ locals[53]) & locals[77] ^ locals[53] & locals[64]) & locals[38]) ^
               (locals[78] & locals[77] ^ locals[53]) & locals[90] ^ locals[25] ^ locals[77]) & locals[115] ^
              (~((~(locals[89] & locals[38]) ^ locals[25]) & locals[90]) ^ locals[25]) & locals[77] ^ locals[25];
locals[17] = locals[73] >>> 0x12;
locals[61] = locals[19] >>> 0x12 & ~(locals[95] >>> 0x12) ^ locals[17] ^ 0xffffc000;
locals[64] = ~locals[92];
locals[71] = ((locals[53] ^ locals[25]) & (locals[92] ^ locals[127]) ^ locals[53] ^ locals[25]) & locals[83] ^
               (locals[64] ^ locals[25]) & locals[127] ^ (locals[92] ^ locals[25]) & locals[53] ^
               (locals[92] ^ locals[127]) & locals[115] & locals[78] ^ locals[25];
locals[72] = (~(locals[19] >>> 0x12) & locals[17] ^ ~(locals[95] >>> 0x12)) & 0x3fff;
locals[57] = (locals[127] ^ locals[64]) & locals[83];
locals[39] = (locals[92] ^ locals[57] ^ locals[53]) & locals[25] ^ (~locals[57] ^ locals[92]) & locals[53] ^ locals[92] ^ locals[127];
locals[57] = locals[19] << 10;
locals[40] = locals[73] << 10 & ~(locals[95] << 10) ^ locals[57] ^ 0x3ff;
locals[35] = (~(((~(locals[14] & locals[97]) ^ locals[32] ^ locals[119]) & locals[82] ^ locals[97] & ~locals[59] ^ locals[32] ^
                  locals[119]) & locals[35]) ^ locals[32] ^ locals[33]) & locals[85] ^
               (~((locals[99] & locals[97] ^ locals[32]) & locals[35]) ^ locals[32]) & locals[119];
locals[14] = ~((~((locals[51] ^ locals[35] ^ locals[12]) & locals[106]) ^ (locals[106] ^ locals[35] ^ locals[12]) & locals[5] ^ locals[35]
                 ^ locals[12]) & locals[44]) ^ (locals[5] ^ ~locals[35] ^ locals[12]) & locals[106] & locals[51] ^ locals[12];
locals[79] = ~((~((~locals[35] ^ locals[12]) & locals[5]) ^ (~locals[51] ^ locals[12]) & locals[106] ^ locals[12]) & locals[44]) ^
               (locals[35] & locals[5] ^ locals[106] & locals[51]) & locals[12] ^ locals[35] ^ locals[5];
locals[97] = locals[25] & locals[87];
locals[41] = ~locals[62];
locals[116] = ~(((locals[62] ^ locals[53] ^ locals[25]) & locals[124] ^ locals[62] & (locals[53] ^ locals[25]) ^ locals[53] & locals[25])
                 & locals[37]) ^
                (~((locals[37] ^ locals[41] ^ locals[25]) & locals[53]) ^ locals[62] ^ locals[37] ^ locals[25]) & locals[115] ^
                (~locals[97] ^ locals[53]) & locals[62] ^ locals[97];
locals[106] = (locals[51] ^ locals[44]) & locals[106];
locals[44] = (~locals[12] & locals[35] ^ ~locals[106]) & locals[5] ^ (locals[106] ^ locals[12]) & locals[35] ^ locals[12] ^ locals[44];
locals[106] = locals[32] & locals[49];
locals[35] = (~locals[106] ^ locals[43] ^ locals[27]) & locals[34];
locals[51] = ((~(locals[43] & locals[11]) ^ locals[32]) & locals[27] ^ (locals[32] ^ locals[82]) & locals[43] ^ ~locals[35] ^ locals[32])
               & locals[119] ^ (locals[35] ^ locals[106] ^ locals[43] ^ locals[27]) & locals[82] ^ locals[35] ^ locals[106] ^ locals[27];
locals[106] = ((locals[62] ^ locals[124] ^ locals[115] ^ locals[25]) & locals[53] ^ locals[62] ^ locals[124] ^ locals[115] ^ locals[25]) &
                locals[37] ^ locals[62] ^ locals[25];
locals[12] = (locals[21] ^ locals[122]) & locals[32];
locals[85] = (~((locals[99] ^ locals[122]) & locals[13]) ^ locals[99] & locals[122] ^ locals[32]) & locals[84] ^
               (~((locals[32] ^ ~locals[13]) & locals[119]) ^ locals[99] & locals[13] ^ locals[32]) & locals[82] ^
               ((locals[119] ^ locals[122]) & locals[32] ^ locals[119] ^ locals[122]) & locals[13] ^ locals[12] ^ locals[122];
locals[35] = (locals[93] ^ locals[24]) & locals[119];
locals[59] = ((~((locals[93] ^ locals[24]) & locals[32]) ^ locals[35] ^ locals[46] ^ locals[24]) & locals[82] ^
                (~locals[35] ^ locals[46] ^ locals[24]) & locals[32] ^ locals[46] ^ locals[24]) & locals[80] ^
               locals[46] & locals[24] & locals[63] ^ locals[82];
locals[65] = (~((locals[7] & locals[70] ^ locals[115] ^ locals[94]) & locals[65]) ^ locals[7]) & locals[69] ^ locals[7] & ~locals[65] ^
               locals[65];
locals[113] = (~((~(locals[25] & locals[47]) ^ locals[113] & locals[87] ^ locals[53]) & locals[66]) ^
                 (~(locals[25] & locals[88]) ^ locals[53]) & locals[113] ^ locals[97] ^ locals[53]) & locals[115] ^
                ~((locals[53] & (locals[113] ^ locals[66]) ^ locals[113] ^ locals[66]) & locals[60]) & locals[25] ^
                locals[113] & locals[78] & locals[66] ^ locals[53];
locals[24] = locals[92] ^ ~locals[83];
locals[88] = (~(locals[92] & locals[78]) ^ locals[127] & locals[78] ^ locals[53] ^ locals[25]) & locals[115] ^
               (locals[24] ^ locals[53]) & locals[127] ^ (~locals[83] ^ locals[53]) & locals[92] ^ locals[83] ^ locals[25];
locals[63] = (~((locals[91] ^ locals[32]) & locals[9]) ^ locals[91] ^ locals[32]) & locals[119] ^
               ((locals[9] ^ locals[32]) & locals[119] ^ locals[99] & locals[9]) & locals[82] ^
               (locals[9] ^ locals[119]) & locals[91] & locals[74] ^ locals[32];
locals[17] = ~((locals[19] & locals[95]) >>> 0x12) ^ locals[17];
locals[70] = ~((~(((locals[21] ^ locals[82]) & locals[32] ^ locals[119] ^ locals[82]) & locals[43]) ^ locals[21] & locals[82] ^
                 locals[119]) & locals[27]) ^ (~(locals[82] & locals[49]) ^ locals[43] ^ locals[27]) & locals[119] & locals[34] ^
               (locals[32] ^ locals[33] ^ locals[28]) & locals[43] ^ locals[82];
locals[93] = (locals[119] & locals[11] ^ ~locals[122] & locals[84] ^ locals[122]) & locals[32] ^
               ((locals[32] ^ locals[122]) & locals[84] ^ locals[12] ^ locals[28]) & locals[13] ^ locals[119];
locals[69] = ((~((~(locals[68] & locals[78]) ^ locals[25]) & locals[105]) ^ locals[8] & locals[53]) & locals[67] ^
                locals[8] & locals[105] & locals[53] ^ locals[68]) & locals[115] ^
               ((locals[25] ^ locals[4]) & locals[67] ^ locals[68]) & locals[105] ^ locals[68] ^ locals[67];
locals[90] = ~(((~((~(locals[53] & locals[45]) ^ locals[90] ^ locals[77]) & locals[25]) ^ locals[90] ^ locals[77]) & locals[38] ^
                  locals[90] & ~locals[97] ^ locals[25] ^ locals[77]) & locals[115]) ^
               (~(locals[25] & locals[45]) ^ locals[90] ^ locals[77]) & locals[38] ^ locals[25] & locals[45] ^ locals[90];
locals[80] = (locals[71] & locals[88]) >>> 10;
locals[49] = locals[18] << 0xe;
locals[35] = locals[85] << 0xe;
locals[11] = ~((locals[93] & locals[85]) << 0xe) & locals[49] ^ locals[35];
locals[28] = (locals[13] ^ locals[122]) & locals[84];
locals[19] = ~locals[59] & locals[30] ^ ~locals[28];
locals[7] = ~((locals[19] ^ locals[122]) & locals[10]) ^ (locals[28] ^ locals[122]) & locals[59] ^ locals[13];
locals[77] = (locals[88] ^ locals[71]) & locals[39];
  }
}
