// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part6 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[95] = ~(~locals[12] & locals[79]) & locals[38] ^ locals[12];
locals[18] = locals[18] << 0x10;
locals[69] = (~locals[26] & locals[1] ^ locals[49] & locals[4]) & locals[5] ^
                 (~((~locals[1] ^ locals[5]) & locals[26]) ^ locals[68] ^ locals[1] ^ locals[5]) & locals[11];
locals[1] = ~(locals[31] >>> 0x18);
locals[96] = (~((locals[35] & locals[31]) >>> 0x18) & locals[71] >>> 0x18 ^ locals[1]) & 0xff;
locals[72] = (~locals[38] & locals[79] ^ locals[38]) & locals[12] ^ locals[79];
locals[55] = ~(locals[2] << 0x10);
locals[12] = locals[12] ^ ~locals[38] & locals[79];
locals[97] = (locals[67] << 0x10 & locals[55] ^ ~(locals[39] << 0x10)) & 0xffff0000;
locals[11] = ~((~((~locals[82] ^ locals[36]) & locals[34]) ^ locals[82] ^ locals[36]) & locals[19]) ^
                 (~((~locals[50] ^ locals[92] ^ locals[34]) & locals[36]) ^ locals[50]) & locals[82] ^ ~locals[36] & locals[50] ^ locals[92];
locals[14] = ~(locals[1] & locals[35] >>> 0x18) & locals[71] >>> 0x18 ^ locals[31] >>> 0x18;
locals[4] = (locals[75] & locals[76]) >>> 0x18;
locals[26] = ~((~locals[102] & locals[32] ^ locals[102]) & locals[69]) ^ locals[102];
locals[49] = locals[99] ^ locals[30];
locals[38] = (~((locals[33] ^ locals[15]) & locals[13]) ^ ~locals[33] & locals[15]) & locals[4] ^
                 (~((~locals[53] ^ locals[13]) & locals[15]) ^ locals[53] ^ locals[13]) & locals[33] ^
                 ((locals[33] ^ locals[15]) & locals[53] ^ locals[33] ^ locals[15]) & locals[80] ^ locals[13];
locals[1] = (locals[19] ^ locals[36]) & locals[34];
locals[52] = locals[49] << 8;
locals[17] = (locals[50] & ~locals[82] ^ ~locals[1] ^ locals[19] ^ locals[36]) & locals[92] ^
                 (locals[1] ^ locals[19] ^ locals[36]) & locals[82] ^ locals[36];
locals[1] = (~locals[80] ^ locals[15]) & locals[53];
locals[41] = (locals[1] ^ locals[80] ^ locals[15]) & (locals[75] & locals[76] ^ locals[76]) >>> 0x18 ^ locals[1] ^ locals[80] ^ locals[33];
locals[56] = ((~locals[77] ^ locals[42]) & locals[78] ^ ~((locals[44] ^ locals[42]) & locals[77]) ^ locals[44]) & locals[24] ^
                 ~((locals[77] ^ locals[24]) & locals[44]) & locals[64] ^ ~(~locals[78] & locals[42]) & locals[77] ^ locals[78];
locals[76] = ~((locals[99] & locals[37] & locals[30]) << 8) & 0xffffff00;
locals[68] = locals[99] ^ locals[37];
locals[79] = ~(locals[68] << 8) & locals[30] << 8 ^ 0xff;
locals[4] = (~((~locals[53] ^ locals[33] ^ locals[13]) & locals[4]) ^ (locals[53] ^ locals[33]) & locals[13] ^
                 (locals[80] ^ locals[33]) & locals[53] ^ locals[80] ^ locals[33]) & locals[15] ^
                (locals[4] & ~locals[33] ^ locals[53] ^ locals[33]) & locals[13] ^ locals[4];
locals[53] = (locals[99] & locals[37] & locals[30]) >>> 0x18 ^ 0xffffff00;
locals[5] = ~locals[4];
locals[15] = ~((locals[41] ^ locals[5]) & locals[70]);
locals[80] = ~(locals[12] << 8) & locals[72] << 8;
locals[101] = ~(((~(locals[5] & locals[70]) ^ locals[4]) & locals[41] ^ (locals[4] ^ locals[41] ^ locals[15]) & locals[38] ^ locals[4] ^
                     locals[73]) & locals[81]) ^ (locals[4] ^ locals[73]) & locals[70] ^ locals[4] ^ locals[73];
locals[82] = ~(((locals[50] ^ locals[92] ^ locals[34]) & locals[82] ^ locals[50] ^ locals[92] ^ locals[34]) & locals[36]) ^
                 ((locals[82] ^ locals[36]) & locals[34] ^ locals[82] ^ locals[36]) & locals[19] ^ locals[92] ^ locals[82];
locals[92] = ~(((locals[17] & locals[23] ^ locals[35] ^ locals[71]) & locals[31] ^ (locals[17] ^ locals[35]) & locals[71] ^ locals[17] ^
                    locals[35]) & locals[82] & locals[11]) ^
                 ((~((~locals[31] ^ locals[71]) & locals[11]) ^ locals[31] ^ locals[71]) & locals[35] ^ ~locals[11] & locals[31] & locals[71])
                 & locals[17] ^ locals[11] ^ locals[71];
locals[13] = (~locals[70] ^ locals[81]) & locals[41];
locals[40] = ~(locals[69] & locals[102]) & locals[32] ^ locals[102];
locals[1] = (locals[73] ^ locals[81]) & locals[4];
locals[1] = ~(((~((~locals[13] ^ locals[70]) & locals[4]) ^ ~locals[41] & locals[70] ^ locals[41]) & locals[73] ^
                   (locals[4] & ~locals[41] ^ locals[41] ^ locals[15]) & locals[81]) & locals[38]) ^
                ((locals[1] ^ locals[73] ^ locals[81]) & locals[70] ^ locals[1] ^ locals[73] ^ locals[81]) & locals[41] ^ locals[70] ^ locals[81];
locals[41] = (((locals[41] ^ locals[70]) & locals[81] ^ (locals[13] ^ locals[81]) & locals[73]) & locals[4] ^
                  (locals[41] & (locals[73] ^ locals[70]) ^ locals[73] ^ locals[70]) & locals[81]) & locals[38] ^
                 (~((locals[4] & (locals[73] ^ locals[70]) ^ locals[73] ^ locals[70]) & locals[41]) ^ locals[4] ^ locals[73]) & locals[81] ^
                 (locals[5] ^ locals[73]) & locals[70];
locals[5] = (locals[44] ^ locals[42]) & locals[78];
locals[33] = ~(((~locals[78] ^ locals[42]) & locals[64] ^ ~locals[42] & locals[78] ^ locals[42]) & locals[24]) ^
                 ((~locals[64] ^ locals[78]) & locals[44] ^ locals[64] ^ locals[78]) & locals[77] ^
                 (~locals[5] ^ locals[44] ^ locals[42]) & locals[64] ^ (~locals[44] ^ locals[42]) & locals[78] ^ locals[44] ^ locals[42];
locals[4] = (locals[44] ^ locals[78] ^ locals[42]) & locals[24];
locals[78] = (~locals[4] ^ locals[5] ^ locals[42]) & locals[64] ^ (locals[4] ^ locals[5] ^ locals[42]) & locals[77] ^
                 (locals[24] ^ locals[78]) & locals[44] ^ locals[78];
locals[50] = (locals[12] ^ locals[72]) << 8;
locals[13] = ~(~(locals[41] >>> 0x10) & locals[101] >>> 0x10) & locals[1] >>> 0x10;
locals[64] = (~((locals[101] & locals[41]) >>> 0x10) ^ locals[13]) & 0xffff;
locals[4] = ~locals[78] ^ locals[33];
locals[5] = ~(locals[4] & locals[75]);
locals[85] = ~(((locals[4] & locals[7] ^ locals[5] ^ locals[78] ^ locals[33]) & locals[46] ^ (locals[5] ^ locals[78] ^ locals[33]) & locals[7]
         ) & locals[56]) ^ locals[78] ^ locals[46];
locals[34] = locals[95] << 8 & ~locals[50] ^ 0xff;
locals[69] = ~locals[32] & locals[102] ^ locals[69];
locals[4] = ~((~(((~locals[75] ^ locals[7]) & locals[78] ^ locals[75] ^ locals[7]) & locals[33]) ^ locals[78]) & locals[46]) ^
                ((~(~locals[78] & locals[75]) ^ locals[78]) & locals[7] ^ locals[78]) & locals[33];
locals[77] = (locals[41] ^ locals[1]) << 0x10 ^ 0xffff;
locals[24] = ~locals[80];
locals[15] = (locals[41] & locals[101] ^ locals[1]) << 0x10;
locals[62] = (~(~(locals[22] << 8) & locals[3] << 8) ^ locals[63] << 8 ^ locals[62]) &
                 (~(~(locals[63] << 8) & locals[22] << 8) ^ locals[3] << 8) ^
                 ~(~(locals[68] >>> 0x18) & locals[30] >>> 0x18) & (locals[49] >>> 0x18 ^ locals[53]) & 0xff ^ locals[53] ^
                 locals[62];
locals[53] = ~locals[22];
locals[5] = (~(locals[53] & locals[80]) ^ locals[22]) & locals[50];
locals[19] = (~(locals[24] & locals[34]) ^ locals[80]) & locals[50];
locals[38] = (~((~((~((locals[24] ^ locals[22]) & locals[50]) ^ locals[24] & locals[22]) & locals[34]) ^ locals[5] ^ locals[22]) &
                    locals[3]) ^ (~locals[5] ^ locals[22]) & locals[34] ^ locals[5] ^ locals[22]) & locals[63] ^
                 (~((~locals[19] ^ locals[34]) & locals[3]) ^ locals[19] ^ locals[34]) & locals[22] ^ locals[34] ^ locals[50];
locals[42] = ~((~((~((~(locals[23] & locals[31]) ^ locals[71]) & locals[17]) ^ ~locals[71] & locals[35] ^ locals[71]) & locals[82]) ^
                    (~locals[71] & locals[35] ^ locals[71]) & locals[17] ^ locals[35]) & locals[11]) ^
                 (~(~locals[17] & locals[71]) ^ locals[17]) & locals[35] ^ locals[71];
locals[23] = ~(locals[40] << 4);
locals[44] = locals[26] << 4 ^ locals[23];
locals[5] = (~((locals[76] ^ locals[52] ^ locals[14]) & locals[79]) ^ locals[52]) & locals[96] ^
                (~((locals[79] ^ locals[96]) & locals[14]) ^ locals[79] ^ locals[96]) & locals[84] ^ (~locals[76] ^ locals[14]) & locals[79] ^
                locals[14];
locals[13] = locals[13] ^ locals[101] >>> 0x10;
locals[17] = ((((locals[82] ^ locals[17]) & locals[11] ^ locals[17]) & locals[71] ^ locals[17] & ~locals[11]) & locals[31] ^ locals[11] ^
                  locals[71]) & locals[35] ^ (locals[82] & locals[31] ^ locals[17]) & locals[11] & locals[71] ^ locals[17];
locals[54] = ~(~(locals[26] << 4 & locals[23]) & locals[69] << 4) ^ locals[40] << 4;
locals[19] = locals[56] & ~locals[7];
locals[78] = ~((~(((~((~locals[56] ^ locals[7]) & locals[78]) ^ locals[19] ^ locals[7]) & locals[75] ^ ~locals[19] & locals[78] ^
                       locals[56]) & locals[33]) ^ (~((~(locals[78] & ~locals[7]) ^ locals[7]) & locals[75]) ^ locals[78]) & locals[56] ^
                    locals[78]) & locals[46]) ^ ~(~(~locals[75] & locals[56] & locals[7]) & locals[78]) & locals[33] ^ locals[78];
locals[11] = (locals[85] ^ locals[4]) >>> 0x10;
locals[75] = ~((locals[41] ^ locals[1]) >>> 0x10) & 0xffff;
locals[82] = ~(locals[78] >>> 0x10) & locals[4] >>> 0x10 & ~(locals[85] >>> 0x10);
locals[19] = locals[17] & locals[42] & locals[92];
locals[31] = locals[19] >>> 0x10;
locals[46] = ~locals[31];
locals[7] = locals[84] ^ ~locals[14];
locals[33] = ~((~(locals[79] & locals[7]) ^ locals[14] ^ locals[84]) & locals[52]) ^ ~(locals[76] & locals[7]) & locals[79] ^
                 ~locals[96] & locals[14] & locals[84] ^ locals[96];
locals[84] = ((locals[96] ^ locals[84] ^ ~locals[14]) & locals[76] ^ (locals[96] ^ locals[84]) & locals[14]) & locals[79] ^ locals[14] ^
                 locals[84];
locals[14] = ~((locals[17] ^ locals[42]) >>> 0x10) & locals[92] >>> 0x10;
locals[32] = (~(~locals[63] & locals[3]) ^ locals[63]) & locals[22] & locals[62] ^ locals[3] ^ locals[63];
locals[96] = ((((locals[80] ^ locals[22]) & locals[50] ^ locals[53] & locals[80] ^ locals[22]) & locals[3] ^
                   (~(locals[53] & locals[50]) ^ locals[22]) & locals[80]) & locals[63] ^
                  (~(~locals[50] & locals[3]) ^ locals[50]) & locals[80] & locals[22] ^ locals[50] ^ locals[3]) & locals[34] ^
                 (~(locals[24] & locals[50]) & locals[22] & locals[63] ^ locals[50]) & locals[3] ^ locals[50];
locals[79] = ~((~locals[62] & locals[63] ^ locals[62]) & locals[3]) ^ locals[62];
locals[24] = (~(locals[68] & locals[30]) ^ locals[99]) & locals[33];
locals[76] = ~locals[99] ^ locals[30];
locals[52] = locals[99] & (locals[37] ^ locals[30]);
locals[68] = (~((locals[37] ^ locals[30] ^ locals[52] ^ locals[24]) & locals[5]) ^
                  (~(locals[37] & locals[76]) ^ locals[99] ^ locals[30]) & locals[33] ^ locals[37] ^ locals[30] ^ locals[52]) & locals[84] ^
                 (~((~(locals[76] & locals[5]) ^ locals[99] ^ locals[30]) & locals[37]) ^ locals[99] ^ locals[30] ^ locals[76] & locals[5]) &
                 locals[33] ^ locals[37];
locals[7] = (~(locals[53] & locals[62]) & locals[63] ^ locals[62]) & locals[3] ^ locals[63];
locals[62] = ~(((locals[22] ^ locals[63]) & locals[3] ^ locals[53] & locals[63] ^ locals[22]) & locals[80]);
locals[3] = (locals[50] ^ locals[3] ^ locals[62]) & locals[34] ^ (locals[3] ^ locals[62]) & locals[50] ^ locals[3];
locals[62] = (locals[92] & locals[17] & locals[42]) << 0x10;
locals[63] = ~(locals[67] << 0x10) & locals[2] << 0x10 ^ locals[39] << 0x10 & locals[55];
locals[22] = ~(locals[4] >>> 0x10) & locals[78] >>> 0x10 & ~(locals[85] >>> 0x10);
locals[80] = ~(locals[85] << 0x10);
locals[34] = ~(locals[4] << 0x10) & locals[85] << 0x10 ^ locals[78] << 0x10 & locals[80];
locals[53] = (~(locals[41] << 0x10 & ~(locals[101] << 0x10)) & locals[1] << 0x10 ^ ~(locals[101] << 0x10)) &
                 0xffff0000;
locals[50] = (locals[37] ^ locals[30]) & locals[84];
locals[55] = ~(((~locals[24] ^ locals[99] ^ locals[30] ^ locals[37] & locals[76]) & locals[84] ^
                    (locals[37] ^ locals[30] ^ locals[52]) & locals[33]) & locals[5]) ^
                 ((locals[37] ^ locals[50] ^ locals[30]) & locals[99] ^ locals[37] ^ locals[50] ^ locals[30]) & locals[33] ^
                 (locals[99] ^ locals[76] & locals[84] ^ locals[30]) & locals[37] ^ locals[84];
locals[24] = ~((locals[17] ^ locals[42]) << 0x10) & locals[92] << 0x10;
locals[50] = ~(~(locals[78] << 0x10) & locals[4] << 0x10 & locals[80]);
locals[70] = locals[15] ^ locals[77];
locals[35] = ((locals[82] ^ locals[11] ^ locals[15]) & locals[77] ^ (~locals[53] ^ locals[82] ^ locals[11]) & locals[15] ^ locals[53] ^
                  locals[82]) & locals[22] ^ (~((~locals[53] ^ locals[82]) & locals[15]) ^ locals[53] ^ locals[82]) & locals[77] ^
                 (locals[70] & locals[82] ^ locals[15] ^ locals[77]) & locals[11] ^ ~(~locals[15] & locals[53]) & locals[82];
locals[80] = locals[42] << 0x10 ^ ~(locals[92] << 0x10);
  }
}
