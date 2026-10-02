// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith11Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[39] = src[0x1a];
locals[24] = src[0x14];
locals[26] = src[0x13];
locals[66] = src[8];
locals[50] = (locals[39] & 0x25673c9b ^ 0x82100160) & locals[24] ^ ~locals[24] & locals[26] & 0x7deffe9f;
locals[25] = src[2];
locals[60] = src[0x1d];
locals[73] = ((locals[26] ^ 0xda98c364) & 0x7deffe9f ^ locals[39] & 0x82100160) & locals[24] ^
                 ~(locals[26] & 0x25673c9b) & locals[39] & 0xa7773dfb;
locals[51] = ((locals[25] ^ locals[66]) & locals[60] & 0x6f39089 ^ locals[25] & locals[66]) & 0x5ffbfbaf;
locals[61] = src[5] & 0x104a21ab;
locals[29] = (locals[60] ^ locals[61]) & locals[51] ^ (locals[60] & 0x4fb1da04 ^ 0x104a21ab) & src[5];
locals[55] = src[0xe];
locals[28] = src[9];
locals[1] = ~(locals[55] & 0xffb4b8f) & locals[60] & 0xafff4fdf;
locals[30] = ((~(locals[28] & 0x6ca2d69e) ^ locals[25] & 0x6ca2d69e) & locals[39] ^ locals[25] & 0xeeb2d7fe) &
                 0xfdfffe9f;
locals[31] = ~(src[1] & 0xffbdfff6) & locals[55] & 0x86f79499 ^
                 (locals[60] & 0x86b59490 ^ 0x70086866) & src[1];
locals[24] = ~(~(src[5] & 0xefb5de54) & locals[60] & 0x5ffbfbaf) ^
                 (~locals[60] & locals[51] ^ src[5]) & 0x5ffbfbaf;
locals[87] = ~((locals[60] ^ src[1] & 0x420009) & locals[55] & 0x86f79499) ^ src[1] & 0xf6bdfcf6;
locals[18] = src[0x17];
locals[88] = (locals[66] ^ src[0x19]) & locals[18] & 0x6f39089 ^ locals[66] & src[0x19];
locals[89] = locals[88] & 0x86f79499;
locals[90] = ~((src[0x1c] & 0xf6bdfdf6 ^ locals[60]) & src[0xb] & 0x7deffe9f) ^
                 locals[60] & 0x7deffe9f;
locals[19] = src[0x11];
locals[2] = ((locals[25] ^ locals[19] & 0x6f39089) & locals[51] ^ locals[25]) & 0x86f79499;
locals[91] = ~(src[0x14] & locals[24] & 0xa7773dfb) ^ src[5] & 0xa7773dfb;
locals[3] = (~(locals[18] & 0x9000) & locals[26] ^ locals[18]) & 0x86f79499;
locals[66] = ~locals[66];
locals[92] = ~((locals[39] & 0x82100160 ^ 0x7deffe9f) & src[0x14]) ^ locals[26] & locals[39] & 0x25673c9b;
locals[93] = ~((~src[5] ^ locals[25] & 0xffb5fe74) & locals[39] & 0x104a21ab) ^
                 (src[5] & 0x4a018b ^ 0xafb54e54) & locals[25];
locals[48] = (locals[19] & 0x82100140 ^ 0x2def4e9f) & src[5] ^
                 (src[5] & 0x2def4e9f ^ locals[19]) & src[0xd] & 0xafff4fdf;
locals[4] = (locals[60] & 0x6f39089 ^ locals[66]) & locals[25] ^ src[8];
locals[62] = ~locals[61] & locals[60] ^ src[5] & locals[51] & 0x104a21ab;
locals[63] = locals[62] & 0x5ffbfbaf;
locals[64] = ~locals[25];
locals[49] = (locals[64] & 0x6ca2d69e ^ locals[28] & 0x80100000) & locals[39] ^ locals[25] & locals[28] & 0xecb2d69e;
locals[47] = ((locals[28] & 0xdfdfff77 ^ locals[66]) & src[0x16] & 0xafff6fdf ^
                  ~(src[8] & 0xafff6fdf) & src[9]) & 0xffffdfff;
locals[67] = locals[66] & src[0x19] & 0x86f79499 ^ locals[18] & 0x5ffbfbaf;
locals[68] = (~(src[0xb] & 0xffffdf77) ^ src[4] & 0x2088) & src[0x14] & 0x104a21ab ^
                 (src[0xb] ^ 0xefb5fedc) & src[4] & 0xdfdfdf77;
locals[69] = (~(locals[19] & 0x8ff79799) & locals[24] ^ src[0x16] & locals[19] & 0x8ff79799) & 0xf6bdfcf6;
locals[5] = ~src[0xd];
locals[70] = ~((src[5] & 0xd210b160 ^ locals[5]) & locals[19] & 0xafff4fdf) ^ src[5] & 0x7deffe9f;
locals[6] = (locals[60] & src[0x1c] & 0xf6bdfdf6 ^ src[0xb]) & 0x7deffe9f;
locals[23] = (locals[25] & 0xffb5fe74 ^ src[5]) & locals[39] & 0x104a21ab ^ locals[25] & 0xafff4fdf;
locals[7] = ~(locals[26] & 0x9000) & locals[18] & 0xafffdfdf;
locals[106] = (~(locals[19] & 0x6f39089) & locals[51] ^ locals[25]) & 0x86f79499 ^ locals[19] & 0x5ffbfbaf;
locals[8] = ((src[1] & 0x420009 ^ ~locals[60]) & locals[55] ^ locals[60]) & 0x86f79499 ^
                (locals[60] & 0x86b59490 ^ 0x420009) & src[1];
locals[52] = ~(~(locals[25] & 0x6f39089) & locals[19] & 0x5ffbfbaf) ^ locals[25] & locals[51] & 0x86f79499;
locals[53] = ~(src[0x16] & locals[24] & 0xf6bdfcf6) ^ locals[19] & 0x86f79499;
locals[54] = ~(~src[7] & src[0x18] & 0xf6bdfcf6) ^ locals[5] & src[7] & 0xf6bdfcf6;
locals[9] = ~locals[87] & locals[55] & 0xafff4fdf ^ src[0x19] & 0xdfdfdf77;
locals[10] = ((locals[62] & 0x4250a323 ^ 0x9daf5c9c) & locals[24] ^ 0x62400022) & locals[29] ^
                 (locals[62] & 0x1dab588c ^ 0x10a341) & locals[24] ^ locals[63] ^ 0x9daf5c9c;
locals[62] = ~(locals[60] & ~(locals[25] & 0x6f39089) & 0x86f79499) ^ src[8] & 0x5ffbfbaf;
locals[32] = (src[9] & 0x20200088 ^ ~src[0x16]) & src[8] & 0xafff4fdf ^
                 (src[0x16] & 0x8fdf4f57 ^ 0x50009020) & src[9];
locals[33] = ~(locals[25] & 0x5fdbdb27) & src[0x14] & 0xdfdfdf77;
locals[27] = (src[0x14] & 0xdfdfdf77 ^ locals[64] & 0x202088) & locals[26] ^ locals[25] & 0x5ffbfbaf ^ locals[33];
locals[11] = ~((src[0x19] & 0xdfdfff77 ^ locals[55]) & locals[87] & 0xafff4fdf) ^
                 src[0x19] & 0xdfdfdf77;
locals[12] = ~(~(locals[19] & 0x2def4e9f) & src[5] & 0xffffffdf) ^
                 ~(src[5] & 0x2def4e9f) & src[0xd] & 0xafff4fdf;
locals[34] = ~(locals[60] & 0x74adfc96) & src[0x1c] & 0xf6bdfcf6 ^ locals[60] & src[0xb] & 0x7deffe9f;
locals[94] = ((locals[19] & 0x8ff79799 ^ src[0x16]) & locals[24] ^ src[0x16]) & 0xf6bdfcf6;
locals[19] = src[9];
locals[13] = (src[8] & 0x8fdf4f57 ^ 0x20200088) & locals[19] ^
                 ~(locals[28] & 0xdfdfff77) & src[0x16] & 0xafff4fdf;
locals[14] = locals[92] ^ 0xc6d87455;
locals[95] = (~locals[94] ^ locals[53]) & locals[69] ^ locals[53];
locals[95] = (locals[14] & locals[73] ^ locals[95] & 0x39278baa ^ locals[92] ^ 0xf6dcf55f) & locals[50] ^
                 (locals[95] ^ locals[92] ^ 0xf614c50f) & locals[73] ^ locals[92] ^ 0xc6d87455;
locals[35] = ((src[0x14] & 0x104a0123 ^ ~src[4]) & src[0xb] & 0xffffdf77 ^
                  ~(src[0x14] & 0x104a21ab) & src[4]) & 0xdfdfffff;
locals[74] = (locals[26] & 0x86f79499 ^ 0xafff4fdf) & locals[18];
locals[36] = (~(locals[50] & 0xaf773ffb) ^ locals[19] & 0x5088c004) & src[0x10] & 0xf6bdfcf6 ^
                 locals[19] & 0xa7773dfb;
locals[64] = (locals[28] & 0x80100000 ^ 0x7deffe9f) & locals[39] ^ ~(locals[64] & locals[19] & 0xecb2d69e);
locals[28] = (~(locals[4] & 0x1debf98e) & 0xef73efe7 ^ locals[62] & 0x30ccb15a) & locals[51] ^
                 (locals[4] & 0x4f334aa5 ^ 0x9daf5c9c) & locals[62] ^
                 (locals[4] & 0x5ffbfbaf ^ 0x9daf5c9c) & 0xef73efe7;
locals[96] = ((locals[106] & 0x30ccb15a ^ 0x9daf5c9c) & locals[2] ^ locals[106] & 0x6250a363 ^ 0x9daf5c9c) &
            locals[52] ^ (~(locals[106] & 0xdfbf5ebd) & locals[2] ^ locals[106] ^ 0x108c1018) & 0x72dcb37b;
locals[37] = ~((src[0x10] & 0xfebdfef6 ^ ~locals[19]) & locals[50] & 0xa7773dfb) ^
                 ~(src[0x10] & 0x5088c004) & locals[19] & 0xf7fffdff;
locals[38] = locals[74] ^ locals[7];
locals[71] = ((locals[53] ^ locals[7]) & locals[74] ^ locals[53] ^ locals[7]) & locals[94] ^
                 ~((locals[74] ^ locals[94]) & locals[53]) & locals[69] ^ (locals[38] & locals[94] ^ ~locals[7] & locals[74]) & locals[3] ^
                 locals[74];
locals[15] = (~src[0x18] & src[0xd] ^ src[7]) & 0xf6bdfcf6;
locals[16] = ~locals[23];
locals[61] = ((locals[39] ^ src[5]) & 0x4a018b ^ 0x10002020) & locals[25] ^ locals[61];
locals[39] = (locals[23] ^ locals[93] ^ locals[31]) & locals[61];
locals[75] = (~locals[39] ^ locals[93] ^ locals[31]) & locals[87] ^ (locals[61] ^ locals[87]) & locals[8] & locals[31] ^
                 locals[16] & locals[61] ^ locals[23] ^ locals[93];
locals[76] = locals[55] & 0x5ffbfbaf;
locals[97] = ~((src[7] ^ src[0xd]) & src[0x18] & 0xf6bdfcf6) ^ src[7] & 0xf6bdfcf6;
locals[77] = (locals[54] ^ locals[47]) & locals[97];
locals[17] = ~locals[97];
locals[98] = (~((locals[97] ^ locals[47]) & locals[13]) ^ locals[17] & locals[47]) & locals[32] ^
                 (~((locals[17] ^ locals[13]) & locals[54]) ^ locals[97] ^ locals[13]) & locals[15] ^ (locals[77] ^ locals[54]) & locals[13] ^
                 locals[17] & locals[54] ^ locals[97];
locals[78] = ~(locals[19] & 0xaf773ffb) & src[0x10] & 0xf6bdfcf6 ^
                 (locals[50] ^ 0xfebdfef6) & locals[19] & 0xa7773dfb;
locals[18] = ((locals[18] & 0x6f39089 ^ locals[66]) & src[0x19] ^ src[8]) & 0x86f79499;
locals[55] = ~(locals[55] & 0xafff6fdf) & src[0x19] & 0xdfdfdf77 ^
                 ~(src[0x19] & 0xdfdfff77) & locals[87] & 0xafff4fdf;
locals[56] = ~(((locals[16] ^ locals[93]) & locals[31] ^ locals[39] ^ locals[23]) & locals[87]) ^
                 (locals[61] ^ locals[23] ^ locals[93] ^ locals[87]) & locals[8] & locals[31] ^ (locals[61] ^ locals[93]) & locals[23] ^
                 locals[93];
locals[66] = locals[8] ^ locals[31] ^ 0xcf334ea5;
locals[39] = ~locals[31] & locals[8];
locals[19] = ((locals[66] & locals[74] ^ locals[8] ^ locals[31] ^ 0xcf334ea5) & locals[7] ^ (locals[39] ^ locals[31]) & 0xcf334ea5
                 ) & locals[87] ^
                 (~(~locals[74] & locals[31]) & 0xcf334ea5 ^ (locals[8] ^ 0xcf334ea5) & locals[74] ^ locals[8]) & locals[7] ^
                 (locals[66] & locals[87] ^ ~locals[31] & 0xcf334ea5 ^ locals[8]) & locals[74] & locals[3] ^ locals[39] & 0xcf334ea5 ^
                 0x30ccb15a;
locals[20] = locals[78] ^ locals[37];
locals[57] = (locals[24] & 0x7fca4832 ^ 0x10a341) & locals[29] ^ ~locals[24] & locals[63] & 0xe26514ae ^
                 ~(locals[24] & 0x10a341) & 0x9dbfffdd;
locals[79] = ~locals[78];
locals[21] = locals[60] & 0xafff4fdf;
locals[99] = (~((locals[20] ^ locals[48]) & locals[36]) ^ locals[20] & locals[48] ^ locals[37]) & locals[70] ^
                 (~((locals[79] ^ locals[37] ^ locals[36]) & locals[70]) ^ locals[78] ^ locals[37] ^ locals[36]) & locals[12] ^
                 (locals[37] ^ locals[36]) & locals[78] ^ locals[36];
locals[40] = ~locals[21];
locals[39] = (locals[40] ^ locals[1]) & locals[34];
locals[66] = (locals[21] ^ locals[1]) & locals[76];
locals[22] = ~((~((locals[40] ^ locals[34] ^ locals[1]) & locals[6]) ^ locals[66] ^ locals[21] ^ locals[34] ^ locals[1]) & locals[90]) ^
                 (locals[39] ^ locals[66] ^ locals[21] ^ locals[1]) & locals[6] ^ locals[39] ^ locals[1];
locals[100] = (~((locals[74] ^ locals[69]) & locals[53]) ^ locals[74] ^ locals[69]) & locals[94] ^
                  ((~locals[53] ^ locals[7]) & locals[74] ^ locals[53] ^ locals[7]) & locals[69] ^
                  ~((locals[38] & locals[69] ^ ~locals[7] & locals[74]) & locals[3]);
  }
}
