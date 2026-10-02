// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[68] = (((~(locals[5] & 0xff6e5edf) & locals[4] & 0x9c9bb9bb ^ ~(locals[5] & 0xfffeffdf) & 0x409e9f6) &
                      locals[6] ^ (locals[5] & 0x89340ed ^ 0x9881b181) & locals[4] ^ locals[5] & 0x9000c4 ^ locals[63] ^ 0x80e1c0
                  ) & locals[100] ^
                  (((locals[62] ^ 0x260ce9d6) & locals[4] ^ (locals[5] ^ 0x408e9d6) & 0xff6effdf) & locals[6] ^
                   (locals[5] & 0xd00012c4 ^ 0x4a64e7c1) & locals[4] ^ locals[5] & 0xf00012c4 ^ 0x6a60e7c1) & locals[163]
                  ^ ((~(locals[5] & 0xfffe5edf) & locals[4] ^ ~(locals[5] & 0xfffeffdf)) & locals[6] ^ locals[5] & 0xc4 ^
                     0xe1c0) & 0x409e9f6 ^ (locals[5] & 0x100e4 ^ 0x1e1c0) & locals[4]) & locals[162] ^
                 ((((locals[62] ^ 0x289340ed) & locals[4] ^ locals[5] & 0xf00012c4 ^ 0x100e4) & locals[6] ^
                   (locals[5] ^ 0x4d894ad3) & locals[4] & 0xddfb5eff ^ (locals[5] ^ 0x608002c0) & 0xf09012c4) &
                  locals[163] ^ ((locals[166] & 0xd5681e12 ^ 0xba81b181) & locals[4] ^ locals[5] & 0x6a60e7c1 ^ 0x1e1c0) &
                  locals[6] ^ (locals[5] & 0x4d894ad3 ^ 0xd7e9bf12) & locals[4] ^ locals[5] & 0x608002c0 ^
                  0x958e181e) & locals[100] ^
                 (((locals[5] & 0xd00012c4 ^ 0x209000c4) & locals[4] ^ (locals[5] ^ 0xc4) & 0xf00012c4) & locals[6] ^
                  ((locals[5] ^ 0x408002c0) & locals[4] & 0xdfffffff ^ locals[5] ^ 0x608002c0) & 0xf09012c4) & locals[163]
                 ^ ((locals[166] & 0x486046c1 ^ 0x2280e1c0) & locals[4] ^ (locals[5] ^ 0xe1c0) & 0x6a60e7c1) & locals[6] ^
                 (locals[5] & 0x408002c0 ^ 0x978ab91e) & locals[4];
locals[69] = locals[68] ^ ~(locals[5] & 0xf59f1afe) & 0x6ae0e7c1;
locals[30] = locals[30] >>> 0x1f;
locals[32] = ~locals[30] & locals[67] >>> 0x1f ^ locals[107] >>> 0x1f ^ 0xfffffffe;
locals[23] = locals[109] * 2;
locals[33] = (~(~((locals[105] & locals[84]) * 2) & locals[87] * 2) ^ (locals[109] & locals[84]) * 2 & locals[110]) & locals[27] ^
                 (locals[65] * 2 & locals[88] ^ locals[23] & locals[136] ^ locals[106] & locals[66]) & locals[64] * 2 ^
                 ~locals[23] & locals[65] * 2 ^ 1;
locals[133] = locals[67] & locals[31] ^ locals[107];
locals[63] = locals[133] >>> 0x1f;
locals[70] = (((locals[4] & 0x9c9b18bb ^ locals[163] ^ 0xba97506d) & locals[162] ^ locals[5] & 0xf09112e4 ^ locals[26] ^
                   0x280240cd) & 0xff6effdf ^ (locals[4] & 0xdd6a5edf ^ 0x2d6a4c1b) & locals[163] ^
                  (locals[62] ^ 0x204a100) & locals[4]) & locals[100] ^
                 ((locals[163] ^ 0x40848d6) & locals[162] ^ locals[163] & 0xf295b3e4 ^ locals[166] & 0xd6a4c1b ^ locals[21] ^
                  0x80240cd) & locals[4] & 0xdd6a5edf;
locals[65] = locals[61] >>> 0x1f;
locals[71] = (~((locals[87] ^ locals[64]) * 2) & locals[84] * 2 ^ ~(((locals[105] ^ locals[64]) & locals[87]) * 2)) & locals[27] ^
                 ~((~((locals[87] ^ locals[28]) * 2) & locals[105] * 2 ^ locals[66] & locals[169]) & locals[23]) ^
                 (locals[87] & locals[64]) * 2 & locals[106];
locals[166] = ~((locals[85] ^ locals[102]) >>> 0x1f) & locals[65];
locals[23] = locals[85] >>> 0x1f;
locals[136] = locals[101] >>> 0x1f;
locals[27] = ~locals[23];
locals[21] = locals[136] & locals[27];
locals[68] = locals[68] >>> 0x1f;
locals[111] = ~locals[68];
locals[72] = locals[103] >>> 0x1f;
locals[170] = locals[111] & locals[72];
locals[89] = locals[70] >>> 0x1f;
locals[169] = locals[111] & locals[72] & locals[27];
locals[66] = (((locals[85] ^ locals[103]) >>> 0x1f ^ locals[21] ^ locals[166]) & locals[68] ^
                  (~locals[136] & locals[27] ^ locals[166]) & locals[72] ^ locals[23]) & locals[89] ^
                 ((locals[170] ^ locals[27]) & locals[136] ^ ~locals[170] & locals[27]) & locals[65] ^
                 (~locals[170] & locals[136] ^ locals[170]) & locals[27] ^ 0xfffffffe;
locals[68] = locals[54] & 0xfddf4ff6;
locals[138] = ((~(~((locals[69] ^ locals[85]) >>> 0x1f) & locals[72]) ^ locals[111] & locals[23] ^ locals[21]) & 1 ^ locals[166]) &
            locals[89] ^ ~((locals[101] & locals[61]) >>> 0x1f) & locals[23] ^ locals[169];
locals[88] = (locals[19] ^ 0x21100032) & locals[53];
locals[101] = (locals[19] & 0x204040c2 ^ locals[53] & 0x50020026 ^ 0x4040a2) & locals[18];
locals[27] = locals[18] & 0x71100512 ^ 0x30000426;
locals[112] = (((locals[19] & ~(locals[53] & 0x404082) & 0x204040c2 ^ (locals[53] ^ 0x4040a2) & 0x504240a6) &
                    locals[18] ^ ((locals[88] ^ 0x20000022) & 0x71120536 ^ locals[101]) & locals[54] ^
                    (locals[19] & 0x71120014 ^ 0x21100032) & locals[53] ^ 0x20000022) & locals[20] ^
                   ((locals[27] & locals[54] ^ locals[18] & 0x71100010 ^ 0x30000004) & locals[19] ^
                    (locals[54] ^ 0xfffffaff) & locals[18] & 0x10020500 ^ 0xdeeefaaf) & locals[53] ^ locals[68] ^
                   0xa15070fa) & locals[55] ^
                  ((~((locals[134] & locals[54] ^ 0x4040c0) & locals[18] & 0x204040c2) & 0xfddf4ff6 ^
                    (locals[54] & 0x41100134 ^ 0x10020500) & locals[53]) & locals[19] ^
                   ((locals[53] ^ 0x4040a2) & locals[18] & 0x404040a6 ^ (locals[53] ^ 0xfeefffef) & 0x21100032) &
                   locals[54] ^ ~(locals[53] & 0x10020000) & locals[18] & 0xdeaeba2f ^ 0xa15070fa) & locals[20] ^
                  (((locals[54] & 0x41100110 ^ 0x10000500) & locals[53] ^ 0xfbf5f7db) & locals[18] ^
                   (locals[54] & 0x24 ^ 0x10000400) & locals[53] ^ 0x32e8cce7) & locals[19] ^
                  (~(locals[18] & 0x100) & locals[53] & 0xfbf5f7db ^ 0x32e8cce7) & locals[54] ^
                  (locals[108] ^ locals[53]) & 0x9683a508;
locals[110] = ~(locals[31] * 2);
locals[73] = ~(locals[107] * 2) & locals[31] * 2 ^ ~(locals[67] * 2 & locals[110]);
locals[106] = ~locals[87];
locals[134] = ~((locals[106] & locals[85] ^ locals[109] ^ locals[102]) & locals[105]) ^
                  (locals[105] ^ locals[85]) & locals[102] & locals[61] ^ (~locals[109] ^ locals[102]) & locals[85];
locals[34] = locals[134] ^ locals[109];
locals[26] = ~(locals[67] >>> 0x1f) & locals[107] >>> 0x1f ^ locals[30] ^ 0xfffffffe;
locals[30] = ~locals[69];
locals[62] = locals[30] & locals[103];
locals[35] = ~((~locals[62] ^ locals[70] ^ locals[107]) & locals[67]) ^ ~((locals[62] ^ locals[70]) & locals[31]) & locals[107] ^
                 locals[103];
locals[139] = (((locals[53] & 0x4040a2 ^ ~locals[54]) & locals[55] ^ ~(locals[53] & 0xffffffdf) & locals[54]) & 0x204040e2
                   ^ locals[88] & 0x71120536 ^ locals[101]) & locals[20] ^
                  (((locals[54] ^ 0xfffffadd) & locals[55] ^ locals[54] & 0xcffdfbfd ^ locals[18] & 0x10020500 ^
                    0xeffdfaff) & 0x71120536 ^ locals[27] & locals[19]) & locals[53];
locals[88] = (locals[104] ^ locals[87]) >>> 0x1f;
locals[101] = ~locals[112];
locals[36] = ~locals[84];
locals[37] = locals[36] & locals[64];
locals[90] = ((~(locals[101] & locals[84]) ^ locals[112]) & locals[64] ^ locals[101] & locals[84] ^ locals[112]) & locals[135] ^
                 (locals[37] ^ locals[135] ^ locals[84]) & locals[139] ^ locals[28];
locals[38] = ~locals[31];
locals[39] = ((locals[38] & locals[69] ^ locals[31]) & locals[107] ^ locals[30] & locals[67] ^ locals[69]) & locals[103] ^
                 (locals[38] & locals[107] ^ locals[67] ^ locals[103]) & locals[70] ^ (locals[67] ^ locals[31]) & locals[107];
locals[104] = locals[106] & locals[105];
locals[40] = ~(((locals[104] ^ locals[109] ^ locals[85]) & locals[61] ^ locals[104] ^ locals[109] ^ locals[85]) & locals[102]) ^
                 (~locals[109] ^ locals[85]) & locals[105];
locals[41] = locals[40] ^ locals[109];
locals[74] = locals[39] >>> 0x1f;
locals[42] = (~((locals[69] ^ locals[31]) & locals[107]) ^ locals[70] ^ locals[67]) & locals[103] ^
                 (~locals[70] ^ locals[67] ^ locals[31]) & locals[107] ^ locals[70];
locals[27] = (locals[139] & locals[135] ^ locals[112]) * 2;
locals[108] = locals[35] >>> 0x1f;
locals[133] = locals[133] * 2;
locals[110] = locals[107] * 2 & locals[110] ^ locals[67] * 2 ^ 1;
locals[91] = (~locals[74] & locals[42] >>> 0x1f ^ locals[74]) & locals[108] ^ 0xfffffffe;
locals[75] = ~((locals[69] ^ locals[103]) >>> 0x1f & (~locals[21] ^ locals[166])) & locals[89] ^
                 ((locals[170] ^ locals[23]) & locals[136] ^ locals[169]) & locals[65] ^ ~locals[21] & locals[111] & locals[72];
locals[23] = locals[70] * 2;
locals[76] = (locals[69] & locals[103]) * 2 ^ locals[23] & ~(locals[69] * 2);
locals[136] = (locals[42] ^ locals[35]) >>> 0x1f;
locals[169] = locals[103] * 2 & ~(locals[69] * 2) ^ locals[23];
locals[43] = ((locals[135] ^ locals[28]) & locals[84] ^ locals[135] ^ locals[28]) & locals[64] ^
                 (~(locals[112] & locals[28]) ^ locals[139] ^ locals[84]) & locals[135] ^ (locals[139] ^ locals[84]) & locals[28];
locals[166] = (locals[41] & locals[168]) * 2;
locals[44] = locals[43] ^ locals[139];
locals[21] = locals[34] * 2;
locals[72] = ~locals[166] & locals[21];
locals[65] = locals[39] * 2;
locals[113] = (~locals[65] & locals[42] * 2 ^ locals[65]) & locals[35] * 2 ^ 0xfffffffe;
locals[170] = ~((locals[102] & locals[61]) * 2) & 0xfffffffe;
locals[92] = (~(~(locals[41] * 2) & locals[21]) & locals[168] * 2 ^ ~(locals[41] * 2)) & 0xfffffffe;
locals[114] = ~locals[170];
locals[93] = (locals[114] ^ locals[167]) & locals[22];
locals[89] = ~((locals[170] & locals[167] ^ locals[93] ^ locals[88] ^ locals[86]) & locals[24]) ^
                 (~locals[93] ^ locals[170] & locals[167] ^ locals[88]) & locals[86] ^ locals[170] ^ locals[88];
locals[21] = ~(locals[168] * 2) & locals[21] ^ locals[166] ^ 1;
locals[111] = (locals[41] ^ locals[168]) >>> 0x1f ^ 0xfffffffe;
locals[45] = (~(locals[35] * 2) & locals[65] ^ locals[35] * 2) & locals[42] * 2 ^ 1;
locals[134] = locals[134] >>> 0x1f;
locals[65] = ~locals[134] & locals[40] >>> 0x1f;
locals[65] = ~(~locals[65] & locals[168] >>> 0x1f) ^ locals[65];
locals[140] = ~(~((locals[168] & locals[41]) >>> 0x1f) & locals[134]);
locals[166] = (locals[167] ^ locals[86]) & locals[170];
locals[93] = (~locals[86] & locals[24] ^ ~locals[22] & locals[167]) & locals[170] ^
                 ((locals[170] ^ locals[86]) & locals[24] ^ locals[166] ^ locals[93] ^ locals[86]) & locals[88] ^ locals[24] ^ locals[86];
locals[46] = ~locals[23] & locals[69] * 2 ^ locals[103] * 2;
locals[23] = locals[73] ^ ~locals[110];
locals[77] = locals[133] & locals[23];
locals[86] = ~((~((locals[114] ^ locals[88] ^ locals[24] ^ locals[86]) & locals[167]) ^
                    (~locals[88] ^ locals[24] ^ locals[86]) & locals[170] ^ locals[88] ^ locals[24] ^ locals[86]) & locals[22]) ^
                 (~((locals[114] ^ locals[86]) & locals[88]) ^ locals[166]) & locals[24] ^ locals[86];
locals[141] = ~locals[138];
locals[24] = ((locals[73] ^ locals[138]) & locals[75] ^ locals[73] & ~locals[110] ^ locals[138] ^ locals[77]) & locals[66] ^
                 (~locals[133] & locals[110] ^ locals[75] & locals[141] ^ locals[138]) & locals[73] ^ locals[138];
locals[115] = ~locals[41];
locals[74] = (~locals[108] & locals[42] >>> 0x1f ^ locals[108]) & locals[74];
locals[88] = locals[34] ^ locals[115];
locals[114] = ~locals[74];
locals[166] = (locals[86] & locals[115] ^ locals[41] ^ locals[168]) & locals[34];
locals[94] = ~(locals[88] & locals[168]) ^ locals[41] ^ locals[34];
locals[142] = locals[115] & locals[168];
locals[171] = (~(locals[89] & locals[94]) ^ locals[41] ^ locals[142] ^ locals[166]) & locals[93] ^
                  (locals[41] ^ locals[142] ^ locals[166]) & locals[89] ^ locals[41] ^ locals[88] & locals[168];
locals[116] = ((locals[75] ^ locals[138] ^ locals[71] ^ locals[33]) & locals[137] ^ locals[75] & locals[138]) & locals[66] ^
                  ~locals[137] & locals[75] & locals[138] ^ locals[33] ^ locals[137];
locals[166] = locals[140] ^ locals[111];
locals[47] = ((locals[21] ^ locals[72]) & locals[166] ^ locals[140] ^ locals[111]) & locals[65] ^
                 (~(~locals[72] & locals[92]) ^ locals[140] ^ locals[111]) & locals[21] ^ (locals[92] ^ locals[166]) & locals[72] ^
                 locals[111] ^ locals[92];
locals[48] = ~(~(locals[112] * 2) & locals[135] * 2) ^ (locals[139] ^ locals[112]) * 2;
  }
}
