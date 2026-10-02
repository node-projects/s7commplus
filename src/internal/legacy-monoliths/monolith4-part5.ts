// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part5 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[142] = (~((~((~locals[142] ^ locals[140]) & locals[90]) ^ locals[142] ^ locals[140]) & locals[91]) ^ locals[142] & locals[22] ^
                   locals[44] ^ locals[90]) & locals[108] ^ (locals[44] ^ locals[142]) & locals[90] ^ locals[44] ^ locals[142];
locals[30] = (locals[30] ^ locals[103]) & locals[70];
locals[150] = (~(locals[40] >>> 0x1e) & locals[73] >>> 0x1e ^ ~(locals[147] >>> 0x1e)) & 3;
locals[108] = ~locals[103];
locals[145] = (locals[40] >>> 0x1e & ~(locals[147] >>> 0x1e) ^ ~(locals[73] >>> 0x1e)) & 3;
locals[71] = ~locals[149];
locals[44] = ~(locals[108] & locals[69]) ^ locals[103];
locals[140] = ~(((~locals[102] ^ locals[103]) & locals[69] ^ locals[30] ^ locals[102] ^ locals[103]) & locals[149]) ^
                  ~((locals[71] ^ locals[69]) & locals[93]) & locals[102] ^ (locals[102] ^ locals[103]) & locals[69] ^ locals[44] & locals[70]
                  ^ locals[103];
locals[114] = ((locals[43] & (locals[137] ^ locals[167]) ^ locals[137]) & locals[34] ^ (locals[43] ^ ~locals[167]) & locals[137]) &
                  locals[41] & locals[168] ^
                  ~(((locals[137] ^ locals[43]) & locals[168] ^ locals[137] ^ locals[43]) & locals[167]) & locals[34] ^ locals[167];
locals[42] = ~locals[39];
locals[22] = locals[107] & (locals[42] ^ locals[78]);
locals[22] = ~(((~((~locals[22] ^ locals[39] ^ locals[78]) & locals[94]) ^ locals[39] ^ locals[78]) & locals[166] ^ locals[22]) &
                   locals[27]) ^ ~((~((locals[166] ^ locals[42]) & locals[107]) ^ locals[39] ^ locals[166]) & locals[94]) & locals[78] ^
                 (~(locals[166] & locals[42]) & locals[78] ^ locals[39] ^ locals[166]) & locals[107];
locals[42] = locals[166] & (locals[42] ^ locals[78]);
locals[21] = ~(((locals[72] ^ ~locals[21] ^ locals[112]) & locals[61] ^ locals[112] ^ locals[65]) & locals[92]) ^
                 (locals[21] ^ locals[72] ^ locals[112] & locals[144]) & locals[61] ^ locals[21];
locals[48] = locals[135] << 2 ^ ~(locals[142] << 2);
locals[65] = (~locals[42] ^ locals[39] ^ locals[78]) & locals[107];
locals[77] = (~(((locals[39] ^ locals[166]) & locals[107] ^ locals[39] ^ locals[166]) & locals[94]) ^
                  ~(locals[39] & locals[166]) & locals[107] ^ locals[39] ^ locals[166]) & locals[78] ^
                 ~((~((~locals[65] ^ locals[39] ^ locals[42] ^ locals[78]) & locals[94]) ^ locals[39] ^ locals[65] ^ locals[42] ^ locals[78])
                   & locals[27]) ^ locals[107];
locals[65] = ~(~(locals[139] << 2) & locals[84] << 2) ^ locals[85] << 2;
locals[138] = ~(~locals[138] & locals[94] << 2) & locals[166] << 2 ^ locals[138];
locals[27] = (~locals[32] ^ locals[173]) & locals[116];
locals[90] = (~locals[27] ^ locals[23] ^ locals[133] ^ locals[32] ^ locals[173]) & locals[26] ^
                 (locals[23] ^ locals[27] ^ locals[32] ^ locals[173]) & locals[133] ^ locals[23] ^ locals[32];
locals[39] = ~locals[168] & locals[21];
locals[91] = (((locals[39] ^ locals[41]) & locals[74] ^ locals[39] ^ locals[41]) & locals[143] ^
                  (locals[74] & (locals[115] ^ locals[168]) ^ locals[168]) & locals[21] ^ locals[41] ^ locals[168]) & locals[34] ^
                 (((~(locals[74] & ~locals[21]) ^ locals[21]) & locals[143] ^ locals[21]) & locals[168] ^ locals[21]) & locals[41] ^
                 locals[21] ^ locals[168];
locals[180] = ((~(((locals[137] ^ locals[167]) & locals[41] ^ locals[137]) & locals[168]) ^ locals[137]) & locals[43] ^
                   ((~locals[167] ^ locals[41]) & locals[168] ^ locals[167]) & locals[137]) & locals[34] ^
                  ((locals[137] ^ locals[43]) & locals[41] & locals[168] ^ locals[137] ^ locals[43]) & locals[167] ^ locals[137] ^ locals[43];
locals[92] = ~(locals[84] << 2) & locals[85] << 2 ^ locals[139] << 2;
locals[27] = ~locals[26] ^ locals[23] ^ locals[133];
locals[72] = ~locals[133] & locals[23];
locals[171] = (~locals[23] ^ locals[133]) & locals[26];
locals[119] = (~((locals[27] ^ locals[173]) & locals[116]) ^ locals[72] ^ locals[171] ^ locals[173]) & locals[32] ^
                  (~(locals[27] & locals[173]) ^ locals[26] ^ locals[23] ^ locals[133]) & locals[116] ^
                  (locals[72] ^ locals[173]) & locals[26] ^ (~locals[23] ^ locals[133]) & locals[173] ^ locals[23];
locals[112] = (~locals[176] ^ locals[96]) & locals[113];
locals[27] = ((locals[176] ^ locals[65]) & locals[96] ^ ~locals[112]) & locals[92] ^
                 ~((~locals[96] ^ locals[92]) & locals[65]) & locals[177] ^ (~(~locals[96] & locals[176]) ^ locals[96]) & locals[113];
locals[175] = ((~locals[176] ^ locals[65]) & locals[96] ^ ~locals[65] & locals[92] ^ locals[112] ^ locals[65]) & locals[177] ^
                  (~locals[113] & locals[176] ^ ~locals[65] & locals[92]) & locals[96] ^ locals[92];
locals[42] = (locals[107] ^ locals[94]) >>> 0x1e;
locals[61] = ~locals[33] & locals[94] << 2 ^ locals[166] << 2 ^ 3;
locals[133] = (~(~locals[173] & locals[116]) ^ ~locals[26] & locals[133] ^ locals[173]) & locals[23] ^
                  ((locals[23] ^ locals[173]) & locals[116] ^ locals[72] ^ locals[171] ^ locals[173]) & locals[32] ^ locals[26] ^ locals[133];
locals[23] = ~(locals[66] >>> 0x1e) ^ locals[86] >>> 0x1e;
locals[32] = ~locals[139];
locals[33] = ~locals[90];
locals[72] = locals[32] & locals[90];
locals[26] = (~(locals[33] & locals[85]) ^ locals[90]) & locals[133];
locals[113] = ~((((~((locals[32] ^ locals[90]) & locals[85]) ^ locals[72]) & locals[133] ^
                      (locals[33] & locals[85] ^ locals[90]) & locals[139] ^ locals[85]) & locals[119] ^
                     (~((~locals[72] ^ locals[139]) & locals[85]) ^ locals[90]) & locals[133] ^ locals[85] & locals[139]) & locals[84]) ^
                  ((locals[85] ^ locals[26]) & locals[119] ^ locals[26]) & locals[139] ^ locals[85] ^ locals[119];
locals[26] = (locals[52] ^ locals[67]) << 2;
locals[44] = (~((((~locals[93] ^ locals[103]) & locals[102] ^ locals[103]) & locals[69] ^
                     (~(locals[93] & locals[108]) ^ locals[103]) & locals[102]) & locals[149]) ^
                  (~(locals[93] & locals[44]) ^ locals[108] & locals[69] ^ locals[103]) & locals[102] ^ locals[69] ^ locals[103]) & locals[70]
                 ^ ((locals[108] & locals[149] ^ locals[103]) & locals[93] ^ locals[71] & locals[103]) & locals[102] ^
                 ((~((~(locals[93] & locals[71]) ^ locals[149]) & locals[103]) ^ locals[93] ^ locals[149]) & locals[102] ^ locals[149] ^
                  locals[103]) & locals[69] ^ locals[149] ^ locals[103];
locals[108] = (~(((locals[41] ^ locals[34]) & locals[168] ^ locals[34]) & locals[43]) & locals[167] ^ locals[34]) & locals[137] ^
                  (locals[167] ^ locals[34]) & locals[43];
locals[167] = ((locals[79] ^ locals[111] ^ locals[169]) & locals[36] ^ locals[79] ^ locals[111]) & locals[38] ^
                  ~((~locals[36] ^ locals[38]) & locals[46]) & locals[79] ^ locals[36] & (~locals[79] ^ locals[111]);
locals[43] = ~(~(locals[107] >>> 0x1e) & locals[94] >>> 0x1e) & locals[166] >>> 0x1e ^ locals[107] >>> 0x1e;
locals[137] = ~(locals[67] << 2) & locals[52] << 2;
locals[169] = ~locals[85];
locals[71] = ~(((~(((locals[139] ^ locals[90]) & locals[133] ^ locals[72] ^ locals[139]) & locals[85]) ^
                     (~(locals[32] & locals[133]) ^ locals[139]) & locals[90]) & locals[84] ^
                    ~((~(locals[133] & locals[169]) ^ locals[85]) & locals[90]) & locals[139]) & locals[119]) ^
                 ((~(locals[33] & locals[139] & locals[133]) ^ locals[139]) & locals[84] ^ locals[139]) & locals[85] ^ locals[84] ^
                 locals[139];
locals[148] = ~((~((~((locals[143] ^ locals[21]) & locals[74]) ^ locals[143]) & locals[41]) ^ locals[21] ^ locals[168]) & locals[34])
                  ^ (~locals[21] ^ locals[168]) & locals[41];
locals[171] = ~(~((locals[142] ^ locals[135]) << 2) & locals[172] << 2);
locals[96] = (~locals[112] ^ locals[65] ^ locals[176] & locals[96]) & locals[177] ^
                 (locals[112] ^ locals[65] ^ locals[176] & locals[96]) & locals[92] ^ locals[96];
locals[92] = ~locals[120];
locals[115] = locals[120] & ~locals[178];
locals[72] = ~(locals[120] & ~locals[174]);
locals[151] = (~((~((locals[120] ^ ~locals[178]) & locals[174]) ^ locals[120] ^ locals[178] & locals[92]) & locals[141]) ^
                   locals[178] & locals[72] ^ locals[120]) & locals[179] & locals[167] ^
                  (~((~(~locals[167] & locals[141]) ^ locals[167]) & locals[120]) & locals[178] ^ locals[120]) & locals[174] ^ locals[115];
locals[152] = (~((~((~locals[39] ^ locals[168]) & locals[74]) ^ locals[39] ^ locals[168]) & locals[143]) ^ locals[21] & locals[168]) &
            locals[34] ^ (~((~(~locals[74] & locals[143]) ^ locals[74]) & locals[168]) & locals[21] ^ locals[168]) & locals[41];
locals[21] = locals[135] << 2 & ~(locals[142] << 2);
locals[65] = ~locals[21];
locals[149] = ((locals[62] ^ locals[30]) & locals[149] ^ locals[70] & locals[69] & locals[103]) & locals[93] & locals[102] ^
                  ~((~(~locals[102] & locals[149]) ^ locals[102]) & locals[70] & locals[103]) & locals[69] ^ locals[149];
locals[30] = (~locals[140] & locals[44] ^ locals[140]) & locals[149] ^ locals[140];
locals[103] = ~(((~((~locals[133] ^ locals[90]) & locals[119]) ^ locals[33] & locals[133]) & locals[139] ^ locals[85] ^ locals[119]) &
                    locals[84]) ^ (locals[85] ^ locals[119]) & locals[139];
locals[62] = ~locals[40];
locals[143] = locals[73] ^ locals[62];
locals[168] = locals[73] & locals[62];
locals[74] = ((~((~(locals[143] & locals[22]) ^ locals[40] ^ locals[168]) & locals[147]) ^
                   (~(locals[62] & locals[22]) ^ locals[40]) & locals[73] ^ locals[40] ^ locals[22]) & locals[24] ^
                  ~(locals[147] & locals[73]) & locals[40] & locals[22]) & locals[77] ^
                 (~locals[24] & locals[147] & locals[73] ^ locals[24]) & locals[40] ^ locals[24];
locals[69] = ~((~((~((~((~locals[179] ^ locals[120]) & locals[167]) ^ locals[120]) & locals[174]) ^
                       (~(locals[179] & locals[92]) ^ locals[120]) & locals[167] ^ locals[120]) & locals[141]) ^
                    (~(locals[179] & locals[72]) ^ locals[120]) & locals[167] ^ locals[120]) & locals[178]) ^
                 ~(locals[179] & ~locals[141] & locals[120] & locals[167]) & locals[174] ^ locals[120];
locals[41] = ((locals[65] ^ locals[101] ^ locals[48]) & locals[171] ^ (~locals[101] ^ locals[48]) & locals[65] ^ locals[47] ^ locals[48])
                 & locals[136] ^ (~((locals[21] ^ locals[101] ^ locals[48]) & locals[47]) ^ locals[65] ^ locals[101]) & locals[171] ^
                 ((locals[101] ^ locals[48]) & locals[47] ^ locals[101]) & locals[65] ^ ~locals[48] & locals[47];
locals[39] = ~(((~(locals[147] & locals[143]) ^ locals[24] ^ locals[40] ^ locals[168]) & locals[22] ^
                    (locals[40] ^ locals[147] & locals[143] ^ locals[168]) & locals[24]) & locals[77]) ^
                 (~locals[168] ^ locals[40]) & locals[147] ^ (locals[24] ^ locals[73]) & locals[40] ^ locals[73];
locals[111] = (locals[65] ^ locals[48]) & locals[171];
locals[133] = locals[65] & ~locals[48];
locals[72] = locals[149] ^ locals[44];
locals[112] = (~locals[111] ^ locals[133] ^ locals[47] ^ locals[48]) & locals[136] ^ (locals[133] ^ locals[111] ^ locals[48]) & locals[47]
                                                                   ^ locals[65] ^ locals[171];
locals[111] = (locals[108] ^ locals[180]) & locals[87];
locals[144] = ~((((locals[111] ^ locals[108]) & locals[105] ^ locals[106] & locals[108]) & locals[114] ^
                     (~locals[104] ^ locals[87]) & locals[108]) & locals[109]) ^
                  (~(~locals[105] & locals[114]) ^ locals[105]) & locals[108] & locals[87] ^ locals[114] ^ locals[105];
locals[133] = ~locals[84];
locals[80] = ~(((~((~((locals[133] ^ locals[96]) & locals[85]) ^ locals[133] & locals[96]) & locals[175]) ^
                     (~(locals[84] & ~locals[96]) ^ locals[96]) & locals[85] ^ locals[96]) & locals[27] ^
                    (~((~(locals[133] & locals[175]) ^ locals[84]) & locals[85]) ^ locals[175]) & locals[96] ^ locals[85] ^ locals[175]) &
                   locals[139]) ^ (locals[84] & locals[96] & locals[27] & locals[169] ^ locals[85]) & locals[175] ^ locals[85];
locals[32] = (locals[148] ^ locals[91]) >>> 0x1e;
locals[70] = locals[152] >>> 0x1e & ~locals[32];
locals[79] = ~locals[70];
locals[36] = ~(locals[148] << 2) & locals[152] << 2;
locals[93] = ~locals[95];
locals[133] = (~locals[166] ^ locals[138]) & locals[95];
locals[46] = (~((locals[166] & locals[107]) >>> 0x1e) & locals[94] >>> 0x1e ^ ~(locals[166] >>> 0x1e)) & 3;
locals[34] = ~((locals[93] ^ locals[61]) & locals[107]);
locals[33] = (~(locals[166] & (locals[93] ^ locals[138])) ^ locals[95]) & locals[61];
locals[21] = locals[21] ^ locals[171];
locals[33] = ((locals[95] ^ locals[138]) & locals[61] ^ locals[34] & locals[138] ^ locals[95]) & locals[166] ^
                 ~((~((~locals[33] ^ locals[166] ^ locals[133] ^ locals[138]) & locals[107]) ^ locals[166] ^ locals[133] ^ locals[33] ^
                    locals[138]) & locals[94]) ^ locals[61] ^ locals[138];
locals[133] = (locals[139] ^ locals[169]) & locals[175];
locals[171] = ~((~(locals[21] & locals[47]) ^ locals[65] ^ locals[171]) & locals[101]) ^
                  (locals[21] & locals[101] ^ locals[65] ^ locals[171]) & locals[136] ^ locals[21] & locals[48] ^ locals[65] ^ locals[47] ^
                  locals[171];
locals[21] = (locals[152] ^ locals[148]) << 2;
locals[65] = (locals[93] ^ locals[138]) & locals[61];
locals[173] = ((~((locals[139] ^ locals[169]) & locals[96]) ^ locals[85] ^ locals[139] ^ locals[133]) & locals[27] ^
                   (~locals[133] ^ locals[85] ^ locals[139]) & locals[96]) & locals[84] ^ locals[85] ^ locals[175];
locals[116] = ~(((~((~locals[61] ^ locals[138]) & locals[95]) ^ locals[61] ^ locals[138]) & locals[107] ^
                     (~((~locals[65] ^ locals[95]) & locals[107]) ^ locals[95] ^ locals[65]) & locals[94] ^ locals[95] ^ locals[65]) &
                    locals[166]) ^ (~((locals[95] ^ locals[34] ^ locals[61]) & locals[94]) ^ locals[95] ^ locals[61]) & locals[138] ^
                  locals[95];
locals[48] = ~((locals[152] ^ locals[91]) << 2) & locals[148] << 2 ^ locals[91] << 2 & ~(locals[152] << 2);
locals[65] = locals[66] & ~locals[113];
locals[81] = ~((~((((locals[66] ^ locals[113]) & locals[134] ^ locals[65]) & locals[103] ^ (locals[65] ^ locals[113]) & locals[134] ^
                       locals[66]) & locals[86]) ^ (~(locals[45] & locals[103]) ^ locals[66]) & locals[113]) & locals[71]) ^
                 ~((~((~(locals[134] & ~locals[113]) ^ locals[113]) & locals[103]) ^ locals[134]) & locals[86]) & locals[66];
locals[101] = ~locals[135];
locals[136] = locals[101] ^ locals[41];
locals[133] = ~locals[42] & locals[46];
  }
}
