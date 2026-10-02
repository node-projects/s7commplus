// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[70] = ~(locals[56] >>> 1) & locals[95] >>> 1 ^ locals[94] ^ 0x80000000;
locals[3] = (~(locals[95] >>> 1) & locals[94] ^ ~(locals[56] >>> 1)) & 0x7fffffff;
locals[20] = ~((~(locals[21] & (~locals[3] ^ locals[59])) ^ locals[3] ^ locals[59]) & locals[23]) ^
               ~(locals[57] & (~locals[3] ^ locals[59])) & locals[21] ^ locals[70];
locals[96] = (~locals[28] ^ locals[33]) & locals[22];
locals[56] = ~((locals[82] & locals[36] ^ locals[114] & ~locals[72]) & locals[123]) ^
               (~((~locals[63] ^ locals[82]) & locals[114]) ^ locals[63] ^ locals[82]) & locals[72] ^
               (locals[63] & locals[36] ^ locals[72] ^ locals[114]) & locals[26];
locals[94] = (~locals[96] ^ locals[29]) & locals[61] ^ locals[122] ^ locals[28];
locals[114] = ~locals[43];
locals[49] = locals[27] ^ locals[114];
locals[123] = ~((~((locals[93] ^ ~locals[106]) & locals[30]) ^ (locals[25] ^ locals[93]) & locals[119] ^ locals[106] ^ locals[25] ^
                  locals[12]) & locals[71]) ^ (~locals[25] & locals[119] ^ locals[106] & locals[30]) & locals[93] ^ locals[119] ^ locals[30];
locals[26] = ~locals[27];
locals[74] = (~((~(locals[36] & locals[26]) ^ locals[27]) & locals[48]) & locals[43] ^
                ~((~(locals[48] & locals[49]) ^ locals[27] & locals[114]) & locals[56] & locals[36]) ^ locals[27]) & locals[34] ^
               (((~(locals[48] & locals[114]) ^ locals[43]) & locals[27] ^ locals[48]) & locals[56] ^ locals[48]) & locals[36] ^ locals[48]
               ^ locals[27] & locals[114];
locals[29] = (~(locals[22] & locals[33]) ^ locals[61]) & locals[28] ^ ~((locals[17] ^ locals[29] ^ locals[96]) & locals[122]) ^ locals[61]
               ^ locals[29];
locals[17] = (~((locals[59] ^ locals[57] ^ locals[23]) & locals[21]) ^ (locals[59] ^ locals[21]) & locals[3] ^ locals[59] ^ locals[23]) &
               locals[70] ^ (~(~locals[59] & locals[3]) ^ locals[57]) & locals[21] ^ locals[3] ^ locals[59];
locals[33] = ~locals[48];
locals[91] = ~((~((locals[34] ^ locals[114]) & locals[48]) ^ locals[43] ^ locals[34] & locals[114]) & locals[27]) ^
               (locals[33] ^ locals[34]) & locals[56] & locals[36] ^ (locals[36] ^ locals[43]) & locals[48] & locals[34];
locals[22] = locals[73] ^ ~locals[115];
locals[72] = ~(~((~((~(locals[4] & locals[22]) ^ locals[115] ^ locals[73]) & locals[58]) ^ locals[4] & ~locals[115] ^ locals[115]) &
                  locals[31]) & locals[18]) ^ locals[31];
locals[93] = ~(((locals[71] ^ locals[106] ^ locals[25]) & locals[93] ^ locals[106] ^ locals[25] ^ locals[71] ^ locals[32]) & locals[119])
               ^ ((locals[93] ^ locals[81]) & locals[30] ^ locals[106] ^ locals[25] ^ locals[12]) & locals[71] ^ locals[93];
locals[9] = (((~((locals[43] ^ ~locals[56]) & locals[34]) ^ locals[43] & ~locals[56] ^ locals[56]) & locals[27] ^
               locals[56] & locals[34] & locals[114]) & locals[48] ^ ~(locals[43] & locals[26]) & locals[56] & locals[34]) & locals[36] ^
              ((~(locals[48] & locals[26]) ^ locals[27]) & locals[43] ^ locals[48]) & locals[34] ^ locals[48];
locals[122] = ~(locals[93] & 0xfffffff3) ^ locals[123] & 0xfffffff3;
locals[63] = ~((locals[93] & locals[1]) << 2 & ~(locals[123] << 2)) & 0xfffffffc;
locals[3] = ~(((locals[57] ^ locals[23] ^ ~locals[70]) & locals[21] ^ (locals[21] ^ ~locals[70]) & locals[3] ^ locals[70] ^ locals[23]) &
               locals[59]) ^
              ((locals[70] ^ locals[57] ^ locals[23]) & locals[3] ^ (locals[57] ^ locals[23]) & locals[70] ^ locals[57]) & locals[21] ^
              (locals[70] ^ locals[3]) & locals[23] ^ locals[3];
locals[106] = locals[94] & (locals[29] ^ locals[55]);
locals[70] = locals[29] & locals[55] ^ locals[106];
locals[13] = (~(locals[70] & locals[46]) & locals[80] ^ locals[46]) & locals[24] ^ locals[29] & locals[55] ^ locals[106] ^ locals[46];
locals[30] = ~locals[20];
locals[119] = locals[123] & ~locals[93] & 0xfffffff3;
locals[61] = ~locals[97];
locals[51] = ~((~(locals[17] & (locals[30] ^ locals[97])) ^ locals[30] & locals[97] ^ locals[20]) & locals[3]) ^
               (~((~locals[17] ^ locals[97]) & locals[35]) ^ locals[17] ^ locals[97]) & locals[85] ^
               ((locals[35] ^ locals[30]) & locals[97] ^ locals[35]) & locals[17] ^ locals[35] & locals[61];
locals[26] = ~(locals[35] & locals[30]) ^ locals[20];
locals[71] = (locals[93] ^ locals[1]) << 2;
locals[82] = ((locals[123] ^ ~locals[93]) & locals[1] ^ locals[123]) & 0xfffffff3 ^ 0xc;
locals[106] = (~(((~((locals[20] ^ ~locals[3]) & locals[35]) ^ locals[3] ^ locals[20]) & locals[97] ^
                   (~(~locals[35] & locals[3]) ^ locals[35]) & locals[20]) & locals[85]) ^
                (~(locals[3] & locals[61]) ^ locals[97]) & locals[20] & locals[35]) & locals[17] ^
                ~((~(locals[3] & locals[26]) ^ locals[35]) & locals[85]) & locals[97];
locals[21] = (locals[123] & locals[1]) << 2 & ~(locals[93] << 2);
locals[25] = locals[58] & locals[22];
locals[25] = ~(((~locals[25] ^ locals[115]) & locals[4] ^ (locals[4] ^ locals[115] ^ locals[25]) & locals[18]) & locals[31]) ^ locals[115]
               ^ locals[25];
locals[31] = ~(((~(locals[18] & locals[22]) ^ locals[115] ^ locals[73]) & locals[58] ^ ~locals[18] & locals[115]) & locals[4] & locals[31]
                ) ^ locals[18] ^ locals[31];
locals[57] = ~locals[21];
locals[28] = ((locals[21] ^ locals[119]) & locals[71] ^ locals[119] & locals[57]) & locals[63] ^
               (~((locals[82] ^ locals[57]) & locals[71]) ^ locals[21] ^ locals[82]) & locals[119] ^
               ~((locals[71] ^ locals[119]) & locals[82]) & locals[122] ^ locals[71];
locals[73] = locals[31] << 0x16;
locals[32] = ~locals[73];
locals[23] = locals[25] << 0x17;
locals[59] = locals[31] << 0x17;
locals[98] = ~(~locals[23] & locals[59]) & locals[72] << 0x17 ^ locals[59];
locals[58] = (~(locals[72] << 0x16 & locals[32]) & locals[25] << 0x16 ^ locals[32]) & 0xffc00000;
locals[22] = ((~locals[71] ^ locals[122]) & locals[82] ^ locals[71] ^ locals[122]) & locals[119] ^
               (~((locals[122] ^ locals[57]) & locals[71]) ^ locals[21] ^ locals[122] & locals[57]) & locals[63] ^
               ((locals[21] ^ locals[82]) & locals[122] ^ locals[21]) & locals[71] ^ locals[21] ^ locals[122] & locals[57];
locals[31] = (locals[31] ^ locals[25]) << 0x17;
locals[63] = (locals[71] ^ locals[57]) & locals[63];
locals[23] = ~((~locals[59] & locals[23] ^ locals[59]) & locals[72] << 0x17) ^ locals[23];
locals[115] = locals[30] & locals[85];
locals[59] = (~locals[115] ^ locals[20]) & locals[97];
locals[71] = (~locals[63] ^ locals[21] ^ locals[82] ^ locals[71] & locals[57]) & locals[122] ^
               (locals[21] ^ locals[82] ^ locals[71] & locals[57] ^ locals[63]) & locals[119] ^ locals[71];
locals[44] = ~((~(((~((locals[30] ^ locals[85]) & locals[97]) ^ locals[20] ^ locals[115]) & locals[35] ^
                     (locals[30] ^ locals[97]) & locals[85] ^ locals[20] ^ locals[97]) & locals[3]) ^
                  (~(locals[26] & locals[85]) ^ locals[20]) & locals[97] ^ locals[20]) & locals[17]) ^
               ((~locals[59] ^ locals[20] ^ locals[115]) & locals[35] ^ locals[59] ^ locals[115]) & locals[3] ^
               (locals[61] ^ locals[85]) & locals[35] ^ locals[85];
locals[122] = ~(locals[80] & locals[70] & locals[24]) & locals[46] ^ locals[24];
locals[57] = (locals[71] ^ locals[22]) & 0xffffff0f ^ ~(~locals[22] & locals[28] & 0xffffff0f);
locals[59] = (~locals[22] & locals[28] ^ locals[71]) & 0xffffff0f;
locals[26] = ~((locals[25] ^ locals[72]) << 0x16) & 0xffc00000;
locals[93] = ~locals[46];
locals[70] = locals[93] & locals[80];
locals[21] = (locals[29] ^ locals[55]) & locals[46];
locals[84] = ~((((locals[29] ^ locals[21] ^ locals[55]) & locals[80] ^ locals[29] ^ locals[21] ^ locals[55]) & locals[94] ^
                  locals[29] & (~locals[70] ^ locals[46]) & locals[55] ^ locals[70] ^ locals[46]) & locals[24]) ^ locals[46];
locals[21] = locals[71] & locals[22] ^ locals[28];
locals[63] = ~((locals[22] ^ locals[28]) << 4) & locals[71] << 4 ^ locals[22] << 4;
locals[115] = locals[21] << 4;
locals[18] = ~(locals[22] << 4) & locals[71] << 4 ^ locals[28] << 4;
locals[22] = (~locals[115] ^ locals[63]) & locals[18];
locals[86] = (locals[25] << 0x16 & locals[32] ^ locals[73]) & locals[72] << 0x16 ^ locals[73] ^ 0x3fffff;
locals[21] = locals[21] & 0xffffff0f;
locals[25] = ~locals[22];
locals[73] = locals[25] ^ locals[63];
locals[28] = (locals[22] ^ locals[63] ^ locals[57]) & locals[21] ^ (locals[73] ^ locals[57]) & locals[59] ^ locals[57];
locals[71] = ~((~locals[59] & locals[21] ^ locals[25] ^ locals[63]) & locals[57]) ^ (locals[73] ^ locals[59]) & locals[21] ^ locals[59];
locals[59] = (~((~locals[21] ^ locals[57]) & locals[115]) ^ locals[21] ^ locals[57]) & locals[18] ^
               (~((~locals[21] ^ locals[57]) & locals[18]) ^ locals[21] ^ locals[57]) & locals[63] ^
               ~(~locals[59] & locals[57]) & locals[21] ^ locals[59];
locals[25] = ((locals[71] ^ locals[28]) & locals[59] ^ locals[71]) & 0xffff00ff;
locals[73] = ~(locals[59] << 8);
locals[22] = locals[28] << 8 ^ locals[73];
locals[32] = locals[71] << 8;
locals[63] = ~(locals[59] & 0xffff00ff) ^ locals[71] & 0xffff00ff;
locals[115] = ~(locals[32] & locals[73]) & locals[28] << 8 ^ locals[32];
locals[32] = ~((locals[71] & locals[28]) << 8) & locals[59] << 8 ^ locals[32];
locals[73] = locals[59] & locals[71] & locals[28] & 0xffff00ff;
locals[21] = ~locals[115];
locals[28] = (locals[21] ^ locals[25]) & locals[73] & locals[63] ^ ~(locals[21] & locals[32]) & locals[22] ^ locals[115];
locals[59] = ((locals[63] ^ locals[22]) & locals[115] ^ (locals[115] ^ locals[22]) & locals[32] ^ locals[63] ^ locals[22]) & locals[25] ^
               ~(~locals[22] & locals[32]) & locals[115] ^ (locals[115] ^ locals[25]) & locals[73] & locals[63] ^ locals[22];
locals[22] = (locals[73] ^ locals[25]) & (locals[21] ^ locals[22]) & locals[63] ^ locals[25] ^ locals[22];
locals[73] = locals[59] << 0x10;
locals[21] = (locals[22] & locals[28]) << 0x10 & ~locals[73] ^ ~(locals[22] << 0x10) & locals[73];
locals[73] = ~(locals[28] << 0x10 & ~locals[73]) & locals[22] << 0x10 ^ locals[73];
locals[115] = (locals[22] ^ locals[28]) << 0x10;
locals[63] = (locals[59] ^ locals[28]) & 0xffff;
locals[32] = (locals[22] & locals[59] ^ locals[28]) & 0xffff;
locals[25] = (locals[115] ^ locals[73]) & locals[21];
locals[22] = (~(~locals[22] & locals[59]) & locals[28] ^ locals[22]) & 0xffff;
locals[82] = ~((~locals[25] ^ locals[32] & locals[63] ^ locals[115]) & locals[22]) ^ (locals[25] ^ locals[63] ^ locals[115]) & locals[32]
               ^ locals[21];
locals[119] = ((locals[22] ^ locals[63] ^ locals[115] ^ locals[73]) & locals[32] ^ locals[115]) & locals[21] ^ ~locals[32] & locals[115] ^
                locals[32] ^ locals[22];
locals[32] = ((~locals[32] ^ locals[115] ^ locals[73]) & locals[21] ^ locals[32] & locals[63] ^ locals[115]) & locals[22] ^
               (~locals[63] & locals[32] ^ locals[73]) & locals[21] ^ locals[32];
locals[71] = ~locals[106];
locals[95] = ((~locals[51] ^ locals[32]) & locals[106] ^ (locals[106] ^ locals[32]) & locals[119] ^ locals[32]) & locals[82] ^
               ((locals[71] ^ locals[82]) & locals[51] ^ locals[106] ^ locals[82]) & locals[44] ^
               (~(locals[71] & locals[119]) ^ locals[106]) & locals[32] ^ locals[106];
locals[99] = ~locals[32];
locals[14] = locals[99] ^ locals[119];
  }
}
