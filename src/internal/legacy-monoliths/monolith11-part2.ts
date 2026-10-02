// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith11Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[41] = (src[0xb] & 0x104a0123 ^ src[4] & 0x2088) & src[0x14] ^
                 src[4] & 0xdfdfdf77;
locals[42] = locals[11] ^ locals[9];
locals[39] = ~locals[92] & locals[50];
locals[65] = ((locals[42] ^ locals[92]) & locals[73] ^ locals[39] ^ locals[9] ^ locals[92]) & locals[55] ^
                 (~locals[39] ^ locals[11]) & locals[73] ^ locals[92];
locals[39] = (~locals[61] ^ locals[93]) & locals[23];
locals[58] = ~locals[70] ^ locals[48];
locals[43] = ((locals[36] ^ 0x104a21ab) & locals[23] ^ locals[16] & locals[61] & 0xe26514ae ^ locals[36] ^ 0x104a21ab) &
                 locals[93] ^ ((locals[39] ^ locals[93] ^ 0xe26514ae) & (locals[37] ^ locals[36]) ^ locals[39] ^ locals[93] ^
                           0xe26514ae) & locals[78] ^
                 ((locals[36] ^ 0xf22f3505) & locals[61] ^ locals[36] ^ 0xf22f3505) & locals[23] ^
                 (locals[36] ^ 0x4000aa) & 0xe26514ae;
locals[72] = locals[70] ^ locals[48];
locals[59] = locals[58] & locals[12] ^ locals[70];
locals[44] = ((~(locals[58] & locals[1]) ^ locals[58] & locals[21] ^ locals[70] ^ locals[48]) & locals[12] ^
                  (locals[60] & 0x86d84455 ^ locals[70]) & locals[1] ^ (locals[70] ^ 0x39278baa) & locals[21] ^ locals[70] ^
                  0x19270888) & locals[76] ^ ((locals[21] ^ 0x6250a363) & locals[72] ^ locals[21] ^ 0x6250a363) & locals[12] ^
                 ((locals[59] ^ 0x39278baa) & locals[21] ^ 0x9daf5c9c) & locals[1] ^ (locals[21] ^ 0x6250a363) & locals[70] ^
                 locals[60] & 0x29270b8a ^ 0xdfff7cdd;
locals[39] = (~((~locals[76] ^ locals[34] ^ locals[90]) & locals[6]) ^ locals[76] ^ locals[34] ^ locals[90]) & locals[21] ^
                 ~((locals[21] ^ locals[6]) & locals[76]) & locals[1] ^ locals[90];
locals[101] = (~(~locals[6] & locals[34]) ^ locals[40] & locals[76] ^ locals[21]) & locals[1] ^
                  ((~locals[34] ^ locals[1]) & locals[6] ^ locals[66] ^ locals[21] ^ locals[34] ^ locals[1]) & locals[90] ^ locals[21] ^ locals[6];
locals[45] = (src[0x14] & src[5] ^ ~src[5] & locals[24]) & 0xa7773dfb;
locals[102] = locals[94] ^ locals[53];
locals[46] = (locals[34] ^ locals[6]) & locals[90] ^ (locals[32] ^ locals[47]) & locals[13] ^ locals[34] ^ locals[47];
locals[66] = locals[92] ^ locals[73] ^ 0xc6d87455;
locals[60] = (locals[73] ^ 0x30ccb15a) & locals[92];
locals[80] = locals[92] ^ locals[73] ^ 0x39278baa;
locals[80] = ((locals[66] & locals[102] ^ locals[92] ^ locals[73] ^ 0xc6d87455) & locals[69] ^
                  (locals[73] ^ 0xc83050) & 0x9eb3af0 ^ locals[66] & locals[53] ^ locals[60]) & locals[50] ^
                 (locals[80] & locals[102] ^ locals[92] ^ locals[73] ^ 0x39278baa) & locals[69] ^ locals[80] & locals[53] ^
                 locals[73] & 0x9eb3af0 ^ locals[60] ^ 0x3004810a;
locals[6] = ~(((locals[34] ^ locals[32] ^ locals[6] ^ locals[47]) & locals[13] ^ locals[6] ^ locals[47]) & locals[90]) ^
                (locals[34] ^ locals[32]) & locals[13];
locals[81] = ((locals[24] & 0x6250a363 ^ 0x9daf5c9c) & locals[63] ^ locals[24] & 0x7fca4832 ^ 0x9dbfffdd) & locals[29]
                 ^ (locals[24] & 0x1d9aeb51 ^ 0xe26514ae) & locals[63] ^ ~(locals[24] & 0xe26514ae) & 0x7fdaeb73;
locals[16] = locals[16] & locals[93];
locals[29] = ((~locals[37] & locals[78] ^ locals[79] & locals[36] ^ locals[16] ^ locals[23] ^ 0xffbfff55) & locals[61] ^
                  (locals[36] ^ 0x4000aa) & locals[23]) & 0xe26514ae ^
                 (~((~locals[37] ^ locals[36]) & locals[23] & 0xe26514ae) ^ locals[37] ^ locals[36]) & locals[78] ^ locals[36] ^
                 0x104a21ab;
locals[60] = ~(((locals[94] ^ locals[69]) & locals[38] ^ locals[74] ^ locals[7]) & locals[3]) ^
                 (~((~locals[94] ^ locals[69]) & locals[74]) ^ locals[94] ^ locals[69]) & locals[7] ^ locals[74] ^ locals[94];
locals[66] = locals[21] ^ locals[1] ^ 0xc6d87455;
locals[34] = ~locals[92] ^ locals[73];
locals[66] = ((locals[66] & locals[72] ^ locals[21] ^ locals[1] ^ 0xc6d87455) & locals[12] ^
                  ~(~locals[1] & locals[21] & 0xdfff7cdd) & 0xe6d8f777 ^ locals[66] & locals[70] ^ locals[1]) & locals[76] ^
                 ((~(locals[58] & locals[21]) ^ locals[70] ^ locals[48]) & locals[1] ^ (locals[21] ^ 0x9daf5c9c) & locals[72] ^ locals[21]
                  ^ 0x9daf5c9c) & locals[12] ^ ((locals[70] ^ 0xc6d87455) & locals[21] ^ locals[70] ^ 0x5b7728c9) & locals[1] ^
                 (locals[21] ^ 0x9daf5c9c) & locals[70] ^ (locals[21] ^ 0xbdafdfbe) & 0xc6d87455;
locals[38] = (locals[17] ^ locals[15]) & locals[54] ^ locals[97] ^ locals[15];
locals[103] = ((~(locals[34] & locals[94]) ^ locals[34] & locals[53] ^ locals[92] ^ locals[73]) & locals[69] ^
                   (locals[53] ^ locals[73] ^ 0xcf334ea5) & locals[92] ^ (locals[53] ^ 0xf614c50f) & locals[73] ^ locals[53] ^
                   0xcf334ea5) & locals[50] ^ (locals[102] & locals[14] ^ locals[92] ^ 0xc6d87455) & locals[69] ^
                  (locals[73] ^ 0xcf334ea5) & locals[92] ^ locals[14] & locals[53] ^ locals[73] & 0x39278baa ^ 0xc6104405;
locals[53] = (locals[32] ^ locals[47] ^ locals[38]) & locals[13] ^ (locals[47] ^ locals[38]) & locals[32] ^ locals[97];
locals[14] = (~locals[35] ^ locals[68]) & locals[41] ^ locals[68] ^ 0x1d9aeb51;
locals[90] = locals[13] ^ locals[90];
locals[34] = (locals[49] ^ 0xc6d87455) & locals[68];
locals[58] = (~(locals[40] & locals[1] & 0xdfff7cdd) & 0xe6d8f777 ^ locals[59] & 0x39278baa ^ locals[21]) & locals[76] ^
                 (locals[58] & locals[12] ^ locals[21] ^ locals[70] ^ 0xa488d736) & locals[1] ^ locals[21] ^ 0x9daf5c9c;
locals[76] = (~(locals[64] & locals[14]) ^ locals[14] & locals[49]) & locals[30] ^
                 (locals[35] & (locals[49] ^ 0x39278baa) ^ locals[34] ^ locals[49] ^ 0xdb429f04) & locals[41] ^
                 locals[49] & 0x1d9aeb51 ^ locals[34] ^ 0xfb679fae;
locals[82] = (locals[4] & 0x52981229 ^ 0x6250a363) & locals[62] ^
                 (locals[4] & 0x1debf98e ^ ~(locals[62] & 0xbdeffdde)) & locals[51] & 0xef73efe7 ^
                 ~(locals[4] & 0x10881008) & 0xbdeffdde;
locals[104] = (~(locals[67] & 0x30ccb15a) & 0xbdeffdde ^ locals[88] & 0x86330481) & locals[18] ^
                  ~((locals[67] ^ 0xdfbf5ebd) & locals[89] & 0xef73efe7) & 0x72dcb37b ^ locals[67] & 0xcf334ea5;
locals[1] = (locals[101] & locals[39] ^ locals[22]) & 0xa258db45;
locals[105] = (~(locals[62] & 0xdfbf5ebd) ^ locals[4] & 0x5fbb5aad) & locals[51] & 0xbdeffdde ^
                  (~(locals[62] & 0xbdeffdde) & locals[4] & 0x5ffbfbaf ^ 0xbdeffdde) & 0xdfbf5ebd;
locals[62] = (locals[7] ^ locals[3]) & locals[74];
locals[4] = (locals[8] ^ 0x30ccb15a) & locals[74];
locals[38] = ((locals[31] & 0xcf334ea5 ^ locals[62] ^ locals[7] ^ 0x30ccb15a) & locals[8] ^
                  (locals[62] ^ locals[7] ^ 0x30ccb15a) & locals[31] ^ 0xcf334ea5) & locals[87] ^
                 (locals[31] & 0xcf334ea5 ^ 0x30ccb15a) & ~locals[8] ^ (locals[8] ^ locals[4] ^ 0x30ccb15a) & locals[7] ^
                 locals[4] & locals[3];
locals[4] = (~locals[90] & locals[46] & 0x39278baa ^ 0xc6d87455) & locals[6] ^ locals[90];
locals[7] = ~locals[74] & locals[7];
locals[94] = ((locals[46] & 0x39278baa ^ 0xc6d87455) & locals[6] ^ locals[46]) & locals[90] ^
                 ~(locals[46] & 0x39278baa) & locals[6] ^ locals[46] ^ 0xc6d87455;
locals[102] = ((~(~locals[87] & locals[8]) ^ locals[7]) & 0xcf334ea5 ^ locals[87]) & locals[31] ^
                  (~locals[7] & 0xcf334ea5 ^ locals[8]) & locals[87] ^ (locals[87] ^ locals[31]) & locals[74] & locals[3] & 0xcf334ea5
                  ^ locals[8] ^ 0x30ccb15a;
locals[14] = (~locals[47] & locals[32] ^ ~((locals[32] ^ locals[47]) & locals[97])) & locals[13] ^
                 ((locals[97] ^ locals[32]) & locals[54] ^ locals[97] ^ locals[32]) & locals[15] ^
                 (~locals[77] ^ locals[54] ^ locals[47]) & locals[32];
locals[47] = locals[98] & 0x5da724ba;
locals[3] = (~(locals[53] & 0x5da724ba) ^ locals[47]) & locals[14] ^ locals[47];
locals[87] = ((locals[8] ^ locals[87]) & locals[23] ^ locals[8] ^ locals[87]) & locals[31] ^
                 ((locals[8] ^ locals[87]) & locals[31] ^ locals[23]) & locals[93] ^ locals[61] ^ locals[87];
locals[59] = ((locals[64] ^ locals[35] ^ locals[68] ^ locals[49]) & locals[30] ^ locals[35] ^ locals[49] ^ 0x24bd60fb) & locals[41] ^
                 (locals[68] ^ locals[49] ^ 0xdb429f04) & locals[30] ^ locals[49] ^ 0x39278baa;
locals[8] = (~locals[98] & locals[14] & 0xa258db45 ^ 0x5da724ba) & locals[53] ^ (locals[47] ^ 0xa258db45) & locals[14];
locals[62] = (~locals[106] & ~locals[2] & locals[52] & 0xef73efe7 ^ locals[106]) & 0x72dcb37b ^
                 (locals[106] & 0xcf334ea5 ^ 0xad63edc6) & locals[2] ^ 0xbdeffdde;
locals[2] = ((locals[52] & 0x30ccb15a ^ 0x9daf5c9c) & locals[106] ^ 0xdfbf5ebd) & locals[2] ^
                (~(locals[52] & 0xdfbf5ebd) & locals[106] ^ 0x6250a363) & 0xef73efe7;
locals[13] = ~(locals[67] & 0xdfbf5ebd) & locals[18] & 0xbdeffdde ^
                 (locals[67] & 0x30ccb15a ^ 0x42100221) & locals[89] ^ 0xcf334ea5;
locals[63] = ~(((locals[42] ^ locals[73] ^ locals[50]) & locals[92] ^ locals[11] ^ locals[73] ^ locals[50]) & locals[55]) ^
                 (~locals[11] ^ locals[73] ^ locals[50]) & locals[92] ^ locals[11] ^ locals[50];
locals[106] = (locals[93] ^ 0x1d9aeb51) & locals[23];
locals[47] = locals[106] ^ locals[93] ^ 0xe26514ae;
locals[31] = ((locals[78] & (locals[23] ^ 0xe26514ae) ^ locals[23] ^ 0xe26514ae) & locals[61] ^ locals[78] & locals[47] ^
                  locals[106] ^ locals[93] ^ 0xe26514ae) & locals[36] ^
                 ((locals[37] & (locals[23] ^ 0xe26514ae) ^ locals[23] ^ 0xe26514ae) & locals[78] ^
                  (locals[16] ^ 0x4000aa) & 0xe26514ae ^ locals[23] & 0xdd0cafa) & locals[61] ^
                 (locals[37] & locals[47] ^ locals[106] ^ locals[93] ^ 0xe26514ae) & locals[78] ^
                 ~(locals[23] & 0xd90ca50) & 0x1ddaebfb ^ locals[16] & 0xefb5de54;
locals[32] = (~locals[39] & locals[101] ^ ~locals[22] & locals[39]) & 0xa258db45;
locals[98] = ((locals[98] & 0xa258db45 ^ 0x5da724ba) & locals[14] ^ locals[98] & 0xa258db45 ^ 0x5da724ba) & locals[53]
                 ^ ~(~locals[98] & locals[14]) & 0xa258db45 ^ locals[98];
locals[40] = ~((~(((locals[58] ^ src[0xd]) & locals[44] ^ locals[58] ^ src[0xd]) & locals[66]) ^
                    ~locals[44] & src[0xd]) & src[4]) ^ locals[66];
locals[47] = ~locals[55] ^ locals[97];
locals[90] = (~locals[46] & locals[90] ^ locals[46] ^ 0x39278baa) & locals[6] ^ locals[90];
locals[77] = (~(locals[47] & locals[9]) ^ locals[55] ^ locals[97]) & locals[11] ^ (locals[15] ^ locals[9]) & locals[55] & locals[97] ^
                 locals[47] & locals[15] & locals[54] ^ locals[97] ^ locals[15];
locals[106] = ~locals[80] ^ locals[95];
locals[93] = ~locals[2];
locals[83] = ~(locals[2] & locals[106]) ^ locals[106] & locals[96] ^ locals[80] ^ locals[95];
locals[107] = ~(locals[103] & locals[106]) ^ locals[95];
locals[23] = (locals[93] ^ locals[96]) & locals[95];
locals[46] = ~locals[95];
locals[84] = (~(((~(locals[103] & locals[83]) ^ locals[2] ^ locals[23] ^ locals[96]) & locals[62] ^ locals[107] & locals[96]) &
                    src[0x10]) ^ locals[103] & locals[46] ^ locals[95]) & locals[26] ^ locals[103] ^ src[0x10];
locals[108] = ~((src[0x14] ^ src[5]) & locals[24] & 0xa7773dfb) ^ src[0x14] & 0xa7773dfb;
locals[51] = (~((locals[45] ^ locals[91]) & locals[35]) ^ locals[45] ^ locals[91]) & locals[68] ^
                 (locals[35] ^ locals[68]) & locals[41] & (locals[45] ^ locals[91]) ^ locals[108] & locals[45] & ~locals[91] ^ locals[91];
locals[69] = (~locals[98] ^ locals[8]) & locals[3];
locals[85] = (~(locals[98] & ~src[6]) ^ src[6]) & locals[8] ^ locals[98] ^ locals[69];
locals[86] = (~(~locals[4] & src[10]) ^ locals[90]) & locals[94] ^ (locals[4] ^ ~locals[90]) & src[10] ^ locals[90];
locals[6] = ~((~(locals[100] & 0xa258db45) & locals[71] ^ 0xa258db45) & locals[60]) ^ locals[71];
locals[52] = ~locals[57] & locals[10];
locals[53] = ((locals[88] & 0x84638480 ^ 0x30ccb15a) & locals[67] ^ locals[89] ^ 0x42100221) & locals[18] ^
                 (locals[88] & 0x2508001 ^ 0x30ccb15a) & locals[67] ^ locals[89] ^ 0x2040a142;
locals[14] = ~((locals[57] ^ locals[10]) & locals[81]) ^ locals[57] ^ locals[52];
locals[16] = locals[53] & locals[14];
locals[21] = locals[13] ^ locals[104];
locals[74] = locals[13] & ~locals[104];
locals[18] = ((locals[57] & locals[21] ^ locals[104] ^ locals[74]) & locals[53] ^ locals[57] & locals[13] & locals[104]) &
                 src[0x16] ^
                 ((~(locals[81] & ~locals[57]) ^ locals[57]) & locals[10] ^ ~locals[16] ^ locals[57]) & src[0x1c] ^ locals[53] ^
                 locals[57];
locals[34] = locals[87] & locals[75] & 0xa258db45 ^ locals[56];
locals[24] = (locals[17] ^ locals[15]) & locals[9];
locals[61] = (~locals[24] ^ locals[97] ^ locals[15]) & locals[11] ^ (locals[24] ^ locals[97] ^ locals[15]) & locals[55] ^
                 ~(locals[97] & locals[54]) & locals[15];
locals[67] = (~(locals[60] & 0xa258db45) ^ locals[100]) & locals[71] ^ (locals[100] ^ 0x5da724ba) & locals[60] ^ locals[100] ^
                 0xa258db45;
locals[97] = (~((~locals[55] ^ locals[15]) & locals[9]) ^ locals[55] ^ locals[15]) & locals[11] ^
                 ~((locals[97] ^ locals[9] ^ locals[54]) & locals[15]) & locals[55] ^ locals[97];
locals[7] = ((locals[12] ^ locals[48]) & (locals[79] ^ locals[37]) ^ locals[78] ^ locals[37]) & locals[70] ^
                (locals[79] ^ locals[36] ^ locals[12]) & locals[37] ^ (~locals[36] ^ locals[12]) & locals[78] ^ locals[12];
locals[54] = (~(locals[101] & 0x5da724ba) ^ locals[39] & 0x5da724ba) & locals[22] ^ ~locals[101] & locals[39] ^ 0xa258db45;
locals[47] = ((locals[87] & 0x5da724ba ^ 0xa258db45) & locals[75] ^ 0x5da724ba) & locals[56] ^
                 (locals[75] ^ 0xa258db45) & locals[87] ^ 0xa258db45;
locals[39] = (~locals[69] ^ locals[98] ^ locals[8]) & src[6] ^ locals[98] ^ locals[3];
locals[79] = (~((~(locals[26] & locals[106]) ^ locals[62] & (locals[93] ^ locals[96]) ^ locals[96]) & src[0x10]) ^
                  locals[26] & locals[80]) & locals[103] ^ ~(locals[26] & locals[46]) & src[0x10];
locals[106] = ((~(src[0x14] & 0xffdfdf77) ^ locals[25] & 0x5fdbdb27) & locals[26] ^
                   src[0x14] & 0xffdfdf77) & 0xdfffffff;
locals[33] = ~(locals[25] & 0x202088) & locals[26] & 0x5ffbfbaf ^ locals[33];
locals[25] = ~locals[1];
locals[69] = ~(locals[54] & locals[25]) & src[0x1b] ^ locals[32];
locals[72] = (((locals[81] ^ locals[10]) & locals[21] ^ locals[13] ^ locals[104]) & src[0x1c] ^ locals[13] ^ locals[104]) &
            locals[57] ^ ((locals[81] & locals[21] ^ locals[13] ^ locals[104]) & locals[10] ^ locals[13] ^ locals[104]) &
            src[0x1c];
  }
}
