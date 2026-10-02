// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith7Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[101] = ~locals[59];
locals[49] = locals[101] ^ locals[96];
locals[92] = (locals[49] & (locals[48] ^ locals[16]) ^ locals[59] ^ locals[96]) & locals[14] ^ locals[49] & locals[16] ^ locals[96];
locals[23] = ~locals[102];
locals[98] = ((locals[23] ^ locals[58]) & locals[74] ^ (~locals[91] ^ locals[58]) & locals[102] ^ locals[58]) & locals[78] ^
                 (~((locals[23] ^ locals[91]) & locals[78]) ^ locals[23] & locals[91] ^ locals[102]) & locals[55] ^
                 (locals[23] & locals[58] ^ locals[102]) & locals[74] ^ locals[23] & locals[58] ^ locals[102];
locals[21] = ~(((locals[45] ^ locals[4]) & locals[34] ^ locals[8] & locals[61] ^ locals[56] ^ locals[4]) & locals[71]) ^
                 (~locals[8] & locals[56] ^ locals[94] & locals[4] ^ locals[34]) & locals[45] ^ locals[56];
locals[4] = locals[21] ^ locals[4];
locals[6] = (((locals[26] & 0x39181a6a ^ locals[37] ^ 0x9181846) & locals[27] ^ 0xc7f7e717) & 0xb9181aef ^
                 (locals[46] & 0x85162217 ^ 0x151630bc) & locals[26] ^ (locals[26] & 0xa80008e7 ^ 0x91808e4) & locals[37]
                 ^ (locals[26] & 0x85162217 ^ 0xb9181aef) & locals[6]) & locals[33] ^
                ((locals[37] & 0xffffddeb ^ locals[46] ^ 0xfeebffeb) & 0x85162217 ^ locals[47]) & locals[26];
locals[15] = ~locals[88] ^ locals[72];
locals[33] = ((locals[36] ^ locals[32]) & locals[72] ^ locals[36] ^ locals[32]) & locals[88] ^
                 ~((locals[36] ^ locals[32]) & locals[15] & locals[85]);
locals[81] = (~((~locals[75] ^ locals[81]) & locals[45]) ^ locals[75] ^ locals[81]) & locals[56] ^
                 (~((~locals[75] ^ locals[81]) & locals[8]) ^ locals[75] ^ locals[81]) & locals[45] ^ (locals[75] ^ locals[81]) & locals[8] ^
                 locals[81];
locals[34] = ((locals[91] ^ locals[78]) & (locals[74] ^ locals[102]) ^ locals[74] ^ locals[102]) & locals[55] ^
                 ~((locals[74] ^ locals[102]) & locals[91]) & locals[78] ^ locals[102];
locals[8] = ~locals[97];
locals[94] = ~locals[87];
locals[26] = ((locals[94] ^ locals[60]) & locals[97] ^ ~((locals[8] ^ locals[60]) & locals[81]) ^ (locals[97] ^ locals[87]) & locals[62])
            & locals[25] ^ (~locals[81] & locals[60] ^ locals[94] & locals[62] ^ locals[87]) & locals[97] ^ locals[62] ^ locals[60];
locals[37] = ~(~((locals[67] & locals[65]) >>> 1) & locals[6] >>> 1) ^ locals[65] >>> 1;
locals[43] = (locals[28] & 0xbe9fb9bb ^ locals[69] & 0xff6effdf ^ 0xd9f2b709) & locals[93] ^ locals[69] & 0xf09012c4 ^
                 locals[43];
locals[27] = (~locals[70] ^ locals[40]) & locals[103];
locals[47] = ((locals[19] & 0xba961009 ^ locals[51] ^ 0xf7edbf12) & locals[28] ^
                  (locals[19] & 0xfb661609 ^ 0xf294b3c4) & locals[69] ^ locals[19] & 0xddfb5eff ^ 0x951bb93e) & locals[93]
                 ^ ((locals[43] ^ locals[19] & 0x409e9f6 ^ 0x6ae0e7c1) & locals[41] ^ (locals[43] ^ 0x6ee90e37) & locals[19])
                 & locals[9] ^
                 (~(locals[19] & 0xfbf6b709) & locals[69] & 0xddfb5eff ^ ~(locals[19] & 0xfbf656ed) & 0xd7edbf12) &
                 locals[28] ^ ~(locals[19] & 0xffffff3b) & locals[69] & 0xf09012c4 ^ locals[19] & 0x6ae00601 ^ 0x951f183e;
locals[23] = ~(locals[30] & 0xdeeefaaf);
locals[19] = (~locals[27] ^ locals[70] ^ locals[40]) & locals[47] ^ (locals[27] ^ locals[70] ^ locals[40]) & locals[105] ^ locals[70];
locals[43] = locals[59] ^ locals[96];
locals[50] = ((((locals[50] & 0x30c84ce6 ^ locals[23]) & locals[1] & 0xfddf4ff6 ^
                    ~(locals[50] & 0x204040e2) & 0xa15070fa ^ (locals[50] & 0x12e8c8a7 ^ 0x804070aa) & locals[30]) &
                   locals[68] ^ ((~(locals[50] & 0xfee6f6cb) & locals[30] ^ locals[38] & 0xfeeefeef) & locals[1] ^
                             locals[50] & 0x2c8c8c1) & 0x33f9cdf7 ^ (locals[50] & 0x12808400 ^ 0x8ecdff81) & locals[30]
                   ^ 0x7132053e) & locals[24] ^
                  ((~(locals[30] & 0xdeefffaf) & 0xa15070fa ^ locals[1] & locals[23] & 0xfddf4ff6) & locals[68] ^
                   (locals[30] ^ 0xfeeefeef) & locals[1] & 0x33f9cdf7 ^ locals[30] & 0x8ecdff81 ^ 0x7132053e) & locals[38])
                 & locals[42] ^
                 (~(locals[23] & locals[50]) & locals[1] & 0xfddf4ff6 ^ ~(locals[50] & 0xa15175fa) & locals[30] & 0xdeeefaaf ^
                  locals[38] & 0xa15070fa) & locals[68] ^
                 ((locals[50] & 0x33f9cdf7 ^ 0xfbf5f7db) & locals[30] ^ locals[38] & 0x32e8cce7) & locals[1] ^
                 (((locals[30] & 0x12808400 ^ locals[64] ^ 0x2c8c8c1) & 0x32e8cce7 ^ locals[76]) & locals[50] ^ 0x32e8cce7
                 ) & locals[24] ^ (locals[50] & 0x8ecdff81 ^ 0x486d5fa7) & locals[30] ^ locals[50] & 0x7132053e ^
                 0x8ecdfac1;
locals[24] = ((locals[101] ^ locals[48] ^ locals[16]) & locals[96] ^ locals[89] & locals[43] ^ locals[59] ^ locals[48]) & locals[14] ^
                 (locals[101] & locals[89] ^ locals[16]) & locals[96] ^ locals[59];
locals[71] = (locals[65] & locals[67]) << 0x1f & ~(locals[6] << 0x1f);
locals[27] = ~((~((locals[97] ^ locals[87] ^ locals[81] ^ locals[60]) & locals[25]) ^ (locals[8] ^ locals[87] ^ locals[81]) & locals[60])
                   & locals[62]) ^ ((locals[94] ^ locals[81] ^ locals[60]) & locals[25] ^ (locals[87] ^ locals[81]) & locals[60]) & locals[97]
                             ^ locals[60];
locals[9] = ~locals[79];
locals[41] = ((((locals[7] & 0xd57f5e7e ^ ~locals[51]) & locals[28] & 0xbe9fb9bb ^
                    ~(locals[7] & 0xffff1e3f) & 0x409e9f6 ^ (locals[7] & 0x950e181e ^ 0x260de9f6) & locals[69]) &
                   locals[93] ^ (~(locals[7] & 0xbd1f58ff) & 0xd7edbf12 ^
                             (locals[7] & 0x951b183e ^ 0xd5e91e12) & locals[69]) & locals[28] ^
                   ~(locals[7] & 0xdaf4f7c5) & locals[69] & 0xb51b183e ^ locals[86] & 0x951f183e) & locals[52] ^
                  (((locals[69] & 0x9c9b18bb ^ 0x2e890833) & locals[28] ^ (locals[69] ^ 0x4090836) & 0xb70b183e) &
                      locals[93] ^ (locals[69] & 0x44fb4eda ^ 0x46e90e12) & locals[28]) & locals[86] ^
                  (locals[7] & 0x250b08fe ^ 0x21024008) & locals[69] ^ 0x409e9f6) & locals[11] ^
                 ((locals[28] & ~locals[51] & 0xbe9fb9bb ^ (locals[69] ^ 0x409e9f6) & 0x260de9f6) & locals[93] ^
                  ~(locals[69] & 0xfdfb5eff) & locals[28] & 0xd7edbf12 ^ locals[69] & 0xb51b183e ^ 0x951f183e) &
                 locals[86] & locals[52] ^ ~(locals[69] & 0xffff5eff) & locals[7] & 0x409e9f6;
locals[94] = ~(~((locals[12] ^ locals[35] ^ locals[10]) & locals[79]) & locals[13]) ^ (locals[9] ^ locals[13]) & locals[50] & locals[12] ^
                 locals[10];
locals[80] = ((((locals[3] & 0x63404621 ^ 0xc8000704) & locals[54] ^ locals[22] & locals[80] & 0x731883d5 ^ 0xc8000704
                      ) & locals[31] ^ (locals[80] & 0x67a31a01 ^ 0x44021600) & ~(~locals[3] & locals[54])) & locals[29] ^
                  (((locals[3] & 0x27e35c21 ^ 0x14fb783c) & locals[54] ^ 0x14fb783c) & locals[80] ^
                   ~(locals[3] & 0x40e10a00) & locals[54] & 0xfbf94ff1 ^ 0xdc1a13d0) & locals[31] ^
                  (~((locals[3] ^ 0xff1da7df) & locals[54]) ^ ~(~locals[3] & locals[54]) & locals[80] & 0xe25820) & 0x67e35e21)
                 & locals[17] ^
                 ((((locals[80] & 0x731883d5 ^ 0xab404125) & locals[29] ^ locals[80] & 0x3318241d ^ 0xbb1845f1) &
                     locals[3] ^ 0x8840c124) & locals[54] ^ 0x4a71802) & locals[31] ^ locals[54] & 0x88e6d926;
locals[42] = ~((locals[89] & (locals[43] ^ locals[54]) ^ locals[49] & locals[54] ^ locals[59]) & locals[17]) ^
                 (locals[89] ^ locals[17] ^ locals[43]) & locals[54] & locals[3] ^ (locals[96] ^ locals[89]) & locals[59] ^ locals[96];
locals[38] = (~(locals[15] & locals[36]) ^ locals[15] & locals[32] ^ locals[88] ^ locals[72]) & locals[85] ^
                 (~(locals[95] & locals[72]) ^ locals[36] ^ locals[32]) & locals[88];
locals[68] = locals[38] ^ locals[36] ^ locals[5];
locals[28] = (locals[6] ^ locals[67]) << 0x1f;
locals[54] = (locals[17] & (locals[43] ^ locals[54]) ^ locals[96]) & locals[89] ^ (~locals[89] ^ locals[17]) & locals[54] & locals[3] ^
                 locals[96] & locals[17] ^ locals[59];
locals[56] = ~(~(locals[6] >>> 1) & locals[67] >>> 1) & locals[65] >>> 1 ^ locals[67] >>> 1;
locals[101] = (locals[50] & locals[12] ^ locals[13] & locals[35]) & (locals[79] ^ locals[10]) ^
                  ((~locals[12] ^ locals[13]) & locals[10] ^ locals[12] ^ locals[13]) & locals[79] ^ locals[13];
locals[74] = ~((~((locals[102] ^ locals[91]) & locals[55]) ^ (locals[102] ^ locals[58]) & locals[74] ^
                    (locals[91] ^ locals[58]) & locals[102] ^ locals[91] ^ locals[58]) & locals[78]) ^
                 (~locals[58] & locals[74] ^ ~locals[91] & locals[55]) & locals[102] ^ locals[74];
locals[95] = ~(((locals[65] ^ locals[67]) & locals[6]) << 0x1f) ^ locals[65] << 0x1f;
locals[17] = (locals[59] ^ locals[89] ^ locals[99]) & locals[96] ^ (locals[89] ^ ~locals[99]) & locals[59] ^ locals[89] ^ locals[17];
locals[29] = (~locals[80] ^ locals[77]) & (locals[24] ^ locals[92]) & locals[63] ^ (~locals[92] ^ locals[53]) & locals[80] ^
                 (locals[92] ^ locals[53]) & locals[77] ^ locals[24] ^ locals[92] ^ locals[53];
locals[25] = (~((locals[8] ^ locals[25]) & locals[60]) ^ (locals[60] ^ locals[25]) & locals[81] ^ (locals[8] ^ locals[60]) & locals[87] ^
                  locals[97] ^ locals[25]) & locals[62] ^ (~locals[25] & locals[81] ^ locals[97] & locals[87]) & locals[60] ^ locals[97] ^
                 locals[25];
locals[45] = ((locals[18] ^ locals[57]) & locals[12] ^ locals[18] ^ locals[57]) & locals[79] ^
                 (locals[12] ^ locals[79]) & locals[50] & (locals[18] ^ locals[57]) ^ locals[12] ^ locals[57];
locals[69] = (locals[79] ^ locals[57]) & locals[18];
locals[51] = ~locals[18];
locals[49] = (locals[103] ^ locals[90]) & locals[105];
locals[8] = (locals[20] & locals[4] ^ locals[83]) >>> 1;
locals[48] = (~((locals[18] ^ ~locals[12]) & locals[57]) ^ locals[51] & locals[12] ^ locals[18]) & locals[39] ^
                 ((locals[79] ^ locals[18]) & locals[12] ^ locals[51] & locals[79]) & locals[50] ^
                 (~((locals[57] ^ locals[9]) & locals[18]) ^ locals[79] ^ locals[57]) & locals[12] ^ locals[69] ^ locals[79];
locals[93] = ~locals[105] ^ locals[90];
locals[43] = ~locals[105] & locals[90];
locals[1] = (locals[6] ^ locals[67]) >>> 1;
locals[23] = (~((~locals[70] ^ locals[105]) & locals[103]) ^ locals[70] ^ locals[105]) & locals[40] ^
                 (locals[93] & locals[70] ^ locals[43] ^ locals[105]) & locals[47] ^ (~locals[49] ^ locals[103] ^ locals[90]) & locals[70] ^
                 locals[103] ^ locals[49] ^ locals[90];
locals[30] = ~locals[65] ^ locals[67];
locals[31] = locals[30] & 0x7fffffff;
locals[57] = ((locals[51] ^ locals[57]) & locals[39] ^ (locals[18] ^ locals[9]) & locals[50] ^ locals[69]) & locals[12] ^
                 (~(~locals[39] & locals[57]) ^ ~locals[50] & locals[79]) & locals[18] ^ locals[57];
locals[86] = (locals[65] & locals[6] ^ locals[67]) & 0x7fffffff;
locals[40] = ~locals[103] & locals[40];
locals[87] = (~(~locals[6] & locals[67]) & locals[65] ^ locals[6]) & 0x7fffffff;
locals[39] = ~(((~locals[103] ^ locals[105] ^ locals[90]) & locals[70] ^ ~locals[90] & locals[105] ^ locals[103] ^ locals[40]) &
                   locals[47]) ^ (locals[40] ^ locals[43]) & locals[70] ^ locals[105];
locals[40] = ((locals[5] ^ locals[32]) & locals[72] ^ locals[5] ^ locals[32]) & locals[88] ^ ~(locals[84] & locals[5]) & locals[36] ^
                 locals[15] & (locals[5] ^ locals[32]) & locals[85] ^ locals[32];
locals[46] = ~(locals[20] >>> 1) & locals[83] >>> 1 ^ locals[4] >>> 1;
locals[55] = ~(~(locals[4] >>> 1) & locals[20] >>> 1) ^ locals[83] >>> 1;
locals[16] = ~locals[56];
locals[43] = locals[31] & locals[16];
locals[3] = locals[54] ^ locals[42];
locals[67] = locals[3] >>> 1;
locals[18] = ((locals[11] ^ locals[7]) & locals[93] ^ locals[105] ^ locals[90]) & locals[47] ^ (~locals[90] ^ locals[52]) & locals[7] ^
                 (locals[90] ^ locals[52]) & locals[11] ^ locals[90];
locals[22] = locals[18] ^ locals[52];
locals[49] = (locals[80] ^ locals[77]) & locals[63];
locals[15] = ~((~locals[49] ^ locals[80] ^ locals[77]) & locals[24]) ^ (locals[80] ^ locals[49] ^ locals[77]) & locals[92] ^ locals[80];
locals[9] = (locals[17] & locals[3] ^ locals[54] & locals[42]) << 0x1f ^ 0x7fffffff;
locals[2] = locals[2] << 0x1f;
locals[21] = locals[21] << 0x1f;
locals[20] = locals[20] << 0x1f;
locals[69] = ~locals[2] & locals[20] ^ locals[21];
locals[49] = ~locals[77];
locals[51] = locals[105] ^ locals[90];
locals[80] = ((locals[49] ^ locals[92]) & locals[63] ^ (locals[49] ^ locals[53]) & locals[80] ^ locals[49] & locals[53] ^ locals[92]) &
            locals[24] ^ (~(~locals[63] & locals[92]) ^ locals[80] & locals[53]) & locals[77] ^ locals[80];
locals[6] = (~(locals[51] & locals[7]) ^ locals[51] & locals[11]) & locals[47];
locals[14] = locals[6] ^ (locals[11] ^ locals[7]) & locals[90] ^ locals[11];
locals[81] = locals[68] >>> 1;
locals[24] = ~locals[81] & locals[40] >>> 1;
locals[47] = ((locals[51] ^ locals[52]) & locals[7] ^ (locals[7] ^ locals[52]) & locals[11] ^ locals[105] ^ locals[52]) & locals[47];
locals[11] = locals[47] ^ (~locals[104] ^ locals[90]) & locals[7] ^ locals[11];
locals[70] = locals[42] >>> 1 & ~(locals[54] >>> 1) ^ locals[54] >>> 1 ^ 0x80000000;
locals[7] = ~locals[1] & locals[37];
locals[68] = locals[40] ^ locals[68];
locals[51] = locals[68] >>> 1;
locals[93] = ~((locals[4] & locals[83]) << 0x1f) ^ locals[20];
locals[4] = ~(locals[38] << 0x1f);
locals[49] = locals[33] << 0x1f;
locals[83] = ~locals[49] & locals[40] << 0x1f ^ locals[49] & locals[4] ^ 0x7fffffff;
locals[7] = ~((~((~((~((~locals[31] ^ locals[56]) & locals[1]) ^ locals[43]) & locals[37]) ^ ~locals[43] & locals[1] ^ locals[31] ^
                      locals[56]) & locals[87] & locals[86]) ^
                   (~((~locals[7] ^ locals[1]) & locals[86]) ^ locals[1] ^ locals[7]) & locals[31] & locals[56] ^ locals[1] ^ locals[37]) * 2);
locals[49] = ((~(((~(locals[86] & locals[16]) ^ locals[56]) & locals[1] ^ locals[86]) & locals[37]) ^
                   (locals[56] ^ ~locals[1]) & locals[86] ^ locals[56]) & locals[31] ^
                  (((locals[31] ^ locals[56]) & locals[1] ^ locals[56] ^ locals[43]) & locals[37] ^ (locals[56] ^ locals[43]) & locals[1] ^
                   locals[31] ^ locals[56]) & locals[87] & locals[86] ^ locals[56] & (locals[1] ^ locals[37])) * 2;
locals[38] = locals[49] ^ locals[7];
locals[32] = (locals[33] ^ locals[36] & locals[32] ^ locals[5]) >>> 1;
locals[52] = ~(locals[40] >>> 1) & locals[32] ^ ~locals[32] & locals[81] ^ 0x80000000;
locals[53] = ~locals[23];
locals[103] = ((locals[23] ^ locals[66]) & locals[73] ^ (locals[53] ^ locals[73]) & locals[39]) & locals[19] ^
                  ~((~locals[19] ^ locals[73]) & locals[41]) & locals[66] ^ (~(~locals[73] & locals[23]) ^ locals[73]) & locals[39] ^
                  locals[73];
locals[20] = ~(~locals[21] & locals[2]) ^ locals[20];
  }
}
