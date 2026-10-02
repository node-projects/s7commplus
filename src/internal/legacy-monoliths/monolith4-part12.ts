// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part12 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[90] = ~locals[156];
locals[115] = locals[182] ^ locals[90];
locals[133] = ~(locals[156] & (locals[34] ^ locals[75]));
locals[133] = (~((locals[182] & (locals[34] ^ locals[75]) ^ locals[104] ^ locals[34] ^ locals[133]) & locals[128]) ^
                   (locals[104] ^ locals[34] ^ locals[133]) & locals[182] ^ locals[104] ^ locals[34]) & locals[39] ^
                  (~(locals[128] & locals[115]) ^ locals[182] & locals[90]) & locals[34];
locals[143] = (~(((locals[147] ^ locals[76]) & locals[144] ^ locals[50] & locals[76] ^ locals[147]) & locals[109]) ^ locals[144]) &
            locals[49] ^ locals[109] & locals[144];
locals[77] = (~((~locals[66] ^ locals[121]) & locals[169]) ^ locals[66] ^ locals[121]) & locals[119] ^
                 ((locals[169] ^ locals[65] ^ locals[28]) & locals[121] ^ locals[169] ^ locals[65]) & locals[66] ^
                 (~locals[169] ^ locals[65]) & locals[121] ^ locals[169];
locals[52] = ~locals[44];
locals[23] = (~((~(~locals[174] & locals[27]) ^ locals[174]) & locals[44]) ^ locals[174]) & locals[143] & locals[70] ^
                 ~((~(locals[70] & locals[52]) ^ locals[44]) & locals[73] & locals[174]) & locals[27] ^ locals[174];
locals[46] = ((locals[28] ^ ~locals[169] ^ locals[65]) & locals[66] ^ locals[169] ^ locals[65] ^ locals[28]) & locals[121] ^
                 ((locals[66] ^ locals[121]) & locals[169] ^ locals[66] ^ locals[121]) & locals[119] ^ locals[65];
locals[170] = ~(~locals[170] & locals[94] << 8) ^ locals[136] << 8;
locals[114] = (locals[94] ^ locals[136]) << 8;
locals[45] = locals[114] ^ locals[138];
locals[49] = locals[36] ^ ~locals[35];
locals[107] = ((locals[63] ^ locals[45] ^ locals[176]) & locals[170] ^ locals[114] ^ locals[63]) & locals[141] ^
                  (locals[138] ^ locals[176]) & locals[170];
locals[87] = ~locals[110] & locals[142] >>> 0x10 ^ (locals[161] & locals[116]) >>> 0x10 & locals[106];
locals[110] = ~(((~(locals[174] & (locals[143] ^ locals[73])) ^ locals[143]) & locals[27] ^ locals[174]) & locals[70]) ^
                  ~locals[174] & locals[27];
locals[105] = (~((locals[47] ^ locals[21] ^ locals[171]) & locals[33]) ^ locals[171]) & locals[61] ^ locals[97] & locals[81] ^
                  locals[41] & locals[32] ^ locals[171];
locals[21] = ((~((~(locals[39] & locals[115]) ^ locals[156] ^ locals[182]) & locals[128]) ^
                   (~(locals[39] & locals[90]) ^ locals[156]) & locals[182] ^ locals[39]) & locals[104] ^
                  (~(~locals[39] & locals[128] & locals[182]) ^ locals[39]) & locals[156]) & locals[34] ^
                 (~(locals[128] & locals[182] & locals[75]) ^ locals[104]) & locals[156] & locals[39];
locals[145] = ~((~((~((locals[44] & (locals[143] ^ locals[73]) ^ locals[143]) & locals[174]) ^ locals[143] & locals[52]) & locals[27])
                     ^ ~(locals[73] & locals[52]) & locals[174]) & locals[70]) ^
                  ((~(locals[174] & locals[52]) ^ locals[44]) & locals[143] ^ locals[174]) & locals[27];
locals[169] = (locals[119] ^ ~locals[66]) & locals[169];
locals[104] = locals[170] ^ locals[141];
locals[66] = (~locals[65] & locals[28] ^ ~locals[169] ^ locals[66] ^ locals[119]) & locals[121] ^
                 (locals[66] ^ locals[119] ^ locals[169]) & locals[65] ^ locals[66];
locals[109] = ~locals[116];
locals[106] = (~locals[66] ^ locals[142]) & locals[116];
locals[151] = (~(((~((locals[46] ^ ~locals[66]) & locals[116]) ^ locals[66] ^ locals[46]) & locals[77] ^ locals[46] & locals[109] ^
                      locals[116]) & locals[142]) ^ locals[66]) & locals[161] ^ locals[66] ^ locals[106] ^ locals[142];
locals[169] = ~locals[142] ^ locals[116];
locals[65] = (~locals[142] ^ locals[161]) & locals[116];
locals[28] = ~(locals[77] & locals[169]) ^ locals[142] ^ locals[116];
locals[75] = (~((~(locals[66] & locals[28]) ^ locals[77] & locals[109] ^ locals[116]) & locals[161]) ^
                  (~locals[106] ^ locals[66] ^ locals[142]) & locals[77] ^ locals[66] ^ locals[106] ^ locals[142]) & locals[46] ^
                 (~((~locals[65] ^ locals[142] ^ locals[161]) & locals[66]) ^ locals[65] ^ locals[142] ^ locals[161]) & locals[77] ^
                 (~((locals[142] ^ locals[116]) & locals[66]) ^ locals[142] ^ locals[116]) & locals[161] ^ locals[116];
locals[65] = (~locals[161] ^ locals[116]) & locals[77];
locals[171] = ~(((locals[33] & locals[32] ^ locals[97] ^ locals[81]) & locals[41] ^ ~locals[33] & locals[97] & locals[81]) & locals[171])
            & locals[61] ^ locals[171];
locals[47] = ~(((~(locals[46] & locals[28]) ^ ~locals[77] & locals[142] ^ locals[116]) & locals[161] ^
                    ((locals[46] ^ locals[142]) & locals[116] ^ locals[46] ^ locals[142]) & locals[77] ^ locals[46] & locals[109] ^
                    locals[116]) & locals[66]) ^
                 ((~locals[65] ^ locals[161] ^ locals[116]) & locals[46] ^ locals[65] ^ locals[161] ^ locals[116]) & locals[142];
locals[77] = (~locals[87] ^ locals[62]) & locals[84];
locals[146] = locals[87] & ~locals[62];
locals[97] = (~locals[93] & locals[131] ^ locals[62] ^ locals[146] ^ locals[77] ^ locals[93]) & locals[37] ^
                 (locals[62] ^ locals[146] ^ locals[77]) & locals[93] ^ locals[87];
locals[65] = (locals[47] ^ locals[75]) & locals[151];
locals[138] = ~locals[47];
locals[66] = locals[47] ^ locals[75] ^ locals[65];
locals[61] = ~((locals[151] ^ locals[138]) & locals[75]) ^ locals[47] ^ locals[151];
locals[52] = (locals[66] & locals[174] ^ locals[47] ^ locals[75] ^ locals[65]) & locals[143] ^ ~(locals[73] & locals[61]) & locals[174] ^
                 locals[151];
locals[65] = ~locals[171];
locals[32] = locals[105] ^ locals[65];
locals[121] = ~((~locals[62] & locals[93] ^ locals[87] & (locals[62] ^ locals[93])) & locals[84]) ^
                  (~((locals[62] ^ locals[37]) & locals[87]) ^ locals[62] ^ locals[37]) & locals[93] ^
                  ~((locals[87] ^ locals[93]) & locals[131]) & locals[37];
locals[176] = (locals[63] ^ locals[176]) & locals[141] ^ ~(locals[170] & locals[45]) ^ locals[114] ^ locals[176];
locals[140] = ((~(~locals[123] & locals[107]) ^ locals[104]) & locals[184] ^ (locals[104] & locals[86] ^ locals[184]) & locals[42] ^
                   locals[104] ^ locals[123]) & locals[176] ^ (~(~locals[107] & locals[123]) ^ locals[107] ^ locals[42]) & locals[184] ^
                  locals[123] ^ locals[42];
locals[63] = (locals[105] ^ locals[101]) & locals[171] ^ locals[101];
locals[166] = ~(locals[166] & locals[79]) & locals[113] ^ locals[166];
locals[170] = ~(locals[91] & locals[36]) ^ locals[35];
locals[105] = ~(locals[105] & locals[65]) & locals[101] ^ locals[105];
locals[101] = ~(locals[32] << 8);
locals[141] = (~((locals[32] & locals[63]) << 8) & locals[105] << 8 ^ locals[101]) & 0xffffff00;
locals[61] = locals[143] & locals[61];
locals[172] = (locals[111] ^ locals[72]) & locals[74];
locals[61] = (locals[73] & locals[66] ^ ~locals[61] ^ locals[47] ^ locals[75]) & locals[174] ^ (locals[75] ^ locals[138]) & locals[151] ^
                 locals[61];
locals[74] = ~locals[72] & locals[111] & locals[74];
locals[71] = locals[166] << 8;
locals[65] = ~(locals[89] << 8);
locals[168] = (locals[120] & locals[89]) << 8 ^ locals[71] & locals[65];
locals[91] = ~((locals[91] & ~locals[35] ^ locals[35]) & locals[36]) ^ locals[91];
locals[72] = (locals[91] ^ locals[170]) << 8;
locals[111] = ~(~locals[71] & locals[89] << 8) ^ locals[120] << 8;
locals[86] = locals[49] >>> 0x18;
locals[39] = locals[170] >>> 0x18;
locals[45] = ~locals[86] ^ locals[39];
locals[99] = ~((~((~(~locals[75] & locals[174]) ^ locals[75]) & locals[143]) & locals[47] ^ locals[75]) & locals[151]) ^
                 ((~(~locals[151] & locals[47] & locals[75]) ^ locals[151]) & locals[73] ^ locals[47] ^ locals[75]) & locals[174] ^ locals[47]
                 ^ locals[75];
locals[66] = locals[88] >>> 0x1f;
locals[36] = locals[172] >>> 0x1f;
locals[113] = ~(locals[36] & ~locals[66]) & locals[74] >>> 0x1f ^ locals[66];
locals[101] = locals[63] << 8 ^ locals[101];
locals[81] = ~(locals[105] << 8) & locals[32] << 8 ^ locals[63] << 8 ^ 0xff;
locals[106] = (locals[88] ^ locals[172]) * 2;
locals[71] = locals[120] << 8 & locals[65] ^ locals[71];
locals[96] = locals[36] ^ ~locals[66];
locals[28] = ~locals[70] ^ locals[27];
locals[65] = locals[172] * 2;
locals[180] = ~((locals[88] & locals[74]) * 2 & ~locals[65]) ^ ~(locals[74] * 2) & locals[65];
locals[82] = ~(~(~(locals[88] * 2) & locals[65]) & locals[74] * 2) ^ locals[88] * 2;
locals[36] = ~(~locals[36] & locals[74] >>> 0x1f) & locals[66] ^ (locals[74] & locals[172]) >>> 0x1f;
locals[35] = (locals[120] & locals[166] ^ locals[89]) >>> 0x18;
locals[175] = (~((locals[91] & locals[170]) << 8) ^ locals[49] << 8 & ~(locals[170] << 8)) & 0xffffff00;
locals[33] = ~((locals[91] & locals[170]) >>> 0x18) & locals[86] ^ locals[91] >>> 0x18 ^ 0xffffff00;
locals[66] = locals[120] >>> 0x18;
locals[80] = ~(locals[166] >>> 0x18) & locals[66] ^ locals[89] >>> 0x18;
locals[34] = ~((locals[49] & locals[91]) << 8 & ~(locals[170] << 8));
locals[69] = (~(locals[54] & 0xffffcff7) ^ locals[53] & 0xdeefffaf) & locals[55] ^ locals[53] & 0xdeafaf0d;
locals[65] = locals[54] & 0x5c8f3f0c;
locals[46] = (locals[68] ^ locals[53] ^ 0xa15175fa) & locals[55] ^ locals[53] & 0xb793a558;
locals[39] = ~(~locals[39] & locals[86]) & locals[91] >>> 0x18 ^ locals[39];
locals[178] = ((locals[180] & 0x7fbe8a55 ^ locals[65] ^ 0xa15070fa) & locals[106] ^
                   (locals[65] ^ 0x804070aa) & locals[180] ^ (locals[53] & 0xa15070da ^ 0xdd9f3f1c) & locals[54] ^
                   (locals[69] ^ 0x2110003a) & 0xa15070fa) & locals[82] ^
                  ((locals[65] ^ 0xdeeefaaf) & locals[106] ^ (locals[53] & 0xdae4f28b ^ 0xce278701) & locals[54] ^
                   (locals[46] ^ 0x5022002e) & 0xdeeefaaf) & locals[180] ^
                  ((~(locals[53] & 0xfffefaff) & locals[55] ^ locals[53] & 0xef76d2f3) & 0x5c8f3f0c ^ 0xbd5576f6) &
                  locals[54];
locals[41] = ~locals[88] ^ locals[74];
locals[65] = (~(locals[41] & locals[44]) ^ locals[88] ^ locals[74]) & (locals[70] ^ locals[27]) & locals[172] ^
                 ((locals[70] ^ locals[27]) & locals[44] ^ locals[70] ^ locals[27]) & locals[88];
locals[171] = locals[88] ^ locals[41] & locals[172];
locals[27] = ~(~(locals[171] & locals[27]) & locals[70]) ^ locals[27];
locals[44] = ~(locals[63] >>> 0x18);
locals[70] = (~((locals[63] & locals[105]) >>> 0x18) & locals[32] >>> 0x18 ^ locals[44]) & 0xff;
locals[86] = (locals[42] & (locals[123] ^ locals[184]) ^ locals[123] ^ locals[184]) & locals[107];
locals[86] = ((~((locals[184] ^ ~locals[42]) & locals[123]) ^ locals[42] ^ locals[184]) & locals[104] ^
                  (locals[42] ^ locals[184]) & locals[123] ^ ~locals[86] ^ locals[184]) & locals[176] ^
                 (locals[123] ^ locals[42]) & locals[184] ^ locals[86];
locals[114] = ~(locals[105] >>> 0x18) ^ locals[63] >>> 0x18;
locals[79] = ~(locals[89] >>> 0x18) & locals[66] ^ ~locals[66] & locals[166] >>> 0x18;
locals[171] = (~(locals[145] & locals[110] & locals[171]) ^ locals[110] ^ locals[88] ^ locals[41] & locals[172] ^ locals[74]) & locals[23]
                  ^ (~(locals[110] & locals[41]) ^ locals[88] ^ locals[74]) & locals[172] ^ (locals[88] ^ locals[74]) & locals[110] ^
                  locals[88];
  }
}
