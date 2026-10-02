// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith8Part9 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[11] = ~(~((locals[95] & locals[82]) << 0x10) & locals[14] << 0x10) ^ locals[95] << 0x10;
locals[1] = locals[93] ^ ~locals[84];
locals[40] = locals[53] & locals[1];
locals[1] = locals[1] & locals[4];
locals[92] = (~((~locals[1] ^ locals[84] ^ locals[93]) & locals[53]) ^ locals[84] ^ locals[93] ^ locals[1]) & locals[85] ^
                 (~((~locals[40] ^ locals[84] ^ locals[93]) & locals[85]) ^ locals[84] ^ locals[93] ^ locals[40]) & locals[78] ^ locals[84] ^
                 locals[53];
locals[77] = ~(locals[82] << 0x10 & ~(locals[14] << 0x10)) ^ locals[95] << 0x10;
locals[40] = (~((~(locals[84] & (~locals[78] ^ locals[4])) ^ locals[78] ^ locals[4]) & locals[85]) ^ ~locals[84] & locals[78] ^ locals[84]
         ) & locals[93] ^ locals[84] ^ locals[40];
locals[1] = ~((~locals[77] & locals[6] ^ 0xffff7fff) & locals[11]) ^ locals[77];
locals[85] = locals[85] & (~locals[78] ^ locals[4]);
locals[84] = ~(((~locals[85] ^ locals[78]) & locals[93] ^ locals[84]) & locals[53]) ^ (locals[84] ^ locals[85] ^ locals[78]) & locals[93]
                                                                    ^ locals[84];
locals[93] = (locals[84] ^ locals[40]) & locals[15];
locals[53] = locals[13] & locals[84];
locals[83] = ~locals[92];
locals[78] = (((locals[84] ^ locals[40] ^ locals[93]) & locals[92] ^ locals[15] ^ locals[53]) & locals[73] ^ locals[92]) & locals[52] ^
                 locals[73] & locals[83];
locals[4] = ~((locals[13] & locals[40] ^ locals[15] ^ locals[73]) & locals[92]) & locals[52] ^
                ~((~(locals[52] & locals[83]) ^ locals[92]) & locals[84]) & locals[73];
locals[68] = locals[77] ^ locals[11];
locals[79] = (~(((~locals[93] ^ locals[84]) & locals[92] ^ locals[15] ^ locals[53]) & locals[73]) ^ (locals[15] ^ locals[53]) & locals[92]
                                                                              ^ locals[15] ^ locals[53]) & locals[52] ^
                 ~(locals[73] & locals[40]) & locals[92];
locals[53] = (~(locals[11] & 0xffff7fff) ^ locals[6]) & locals[77] ^ locals[11] ^ locals[6] ^ 0xffff7fff;
locals[77] = (((~(locals[67] & (locals[68] ^ locals[102])) ^ locals[68] & locals[102] ^ locals[2]) & locals[39] ^
                   ~(~locals[67] & locals[2]) & locals[68] ^ locals[2]) & locals[53] ^ locals[101] & locals[2] & locals[67] ^ locals[68]) &
                 locals[1] ^ ((~(locals[101] & locals[53] & locals[68]) ^ locals[39]) & locals[67] ^ locals[53] ^ locals[68]) & locals[2] ^
                 locals[53] ^ locals[68];
locals[6] = (locals[1] ^ ~locals[53]) & locals[2];
locals[11] = ~locals[4];
locals[93] = ~((~((~((~((locals[68] ^ locals[1]) & locals[2]) ^ locals[68]) & locals[53]) ^ locals[1] & (locals[68] ^ locals[102]) ^
                       locals[2] ^ locals[68]) & locals[67]) ^ (~locals[6] ^ locals[53] ^ locals[1]) & locals[68] ^ locals[53] ^ locals[1] ^
                    locals[6]) & locals[39]) ^
                 ((locals[1] & (locals[53] ^ locals[68]) ^ locals[53] ^ locals[68]) & locals[67] ^ (locals[53] ^ locals[1]) & locals[68] ^
                  locals[1]) & locals[2] ^ (~locals[68] ^ locals[1]) & locals[53] ^ locals[68];
locals[6] = (~(locals[22] & locals[79] & locals[78] & locals[11]) ^ locals[22] ^ locals[4]) & locals[3] ^
                ((~(locals[80] & locals[79]) ^ locals[22]) & locals[78] ^ locals[80] & locals[79]) & locals[12] & locals[4] ^
                (locals[80] ^ locals[4]) & locals[78];
locals[13] = (locals[4] ^ locals[78]) & locals[22];
locals[15] = (locals[4] ^ locals[78] ^ locals[13]) & locals[12];
locals[12] = locals[12] & locals[80];
locals[13] = ~(((locals[15] ^ locals[13]) & locals[3] ^ locals[15]) & locals[79]) ^ ~(locals[3] & locals[78] & locals[12]) & locals[4] ^
                 locals[22];
locals[80] = ~(((~((locals[22] ^ locals[12]) & locals[3]) ^ locals[12]) & locals[4] ^ locals[22]) & locals[78]) ^
                 (locals[79] & locals[15] ^ locals[22] ^ locals[4]) & locals[3] ^ locals[22] ^ locals[4];
locals[3] = (locals[67] ^ locals[102]) & locals[53];
locals[12] = ((~((~locals[3] ^ locals[2] ^ locals[67]) & locals[1]) ^ locals[2] ^ locals[67]) & locals[68] ^ locals[3]) & locals[39] ^
                 (~(((~(locals[67] & ~locals[53]) ^ locals[53]) & locals[2] ^ locals[53]) & locals[68]) ^ locals[53]) & locals[1] ^
                 ~(locals[67] & (locals[53] ^ locals[68])) & locals[2];
locals[3] = ~locals[12];
locals[2] = ~locals[93];
locals[1] = (locals[93] ^ locals[77]) & locals[12];
locals[22] = (~((~((locals[93] ^ locals[3]) & locals[82]) & locals[95] ^ (~locals[95] & locals[12] ^ locals[95]) & locals[93] ^ locals[12]
                  ) & locals[14]) ^ (locals[2] & locals[95] & locals[82] ^ locals[93]) & locals[12] ^ locals[93]) & locals[77] ^
                 (((~(locals[3] & locals[82]) ^ locals[12]) & locals[93] ^ locals[82]) & locals[14] ^ locals[82]) & locals[95] ^
                 locals[93] & locals[3] ^ locals[14];
locals[3] = ~(((locals[93] ^ locals[95]) & locals[77] ^ ~locals[82] & locals[95] ^ locals[93] ^ locals[1]) & locals[14]) ^
                (locals[12] & locals[2] ^ locals[95] & locals[82]) & locals[77];
locals[77] = ~(((~(~locals[77] & locals[12]) ^ locals[77]) & locals[93] ^ (locals[77] & locals[2] ^ locals[93] ^ locals[1]) & locals[14])
                   & locals[95] & locals[82]) ^
                 ~((~((~(locals[2] & locals[95]) ^ locals[93]) & locals[12]) ^ locals[95]) & locals[77]) & locals[14] ^ locals[77];
locals[2] = ~locals[3] & locals[77] & locals[22];
locals[1] = locals[77] ^ locals[22];
locals[22] = ~locals[77] & locals[3] & locals[22];
locals[77] = ~locals[1];
locals[12] = locals[2] & locals[77];
locals[3] = locals[51] & (locals[1] ^ locals[2]);
locals[14] = (~((~((~locals[12] ^ locals[1]) & locals[34]) ^ locals[1] ^ locals[12]) & locals[51]) ^
                  ((locals[1] ^ locals[2] ^ locals[3]) & locals[34] ^ locals[1] ^ locals[2]) & locals[22]) & locals[72] ^ locals[22] & locals[3] ^
                 locals[2];
locals[3] = locals[22] ^ locals[77];
locals[15] = ~locals[22];
locals[53] = (~((~((~(locals[51] & locals[3]) ^ locals[1]) & locals[2]) ^ ~(locals[51] & locals[15]) & locals[1] ^ locals[51]) &
                    locals[34]) ^ ~(locals[22] & (locals[1] ^ locals[2])) & locals[51] ^ locals[12]) & locals[72] ^
                 (locals[64] & locals[2] ^ locals[51]) & locals[1] ^ locals[51];
locals[12] = locals[17] ^ locals[18];
locals[64] = ~(locals[24] & locals[15]) ^ locals[22];
locals[12] = ((~(locals[17] & locals[3]) ^ locals[18] & locals[3] ^ locals[1] ^ locals[22]) & locals[2] ^
                  (~(locals[1] & (~locals[17] ^ locals[18])) ^ locals[17] ^ locals[18]) & locals[22] ^ locals[17] & (locals[18] ^ locals[1]) ^
                  locals[1] & ~locals[18]) & locals[24] ^
                 ((locals[1] ^ locals[12]) & locals[22] ^ locals[1] & locals[12] ^ locals[17] ^ locals[18]) & locals[2] ^
                 (locals[22] & locals[12] ^ locals[17] ^ locals[18]) & locals[1] ^ (locals[18] ^ locals[22]) & locals[17];
locals[93] = (locals[24] & (locals[18] ^ locals[1]) ^ locals[18] ^ locals[1]) & locals[22] ^
                 (~(locals[24] & locals[77]) ^ locals[1]) & locals[18];
locals[3] = locals[24] & ~locals[18];
locals[52] = (locals[18] & locals[1] & locals[64] ^ locals[2] & locals[93]) & locals[17] ^ ~(locals[1] & locals[2] & locals[3]) & locals[22] ^
                 locals[18];
locals[17] = ~((~(locals[22] & locals[3]) & locals[1] ^ ~(locals[17] & locals[93]) ^ locals[22]) & locals[2]) ^
                 (~(locals[17] & locals[18] & locals[64]) ^ locals[22]) & locals[1] ^ locals[24] & (~locals[17] ^ locals[18]) ^ locals[17];
locals[1] = ((~((locals[19] & locals[1] ^ locals[51]) & locals[22]) ^ locals[34] & locals[77] ^ locals[1]) & locals[2] ^
                 (locals[34] & locals[15] ^ locals[22]) & locals[1] ^ locals[34] ^ locals[51]) & locals[72] ^
                (~(locals[51] & locals[22] & locals[77]) ^ locals[51] ^ locals[1]) & locals[2] ^ locals[51] ^ locals[1];
locals[64] = (~((~locals[1] ^ locals[53] ^ locals[84] ^ locals[40]) & locals[92]) ^ locals[1] ^ locals[84]) & locals[14] ^
                 (locals[53] ^ locals[40]) & locals[92];
locals[77] = (~(~(locals[84] & locals[83]) & locals[1]) ^ ~locals[53] & locals[40] & locals[92] ^ locals[53]) & locals[14] ^
                 (locals[53] & locals[40] ^ locals[84]) & locals[92] ^ locals[53] ^ locals[84];
locals[15] = ~(locals[17] & locals[12]) & locals[52] ^ locals[12];
locals[52] = (~locals[17] & locals[52] ^ locals[17]) & locals[12] ^ locals[52];
locals[17] = locals[17] ^ locals[12];
locals[68] = ~locals[26];
locals[24] = ~((~(locals[17] & locals[68] & locals[94]) ^ locals[68] & locals[5]) & locals[52]) ^
                 (~(~locals[52] & locals[5]) ^ locals[52]) & locals[26] & locals[15] ^ locals[5];
locals[3] = locals[15] >>> 0x1f;
locals[51] = locals[52] >>> 0x1f;
locals[2] = ~locals[17] ^ locals[15];
locals[12] = ~(~locals[3] & locals[17] >>> 0x1f) & locals[51] ^ locals[3] ^ 0xfffffffe;
locals[93] = ((~(locals[96] & locals[2]) ^ locals[17] ^ locals[15]) & locals[52] ^ locals[15] & locals[62] ^ locals[17]) & locals[33] ^
                 locals[17] & locals[62] ^ locals[96];
locals[18] = (~(locals[52] & locals[62]) ^ locals[96]) & locals[15];
locals[22] = ~((~(((~((locals[15] ^ locals[96]) & locals[52]) ^ locals[15]) & locals[17] ^
                       (~(locals[15] & ~locals[52]) ^ locals[52]) & locals[96]) & locals[81]) ^ (locals[18] ^ locals[96]) & locals[17] ^
                    locals[96]) & locals[33]) ^ ((~locals[18] ^ locals[96]) & locals[81] ^ locals[96]) & locals[17];
locals[18] = ~((locals[52] ^ locals[17]) >>> 0x1f) & 1;
locals[62] = ~((~((~(locals[14] & locals[83]) ^ locals[92]) & locals[84]) ^ locals[14]) & locals[53]) ^
                 ((locals[1] & locals[40] ^ locals[84]) & locals[92] ^ locals[1] ^ locals[84]) & locals[14] ^ ~locals[40] & locals[92];
locals[33] = (~((~(locals[17] & locals[54]) ^ locals[96] ^ locals[33]) & locals[52]) ^
                  (~(locals[52] & locals[54]) ^ locals[96] ^ locals[33]) & locals[15] ^ locals[96] ^ locals[33]) & locals[81] ^ locals[17] ^
                 locals[33];
locals[19] = (~(locals[26] & locals[2]) ^ locals[17] ^ locals[15]) & locals[52];
locals[14] = ~locals[19] ^ locals[26] ^ locals[15] & locals[68];
locals[1] = locals[62] ^ locals[64];
locals[82] = ~((~(locals[14] & locals[5]) ^ locals[26] ^ locals[15] & locals[68] ^ locals[19]) & locals[94]) ^ locals[26] ^ locals[52];
locals[83] = ~(~(~(locals[17] * 2) & locals[52] * 2) & locals[15] * 2) ^ locals[52] * 2;
locals[19] = ~((locals[52] ^ locals[17]) * 2) & 0xfffffffe;
locals[92] = (~locals[51] & locals[3] ^ locals[51]) & locals[17] >>> 0x1f ^ locals[3] ^ 0xfffffffe;
locals[68] = ~locals[33];
locals[51] = (locals[79] ^ locals[4]) & locals[78];
locals[3] = ((locals[68] ^ locals[79]) & locals[4] ^ locals[51]) & locals[22] ^ (~locals[22] ^ locals[4]) & locals[33] & locals[93] ^
                locals[79] & locals[78] & locals[11];
locals[53] = ~(((locals[52] & locals[2] ^ locals[15]) & locals[26] ^ locals[14] & locals[94] ^ locals[52]) & locals[5]) ^
                 (~((locals[17] ^ locals[15]) & locals[52]) ^ locals[15]) & locals[26] ^ locals[52];
locals[2] = (((locals[68] & locals[79] ^ locals[33]) & locals[4] ^ locals[33] & locals[93] & (locals[79] ^ locals[4]) ^ locals[79]) &
                 locals[22] ^ (locals[33] & locals[93] & locals[11] ^ locals[4]) & locals[79] ^ locals[4]) & locals[78] ^
                ~(~locals[93] & locals[33] & locals[22]) & locals[79] & locals[4] ^ (locals[22] ^ locals[93]) & locals[33] ^ locals[22];
locals[5] = (~locals[62] ^ locals[77]) & locals[64] ^ locals[62];
locals[77] = ~(~locals[77] & locals[64]) & locals[62] ^ locals[77];
locals[4] = ~(((~(~locals[79] & locals[78]) ^ locals[79]) & locals[4] ^ (locals[79] & locals[4] ^ ~locals[51]) & locals[22]) & locals[33]
                 & locals[93]) ^
                ((~(locals[68] & locals[4]) ^ locals[33]) & locals[79] & locals[78] ^ locals[33] ^ locals[68] & locals[4]) & locals[22] ^
                locals[4];
locals[51] = locals[4] ^ locals[2];
locals[64] = locals[1] ^ ~locals[77];
locals[62] = (~(locals[5] & locals[64]) ^ locals[1]) & locals[41];
locals[68] = ~((locals[5] ^ locals[77] ^ locals[62]) & locals[50]) ^ (locals[5] ^ locals[77]) & locals[41];
locals[14] = locals[44] & (locals[42] ^ locals[75]);
locals[64] = locals[44] & locals[64];
locals[78] = ~((locals[77] ^ ~locals[14] ^ locals[42]) & locals[1]) ^ (locals[42] ^ locals[14]) & locals[77];
locals[14] = ((~locals[64] ^ locals[77] ^ locals[1]) & locals[42] ^ locals[75] & locals[64]) & locals[5] ^
                 ~(locals[1] & (~locals[14] ^ locals[42])) & locals[77] ^ locals[42] ^ locals[14];
locals[84] = (~((locals[53] ^ locals[24] ^ locals[80] ^ locals[6]) & locals[13]) ^ locals[24] ^ locals[6]) & locals[82] ^
                 (~locals[24] ^ locals[6]) & locals[13] ^ locals[24] ^ locals[6];
locals[22] = (locals[52] ^ locals[15]) * 2 ^ ~(locals[15] * 2) & locals[17] * 2;
locals[64] = locals[5] & ~locals[77];
locals[52] = ((~((~(locals[77] & locals[63]) ^ locals[49]) & locals[5]) ^ locals[77] & locals[63] ^ locals[49]) & locals[1] ^
                  (~locals[5] ^ locals[77]) & locals[49]) & locals[41] ^
                 (~((~((~locals[64] ^ locals[77]) & locals[1]) ^ locals[5] ^ locals[77]) & locals[49]) ^ locals[5] ^ locals[77] ^ locals[62])
                 & locals[50] ^ locals[5] ^ locals[77];
locals[93] = ~locals[22] & locals[19];
locals[94] = (~locals[93] & locals[83] ^ locals[19]) & 0x2f ^ ~locals[93] & locals[83] ^ locals[22];
  }
}
