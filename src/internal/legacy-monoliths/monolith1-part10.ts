// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part10 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[47] = ~((((locals[32] ^ locals[23] ^ locals[24]) & locals[14] ^ locals[32] ^ locals[23] ^ locals[24]) & locals[13] ^
                    (~(locals[52] & locals[14]) ^ locals[89]) & locals[23] & locals[24] ^ locals[52] & locals[14] ^ locals[89]) & locals[7]) ^
                 locals[14];
locals[23] = (((locals[12] & (locals[42] ^ locals[36]) ^ locals[42] ^ locals[36]) & locals[40] ^ locals[42] ^ locals[36]) & locals[67] ^
                  locals[42] ^ locals[36] ^ locals[72]) & locals[57] ^ ~(locals[53] & locals[42] & locals[36]) & locals[67] ^ locals[40];
locals[24] = ~((((~((locals[60] ^ locals[69]) & locals[70]) ^ locals[60] & locals[69] ^ locals[6]) & locals[9] ^
                     (~(locals[60] & locals[70]) ^ locals[6]) & locals[69]) & locals[45] ^
                    ((locals[9] ^ locals[69]) & locals[70] ^ locals[9] & locals[30] ^ locals[69]) & locals[6] ^ locals[69] ^ locals[70]) &
                   locals[75]) ^ ~(~(locals[9] & ~locals[45] & locals[6]) & locals[70]) & locals[69];
locals[57] = ~(locals[68] & locals[70]) ^ locals[102];
locals[13] = ~((~(((locals[54] ^ locals[68]) & locals[70] ^ locals[102] ^ locals[54]) & locals[9]) ^ locals[70]) & locals[105]) ^
                 (locals[54] & locals[57] ^ locals[70]) & locals[9];
locals[37] = locals[34] ^ locals[37];
locals[36] = locals[37] >>> 0x1f;
locals[42] = ((((locals[102] ^ locals[69]) & locals[70] ^ locals[102] & locals[30] ^ locals[69]) & locals[9] ^ locals[57] & locals[69]) &
                  locals[105] ^
                  (~((~(locals[68] & locals[9]) ^ locals[102]) & locals[70]) ^ locals[102] ^ locals[68] & locals[9]) & locals[69]) & locals[54]
                 ^ (((~(locals[102] & locals[30]) ^ locals[69]) & locals[70] ^ locals[102]) & locals[9] ^ locals[70]) & locals[105] ^
                 locals[9] & locals[88];
locals[32] = (~((locals[7] & locals[89]) >>> 0x1f) ^ locals[73]) & 1;
locals[57] = (~locals[32] ^ locals[31]) & locals[107] ^ locals[56] ^ locals[31];
locals[68] = ~locals[44] & locals[89];
locals[73] = ~((locals[57] ^ locals[5]) & locals[46]) ^ locals[57] & locals[5] ^ locals[32];
locals[72] = ~(((~locals[68] ^ locals[44]) & locals[38] ^ ~locals[38] & locals[8] & locals[7]) & locals[14]) ^
                 (locals[68] ^ locals[44]) & locals[38] ^ locals[8];
locals[68] = ~(((locals[105] & locals[90] ^ ~(locals[102] & locals[90]) ^ locals[9] ^ locals[70]) & locals[54] ^
                    (~(locals[102] & locals[90]) ^ locals[9] ^ locals[70]) & locals[105]) & locals[69]) ^ locals[105] ^ locals[70];
locals[43] = ~locals[44] & locals[7];
locals[105] = ((((~locals[17] ^ locals[22]) & locals[69] ^ locals[17]) & locals[70] ^ ~locals[22] & locals[69] ^ locals[17]) & locals[9] ^
                   locals[19] & locals[69] ^ locals[70] ^ locals[22]) & locals[92] ^
                  (~(locals[30] & locals[17]) & locals[70] ^ locals[17] ^ locals[22]) & locals[9] ^ locals[70] ^ locals[22];
locals[30] = ~(locals[14] * 2) ^ locals[89] * 2;
locals[102] = ~locals[14] ^ locals[7];
locals[54] = ~((((locals[6] ^ locals[75]) & locals[70] ^ locals[6] ^ locals[75]) & locals[45] ^ locals[6] & locals[88]) & locals[69]) ^
                 locals[75] ^ locals[70];
locals[6] = (~((~(((locals[52] ^ locals[7]) & locals[44] ^ locals[7]) & locals[8]) ^ locals[43]) & locals[38]) ^ locals[8] & locals[89]) &
            locals[14] ^ (~(locals[52] & locals[44]) & locals[38] ^ locals[89]) & locals[8] ^ locals[38];
locals[52] = (~locals[5] ^ locals[46]) & locals[107];
locals[52] = (~locals[52] ^ locals[5] ^ locals[46]) & locals[31] ^ (locals[52] ^ locals[5] ^ locals[46]) & locals[32] ^ locals[52] ^
                 locals[46];
locals[57] = (~locals[54] ^ locals[24]) & 0x80000000;
locals[7] = (locals[14] & locals[7]) * 2 & ~(locals[89] * 2);
locals[8] = ~((~(~locals[38] & locals[14]) ^ locals[38]) & locals[8] & locals[89]) ^
                ~((~locals[43] ^ locals[8]) & locals[14]) & locals[38] ^ locals[8];
locals[69] = (~((~((~(locals[90] & locals[22]) ^ locals[9] ^ locals[70]) & locals[69]) ^ locals[70] ^ locals[22]) & locals[92] ^
                    (locals[9] & locals[18] ^ locals[49]) & locals[17] ^ (locals[88] ^ locals[22]) & locals[9] ^ locals[70] ^ locals[22]) ^
                  locals[105]) &
                 (((~(locals[90] & locals[92]) ^ locals[9] ^ locals[70]) & locals[69] ^ locals[49]) & locals[17] ^
                  locals[9] & locals[19] & locals[92] ^ locals[70] ^ locals[22]);
locals[89] = ~((locals[69] ^ locals[105]) & locals[55]) & locals[34] ^ locals[39];
locals[88] = ~(~(~locals[2] & locals[54]) & locals[24] & 0x80000000) ^ locals[2] & 0x80000000;
locals[90] = (locals[8] ^ locals[6]) & locals[72];
locals[9] = ~locals[90] ^ locals[6];
locals[18] = ~locals[102] & locals[40];
locals[14] = ((~((~locals[23] ^ locals[41]) & locals[72]) ^ locals[23] ^ locals[41]) & locals[6] ^
                  locals[8] & (~locals[23] ^ locals[41]) & locals[72] ^ locals[23]) & locals[20] ^ ~(locals[9] & locals[23]) & locals[41] ^
                 locals[90] ^ locals[6];
locals[8] = locals[12] & (~locals[18] ^ locals[102]);
locals[17] = ~((~(((~((locals[40] ^ ~locals[12]) & locals[102]) ^ locals[12] ^ locals[40]) & locals[67] ^ locals[18]) & locals[47]) ^
                    (~((~locals[53] ^ locals[40]) & locals[102]) ^ locals[12] ^ locals[40]) & locals[67] ^ locals[40]) & locals[25]) ^
                 (~((~locals[8] ^ locals[18] ^ locals[102]) & locals[47]) ^ locals[8] ^ locals[18] ^ locals[102]) & locals[67] ^ locals[40];
locals[105] = ~locals[69] ^ locals[105];
locals[69] = locals[105] & locals[55];
locals[70] = (~(locals[105] & locals[34]) ^ locals[69]) & locals[39] ^ locals[34] & locals[55];
locals[32] = (~((~locals[56] ^ locals[107]) & locals[32]) ^ locals[56] ^ locals[107]) & locals[5] ^
                 ~(((locals[32] ^ locals[5]) & locals[107] ^ locals[32] ^ locals[5]) & locals[31]) ^
                 ~((locals[32] ^ locals[5]) & locals[56]) & locals[46] ^ locals[32];
locals[8] = ~(~(~locals[30] & locals[71]) & locals[7] & 0xffffffd0) ^ locals[71] & 0x2f ^ locals[30];
locals[53] = (locals[69] ^ locals[34]) & locals[39] ^ ~locals[34] & locals[55];
locals[34] = ~locals[102] & locals[47];
locals[107] = ~((((locals[47] ^ locals[40]) & locals[102] ^ locals[47]) & locals[25] ^ (locals[34] ^ locals[102]) & locals[40]) &
                    locals[12] & locals[67]) ^
                  ~((~(locals[67] & (~locals[18] ^ locals[102])) ^ locals[18] ^ locals[102]) & locals[47]) & locals[25] ^ locals[40];
locals[56] = ~((locals[9] ^ locals[23] ^ locals[20]) & locals[41]) ^ (locals[90] ^ locals[6] ^ locals[23]) & locals[20];
locals[20] = ~(locals[9] & locals[20]) & locals[41] ^ locals[20];
locals[5] = locals[20] ^ locals[14];
locals[55] = ~(~(~locals[14] & locals[56]) & locals[20]) ^ locals[56];
locals[90] = ~locals[3];
locals[31] = ~locals[89] & locals[70];
locals[69] = ~((~((locals[53] ^ locals[29]) & locals[3]) ^ (locals[53] ^ locals[70]) & locals[89] ^ locals[70] ^ locals[29]) & locals[21])
                 ^ (~(locals[90] & locals[29]) ^ locals[31] ^ locals[89] ^ locals[3]) & locals[53];
locals[6] = ~(~(locals[30] & locals[71]) & locals[7]) & 0x2f ^ locals[30];
locals[2] = (locals[24] & locals[2] ^ locals[54]) & 0x80000000;
locals[54] = (~locals[21] ^ locals[29]) & locals[3];
locals[31] = (~(((~((~locals[70] ^ locals[21]) & locals[3]) ^ locals[70] ^ locals[21]) & locals[29] ^
                     (~(~locals[70] & locals[21]) ^ locals[70]) & locals[3] ^ locals[70] ^ locals[21]) & locals[89]) ^
                  (~locals[54] ^ locals[29]) & locals[70] ^ locals[54] ^ locals[29]) & locals[53] ^
                 (~((~((~(locals[90] & locals[89]) ^ locals[3]) & locals[70]) ^ locals[3]) & locals[29]) ^ locals[31] ^ locals[3]) &
                 locals[21] ^ locals[31] ^ locals[90] & locals[29] ^ locals[3];
locals[7] = ~(((locals[7] ^ 0xffffffd0) & locals[71] ^ locals[7] ^ 0xffffffd0) & locals[30]) ^ locals[71] & 0x2f ^ locals[7];
locals[14] = ~locals[56] & locals[20] ^ locals[14];
locals[9] = ~locals[7];
locals[18] = locals[9] ^ locals[8];
locals[56] = (locals[5] ^ locals[55]) >>> 0x1f;
locals[71] = locals[18] & locals[6] ^ locals[9] & locals[8];
locals[30] = (locals[21] ^ ~locals[53]) & locals[3];
locals[19] = ((locals[100] & 0x2331b559 ^ 0xca0c9a04) & locals[65] ^ locals[100] & 0xe91d0f54 ^ 0x9683a508) &
                 locals[1] ^ ~(((locals[71] ^ 0x42cac889) & 0xdeeefaaf ^ locals[100] & 0x5b95a318) & locals[65]) ^
                 (locals[71] & 0xfddf4ff6 ^ 0xe7b1b03f) & locals[100];
locals[54] = locals[89] & ~locals[53];
locals[21] = ((~((~locals[30] ^ locals[53] ^ locals[21]) & locals[89]) ^ locals[53] ^ locals[21] ^ locals[30]) & locals[70] ^
                  locals[90] & locals[53] & locals[89] & locals[21]) & locals[29] ^
                 (~((~locals[54] ^ locals[53]) & locals[21]) ^ locals[53] ^ locals[54]) & locals[70] & locals[3] ^ locals[53] ^ locals[21];
locals[3] = ~((locals[55] & locals[5]) >>> 0x1f) & 1;
locals[105] = (((locals[32] ^ locals[52]) & locals[73] ^ locals[116] & 0x38550682) & 0xbcf7dfbf ^
                   (locals[116] & 0x7a55e6fa ^ 0xc010010) & locals[66] ^ 0xff5ea8d0) & locals[87] ^
                  ((locals[73] ^ 0x42002040) & locals[66] & 0xdea23fc5 ^ 0xbcf7dfbf) & locals[32] ^
                  (locals[116] & 0x42002040 ^ locals[52] & locals[73] ^ 0xaa03745) & locals[66] & 0xdea23fc5;
locals[30] = ~((locals[5] & locals[55]) * 2) & locals[14] * 2 ^ locals[55] * 2 ^ 1;
locals[89] = ((locals[14] & (locals[5] ^ locals[55])) >>> 0x1f ^ ~(locals[5] >>> 0x1f)) & 1;
locals[54] = (~locals[47] ^ locals[25]) & locals[102];
locals[29] = locals[47] ^ locals[25] ^ locals[54];
locals[102] = ((locals[40] ^ locals[29]) & locals[12] ^ locals[40] & locals[29] ^ locals[47] ^ locals[25] ^ locals[54]) & locals[67] ^
                  (~locals[34] ^ locals[102] ^ locals[40]) & locals[25] ^ locals[34] ^ locals[102];
locals[54] = (~((~(locals[42] & (~locals[88] ^ locals[57])) ^ locals[88] ^ locals[57]) & locals[13]) ^ locals[88] ^ locals[57]) &
                 locals[2];
locals[29] = locals[13] & ~locals[57];
locals[53] = ~(locals[102] & locals[17]) & locals[107] ^ locals[102];
locals[34] = (locals[14] ^ locals[5]) * 2;
locals[55] = ~(~(~(locals[14] * 2) & locals[5] * 2) & locals[55] * 2) ^ locals[5] * 2;
locals[12] = ((locals[65] & 0xdeeefaaf ^ locals[1] & 0x9683a508) & locals[9] ^ ~(locals[9] & locals[100] & 0x220b009) ^
                  locals[7]) & locals[8] ^
                 ((locals[1] & 0x9683a508 ^ locals[100] & 0x220b009) & locals[18] ^ ~(locals[18] & locals[65] & 0xdeeefaaf) ^
                  locals[7] ^ locals[8]) & locals[6] ^
                 ((locals[100] & 0x4c6f5fa7 ^ 0xb1d054f2) & locals[65] ^ locals[100] & 0x484c7aae ^ 0x315255fa) &
                 locals[1] ^ (locals[100] & 0x697d6fff ^ 0xaeccfec1) & locals[65] ^ locals[100] & 0x94a30508;
locals[18] = locals[12] ^ 0x7132053e;
locals[8] = ~locals[18];
locals[90] = ~(((locals[100] & 0x6f5eeafe ^ 0x10812108) & locals[65] ^ (locals[71] ^ 0x6818008) & 0x9683a508 ^
                    locals[100] & 0xeb3c8a55) & locals[1]) ^ (locals[100] & 0x17f3c193 ^ 0xdeeefaaf) & locals[65] ^
                 (locals[71] ^ 0x184e5fc9) & locals[100];
locals[5] = ~locals[19] & locals[18];
locals[20] = locals[100] & 0xeffffad3 ^ locals[5];
locals[67] = ~(((locals[8] & 0x2331b559 ^ locals[1] & 0xfddf4ff6 ^ locals[65] & 0x7132053e) & locals[19] ^
                    ((locals[65] & 0x21110550 ^ locals[18]) & 0xfddf4ff6 ^ locals[100] & 0x220b009 ^ 0x13508) & locals[1]
                    ^ ((locals[100] ^ 0xfececeef) & 0x2331b559 ^ locals[18] & 0x7132053e) & locals[65] ^
                    locals[100] & 0x201a508 ^ 0xdecffae7) & locals[90]) ^
                 ((locals[100] & 0xa9f747fc ^ 0xec07032a) & locals[65] ^
                  (locals[100] & 0x484d4fa6 ^ locals[5] ^ 0xd262f5cd) & 0xfddf4ff6) & locals[1] ^
                 (locals[20] ^ 0xcfdffbd9) & locals[65] & 0x7132053e;
locals[7] = locals[66] & 0xdea23fc5;
locals[22] = (((locals[87] ^ 0xdbbfffff) & 0x67482040 ^ locals[52] & 0xbcf7dfbf ^ locals[7]) & locals[32] ^
                  (locals[87] & 0x67482040 ^ ~locals[7]) & locals[52]) & locals[73] ^
                 ((locals[116] & 0xbcf7dfbf ^ 0x5214feeb) & locals[66] ^ (locals[91] ^ 0x7f493ec1) & locals[87] ^
                  locals[116] & 0x9ca21f85 ^ 0x5ba869ee) & locals[32] ^
                 ((locals[116] & 0xe2e23945 ^ 0x1d1ddebb) & locals[66] ^ locals[116] & 0xc6b73947 ^ 0xa7f6e17e) &
                 locals[87] ^ (locals[116] & 0xfef7ffff ^ 0xc51ed62b) & locals[66] ^ locals[16] ^ 0x1ba069ee;
locals[6] = locals[57] & (~locals[42] ^ locals[13]);
locals[70] = ~(((locals[88] & (~locals[42] ^ locals[13]) ^ ~locals[6] ^ locals[42] ^ locals[13]) & locals[2] ^ locals[6]) & locals[68]) ^
                 (locals[2] & (~locals[88] ^ locals[57]) ^ locals[57] ^ locals[42]) & locals[13] ^ locals[42];
locals[6] = (~locals[29] ^ locals[68]) & locals[42] ^ (locals[68] ^ ~locals[57]) & locals[13] ^ locals[57] ^ locals[68] ^ locals[54];
locals[2] = ~locals[107] & locals[102] ^ locals[17];
locals[7] = ((~locals[52] & 0xbcf7dfbf ^ locals[87] & 0xdbbfffff) & locals[73] ^
                 ((locals[116] ^ 0xcfbee16e) & locals[66] ^ locals[116] & 0xdfaa3fc5 ^ 0x18a049ae) & 0xbcf7dfbf ^
                 (locals[91] ^ 0xc3bee17e) & locals[87]) & locals[32] ^
                (((locals[116] ^ 0x10011e91) & locals[66] & 0xbcf7dfbf ^ locals[116] & 0x191d0682 ^ locals[52] & locals[73]) &
                    0xdbbfffff ^ 0x64e1572f) & locals[87] ^ locals[7];
locals[71] = (locals[100] & 0xf9d547d2 ^ 0x41da49d0) & locals[65];
locals[29] = ((locals[68] ^ locals[29]) & locals[42] ^ (locals[57] ^ locals[68]) & locals[13] ^ ~locals[54] ^ locals[57] ^ locals[68]) &
                 locals[6];
locals[52] = locals[29] & locals[70];
locals[57] = (((locals[100] & 0xdeeefaaf ^ locals[65] ^ locals[18] ^ 0x8261f5ab) & locals[1] ^ locals[100] & 0x96a3b509) &
                  0xfddf4ff6 ^ ((locals[1] ^ locals[18]) & 0xfddf4ff6 ^ 0x220b009) & locals[19] ^ locals[71] ^ locals[18] ^
                  0x5223b06f) & locals[90] ^
                 (locals[5] & 0xfddf4ff6 ^ locals[71] ^ locals[100] & 0x96a3b509 ^ 0x8ccd7ac8) & locals[1] ^
                 locals[100] & 0x9683a508 ^ locals[4] ^ locals[5] ^ 0x7132053e;
locals[17] = ~locals[102] ^ locals[17];
locals[73] = ~(~(locals[2] >>> 0x1f & ~(locals[53] >>> 0x1f)) & locals[17] >>> 0x1f) ^ locals[53] >>> 0x1f;
locals[5] = ~(~locals[31] & locals[21]) & locals[69] ^ locals[31];
locals[102] = locals[17] * 2 & ~(locals[2] * 2) & ~(locals[53] * 2) ^ 1;
locals[13] = locals[116] & 0x7a5cfefb ^ locals[87] & 0xa4fec13e;
locals[54] = ~locals[105] ^ locals[7];
locals[4] = ~locals[7];
  }
}
