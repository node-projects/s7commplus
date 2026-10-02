// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part4 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[120] = ~((((locals[39] ^ locals[173]) & locals[52] ^ locals[141] & locals[85] ^ locals[39]) & locals[142] ^
                     (~(locals[52] & locals[171]) ^ locals[35]) & locals[141] ^ locals[52]) & locals[42]) ^
                  ((~((~(~locals[52] & locals[142]) ^ locals[52]) & locals[35]) ^ locals[142]) & locals[39] ^ ~locals[142] & locals[52]) &
                  locals[141] ^ (locals[23] & locals[142] ^ locals[39]) & locals[52] ^ locals[142];
locals[147] = (~((~(((~locals[144] ^ locals[134]) & locals[112] ^ locals[134]) & locals[135]) ^ locals[101] & locals[134] ^
                      locals[144]) & locals[73]) ^ locals[45] & locals[134]) & locals[139] ^
                  (~((~locals[27] ^ locals[73]) & locals[135]) ^ locals[73] ^ locals[27]) & locals[134] ^ locals[73];
locals[27] = (locals[141] ^ ~locals[52]) & locals[39];
locals[141] = ~((~((locals[27] ^ locals[52] ^ locals[141]) & locals[142]) ^ locals[141] & locals[23] ^ locals[52]) & locals[42]) ^
                  (~((locals[52] ^ locals[141]) & locals[39]) ^ locals[52] ^ locals[141]) & locals[142] ^ locals[27] ^ locals[141];
locals[169] = locals[141] >>> 0x1e;
locals[27] = (locals[38] ^ locals[107]) & locals[102];
locals[47] = (~(locals[174] >>> 0x1e) & locals[169] ^ ~(locals[120] >>> 0x1e)) & 3;
locals[101] = (~(~locals[107] & locals[102]) ^ locals[107]) & locals[31];
locals[45] = ~(((~((~locals[27] ^ locals[31] ^ locals[107]) & locals[145]) ^ locals[27] ^ locals[31] ^ locals[107]) & locals[67] ^
                    (~locals[101] ^ locals[102]) & locals[145] ^ locals[101] ^ locals[102]) & locals[138]) ^ locals[102];
locals[40] = ~(((locals[73] ^ locals[112]) & locals[135] ^ (~locals[144] ^ locals[134] ^ locals[112]) & locals[73] ^ locals[134]) &
                   locals[139]) ^ (locals[144] ^ ~locals[111] ^ locals[112]) & locals[73];
locals[101] = (locals[141] & locals[174] ^ locals[120]) >>> 0x1e;
locals[73] = ~(~locals[148] & locals[40]) & locals[147] ^ locals[148];
locals[31] = ~locals[107] & locals[31];
locals[142] = ~((~((locals[91] ^ locals[74]) & locals[167]) ^ locals[114] ^ locals[91]) & locals[24]) ^
                  (~((locals[91] ^ locals[74]) & locals[24]) ^ locals[114] ^ locals[91]) & locals[170] ^ locals[136] ^ locals[91];
locals[91] = (locals[136] & locals[91] ^ locals[170] ^ locals[32]) & locals[114] ^ (locals[170] ^ locals[22] ^ locals[91]) & locals[136] ^
                 locals[91];
locals[136] = ~(~(locals[120] >>> 0x1e) & locals[169]) ^ ~locals[169] & locals[174] >>> 0x1e;
locals[67] = (locals[38] ^ locals[107]) & locals[67];
locals[74] = locals[31] ^ locals[67];
locals[67] = ~((~(locals[102] & locals[74]) & locals[145] ^ locals[102]) & locals[138]) ^ locals[102] ^ locals[31] ^ locals[67];
locals[38] = locals[141] << 2;
locals[169] = (~(locals[174] << 2) & locals[38] ^ ~(locals[120] << 2)) & 0xfffffffc;
locals[149] = ((~((~(locals[35] & (~locals[26] ^ locals[65])) ^ locals[26]) & locals[39]) ^ locals[35] & locals[65]) & locals[93] ^
                   (~(locals[85] & locals[26]) ^ locals[35]) & locals[39] ^ locals[35]) & locals[42] ^
                  ((~(locals[23] & locals[65]) ^ locals[26]) & locals[35] ^ locals[26] ^ locals[65]) & locals[93] ^
                  (locals[26] ^ locals[65]) & locals[35] ^ locals[26];
locals[22] = locals[90] ^ locals[175] & locals[140];
locals[107] = ~(locals[175] & locals[91]) ^ locals[90];
locals[135] = ((~((locals[90] & locals[133] ^ ~(locals[63] & locals[140])) & locals[142]) ^
                    (~(locals[133] & locals[140]) ^ locals[108]) & locals[90] ^ locals[140]) & locals[91] ^
                   (~(locals[108] & locals[22]) ^ locals[90]) & locals[142] ^ locals[108] & locals[175]) & locals[44] ^
                  (~(locals[108] & locals[140] & locals[107]) ^ locals[108] ^ locals[90]) & locals[142] ^ locals[108] ^ locals[90];
locals[139] = ~(((~((~((locals[39] ^ locals[77]) & locals[35]) ^ locals[42]) & locals[75]) ^ locals[85] & locals[42] ^ locals[35]) &
                      locals[48] ^ (locals[75] & locals[39] ^ locals[42]) & locals[35] ^ locals[42] ^ locals[39]) & locals[79]) ^
                  (~(~locals[48] & locals[75] & locals[35]) ^ locals[35]) & locals[39] ^ locals[35];
locals[147] = ~(~(locals[147] & locals[148]) & locals[40]) ^ locals[147];
locals[111] = ~(locals[120] << 2) & locals[174] << 2 ^ locals[38] ^ 3;
locals[144] = (~(locals[146] & locals[49]) & 1 ^ locals[43] & locals[49]) & ~locals[66] & locals[86] ^
                  ~locals[43] & locals[146] & locals[49] ^ locals[66] & ~((locals[108] ^ locals[44]) >>> 0x1f & locals[49]);
locals[134] = locals[67] ^ locals[45];
locals[40] = locals[40] ^ locals[148];
locals[31] = locals[118] << 2 ^ ~(locals[51] << 2);
locals[32] = (locals[89] ^ locals[110]) >>> 0x1e;
locals[172] = (~((~((locals[78] ^ locals[116]) & locals[90]) ^ locals[78] ^ locals[116]) & locals[143]) ^ locals[78] & locals[175] ^
                   locals[116] ^ locals[90]) & locals[44] ^ locals[143] ^ locals[116] ^ locals[172];
locals[173] = ~(locals[110] >>> 0x1e) & locals[89] >>> 0x1e;
locals[116] = (locals[88] >>> 0x1e & ~locals[32] ^ ~locals[173]) & 3;
locals[27] = ~(~(locals[40] << 2) & locals[73] << 2) ^ (locals[40] ^ locals[147]) << 2;
locals[38] = ~((locals[120] & locals[174]) << 2) ^ locals[38];
locals[112] = (~(locals[112] >>> 0x1f) & locals[86] ^ locals[66]) & (locals[108] ^ locals[90]) >>> 0x1f ^
                  ~(~locals[146] & locals[43] & locals[49]) & 1;
locals[66] = locals[36] & locals[28];
locals[49] = ((locals[46] ^ ~locals[172] ^ locals[28] ^ locals[84]) & locals[119] ^ locals[172] ^ locals[66]) & locals[64] ^
                 (locals[172] ^ locals[66]) & locals[119] ^ locals[172] ^ locals[66];
locals[121] = ~locals[67] & (~(locals[138] & locals[145] & locals[102] & locals[74]) ^ locals[138] ^ locals[102]);
locals[86] = ~locals[121];
locals[138] = ~((~((~locals[37] ^ locals[84]) & locals[28]) ^ locals[64]) & locals[46]) & locals[119] ^
                  ~((~(~locals[28] & locals[119]) ^ locals[28]) & locals[172] & locals[84]) & locals[64];
locals[78] = (locals[40] ^ locals[147] & locals[73]) << 2;
locals[37] = ~((~((~((~((locals[172] ^ locals[46]) & locals[28]) ^ locals[46]) & locals[84]) ^ ~locals[172] & locals[28] ^ locals[46])
                      & locals[119]) ^ (locals[36] & locals[172] ^ locals[84]) & locals[28] ^ locals[84]) & locals[64]) ^
                 ((~(locals[36] & locals[172]) ^ locals[84]) & locals[28] ^ locals[172] ^ locals[46]) & locals[119] ^
                 ~locals[66] & locals[172];
locals[64] = ~(locals[89] << 2) & locals[88] << 2 ^ locals[110] << 2 ^ 3;
locals[45] = locals[45] & locals[121];
locals[66] = ~locals[45];
locals[67] = ~(locals[138] & locals[49]) & locals[37] ^ locals[138];
locals[52] = ~locals[93];
locals[74] = ~(locals[110] << 2);
locals[119] = (~(locals[52] & locals[65]) ^ locals[93]) & locals[26];
locals[28] = (((locals[110] ^ locals[88]) & locals[89]) << 2 ^ locals[74]) & 0xfffffffc;
locals[114] = locals[93] & (~locals[26] ^ locals[65]);
locals[102] = (~(((locals[171] & locals[93] ^ locals[39] ^ locals[35]) & locals[26] ^ locals[85] & locals[93] ^ locals[39] ^ locals[35]) &
                     locals[65]) ^ (~(locals[23] & locals[93]) ^ locals[39]) & locals[26] ^ locals[39] ^ locals[23] & locals[93]) & locals[42]
                  ^ ((~locals[119] ^ locals[65] ^ locals[93]) & locals[39] ^ locals[114] ^ locals[26]) & locals[35] ^
                  (~(locals[52] & locals[26]) ^ locals[93]) & locals[65] ^ locals[93];
locals[84] = (~locals[75] ^ locals[48]) & locals[35];
locals[43] = (~(locals[85] & locals[48]) ^ locals[35]) & locals[42];
locals[84] = (~(((~locals[84] ^ locals[75] ^ locals[48]) & locals[42] ^ locals[75] ^ locals[84] ^ locals[48]) & locals[39]) ^ locals[35])
            & locals[79] ^ ((~locals[43] ^ locals[35] ^ locals[85] & locals[48]) & locals[75] ^ locals[35]) & locals[39];
locals[85] = locals[85] & locals[39];
locals[36] = (~locals[85] ^ locals[35]) & locals[48];
locals[85] = ~(((~((~((locals[23] ^ locals[48]) & locals[35]) ^ locals[39] ^ locals[48]) & locals[42]) ^
                     (~(locals[23] & locals[48]) ^ locals[39]) & locals[35] ^ locals[39] ^ locals[48]) & locals[75] ^
                    (locals[43] ^ locals[48]) & locals[39] ^ locals[35]) & locals[79]) ^
                 (~((~locals[36] ^ locals[35] ^ locals[85]) & locals[42]) ^ locals[35] ^ locals[36] ^ locals[85]) & locals[75] ^ locals[85];
locals[23] = locals[95] ^ locals[137];
locals[43] = ~((~(locals[112] & locals[23]) ^ locals[33] ^ locals[137]) & locals[61]) ^
                 (locals[23] & locals[61] ^ locals[33] ^ locals[137]) & locals[144] ^ locals[23] & locals[71] ^ locals[137];
locals[172] = (((locals[108] & locals[175] ^ locals[63] & locals[140]) & locals[91] ^
                    (locals[108] ^ locals[133] & locals[140]) & locals[90] ^ locals[108] ^ locals[140]) & locals[142] ^
                   ((~(locals[175] & locals[140]) ^ locals[90]) & locals[91] ^ locals[90]) & locals[108] ^ locals[90]) & locals[44] ^
                  (~(locals[140] & locals[107]) & locals[108] ^ locals[90]) & locals[142] ^ locals[108] ^ locals[90];
locals[63] = (locals[40] & locals[147] ^ locals[73]) >>> 0x1e;
locals[107] = ~(((~(locals[170] & locals[166]) ^ locals[24]) & locals[167] ^ locals[170] & locals[166]) & locals[108]) & locals[90] ^
                  (~(locals[175] & locals[44]) ^ locals[90]) & locals[167] & locals[170] & locals[24] ^ locals[44];
locals[75] = ~((locals[134] & locals[86] & locals[66]) >>> 0x1e) & 3;
locals[79] = locals[139] >>> 0x1e;
locals[36] = ~(locals[84] >>> 0x1e) & locals[85] >>> 0x1e ^ locals[79];
locals[46] = ~(~(locals[85] >>> 0x1e) & locals[79]) ^ locals[84] >>> 0x1e;
locals[48] = locals[66] << 2;
locals[166] = ~((((~((~locals[170] ^ locals[24]) & locals[44]) ^ locals[170] ^ locals[24]) & locals[167] ^
                      (~(locals[166] & locals[44]) ^ locals[24]) & locals[170]) & locals[108] ^ locals[44] ^ locals[24]) & locals[90]) ^
                  ~locals[44] & locals[24];
locals[177] = ~((locals[84] & locals[139]) << 2) ^ locals[85] << 2;
locals[146] = locals[74] & locals[89] << 2 ^ locals[88] << 2 ^ 3;
locals[24] = (locals[42] ^ locals[35]) & locals[93];
locals[133] = ~(~(locals[86] << 2) & locals[48]) & locals[134] << 2 ^ locals[48];
locals[167] = (~((locals[112] ^ locals[33]) & locals[61]) ^ locals[95] & locals[137] ^ locals[23] & locals[71] ^ locals[33]) & locals[144]
                  ^ (~(~locals[112] & locals[61]) ^ locals[71] & locals[137]) & locals[33] ^ locals[137];
locals[71] = ~locals[112] ^ locals[61];
locals[93] = (((locals[42] ^ locals[35] ^ locals[24]) & locals[26] ^ locals[42] ^ locals[35] ^ locals[24]) & locals[39] ^
                  (locals[77] ^ locals[26]) & locals[93] ^ locals[26]) & locals[65] ^
                 ~((~((locals[119] ^ locals[65] ^ locals[93]) & locals[42]) ^ locals[114] ^ locals[26] ^ locals[65]) & locals[35]) ^
                 (~(locals[42] & locals[52]) ^ locals[93]) & locals[26] ^ locals[93];
locals[23] = ~((locals[66] & locals[134]) << 2) & locals[86] << 2 ^ locals[48] ^ 3;
locals[39] = ~(locals[73] << 2) & locals[40] << 2 ^ locals[147] << 2 ^ 3;
locals[65] = locals[144] & locals[71];
locals[74] = ~locals[61] & locals[112];
locals[52] = locals[37] ^ locals[49];
locals[143] = (~((locals[72] ^ locals[61]) & locals[92]) ^ locals[72] ^ locals[74] ^ locals[65] ^ locals[61]) & locals[21] ^
                  (~(~locals[92] & locals[72]) ^ locals[92] ^ locals[112] & locals[144]) & locals[61] ^ locals[92];
locals[79] = ~((locals[85] & locals[84]) >>> 0x1e) ^ locals[79];
locals[24] = (~((~((~(locals[78] & (locals[166] ^ locals[94])) ^ locals[166]) & locals[39]) ^ locals[78] & ~locals[166] ^ locals[166])
                    & locals[27]) ^ locals[78] & ~locals[94] ^ locals[39] ^ locals[166]) & locals[107] ^
                 (~(locals[27] & ~locals[94]) & locals[39] ^ locals[166] ^ locals[94]) & locals[78] ^ locals[39] ^ locals[166];
locals[26] = (locals[86] ^ locals[134]) << 2;
locals[170] = locals[66] ^ locals[134];
locals[35] = ((locals[170] & locals[86]) >>> 0x1e ^ ~(locals[66] >>> 0x1e)) & 3;
locals[137] = ~(((locals[112] ^ locals[144]) & (locals[33] ^ locals[137]) ^ locals[33] ^ locals[137]) & locals[61]) ^ locals[144] ^
                  locals[137];
locals[37] = ~(~(~locals[37] & locals[49]) & locals[138]) ^ locals[37];
locals[74] = (~((~locals[21] ^ locals[61]) & locals[92]) ^ locals[21] ^ locals[61]) & locals[72] ^
                 (~((locals[92] ^ locals[112]) & locals[61]) ^ locals[112]) & locals[21] ^
                 ~((~(locals[21] & locals[71]) ^ locals[74] ^ locals[61]) & locals[144]) ^ locals[92] ^ locals[74];
locals[178] = ~((~((~locals[79] ^ locals[111] ^ locals[169]) & locals[36]) ^ locals[79] ^ locals[111] ^ locals[169]) & locals[38]) ^
                  (locals[36] ^ locals[38]) & locals[79] & locals[46] ^ locals[36] ^ locals[111];
locals[179] = ((~locals[46] ^ locals[36]) & locals[79] ^ (~locals[36] ^ locals[169]) & locals[38] ^ locals[36]) & locals[111] ^
                  (locals[38] & locals[169] ^ locals[79] & locals[46]) & locals[36] ^ locals[38];
locals[49] = ~(~(locals[52] << 2) & locals[37] << 2) ^ ~(locals[37] << 2) & locals[67] << 2;
locals[33] = (locals[166] & locals[107]) << 2;
locals[138] = locals[107] << 2;
locals[95] = ~(~(locals[166] << 2) & locals[138]) & locals[94] << 2 ^ locals[33];
  }
}
