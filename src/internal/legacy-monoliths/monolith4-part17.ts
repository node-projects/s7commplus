// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part17 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[72] = (~((~(locals[41] & locals[22]) ^ locals[48] ^ locals[66] & locals[133]) & locals[166]) ^
                  (~(locals[66] & locals[41]) ^ locals[48]) & locals[133] ^ locals[48] ^ locals[101]) & locals[84] ^
                 (~((~(locals[101] & locals[40]) ^ locals[133]) & locals[166]) ^ locals[48] ^ locals[101]) & locals[41] ^ locals[48] ^
                 locals[101];
locals[65] = ~locals[24] & locals[88];
locals[88] = (locals[24] ^ locals[65]) & locals[21] ^ locals[88];
locals[23] = (locals[84] ^ locals[101]) & locals[48];
locals[21] = ~locals[65] ^ locals[21];
locals[24] = ((~(locals[84] & locals[22]) ^ locals[48] ^ locals[66] & locals[133]) & locals[41] ^
                  (locals[84] ^ locals[101] ^ locals[23]) & locals[133] ^ locals[84] ^ locals[101] ^ locals[23]) & locals[166] ^
                 ((~((locals[66] ^ locals[41]) & locals[101]) ^ locals[48] ^ locals[41]) & locals[133] ^ locals[48] ^ locals[101]) &
                 locals[84] ^ locals[41] & locals[136];
locals[83] = ~(((((locals[171] ^ ~locals[84]) & locals[166] ^ locals[84] & locals[171]) & locals[119] ^
                     ~(locals[171] & ~locals[84]) & locals[166] ^ locals[84]) & locals[149] ^
                    (locals[119] & locals[171] & locals[167] ^ locals[166]) & locals[84] ^ locals[166]) & locals[133]) ^
                 ((locals[149] & locals[167] ^ locals[166]) & locals[171] ^ locals[149]) & locals[119] ^
                 locals[149] & (locals[171] ^ locals[167]);
locals[65] = ~(~locals[86] & locals[62]) ^ locals[108];
locals[30] = locals[12] & 0xaf263fe1;
locals[84] = locals[21] * 2;
locals[101] = ~((locals[88] & locals[32]) * 2) & locals[84] ^ locals[88] * 2 ^ 1;
locals[133] = (locals[21] ^ locals[32]) * 2;
locals[166] = locals[32] >>> 0x1f;
locals[22] = ~(locals[21] >>> 0x1f);
locals[66] = ~(locals[166] & locals[22]) & locals[88] >>> 0x1f ^ locals[21] >>> 0x1f;
locals[21] = (~((locals[88] & locals[21]) >>> 0x1f) & locals[166] ^ ~(locals[88] >>> 0x1f)) & 1;
locals[136] = locals[12] & 0x6d3a657;
locals[166] = locals[166] ^ locals[22];
locals[84] = ~(~(locals[32] * 2 & ~locals[84]) & locals[88] * 2) ^ locals[84];
locals[25] = locals[86] ^ locals[108];
locals[88] = ~(~locals[72] & locals[54]) ^ locals[72];
locals[56] = ~(((~((~((locals[55] ^ ~locals[72]) & locals[54]) ^ locals[72] ^ locals[55]) & locals[24]) ^ locals[55] & locals[88] ^
                     locals[54]) & locals[53] ^ (~(~locals[24] & locals[54]) ^ locals[24]) & locals[72] & locals[55]) & locals[89]) ^
                 ~((~(~locals[53] & locals[24]) ^ locals[53]) & locals[72] & locals[54]) & locals[55] ^ locals[53];
locals[86] = (~locals[62] & locals[86] ^ locals[62]) & locals[108] ^ locals[86];
locals[108] = ~locals[55] ^ locals[53];
locals[106] = ~locals[55] & locals[53];
locals[23] = ~(~locals[169] & locals[83]) & locals[27] ^ locals[169];
locals[22] = (~(locals[72] & locals[108]) ^ locals[55] ^ locals[106]) & locals[89];
locals[167] = locals[65] * 2;
locals[88] = (((~locals[106] ^ locals[55]) & locals[72] ^ ~locals[22] ^ locals[55] ^ locals[106]) & locals[54] ^
                  (locals[55] ^ locals[53]) & locals[72] ^ locals[22] ^ locals[106]) & locals[24] ^
                 (~((~(locals[88] & locals[89]) ^ locals[72]) & locals[53]) ^ locals[72]) & locals[55] ^
                 (~locals[89] ^ locals[53]) & locals[54] ^ locals[89];
locals[22] = locals[86] * 2;
locals[111] = ~(~(locals[25] * 2) & locals[167]) & locals[22] ^ locals[25] * 2;
locals[169] = ~((locals[169] & ~locals[83] ^ locals[83]) & locals[27]) ^ locals[169];
locals[22] = ~((locals[86] & locals[25]) << 1) & locals[167] ^ locals[22];
locals[27] = locals[27] ^ ~locals[83];
locals[86] = locals[169] >>> 0x1f;
locals[106] = locals[27] >>> 0x1f;
locals[62] = locals[23] >>> 0x1f;
locals[83] = ~(~locals[86] & locals[106]) & locals[62] ^ locals[106];
locals[54] = ~((locals[24] & locals[108] ^ locals[55] & locals[53]) & locals[72]) ^
                 ((~locals[24] ^ locals[54]) & locals[55] ^ locals[24] ^ locals[54]) & locals[53] ^
                 (~(locals[108] & locals[54]) ^ locals[55] ^ locals[53]) & locals[89] ^ (locals[24] ^ locals[54]) & locals[55] ^ locals[24] ^
                 locals[54];
locals[53] = ~locals[106] ^ locals[86];
locals[167] = (locals[25] ^ locals[65]) * 2;
locals[24] = (locals[88] ^ ~(~locals[88] & locals[56])) & locals[54] ^ locals[88] ^ locals[56];
locals[88] = locals[54] & ~(~locals[88] & locals[56]) ^ locals[88];
locals[23] = locals[23] * 2;
locals[54] = locals[54] ^ locals[56];
locals[25] = ~(locals[169] * 2);
locals[72] = ~(locals[23] & locals[25]) & locals[27] * 2 ^ locals[169] * 2;
locals[56] = (locals[24] ^ locals[134]) & locals[54];
locals[108] = locals[54] & ~locals[24];
locals[65] = ~locals[134];
locals[55] = locals[54] & locals[88] & locals[24] & locals[65];
locals[55] = ~((~((~((locals[24] & locals[134] ^ locals[56]) & locals[88]) ^ (locals[24] ^ locals[108]) & locals[134]) & locals[172])
                    ^ locals[55] ^ locals[134]) & locals[170]) ^ (~locals[55] ^ locals[134]) & locals[172] ^
                 (locals[54] ^ locals[24]) & locals[88] ^ locals[24] ^ locals[108];
locals[25] = locals[23] ^ locals[25];
locals[89] = ~((~((~locals[172] ^ locals[134]) & locals[170]) ^ (locals[24] ^ locals[172]) & locals[134] ^ locals[56] ^ locals[172]) &
                   locals[88]) ^ (locals[172] & locals[170] ^ ~locals[108] ^ locals[24]) & locals[134];
locals[40] = ~locals[72];
locals[23] = ~((locals[27] & locals[169]) * 2) & locals[23] ^ locals[27] * 2 ^ 1;
locals[108] = ~((~((locals[40] ^ locals[68] ^ locals[110]) & locals[93]) ^ (locals[72] ^ locals[93]) & locals[25] ^ locals[72] ^
                     locals[110]) & locals[23]) ^ (~(locals[25] & locals[40]) ^ locals[68]) & locals[93] ^ locals[72];
locals[169] = locals[24] & locals[65];
locals[56] = (~(locals[88] & locals[65]) ^ locals[134]) & locals[24];
locals[65] = (~locals[169] ^ locals[134]) & locals[54];
locals[27] = (~locals[65] ^ locals[169] ^ locals[134]) & locals[88];
locals[54] = (~((~locals[24] ^ locals[134]) & locals[88]) ^ locals[169] ^ locals[134]) & locals[54];
locals[54] = ~((~((~locals[54] ^ locals[88] ^ locals[56] ^ locals[134]) & locals[172]) ^ locals[27] ^ locals[65] ^ locals[169] ^
                    locals[134]) & locals[170]) ^ (~locals[27] ^ locals[65] ^ locals[169] ^ locals[134]) & locals[172] ^ locals[56] ^
                 locals[54];
locals[62] = ~locals[62] & locals[106] ^ locals[86] ^ 0xfffffffe;
locals[65] = locals[83] ^ ~locals[53];
locals[27] = locals[65] & locals[62];
locals[56] = (locals[84] & ~locals[133] ^ ~locals[27] ^ locals[53] ^ locals[83] ^ locals[133]) & locals[101] ^
                 (locals[53] ^ locals[83] ^ locals[27]) & locals[133] ^ locals[53] ^ locals[62];
locals[88] = (~((locals[72] ^ locals[23]) & locals[68]) ^ locals[72] ^ locals[23]) & locals[93] ^
                 ((locals[72] ^ locals[23]) & locals[93] ^ locals[72] ^ locals[23]) & locals[110] ^ locals[72];
locals[23] = (~((locals[40] ^ locals[23]) & locals[93]) ^ locals[72] ^ locals[23]) & locals[110] ^
                 (locals[68] & locals[93] ^ locals[25]) & (locals[40] ^ locals[23]) ^ locals[93] ^ locals[23];
locals[24] = locals[58] & 0xbffffd3b;
locals[27] = locals[59] & 0x37bf9913;
locals[25] = (locals[58] & 0xbb58e539 ^ locals[27] ^ 0x141ab41a) & locals[57];
locals[110] = (((locals[59] ^ 0xd8fd0bd4) & locals[58] ^ locals[59] & 0xc8e6dbe6) & 0xbffffd3b ^
                   (locals[24] ^ 0x400002c4) & locals[23] ^ locals[25] ^ 0x67e35ee5) & locals[88] ^
                  ((locals[88] ^ locals[58]) & (locals[23] ^ 0xfb58e7fd) & 0xbffffd3b ^ locals[23]) & locals[108] ^
                  ((locals[27] ^ 0x541ab6de) & locals[58] ^ locals[59] & 0x77bf9bd7 ^ 0x541ab6da) & locals[57] ^
                  (locals[59] & 0x88e6d922 ^ 0xd81ca3da) & locals[58] ^ locals[59] & 0x88e6d926 ^ 0x981ca1de;
locals[86] = locals[55] & locals[89] ^ locals[54];
locals[106] = (locals[59] & 0x731883d5 ^ locals[58] ^ 0x5018a6d8) & locals[57];
locals[68] = (locals[59] & 0xbb58e539 ^ 0x6300e6e9) & locals[58];
locals[27] = (((locals[23] ^ 0x400002c4) & locals[88] ^ locals[59] & 0x8ce7d926 ^ locals[106] ^ 0x63404621) &
                     0xfb58e7fd ^ (locals[24] ^ 0xfb58e7fd) & locals[23] ^ locals[68]) & locals[108] ^
                 ((locals[27] ^ 0xaf425123) & locals[57] ^ locals[59] & 0x37192419 ^ 0xbf1e5531) & locals[58] ^
                 ~(locals[23] & locals[58]) & locals[88] & 0xbffffd3b;
locals[57] = (~(locals[84] & (locals[53] ^ locals[62])) ^ locals[133] & (locals[53] ^ locals[62]) ^ locals[53] ^ locals[62]) & locals[101]
                 ^ ~locals[62] & locals[53] & locals[83] ^ locals[133];
locals[24] = ~(((locals[59] & 0x8ce7d926 ^ locals[106] ^ locals[23] ^ 0x9cbfb9de) & 0xfb58e7fd ^
                    (locals[23] ^ 0xfb58e7fd) & locals[88] & 0x44a71ac6 ^ locals[68]) & locals[108]) ^
                 (((locals[59] ^ 0x2702f42b) & locals[58] ^ locals[59] & 0xc8e6dbe6 ^ locals[23] ^ 0x27e35c21) &
                     0xbffffd3b ^ locals[25]) & locals[88] ^ locals[24];
locals[25] = locals[3] & 0x441292ca ^ locals[1] & 0xd0e90bd0;
locals[58] = ~locals[55] ^ locals[54];
locals[89] = (~locals[89] & locals[54] ^ locals[89]) & locals[55] ^ locals[89];
locals[23] = locals[53] & ~locals[133];
locals[53] = ~(((locals[53] ^ locals[133] ^ locals[62]) & locals[84] ^ (locals[133] ^ locals[65]) & locals[62] ^ locals[83] ^ locals[23])
                   & locals[101]) ^ (~((locals[133] ^ ~locals[53]) & locals[62]) ^ locals[53] ^ locals[133]) & locals[83] ^
                 ~locals[23] & locals[62] ^ locals[53];
locals[83] = locals[3] & 0x541ab6d2 ^ locals[1] & 0x88f50bc0;
locals[106] = locals[1] & 0xd8fd0ad0 ^ locals[3] & 0x500a341a;
locals[133] = ~(locals[86] >>> 0x1f);
locals[54] = (locals[89] ^ locals[58]) >>> 0x1f & locals[133];
locals[84] = locals[89] * 2;
locals[169] = ~(~(locals[58] * 2 & ~locals[84]) & locals[86] * 2) ^ locals[84];
locals[108] = ~((locals[58] & locals[86]) * 2 & ~locals[84]) ^ ~(locals[58] * 2) & locals[84];
locals[55] = locals[188] & 0xfd77ffcf;
locals[72] = ((locals[16] ^ 0xbf9adbfe) & 0xc467ee05 ^ src[9] & 0xc0e5ae05) & locals[17];
locals[68] = (((locals[57] ^ 0x4e12405) & 0xc4e7ee05 ^ locals[55]) & locals[53] ^
                  (locals[57] ^ 0xe29edb70) & locals[188] & 0xfd77ffcf ^ 0x1de924af) & locals[56] ^
                 ((locals[55] ^ 0xc4e7ee05) & locals[57] ^ (locals[188] ^ 0x4024000) & locals[16] & 0xc487c001 ^
                  locals[188] & 0xbd72ffce ^ locals[72] ^ 0x4e12405) & locals[53] ^
                 ((locals[17] ^ 0xd39d9131) & locals[188] & 0xfd77ffcf ^ 0xfaedafff) & locals[16] ^
                 (locals[17] & 0x7c77758b ^ 0xb113da01) & locals[188];
locals[84] = (locals[58] ^ locals[86]) * 2;
locals[62] = (~(locals[166] & (locals[84] ^ locals[108])) ^ locals[84] ^ locals[108]) & locals[66] ^
                 (locals[166] ^ locals[66]) & locals[21] & (locals[84] ^ locals[108]) ^ locals[84];
locals[23] = ~locals[84];
locals[88] = ((locals[166] ^ locals[169]) & locals[84] ^ (locals[169] ^ locals[23]) & locals[108] ^ locals[169]) & locals[66] ^
                 ((locals[166] ^ locals[84]) & locals[66] ^ locals[166] & locals[23]) & locals[21] ^
                 (locals[84] ^ locals[169] & locals[23]) & locals[108] ^ locals[84] ^ locals[169] & locals[23];
locals[59] = (locals[188] & 0xd8900ab ^ 0xfe0c8bfa) & locals[16];
locals[23] = locals[16] & 0xfaedafff;
  }
}
