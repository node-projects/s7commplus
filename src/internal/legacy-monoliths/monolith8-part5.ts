// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[42] = (locals[68] ^ locals[5]) & locals[1];
locals[94] = locals[79] << 4;
locals[65] = locals[62] << 4;
locals[23] = locals[92] << 4;
locals[102] = ~((~(((locals[3] & locals[49] ^ locals[5]) & locals[1] ^ (locals[1] ^ locals[5]) & locals[49] & locals[4] ^ locals[5]) &
                       locals[26]) ^ locals[42]) & locals[11]) ^
                  (~((~(locals[3] & locals[4]) ^ locals[5]) & locals[26]) ^ locals[3] & locals[4] ^ locals[5]) & locals[1] & locals[49] ^
                  locals[5];
locals[84] = ~(~(~locals[94] & locals[65]) & locals[23]) ^ (locals[62] & locals[79]) << 4;
locals[72] = locals[96] & ~locals[13];
locals[40] = ~((~locals[13] ^ locals[52]) & locals[80]) & locals[53] ^ ~((locals[96] ^ locals[53]) & locals[13]) & locals[52] ^
                 ~(locals[72] & locals[36]) ^ locals[96] ^ locals[13];
locals[67] = ~locals[65] ^ locals[94];
locals[33] = ~(((~locals[56] ^ locals[82]) & (locals[37] ^ locals[63]) ^ locals[56] ^ locals[82]) & locals[15]) ^
                 ((~locals[37] ^ locals[63]) & locals[56] ^ locals[37] ^ locals[63]) & locals[82] ^ ~locals[34] & locals[37] & locals[63];
locals[15] = ((locals[64] ^ locals[50] ^ locals[76]) & locals[41] ^ locals[22] & (~locals[64] ^ locals[41]) ^ locals[64] ^ locals[50]) &
         locals[12] ^ (locals[22] & locals[64] ^ locals[76]) & locals[41] ^ locals[22] ^ locals[64];
locals[41] = ~((~((~locals[64] ^ locals[41] ^ locals[50] ^ locals[76]) & locals[22]) ^
                    (~locals[41] ^ locals[50] ^ locals[76]) & locals[64] ^ (locals[50] ^ locals[76]) & locals[41] ^ locals[76]) & locals[12])
                 ^ (~locals[22] ^ locals[64] ^ locals[41]) & locals[76] ^ locals[22] & ~locals[41] & locals[64] ^ locals[41];
locals[82] = (locals[19] & locals[17] ^ locals[51]) & locals[99] ^ ~locals[51] & locals[17];
locals[50] = ~locals[35] & locals[15];
locals[22] = ~locals[15] & locals[35];
locals[76] = (~(~locals[15] & locals[41]) ^ locals[15]) & locals[35];
locals[81] = (~(((~((locals[35] ^ locals[15]) & locals[73]) ^ locals[50] ^ locals[35]) & locals[41] ^ locals[22] & locals[73]) &
                    locals[39]) ^ (~(~locals[73] & locals[35] & locals[15]) ^ locals[35]) & locals[41] ^ locals[73]) & locals[44] ^
                 (locals[76] & locals[39] ^ locals[41]) & locals[73];
locals[70] = ~((~((locals[35] & locals[39] ^ ~locals[16]) & locals[73]) ^ locals[44]) & locals[41]) ^ locals[44] & locals[73];
locals[16] = ~locals[33];
locals[63] = ~((~(locals[30] & locals[63]) ^ locals[30] & locals[34]) & locals[37]) ^ locals[56] & locals[30] ^ locals[63];
locals[34] = locals[16] ^ locals[31];
locals[71] = ~(((~((~(locals[34] & locals[78]) ^ locals[16] & locals[31] ^ locals[33]) & locals[24]) ^ locals[16] & locals[31] ^
                     locals[33]) & locals[63] ^ ((~(~locals[31] & locals[78]) ^ locals[31]) & locals[24] ^ locals[31]) & locals[33] ^
                    locals[78]) & locals[2]) ^ (~(locals[24] & locals[63] & locals[33]) & locals[78] ^ locals[33]) & locals[31] ^ locals[78] ^
                 locals[33];
locals[12] = (locals[96] ^ locals[13]) & locals[36];
locals[56] = (~((~locals[96] ^ locals[80] ^ locals[36]) & locals[13]) ^ (locals[80] ^ locals[36]) & locals[96]) & locals[53] ^
                 ((locals[96] ^ locals[13] ^ locals[80]) & locals[53] ^ locals[12] ^ locals[72]) & locals[52] ^ locals[96];
locals[52] = ((locals[13] ^ locals[52] ^ locals[80]) & locals[96] ^ locals[12]) & locals[53] ^ ~(~locals[96] & locals[36]) & locals[13] ^
                 locals[52];
locals[75] = (~(~locals[32] & locals[75]) ^ locals[32]) & locals[38] ^ locals[32] ^ locals[75];
locals[13] = ~locals[54];
locals[12] = (locals[13] ^ locals[56]) & locals[40];
locals[80] = locals[13] & locals[56];
locals[72] = ~(~locals[40] & locals[14]) ^ locals[40];
locals[30] = ~((~((~((~locals[12] ^ locals[80] ^ locals[54]) & locals[14]) ^ locals[80] ^ locals[12] ^ locals[54]) & locals[52]) ^
                    (~(locals[72] & locals[54]) ^ locals[14]) & locals[56] ^ locals[13] & locals[14] ^ locals[54]) & locals[69]) ^
                 ((~(~locals[52] & locals[14]) & locals[54] ^ locals[52]) & locals[40] ^ locals[13] & locals[52] ^ locals[54]) & locals[56] ^
                 (~(locals[13] & locals[40]) ^ locals[54]) & locals[52] ^ locals[54] ^ locals[40];
locals[32] = ~(((~((~((~locals[1] ^ locals[5]) & locals[4]) ^ locals[3] & locals[1] ^ locals[5]) & locals[49]) ^ locals[1] & locals[5]) &
                  locals[26] ^ locals[42]) & locals[11]) ^
                 (~((~(~locals[26] & locals[49] & locals[4]) ^ locals[26]) & locals[5]) ^ locals[26]) & locals[1] ^ locals[68] ^ locals[5];
locals[23] = ~(~locals[23] & locals[65]) & locals[94] ^ locals[23];
locals[64] = ~locals[55];
locals[73] = ~(((((~locals[35] ^ locals[15]) & locals[73] ^ locals[22]) & locals[41] ^ (~locals[50] ^ locals[35]) & locals[73]) &
                  locals[39] ^ locals[76] & locals[73]) & locals[44]) ^
                 ~(~(~locals[73] & locals[15]) & locals[35] & locals[39]) & locals[41] ^ locals[73];
locals[39] = ~locals[77];
locals[94] = (~(locals[67] & locals[64]) ^ locals[55]) & locals[77];
locals[37] = ~locals[23];
locals[41] = (~((((locals[77] ^ locals[23]) & locals[67] ^ locals[77] ^ locals[23] & locals[39]) & locals[55] ^
                     (~(locals[67] & locals[39]) ^ locals[77]) & locals[23]) & locals[95]) ^ ~locals[94] & locals[23] ^ locals[67]) &
                 locals[84] ^ (~(~(locals[67] & locals[37]) & locals[77] & locals[95]) ^ locals[23] ^ locals[67]) & locals[55] ^ locals[23] ^
                 locals[67];
locals[76] = locals[7] ^ locals[46];
locals[42] = (locals[75] & locals[76]) << 8;
locals[15] = ~(locals[73] << 8) ^ locals[70] << 8;
locals[22] = locals[43] << 8;
locals[38] = ~(locals[93] << 8);
locals[53] = locals[22] & locals[38];
locals[13] = locals[76] >>> 0x18;
locals[35] = ~((((locals[24] ^ locals[2]) & locals[31] ^ locals[24] ^ locals[2]) & locals[33] ^ ~(locals[34] & locals[63]) & locals[2] ^
                    locals[31]) & locals[78]) ^ ((~locals[31] & locals[24] ^ locals[31]) & locals[2] ^ locals[31]) & locals[33] ^ locals[2] ^
                 locals[31];
locals[3] = ~((~((locals[17] ^ locals[51]) & locals[19]) ^ locals[51] & ~locals[17]) & locals[99]) ^ locals[17] & locals[51];
locals[12] = ~(locals[81] >>> 0x18);
locals[96] = locals[70] >>> 0x18;
locals[36] = locals[96] & locals[12];
locals[50] = locals[55] ^ locals[39];
locals[94] = ((~(locals[67] & locals[50]) ^ locals[77] ^ locals[55]) & locals[95] ^ locals[55] ^ locals[94] ^ locals[84]) & locals[23] ^
                 (locals[55] ^ locals[84]) & locals[67] ^ locals[55] ^ locals[84];
locals[85] = ~((~((~((~((locals[23] ^ locals[39]) & locals[55]) ^ locals[77] ^ locals[23] & locals[39]) & locals[84]) ^
                       locals[55] & ~(locals[77] & locals[37]) ^ locals[77]) & locals[95]) ^
                    (~((~(locals[55] & locals[37]) ^ locals[23]) & locals[84]) ^ locals[55]) & locals[77] ^ locals[55] ^ locals[84]) &
                   locals[67]) ^
                 (~((~(~(locals[77] & locals[37]) & locals[84]) ^ locals[77] ^ locals[23]) & locals[55]) ^
                  locals[77] & (locals[37] ^ locals[84]) ^ locals[23] ^ locals[84]) & locals[95] ^
                 (~(locals[55] & (locals[37] ^ locals[84])) ^ locals[23] ^ locals[84]) & locals[77] ^ (locals[64] ^ locals[84]) & locals[23];
locals[51] = locals[19] & ~locals[17] & locals[99] ^ locals[17] ^ locals[51];
locals[17] = ~((locals[93] ^ locals[6]) << 8) & locals[22] ^ locals[6] << 8 & locals[38];
locals[37] = locals[94] ^ ~locals[85];
locals[38] = (~((~(locals[94] & (~locals[62] ^ locals[92])) ^ locals[62] ^ locals[92]) & locals[85]) ^ locals[62] ^ locals[92]) &
         locals[79] ^ ~(~locals[94] & locals[85]) & locals[92] ^ locals[41] & locals[37];
locals[31] = ~((((locals[63] ^ locals[33]) & locals[31] ^ locals[16] & locals[63] ^ locals[33]) & locals[2] ^
                    locals[63] & locals[34] & locals[24]) & locals[78]) ^
                 ~((~(locals[34] & locals[24]) ^ locals[33] ^ locals[31]) & locals[63]) & locals[2] ^ locals[31];
locals[33] = (locals[7] & locals[46]) >>> 0x18;
locals[78] = (~locals[62] ^ locals[92]) & locals[79];
locals[84] = (locals[31] ^ locals[35]) >>> 0x18;
locals[34] = ~(locals[73] >>> 0x18) & locals[96] ^ locals[73] >>> 0x18 & locals[12];
locals[12] = (~locals[78] ^ locals[92]) & locals[85] ^ (locals[85] ^ locals[78] ^ locals[92]) & locals[94];
locals[16] = ~locals[22] & locals[93] << 8;
locals[63] = ((~(locals[51] & locals[50]) ^ locals[77] ^ locals[55]) & locals[95] ^ (locals[51] & locals[64] ^ locals[55]) & locals[77] ^
                  locals[51]) & locals[3] ^ ((locals[77] ^ locals[95]) & locals[51] ^ locals[77] ^ locals[95]) & locals[55] ^
                 (~(locals[51] & locals[39]) ^ locals[77]) & locals[95] ^ locals[77] ^ locals[51];
locals[23] = locals[55] & ~locals[82];
locals[2] = locals[55] & ~locals[95];
locals[22] = ~((~((~((~(locals[82] & locals[50]) ^ locals[77] ^ locals[55]) & locals[51]) ^
                       (~(locals[55] & locals[39]) ^ locals[77]) & locals[82] ^ locals[77] ^ locals[55]) & locals[95]) ^
                    ((~locals[23] ^ locals[82]) & locals[51] ^ locals[55]) & locals[77] ^ locals[51]) & locals[3]) ^
                 (((~(locals[95] & ~locals[82]) ^ locals[82]) & locals[55] ^ locals[82]) & locals[51] ^ locals[2]) & locals[77] ^ locals[51];
locals[19] = ~locals[96] ^ locals[81] >>> 0x18;
locals[78] = ~(locals[7] << 8) ^ locals[46] << 8;
locals[3] = ~((~(~((~((locals[55] ^ ~locals[95]) & locals[51]) ^ locals[2]) & locals[82]) & locals[3]) ^
                   ((locals[23] ^ locals[82]) & locals[95] ^ locals[55]) & locals[51] ^ locals[2]) & locals[77]) ^
                ((~(locals[3] & locals[64]) ^ locals[55]) & locals[95] & locals[82] ^ locals[3]) & locals[51] ^ locals[3];
locals[65] = ~locals[93];
locals[64] = ~(locals[93] >>> 0x18) & locals[43] >>> 0x18;
locals[24] = locals[16] & locals[65];
locals[50] = ~locals[24] ^ locals[93];
locals[67] = ~((~(((locals[65] ^ locals[6]) & locals[16] ^ locals[93] ^ locals[6]) & locals[53]) ^ locals[16]) & locals[43]) ^
                 (~(locals[50] & locals[6]) ^ locals[16]) & locals[53] ^ locals[16];
locals[77] = (locals[93] ^ locals[43]) >>> 0x18;
locals[23] = locals[35] ^ locals[71];
locals[44] = locals[6] >>> 0x18 & ~locals[77] ^ ~(locals[43] >>> 0x18) & locals[93] >>> 0x18;
locals[82] = ~(~(locals[23] << 8) & locals[31] << 8) & 0xffffff00;
locals[79] = (~((~(locals[37] & locals[79]) ^ locals[85] ^ locals[94]) & locals[41]) ^ locals[79]) & locals[92] ^
                 (~((~(locals[62] & locals[37]) ^ locals[85] ^ locals[94]) & locals[41]) ^ locals[62]) & locals[79] ^ locals[94] & ~locals[85];
locals[62] = locals[65] & locals[17];
locals[2] = ~((((~(~locals[17] & locals[6]) ^ locals[17]) & locals[93] ^
                    (~((locals[17] ^ locals[93]) & locals[6]) ^ locals[62] ^ locals[93]) & locals[16] ^ locals[17]) & locals[53] ^
                   (~((~(~locals[16] & locals[6]) ^ locals[16]) & locals[93]) ^ locals[16]) & locals[17] ^ locals[16]) & locals[43]) ^
                (~(locals[24] & locals[17] & locals[6]) ^ locals[16]) & locals[53];
locals[39] = ~((~(((locals[16] & (locals[17] ^ locals[93]) ^ locals[62] ^ locals[93]) & locals[53] ^ locals[50] & locals[17]) & locals[6])
                    ^ ((~locals[62] ^ locals[93]) & locals[16] ^ locals[93]) & locals[53] ^ locals[16]) & locals[43]) ^
                 (~(locals[50] & locals[53]) ^ locals[24] ^ locals[93]) & locals[17] & locals[6] ^ locals[16] & locals[53];
locals[62] = (locals[22] & locals[63] ^ locals[3]) << 8;
locals[92] = (locals[31] ^ locals[71]) << 8;
locals[95] = ~locals[56];
locals[53] = (locals[70] & locals[81] ^ locals[73]) << 8;
locals[37] = ((locals[18] & locals[56] ^ locals[69] ^ locals[54]) & locals[14] ^ locals[69] & locals[95] ^ locals[54]) & locals[40] ^
                 locals[80] ^ locals[54];
locals[17] = ~(locals[2] >>> 0x10);
locals[16] = (locals[67] >>> 0x10 & locals[17] ^ ~(locals[39] >>> 0x10)) & 0xffff;
locals[24] = (locals[7] & locals[46]) << 8;
locals[50] = ~((locals[31] & locals[35] & locals[71]) << 8) & 0xffffff00;
locals[80] = locals[81] << 8;
locals[80] = (~locals[80] & locals[73] << 8 ^ locals[80]) & locals[70] << 8 ^ locals[80];
locals[94] = ~(locals[67] >>> 0x10) & locals[2] >>> 0x10 ^ locals[39] >>> 0x10 & locals[17];
locals[18] = locals[39] & locals[2] ^ locals[67];
locals[51] = locals[18] >>> 0x10;
locals[99] = ~((~((~((~((locals[95] ^ locals[40]) & locals[14]) ^ locals[56] ^ locals[40]) & locals[52]) ^ locals[72] & locals[56] ^
                       locals[14]) & locals[69]) ^
                    (~((~(locals[95] & locals[40]) ^ locals[56]) & locals[14]) ^ locals[56] ^ locals[40]) & locals[52] ^
                    (locals[14] ^ locals[40]) & locals[56] ^ locals[14] ^ locals[40]) & locals[54]) ^
                 ~(((~(~locals[52] & locals[14]) ^ locals[52]) & locals[69] ^ locals[52]) & locals[56]) & locals[40];
  }
}
