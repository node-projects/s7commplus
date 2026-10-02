// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part16 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[106] = ~(locals[30] & (locals[74] ^ locals[32]));
locals[106] = ((~((locals[53] ^ locals[38]) & locals[133]) ^ locals[30] ^ locals[53]) & locals[74] ^
                   (locals[53] & (locals[74] ^ locals[32]) ^ locals[133] ^ locals[74] ^ locals[106]) & locals[39] ^
                   locals[53] & (locals[30] ^ locals[133]) ^ locals[34]) & locals[22] ^
                  ((~(locals[30] & locals[32]) ^ locals[133]) & locals[74] ^ (locals[133] ^ locals[74] ^ locals[106]) & locals[39] ^
                   locals[34]) & locals[53] ^ locals[84] ^ locals[54];
locals[169] = ~(((locals[111] ^ locals[92]) & locals[21] ^ locals[139]) & locals[66]) ^ locals[21] & locals[72];
locals[104] = ~locals[37] ^ locals[104];
locals[30] = (~((~locals[54] ^ locals[84]) & locals[53]) ^ locals[30] ^ locals[62]) & locals[22] ^ (~locals[62] ^ locals[30]) & locals[53]
                                                                             ^ (locals[133] ^ locals[74]) & locals[39] ^ locals[133] ^
                                                                             locals[74] & locals[32];
locals[166] = (~((~((~(locals[139] & locals[24]) ^ locals[108]) & locals[91]) ^ locals[108] ^ locals[139] & locals[24]) & locals[117])
                   ^ locals[108] & locals[72]) & locals[21] ^
                  ~((~((locals[21] & locals[166] ^ ~locals[117] & locals[91] & locals[139]) & locals[108]) ^ locals[21] ^ locals[139]) &
                    locals[66]);
locals[53] = locals[110] ^ locals[45];
locals[22] = (locals[88] ^ locals[30]) & locals[106] ^ locals[88];
locals[54] = ~locals[89] & locals[45] ^ locals[110];
locals[133] = ~locals[23];
locals[84] = (((~((~locals[143] ^ locals[104]) & locals[23]) ^ locals[143] ^ locals[104]) & locals[68] ^
                   (~(~locals[143] & locals[104]) ^ locals[143]) & locals[23]) & locals[174] ^ locals[143] ^ locals[104]) & locals[73] ^
                 ~(~((~(locals[133] & locals[174]) ^ locals[23]) & locals[68]) & locals[104]) & locals[143];
locals[72] = ~locals[26];
locals[62] = ~locals[88] ^ locals[106];
locals[89] = ~(~locals[110] & locals[89]) & locals[45] ^ locals[89];
locals[106] = ~(~(locals[88] & locals[106]) & locals[30]) ^ locals[106];
locals[110] = ~locals[22] & locals[106];
locals[88] = ~locals[110];
locals[30] = (((~((locals[72] ^ locals[62]) & locals[22]) ^ locals[26] ^ locals[62]) & locals[106] ^
                   (~(locals[72] & locals[62]) ^ locals[26]) & locals[22] ^ locals[26] ^ locals[62]) & locals[169] ^
                  ~(locals[88] & locals[62]) & locals[26]) & locals[166] ^
                 ((locals[88] ^ locals[22]) & locals[62] ^ locals[110] ^ locals[22]) & locals[26] & locals[169] ^
                 (~locals[106] ^ locals[62]) & locals[22] ^ locals[106];
locals[88] = ~(((~((~((~locals[62] ^ locals[169]) & locals[22]) ^ locals[62] ^ locals[169]) & locals[106]) ^
                     (~(~locals[169] & locals[62]) ^ locals[169]) & locals[22] ^ locals[62] ^ locals[169]) & locals[26] ^
                    locals[88] & locals[62] & locals[169]) & locals[166]) ^ ~(locals[26] & locals[88] & locals[169]) & locals[62] ^ locals[169];
locals[106] = ~(((locals[26] ^ locals[22]) & locals[169] ^ (locals[26] ^ locals[169]) & locals[166] ^ locals[110]) & locals[62]) ^
                  (locals[72] & locals[166] ^ locals[26] ^ locals[110] ^ locals[22]) & locals[169];
locals[26] = ~((locals[88] ^ locals[30]) & locals[106]) ^ locals[88];
locals[30] = ~(locals[88] & locals[30]) & locals[106] ^ locals[30];
locals[106] = locals[106] ^ locals[88];
locals[110] = ~locals[27];
locals[166] = (locals[133] ^ locals[28]) & locals[27];
locals[62] = ~((~((locals[110] ^ locals[68]) & locals[28]) ^ locals[110] & locals[68] ^ locals[27]) & locals[65]) ^
                 (~locals[166] ^ locals[23] ^ locals[28]) & locals[68] ^ ~((locals[110] ^ locals[68]) & locals[104]) & locals[23] ^
                 locals[166] ^ locals[28];
locals[166] = ~(locals[110] & locals[104]) ^ locals[27];
locals[22] = (~(locals[166] & locals[68]) ^ locals[110] & locals[104] ^ locals[27]) & locals[23];
locals[88] = (~locals[104] ^ locals[68]) & locals[23];
locals[166] = ~((~((~(((locals[110] ^ locals[104]) & locals[23] ^ locals[27]) & locals[68]) ^ locals[23] & locals[166]) & locals[28])
                     ^ locals[22] ^ locals[27]) & locals[65]) ^ (~locals[22] ^ locals[27]) & locals[28] ^ locals[88] ^ locals[68];
locals[88] = locals[88] ^ locals[68];
locals[22] = (((locals[27] ^ locals[68]) & locals[28] ^ locals[110] & locals[68]) & locals[65] ^ ~(locals[110] & locals[28]) & locals[68]
                                                                           ^ locals[27]) & locals[23] & locals[104] ^
                 ((~(locals[133] & locals[68]) ^ locals[23]) & locals[65] & locals[28] ^ locals[23] ^ locals[133] & locals[68]) & locals[27] ^
                 locals[68];
locals[65] = (locals[166] ^ locals[62]) & locals[22] ^ locals[166];
locals[111] = ~(((~((~locals[73] ^ locals[174]) & locals[104]) ^ locals[73] ^ locals[174]) & locals[23] ^
                     (~(locals[23] & (~locals[73] ^ locals[174])) ^ locals[73] ^ locals[174]) & locals[68] ^ locals[73] ^ locals[104]) &
                    locals[143]) ^ (locals[88] & locals[174] ^ locals[104]) & locals[73] ^ locals[104];
locals[32] = ~(locals[166] & locals[62]) & locals[22] ^ locals[62];
locals[62] = ~(~locals[22] & locals[62]) & locals[166] ^ locals[62];
locals[23] = ~(locals[32] >>> 0x1f);
locals[110] = ~(~(locals[62] >>> 0x1f & locals[23]) & locals[65] >>> 0x1f) ^ locals[32] >>> 0x1f;
locals[27] = ~locals[32];
locals[22] = (locals[27] ^ locals[62]) & locals[105];
locals[166] = ~((locals[27] ^ locals[62]) & locals[65]) ^ locals[32] ^ locals[62];
locals[133] = (locals[32] ^ locals[65]) & locals[62] ^ locals[32] ^ locals[65];
locals[93] = (~((locals[62] & locals[32]) >>> 0x1f) & locals[65] >>> 0x1f ^ locals[23]) & 1;
locals[169] = (locals[133] & locals[167] ^ locals[166] & locals[105] ^ locals[32] ^ locals[62]) & locals[44] ^
                  (locals[22] ^ locals[32] ^ locals[62]) & locals[65] ^ locals[22] ^ locals[32] ^ locals[62];
locals[68] = (locals[32] ^ locals[62]) >>> 0x1f;
locals[23] = ~locals[52] ^ locals[65];
locals[63] = locals[63] & locals[32];
locals[104] = ~(locals[143] & locals[88]) & locals[73] ^ locals[104];
locals[22] = (~locals[63] ^ locals[99] ^ locals[61]) & locals[62];
locals[38] = (~((locals[27] & locals[61] ^ ~locals[22] ^ locals[99]) & locals[52]) ^
                  (~(locals[27] & locals[62]) ^ locals[32]) & locals[61]) & locals[65] ^
                 ((~(locals[27] & locals[99]) ^ locals[32]) & locals[62] ^ locals[99]) & locals[52];
locals[63] = (~((locals[62] ^ locals[65]) & locals[32]) ^ locals[62]) & locals[61] ^
                 (locals[63] & locals[65] ^ locals[22] ^ locals[99] ^ locals[61]) & locals[52] ^ locals[65];
locals[27] = ~(locals[32] * 2);
locals[72] = locals[65] * 2 ^ locals[27];
locals[22] = locals[62] * 2;
locals[55] = locals[55] & locals[86];
locals[35] = ~(locals[22] & locals[27]) & locals[65] * 2 ^ locals[22];
locals[27] = ~locals[86];
locals[28] = ~((locals[32] & locals[65]) * 2) & locals[22] ^ locals[32] * 2 ^ 1;
locals[55] = ~((~((~((~locals[55] ^ locals[31]) & locals[104]) ^ locals[31] ^ locals[55]) & locals[84]) ^
                    (~((~(locals[27] & locals[104]) ^ locals[86]) & locals[31]) ^ locals[104]) & locals[40] ^ locals[104]) & locals[111])
                 ^ (~((~((~(locals[27] & locals[84]) ^ locals[86]) & locals[31]) ^ locals[84]) & locals[40]) ^ locals[84]) & locals[104] ^
                 locals[31] ^ locals[55];
locals[45] = ~locals[111];
locals[33] = (locals[35] ^ locals[96] ^ locals[113]) & locals[36];
locals[22] = ((locals[35] ^ locals[36]) & locals[72] ^ ~locals[33] ^ locals[35] ^ locals[96]) & locals[28] ^
                 (~locals[35] & locals[72] ^ locals[113]) & locals[36] ^ locals[72];
locals[37] = (~locals[40] ^ locals[84]) & locals[31];
locals[27] = ((locals[31] ^ locals[84]) & locals[86] ^ (locals[45] ^ locals[84]) & locals[104] ^ locals[31] ^ locals[111]) & locals[40] ^
                 (~locals[104] & locals[111] ^ locals[31] & locals[27] ^ locals[86]) & locals[84];
locals[88] = locals[45] & locals[86];
locals[84] = ((~((~((locals[45] ^ locals[84]) & locals[86]) ^ locals[111] ^ locals[84]) & locals[40]) ^
                   (~locals[88] ^ locals[111]) & locals[84] ^ locals[88] ^ locals[111]) & locals[31] ^
                  (~((~(locals[45] & locals[84]) ^ locals[111]) & locals[86]) ^ locals[111] ^ locals[84]) & locals[40] ^
                  (locals[88] ^ locals[111]) & locals[84] ^ locals[88]) & locals[104] ^
                 (~((~locals[84] & locals[40] ^ ~locals[37] ^ locals[84]) & locals[111]) ^ locals[40] ^ locals[31]) & locals[86] ^
                 (locals[40] ^ locals[37] ^ locals[84]) & locals[111] ^ locals[40] ^ locals[31] ^ locals[84];
locals[86] = ~(((locals[35] ^ locals[36]) & locals[28] ^ locals[33] ^ locals[35] ^ locals[96]) & locals[72]) ^
                 (~(~locals[35] & locals[28]) ^ locals[113]) & locals[36] ^ locals[28];
locals[72] = (~((~locals[28] ^ locals[72]) & locals[36]) ^ locals[28] ^ locals[72]) & locals[96] ^
                 ~((~locals[28] ^ locals[72]) & locals[113]) & locals[36] ^ locals[72];
locals[104] = locals[56] & 0x1ba069ee;
locals[111] = ~locals[72] & locals[86];
locals[31] = ~((((locals[104] ^ locals[83]) & 0xdbbfffff ^ ~locals[86] & 0xbf5ea8d0) & locals[72] ^
                    ((locals[86] ^ 0x4a1db641) & 0xdbbfffff ^ locals[56] & 0xbc568890) & locals[83] ^
                    (locals[56] & 0xa75e2840 ^ locals[83] & 0x9b1ea8d0 ^ 0xa45e8010) & locals[25] ^
                    (locals[86] & 0x1ba069ee ^ 0x9e0228c0) & locals[56] ^ 0xa4fec13e) & locals[22]) ^
                 ((locals[56] & 0x50158890 ^ locals[111] ^ 0xabcb745) & 0xdbbfffff ^
                  (locals[56] & 0xd81f50a9 ^ 0x5b013ec1) & locals[25]) & locals[83] ^
                 (locals[25] & 0x3006868 ^ locals[111] ^ 0x100402a) & locals[56] & 0x1ba069ee;
locals[40] = (locals[38] ^ locals[23]) & locals[21];
locals[88] = ((~(locals[23] & locals[24]) ^ locals[108]) & locals[21] ^ (~locals[40] ^ locals[38]) & locals[108] & locals[66] ^ locals[38]
                  ^ locals[23]) & locals[63] ^ ((~locals[66] & locals[23] ^ locals[66]) & locals[108] ^ locals[23]) & locals[21] ^
                 locals[108] & locals[66] ^ locals[23];
locals[133] = locals[133] & locals[105];
locals[24] = ((locals[38] ^ locals[23] ^ locals[24]) & locals[21] ^ locals[108] & locals[66] ^ locals[38]) & locals[63] ^
                 (~(locals[108] & ~locals[66]) ^ locals[23]) & locals[21];
locals[45] = ~((locals[166] & locals[167] ^ locals[133]) & locals[44]) ^ locals[133] ^ locals[32] ^ locals[62];
locals[166] = ~(~locals[55] & locals[84]) & locals[27] ^ locals[55];
locals[133] = ~(~(~locals[84] & locals[27]) & locals[55]) ^ locals[27];
locals[21] = ~(((locals[108] & locals[38] ^ locals[23]) & locals[21] ^ ~((locals[40] ^ locals[23]) & locals[108] & locals[66]) ^
                    locals[23]) & locals[63]) ^ (~(~locals[21] & locals[108] & locals[66]) ^ locals[21]) & locals[23] ^ locals[21];
locals[23] = (locals[167] ^ locals[105]) & locals[62];
locals[84] = locals[84] ^ locals[27];
locals[66] = ~locals[48];
locals[27] = ((locals[84] ^ locals[166]) & locals[48] ^ locals[84] ^ locals[166]) & locals[133];
locals[65] = ((~((locals[23] ^ locals[167] ^ locals[105]) & locals[65]) ^ locals[23] ^ locals[167] ^ locals[105]) & locals[44] ^
                  (~(~locals[62] & locals[65]) ^ locals[62]) & locals[105] ^ locals[65]) & locals[32] ^ (locals[44] ^ locals[65]) & locals[62]
                                                                              ^ locals[44] ^ locals[65];
locals[55] = (locals[66] & locals[166] ^ ~locals[27] ^ locals[41] ^ locals[84]) & locals[101] ^
                 (~locals[41] ^ locals[84] ^ locals[166]) & locals[48] ^ locals[27] ^ locals[166];
locals[32] = ~locals[21] ^ locals[24];
locals[63] = (~((~(locals[56] & 0xffff3fc7) ^ locals[83] & 0xdbbfffff) & locals[25] & 0xa4fec13e) ^
                  (locals[86] & 0xa4fec13e ^ locals[104] ^ 0x5b013ec1) & locals[72] ^
                  (locals[56] ^ 0xdbab3fd5) & locals[83] & 0xa4f6c13e ^
                  (locals[86] & 0x1ba069ee ^ 0x84a20104) & locals[56] ^ locals[86]) & locals[22] ^
                 (~locals[104] & locals[83] & 0xdbbfffff ^ locals[56] & 0xe4ff512f ^ 0xa4fec13e) & locals[25] ^
                 (~(~locals[72] & locals[56] & 0x1ba069ee) ^ locals[72]) & locals[86] ^
                 (locals[56] & 0xaef7b755 ^ 0x111cdeab) & locals[83] ^ ~(locals[56] & 0xdfa27fef) & 0xe45f9611;
locals[38] = locals[65] ^ locals[169];
locals[62] = locals[45] & locals[38];
locals[167] = ~locals[166];
locals[23] = (locals[30] & locals[38] ^ locals[65] ^ locals[169]) & locals[45];
locals[108] = (locals[65] ^ locals[30] ^ locals[26] ^ locals[62]) & locals[106] ^ (locals[65] ^ locals[26]) & locals[30] ^ locals[65] ^
                  locals[26] ^ locals[23];
locals[40] = ~locals[133];
locals[27] = ~(((locals[119] & (locals[171] ^ locals[167]) ^ locals[171] & locals[167]) & locals[149] ^
                    locals[166] & locals[119] & locals[171]) & locals[84] & locals[133]) ^
                 ~((~(locals[149] & locals[40]) ^ locals[133]) & locals[119] & locals[171]) & locals[166] ^ locals[149];
locals[104] = (((~locals[86] & 0x1ba069ee ^ locals[83]) & locals[72] ^
                    (locals[56] & 0x18a049ae ^ locals[86] ^ 0x4a01766b) & locals[83] ^ locals[29] & 0x1ba069ee) &
                      0xdbbfffff ^ ~(locals[56] & 0x100402a) & 0xbffee9fe) & locals[22] ^
                  ((locals[56] & 0x59b58994 ^ locals[111] ^ 0xf54348ba) & 0xdbbfffff ^
                   (locals[56] & 0xc3bf3947 ^ 0x5b013ec1) & locals[25]) & locals[83] ^ locals[104];
locals[86] = (~locals[30] & locals[65] ^ locals[30] ^ locals[23]) & locals[106] ^ locals[30];
locals[62] = (((locals[106] ^ locals[30]) & locals[38] ^ locals[65] ^ locals[169]) & locals[45] ^ (~locals[106] ^ locals[30]) & locals[65]
            ) & locals[26] ^ ~((~locals[62] ^ locals[65]) & locals[30]) & locals[106] ^ locals[65] ^ locals[62];
locals[169] = ~(((locals[166] ^ locals[171]) & locals[149] ^ locals[171] & locals[167]) & locals[119]) ^
                  ~((locals[171] ^ locals[40]) & locals[166]) & locals[149] ^ (locals[149] ^ locals[167]) & locals[84] & locals[133] ^
                  locals[166];
locals[22] = locals[136] & locals[133] ^ locals[48] ^ locals[101];
locals[26] = locals[12] & 0xb7f5fb1e;
  }
}
