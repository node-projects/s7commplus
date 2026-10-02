// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[49] = ((locals[92] ^ locals[72] ^ ~locals[65]) & locals[21] ^ locals[65] ^ locals[92] ^ locals[72]) & locals[140] ^
                 ((locals[140] ^ locals[21]) & locals[65] ^ locals[140] ^ locals[21]) & locals[111] ^ locals[72];
locals[108] = (~locals[139] ^ locals[28]) & locals[84];
locals[108] = ~(((locals[37] ^ locals[84]) & locals[112] ^ locals[139] ^ locals[28]) & locals[135]) ^
                  (~locals[108] ^ locals[139] ^ locals[28]) & locals[64] ^ locals[139] ^ locals[108];
locals[134] = ~(locals[139] * 2) & locals[135] * 2 ^ locals[112] * 2 ^ 1;
locals[167] = locals[44] * 2;
locals[22] = locals[90] * 2;
locals[40] = ~locals[167] & locals[108] * 2;
locals[170] = ~(~locals[40] & locals[22]) ^ locals[167];
locals[117] = ~((locals[92] & locals[72] ^ ~(locals[65] & locals[166]) ^ locals[111]) & locals[21]) ^
                  (locals[111] ^ locals[92] ^ locals[65] & locals[166]) & locals[72] ^ locals[140];
locals[166] = (~locals[142] ^ locals[41]) & locals[49];
locals[118] = ((~((~((locals[49] ^ locals[47]) & locals[41]) ^ locals[49]) & locals[168]) ^ locals[47] ^ locals[41] ^
                    locals[49] & locals[115]) & locals[117] ^ locals[47] ^ locals[41] ^ locals[166] ^ locals[142]) & locals[34] ^
                  (~locals[166] ^ locals[47] ^ locals[41] ^ locals[142]) & locals[117] ^ locals[41] ^ locals[166] ^ locals[142];
locals[94] = locals[86] & locals[94];
locals[166] = (locals[41] ^ locals[168]) & locals[34];
locals[94] = ~(((~(locals[89] & locals[115]) ^ locals[41] ^ locals[168]) & locals[34] ^ locals[89] ^ locals[41] ^ locals[94] ^ locals[142]
            ) & locals[93]) ^ (locals[166] ^ locals[94] ^ locals[142]) & locals[89] ^ locals[41];
locals[50] = ~(locals[34] & locals[115]) ^ locals[41];
locals[93] = ~((~(((~locals[166] ^ locals[41] ^ locals[142]) & locals[86] ^ locals[50] & locals[168] ^ locals[41]) & locals[89]) ^
                    (~(locals[86] & locals[50]) ^ locals[41] ^ locals[34]) & locals[168] ^ (~locals[86] ^ locals[34]) & locals[41] ^
                    locals[86] ^ locals[34]) & locals[93]) ^
                 ((locals[86] & locals[89] & ~locals[168] ^ locals[168]) & locals[34] ^ locals[89]) & locals[41] ^ locals[89] ^ locals[34];
locals[167] = ~(~locals[22] & locals[167]) & locals[108] * 2;
locals[50] = ~locals[85] ^ locals[102];
locals[89] = ~((~((~((~locals[93] ^ locals[94]) & locals[85]) ^ locals[93] ^ locals[94]) & locals[102]) ^ locals[93] ^ locals[94]) &
                   locals[171]) ^ ~(~locals[85] & locals[102]) & locals[94] ^ locals[50] & locals[61];
locals[95] = ~locals[33];
locals[78] = (~((locals[138] ^ locals[33]) & locals[75]) ^ (locals[138] ^ locals[137]) & locals[33]) & locals[66] ^
                 ~((~locals[66] ^ locals[33]) & locals[71]) & locals[137] ^ locals[75] & locals[95] & locals[138];
locals[166] = (~(locals[34] & ~locals[49]) ^ locals[49]) & locals[41];
locals[51] = (~(((~((locals[41] ^ ~locals[49]) & locals[34]) ^ locals[41] ^ locals[49] & locals[115]) & locals[168] ^ locals[49] ^
                     locals[34] ^ locals[166]) & locals[117]) ^ (~(locals[49] & locals[88]) ^ locals[41] ^ locals[34]) & locals[168] ^
                  locals[49] ^ locals[34] ^ locals[166]) & locals[47] ^
                 (~((~(locals[41] & ~locals[117] & locals[168]) ^ locals[117]) & locals[49]) ^ locals[117] ^ locals[41] & locals[168]) &
                 locals[34] ^ locals[117];
locals[96] = ((~locals[73] ^ locals[138]) & locals[75] ^ locals[110] & locals[73] ^ locals[77]) & locals[66] ^
                 (~(locals[73] & locals[141]) ^ locals[138]) & locals[75] ^ (~(locals[110] & ~locals[73]) ^ locals[73]) & locals[133] ^
                 locals[73] ^ locals[138];
locals[166] = ~(locals[110] & (locals[138] ^ locals[66])) & locals[73] ^ ~(locals[133] & (locals[138] ^ locals[66]) & locals[23]) ^
                  locals[66];
locals[172] = ~((locals[39] & locals[35]) * 2) & locals[42] * 2 ^ locals[35] * 2;
locals[143] = ~(((~locals[71] ^ locals[33]) & locals[137] ^ (locals[141] ^ locals[33]) & locals[75] ^ locals[95] & locals[138] ^
                     locals[33]) & locals[66]) ^ (locals[71] & locals[137] ^ locals[75] & locals[138]) & locals[33] ^ locals[137];
locals[133] = ~locals[108];
locals[86] = ~locals[134] ^ locals[48];
locals[144] = (~((~((~(locals[108] & locals[86]) ^ locals[134] ^ locals[48]) & locals[90]) ^ locals[134] ^ locals[48]) & locals[27]) ^
                   (locals[134] & locals[133] ^ locals[108]) & locals[90]) & locals[44] ^
                  (~(locals[90] & locals[86]) ^ locals[134] ^ locals[48]) & locals[27] ^ locals[134];
locals[23] = ~locals[39];
locals[145] = ~(((((locals[166] ^ locals[24]) & locals[39] ^ locals[24]) & locals[35] ^ locals[24]) & locals[96] ^
                     ~(locals[166] & locals[35]) & locals[39] ^ locals[35]) & locals[42]) ^
                  (~(locals[35] & locals[23]) & locals[24] ^ locals[39] ^ locals[35]) & locals[96] ^ locals[39] ^ locals[35];
locals[73] = ~(~((~((~(locals[27] & locals[86]) ^ locals[134]) & locals[44]) ^ locals[134] ^ locals[27] & locals[86]) & locals[108]) &
                   locals[90]) ^ locals[134];
locals[79] = (locals[140] ^ ~locals[65]) & locals[111];
locals[75] = (~(locals[65] & ~locals[111]) ^ locals[172] & ~locals[113]) & locals[140] ^
                 ((locals[140] ^ locals[113]) & locals[172] ^ locals[65] ^ locals[79]) & locals[45] ^ locals[172];
locals[86] = locals[96] & (locals[35] ^ locals[23]);
locals[77] = ~locals[42];
locals[110] = (locals[35] ^ locals[77]) & locals[96];
locals[138] = ~((~((~locals[86] ^ locals[39] ^ locals[35]) & locals[42]) ^ locals[39] ^ locals[35] ^ locals[86]) & locals[166]) ^
                  ~(locals[24] & locals[110]) & locals[39] ^ locals[35];
locals[141] = (~((locals[45] ^ locals[136]) & locals[113]) ^ (locals[91] ^ ~locals[45]) & locals[136] ^ locals[45]) & locals[172] ^
                  ((~locals[172] ^ locals[136]) & locals[91] ^ locals[172] ^ locals[136]) & locals[114] ^
                  (~(locals[113] & ~locals[136]) ^ locals[136]) & locals[45];
locals[173] = locals[91] & (locals[114] ^ locals[136]);
locals[52] = (~(locals[114] & (locals[45] ^ locals[113])) ^ locals[136] & (locals[45] ^ locals[113])) & locals[172] ^
                 (locals[113] & (locals[114] ^ locals[136]) ^ locals[114] ^ locals[136]) & locals[45] ^ locals[114] ^ locals[173];
locals[86] = locals[34] & (locals[115] ^ locals[168]);
locals[119] = locals[171] & (~locals[93] ^ locals[94]);
locals[117] = ~(((~((~(locals[117] & locals[88]) ^ locals[41] ^ locals[34]) & locals[168]) ^
                      (~(locals[34] & ~locals[117]) ^ locals[117]) & locals[41] ^ locals[117]) & locals[49] ^ locals[117] ^ locals[41] ^
                     locals[86] ^ locals[142]) & locals[47]) ^ (locals[41] ^ locals[86] ^ locals[142]) & locals[117] ^ locals[34];
locals[88] = ~((locals[44] ^ locals[133]) & locals[90]) ^ locals[44];
locals[47] = ((~(locals[93] & locals[50]) ^ locals[94] & locals[50] ^ locals[85] ^ locals[102]) & locals[171] ^ locals[94] & locals[50]) &
            locals[61] ^ ~locals[102] & locals[85] ^ locals[94] ^ locals[119];
locals[50] = ~((locals[51] ^ locals[118]) << 2) & locals[117] << 2;
locals[134] = (~(~locals[27] & locals[108]) & locals[90] ^ locals[48] & locals[27] & locals[88] ^ locals[44]) & locals[134] ^
                  (~(~locals[48] & locals[27]) & locals[108] ^ locals[44]) & locals[90] ^ locals[44];
locals[48] = ((locals[45] ^ locals[113] ^ ~locals[111]) & locals[140] ^ locals[111] ^ locals[45] ^ locals[113]) & locals[172] ^
                 ((locals[172] ^ locals[140]) & locals[111] ^ locals[172] ^ locals[140]) & locals[65] ^ locals[45];
locals[111] = locals[90] >>> 0x1f;
locals[49] = ~locals[111];
locals[86] = locals[135] >>> 0x1f;
locals[27] = (~(locals[49] & locals[112] >>> 0x1f) & 1 ^ locals[111]) & locals[86];
locals[66] = locals[112] >>> 0x1f;
locals[146] = locals[108] >>> 0x1f;
locals[43] = locals[43] >>> 0x1f;
locals[61] = (~(locals[66] & locals[49]) & 1 ^ locals[27]) & locals[146] ^ (locals[66] & locals[49] ^ locals[27]) & locals[43] ^
                 locals[111] ^ 0xfffffffe;
locals[147] = locals[45] & ~locals[113];
locals[142] = ((locals[136] ^ ~locals[45]) & locals[113] ^ locals[45] & locals[136] ^ locals[173]) & locals[172] ^
                  (locals[91] & locals[74] ^ ~locals[147]) & locals[136] ^ locals[114];
locals[171] = locals[39] ^ locals[35];
locals[173] = ~(locals[141] & locals[171]);
locals[174] = ~((~((~((locals[39] ^ locals[35] ^ locals[141] & locals[171]) & locals[52]) ^ locals[39] ^ locals[35]) & locals[142]) ^
                     locals[52] & locals[173]) & locals[42]) ^
                  (~(((locals[141] ^ ~locals[141] & locals[142]) & locals[52] ^ locals[142]) & locals[35]) ^ locals[52] ^ locals[142]) &
                  locals[39] ^ (~(~locals[141] & locals[142]) ^ locals[141]) & locals[52];
locals[113] = ~(locals[118] >>> 0x1e) & locals[117] >>> 0x1e;
locals[27] = locals[46] & locals[76];
locals[111] = locals[169] & (locals[46] ^ locals[76]);
locals[93] = (~locals[32] & locals[26] ^ locals[27] ^ locals[111] ^ locals[32]) & locals[63] ^ (locals[27] ^ locals[111]) & locals[32] ^
                 locals[26];
locals[79] = ~((~locals[79] ^ locals[65] ^ locals[140] ^ locals[147]) & locals[172]) ^
                 (locals[65] ^ locals[140] ^ locals[79]) & locals[45] ^ locals[65] ^ locals[79];
locals[85] = (~locals[119] ^ locals[94] ^ locals[85]) & locals[102] ^ (locals[94] ^ locals[119]) & locals[85];
locals[65] = (~locals[111] ^ locals[27] ^ locals[32]) & locals[63] ^ (locals[27] ^ locals[111] ^ locals[32]) & locals[26] ^ locals[32];
locals[111] = locals[101] & locals[135];
locals[102] = (~((~locals[110] ^ locals[42] ^ locals[35]) & locals[166]) ^ locals[96] ^ locals[42]) & locals[39] ^
                  ~((~(locals[42] & (locals[35] ^ locals[23])) ^ locals[39] ^ locals[35]) & locals[24]) & locals[96] ^
                  (~locals[96] ^ locals[42]) & locals[35] ^ locals[42];
locals[45] = ~locals[111] ^ locals[112];
locals[148] = (~((~(~locals[73] & locals[134]) ^ locals[73]) & locals[112]) & locals[135] ^
                   (locals[111] ^ locals[112]) & locals[73] & locals[144] ^ locals[112]) & locals[139] ^
                  (~(locals[144] & locals[45]) ^ locals[134]) & locals[73] ^ locals[111] ^ locals[134] ^ locals[112];
locals[26] = ((locals[63] ^ locals[32]) & (locals[46] ^ locals[76]) ^ locals[46] ^ locals[76]) & locals[169] ^
                 (~locals[63] ^ locals[32]) & locals[46] & locals[76] ^ ~(~locals[26] & locals[63]) & locals[32] ^ locals[26];
locals[24] = locals[22] ^ locals[40] ^ 1;
locals[63] = locals[90] ^ locals[133];
locals[175] = ~locals[90];
locals[27] = ~(locals[143] & locals[175]) ^ locals[90];
locals[166] = ~locals[44] ^ locals[90];
locals[22] = locals[116] & locals[166];
locals[46] = (((~(locals[143] & locals[63]) ^ locals[108] ^ locals[90]) & locals[44] ^ locals[108] & locals[27]) & locals[116] ^
                  (~(locals[143] & locals[166]) ^ locals[44] ^ locals[90]) & locals[108]) & locals[78] ^
                 (~((~locals[22] ^ locals[44] ^ locals[90]) & locals[143]) ^ locals[22] ^ locals[44] ^ locals[90]) & locals[108] ^
                 (~((locals[143] ^ locals[116]) & locals[44]) ^ locals[143] ^ locals[116]) & locals[90] ^ locals[44];
locals[22] = ~(locals[175] & locals[24]) ^ locals[90];
locals[94] = locals[170] & locals[22];
locals[166] = ~locals[24];
locals[172] = (locals[143] ^ locals[116]) & locals[90];
locals[94] = ~((~((~(locals[88] & locals[24]) ^ locals[175] & locals[44] ^ locals[90]) & locals[170]) ^ locals[22] & locals[44] ^
                    locals[175] & locals[24] ^ locals[90]) & locals[167]) ^ (locals[94] ^ locals[90] ^ locals[24]) & locals[44] ^
                 locals[166] & locals[90] ^ locals[94];
locals[22] = locals[116] & locals[63];
locals[76] = locals[118] << 2 & ~(locals[51] << 2);
locals[119] = ~(((~((~locals[22] ^ locals[90]) & locals[143]) ^ locals[22] ^ locals[90]) & locals[78] ^
                     (~(locals[116] & locals[175]) ^ locals[108] ^ locals[90]) & locals[143] ^ locals[22] ^ locals[90]) & locals[44]) ^
                  (~(locals[78] & locals[27]) & locals[116] ^ locals[143] ^ locals[172]) & locals[108] ^ locals[90];
locals[88] = ~locals[47] ^ locals[85];
locals[22] = (~locals[167] ^ locals[170]) & locals[24];
locals[32] = ~locals[22];
locals[176] = (locals[117] ^ locals[118]) >>> 0x1e;
locals[140] = (locals[114] & ~locals[136] ^ locals[170] ^ locals[32] ^ locals[136]) & locals[91] ^
                  (locals[170] ^ locals[32]) & locals[136] ^ locals[114];
locals[110] = ~(locals[89] & ~locals[47] & locals[85]) ^ locals[47] ^ locals[89];
locals[96] = locals[51] >>> 0x1e & ~locals[176] ^ locals[176];
locals[89] = ~(~locals[89] & locals[47]) & locals[85] ^ locals[89];
locals[85] = ~locals[35];
locals[27] = ~locals[73] & locals[112];
  }
}
