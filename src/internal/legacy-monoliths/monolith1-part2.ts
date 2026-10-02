// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[102] = (((((locals[26] ^ 0xfbfd4bf5) & locals[85] ^ locals[26] & 0xfbfedbf7 ^ 0x4e31c00) & 0x8ce7bd0a ^
                     (locals[85] & 0x8840a508 ^ locals[26] & 0x4a79902 ^ 0x402b40a) & locals[27]) & locals[3] ^
                    ((locals[8] ^ 0xabe54925) & locals[85] ^ locals[26] & 0xd85902d0 ^ 0x10f908d0) & locals[27] ^
                    (locals[26] ^ 0xbbfd2d1d) & locals[85] & 0xcce7dbe2 ^ (locals[26] ^ 0x23e14821) & 0xefe1ca23) &
                      locals[69] ^ (((locals[8] ^ 0x73bd4af5) & locals[85] ^ locals[26] & 0x88e40900 ^ 0x40e10a00) & locals[27] ^
                                (locals[26] ^ 0xfbfd2fdd) & locals[85] & 0x541ad2f2 ^ locals[26] & 0x6705c323 ^
                                0x331840f1) & locals[3] ^ ~(locals[26] & 0xffffdbf7) & 0x541ab6da) & locals[34] ^
                  (((locals[8] ^ 0x23a5ec2d) & locals[85] ^ locals[26] & 0xdcfe9bd2 ^ 0x14fbbcda) & locals[27] ^
                   (locals[85] & 0x400066e8 ^ 0x67075321) & locals[26] ^ 0x27025421) & locals[3] & locals[69] ^
                  (~locals[3] ^ locals[102]) & locals[27] & 0xd8fd0bd0;
locals[69] = locals[17] << 2;
locals[38] = ~(locals[102] << 2) & locals[69] ^ locals[14] << 2 ^ 3;
locals[2] = (~(locals[36] & locals[33]) ^ locals[67] ^ locals[2]) & locals[68] ^ ~((~locals[54] ^ locals[33] ^ locals[67]) & locals[88]) ^
                locals[29] & locals[67] ^ locals[2];
locals[68] = ~((locals[102] & locals[14]) << 2) ^ locals[69];
locals[34] = locals[37] ^ locals[6] ^ 0xfffffffe;
locals[29] = ~locals[37];
locals[39] = (~(locals[14] << 2) & locals[102] << 2 ^ ~locals[69]) & 0xfffffffc;
locals[36] = ((locals[6] ^ 1) & locals[30] ^ locals[6] ^ 1) & locals[89];
locals[3] = ((locals[34] & locals[30] ^ locals[37] ^ locals[6] ^ 0xfffffffe) & locals[89] ^ (locals[29] ^ locals[30]) & 1 ^ locals[29]
                 ^ locals[6]) & locals[71] ^ (locals[34] & locals[71] ^ locals[6] ^ locals[30] ^ 1) & locals[32] ^ locals[36] ^ locals[6] ^
                0xfffffffe;
locals[55] = ~(((~locals[55] ^ locals[90] ^ locals[53] ^ locals[88]) & locals[31] ^ locals[53] ^ locals[88]) & locals[33]) ^
                 (locals[55] ^ locals[90]) & locals[31] ^ locals[55];
locals[8] = locals[14] >>> 0x1e;
locals[90] = (~(locals[17] >>> 0x1e) & locals[8] ^ ~(locals[102] >>> 0x1e)) & 3;
locals[53] = locals[64] & 0xaf8ac0ba;
locals[69] = (locals[53] ^ 0xe086cb00) & locals[51];
locals[34] = ((locals[53] ^ 0x901040) & locals[51] ^ (locals[64] ^ 0xd18c8b74) & 0x6e7f74ab) & locals[56];
locals[40] = (((locals[64] & 0xc90ec0aa ^ 0xc006ca00) & locals[51] ^
                   (locals[64] & 0x8c7bfffb ^ locals[69] ^ 0xc21eda70) & locals[28] ^ locals[64] & 0xe317d151 ^ 0xe216db50
                  ) & locals[91] ^ ((locals[56] & 0x2b1810fa ^ 0xc90ec0aa) & locals[64] ^ 0xc006ca00) & locals[51] ^
                  (locals[64] & 0x8c7bfffb ^ locals[69] ^ locals[34] ^ 0x400c0020) & locals[28] ^
                  (locals[56] & 0xa313d001 ^ 0x1010101) & locals[64]) & locals[55] ^
                 (~(locals[64] & 0xfd87c18b) & 0xc6fffe75 ^ locals[34]) & locals[28] ^
                 ((locals[51] & 0x2b1810fa ^ 0xa313d001) & locals[56] ^ 0xef9fd0fb) & locals[64];
locals[8] = ~(~(locals[102] >>> 0x1e) & locals[8]) ^ ~locals[8] & locals[17] >>> 0x1e;
locals[103] = locals[98] & 0x408e9d6;
locals[31] = locals[98] & 0x950e181e;
locals[69] = (locals[98] ^ 0x4044) & locals[115] & 0x408e9d6 ^ locals[98] & 0x4094832;
locals[70] = ~(((((locals[103] ^ 0x941f587e) & locals[99] ^ locals[31] ^ 0x4090836) & locals[115] ^
                     (locals[98] & 0x9112500c ^ 0x950db936) & locals[99] ^ locals[98] & 0x90101004) & locals[101] ^
                    ((locals[69] ^ 0xa124) & locals[99] ^ 0x951f183e) & locals[57] ^ 0x951f183e) & locals[2]) ^
                 ((locals[69] ^ 0x409a912) & locals[99] ^ 0x951f183e) & locals[57] ^
                 locals[101] & ~(locals[99] & 0x4090836) & 0x951f183e;
locals[104] = locals[70] ^ locals[99] & 0x409e9f6;
locals[92] = ((~((locals[29] ^ locals[6]) & locals[30]) ^ locals[37] ^ locals[6]) & locals[89] ^ locals[29] & 1) & locals[71] ^
                 ((locals[29] ^ locals[6]) & locals[71] ^ locals[6] ^ 1) & locals[32] ^ locals[36] ^ locals[30];
locals[69] = (locals[115] ^ locals[98]) >>> 0x1f;
locals[72] = (locals[3] & (locals[92] ^ locals[58])) >>> 0x1f;
locals[34] = ~locals[69];
locals[19] = ~((~(locals[34] & locals[72]) & 1 ^ locals[69]) & locals[99] >>> 0x1f) ^
                 ~locals[72] & locals[98] >>> 0x1f & ~(locals[115] >>> 0x1f);
locals[33] = ~((~locals[3] & locals[92] ^ locals[115]) & locals[18]) ^ locals[92] & locals[115] ^ locals[3];
locals[29] = ~locals[92];
locals[59] = ~locals[18];
locals[37] = (~(locals[115] & locals[29]) ^ locals[18]) & locals[3] ^ locals[115] & locals[59] ^ locals[92];
locals[73] = ~(((locals[18] ^ locals[115]) & locals[92] ^ locals[115]) & locals[3]) ^ (~locals[115] ^ locals[92]) & locals[18] ^
                 locals[92];
locals[69] = locals[73] & (locals[89] ^ locals[30]);
locals[6] = ~locals[73];
locals[67] = (~((~((locals[69] ^ locals[89]) & locals[32]) ^ locals[6] & locals[89]) & locals[37]) ^
                  (~(locals[6] & locals[32]) ^ locals[73]) & locals[89] ^ locals[73]) & locals[33] ^
                 (~((~(~locals[32] & locals[37]) ^ locals[32]) & locals[89]) ^ locals[37]) & locals[73] ^
                 (locals[89] ^ locals[30]) & locals[32] ^ locals[89];
locals[54] = (locals[98] >>> 0x1f & ~(locals[115] >>> 0x1f) ^ locals[99] >>> 0x1f & locals[34]) & locals[72] ^ 1;
locals[105] = locals[99] & 0x941f183a ^ locals[31] ^ 0x4090836;
locals[88] = locals[98] & 0x951b183e ^ 0x950d1812;
locals[71] = locals[105] & locals[115] ^ locals[88] & locals[99];
locals[36] = ~(locals[98] & 0xfaf0f7c5) & 0x951f183e ^ locals[71];
locals[34] = ((locals[103] ^ 0x2a80e1c5) & locals[99] ^ (locals[98] ^ 0xe1c0) & 0x6a60e7c1) & locals[115];
locals[34] = ~(((((~locals[103] & locals[99] ^ 0x409e9f6) & 0xbe9ff9ff ^ locals[98] & 0xff6effdf) & locals[115] ^
                     (locals[98] & 0xd9f216cd ^ 0xd7ed1e36) & locals[99] ^ locals[98] & 0xf09012c4) & locals[2] ^
                    locals[36] & locals[57] ^ ~(locals[99] & 0x4090836) & 0x951f183e) & locals[101]) ^
                 (((locals[98] & 0x4ce90ef3 ^ 0x42e00624) & locals[99] ^ locals[98] & 0x608002c0 ^ locals[34] ^ 0x951f183e
                  ) & locals[2] ^ (locals[98] & 0x4ce90ef3 ^ 0x46e90e12) & locals[99] ^ locals[98] & 0x608002c0 ^ locals[34] ^
                  0x951f183e) & locals[57];
locals[31] = ((locals[2] & locals[105] ^ locals[99] & 0x941f183a ^ locals[31] ^ 0x4090836) & locals[115] ^
                  (locals[2] & locals[88] ^ locals[98] & 0x951b183e ^ 0x91041024) & locals[99] ^
                  ~(~locals[2] & locals[98] & 0xfaf0f7c5) & 0x951f183e ^ locals[101] & locals[36]) & locals[57] ^
                 ((locals[71] ^ locals[98] & 0x90101004) & locals[101] ^ 0x951f183e) & locals[2];
locals[106] = locals[31] ^ ~(locals[101] & 0xffff1e3f) & locals[99] & 0x409e9f6;
locals[103] = (locals[106] ^ locals[104]) << 2;
locals[105] = (locals[106] & locals[104]) << 2;
locals[20] = (locals[17] & locals[14] ^ locals[102]) >>> 0x1e;
locals[21] = ~((locals[34] & (locals[106] ^ locals[104])) << 2);
locals[31] = locals[31] >>> 0x1e;
locals[2] = (~((locals[73] ^ locals[89] ^ locals[30]) & locals[32]) ^ locals[73] ^ locals[89]) & locals[37] ^
                (~((locals[6] ^ locals[32]) & locals[37]) ^ locals[73] ^ locals[6] & locals[32]) & locals[33] ^
                (locals[6] ^ locals[89]) & locals[32] ^ locals[73] ^ locals[89];
locals[70] = locals[70] >>> 0x1e;
locals[22] = ~locals[31] & locals[34] >>> 0x1e ^ locals[70];
locals[36] = ~locals[13];
locals[72] = locals[72] ^ 0xfffffffe;
locals[71] = ~locals[72];
locals[6] = locals[6] & locals[30];
locals[57] = (~((locals[72] ^ locals[13]) & locals[54]) ^ locals[72] & locals[36]) & locals[19] ^
                 ~((~(locals[54] & (locals[59] ^ locals[13])) ^ locals[18] & locals[36] ^ locals[13]) & locals[52]) ^
                 ((locals[18] ^ locals[71]) & locals[13] ^ locals[72] ^ locals[18]) & locals[54] ^ (locals[72] ^ locals[18]) & locals[13] ^
                 locals[72];
locals[88] = (((~locals[69] ^ locals[30]) & locals[32] ^ ~locals[89] & locals[73]) & locals[33] ^
                  (locals[73] ^ locals[6] ^ locals[89]) & locals[32] ^ locals[89]) & locals[37] ^
                 ((~locals[6] ^ locals[73]) & locals[33] ^ locals[73] ^ locals[6]) & locals[32];
locals[32] = ((locals[71] ^ locals[13]) & locals[18] ^ ~((locals[59] ^ locals[13]) & locals[52]) ^ locals[54] & (locals[72] ^ locals[18]))
            & locals[19] ^ (~locals[52] & locals[13] ^ locals[54] & locals[71] ^ locals[72]) & locals[18] ^ locals[54] ^ locals[13];
locals[69] = locals[54] ^ locals[71] ^ locals[52];
locals[37] = (~((locals[71] ^ locals[52] ^ locals[13]) & locals[18]) ^ (locals[71] ^ locals[52]) & locals[13] ^ locals[52]) & locals[54] ^
                 ((locals[69] ^ locals[13]) & locals[18] ^ locals[69] & locals[13] ^ locals[52]) & locals[19] ^
                 (locals[18] ^ locals[13]) & locals[72] ^ locals[18];
locals[33] = locals[2] ^ locals[67];
locals[69] = (locals[33] & locals[7] ^ locals[2] ^ locals[67]) & locals[88];
locals[41] = ~locals[7];
locals[42] = (locals[41] & locals[67] ^ locals[69] ^ locals[7]) & locals[12] ^ locals[9];
locals[101] = ~(locals[64] & 0x40040150) & 0xe216db50;
locals[30] = (locals[64] & 0xc487c001 ^ 0xe096db40) & locals[51];
locals[89] = (locals[64] & 0xe216d050 ^ 0xc006ca00) & locals[51];
locals[2] = ((locals[64] ^ 0x800000) & locals[51] & 0xc487c001 ^ locals[64] & 0x80e0ae04 ^ 0x44040004) & locals[56];
locals[6] = (locals[116] ^ 0x1014deab) & locals[66];
locals[5] = (locals[66] ^ 0xa4fec13e) & locals[87] ^ locals[5];
locals[73] = (((locals[64] & 0x62e42554 ^ locals[30] ^ 0xc616da54) & locals[28] ^ locals[101] ^ locals[89]) & locals[91] ^
                  (locals[2] ^ locals[64] & 0x62e42554 ^ locals[30] ^ 0x44040004) & locals[28] ^
                  ~(locals[64] & 0xbffbf5af) & 0xe216db50 ^ locals[89]) & locals[55] ^
                 (locals[2] ^ locals[64] & 0xc487c001 ^ 0x2181070) & locals[28] ^ locals[64] & 0xef9fd0fb;
locals[2] = (locals[66] ^ 0xffe3fffd) & locals[87];
locals[89] = locals[66] & 0x5090010;
locals[30] = (locals[2] ^ 0x1d8010) & 0x11dc03a;
locals[107] = locals[89] ^ locals[30];
locals[43] = (((((locals[116] ^ locals[66] & 0xdbbfffff ^ 0x24480000) & locals[87] ^ locals[116] & 0xdeb7ffff ^
                     0xfcffdfbf) & 0x67482040 ^ (locals[116] & 0x24400000 ^ 0x1080000) & locals[66]) & locals[57] ^
                   ((locals[116] & 0x11dc03a ^ 0x98b7dfbf) & locals[66] ^ (locals[116] ^ 0xfeffe7fe) & 0xa5f6d93f) &
                   locals[87] ^ locals[116] & 0x9cbf9f95 ^ locals[6] & 0xb9fedfaf ^ 0x3ce049ae) & locals[32] ^
                  (locals[107] & locals[57] ^ locals[2] & 0x11dc03a ^ locals[89] ^ 0x98aa5faf) & locals[116] ^ 0xbcf7dfbf) &
                 locals[37] ^ (((locals[66] ^ 0xffe3fffd) & 0x11dc03a ^ locals[32] & 0xc3bf3947) & locals[87] ^
                           (locals[107] & locals[32] ^ locals[89] ^ locals[30]) & locals[57] ^
                           (locals[32] & 0x98b7dfbf ^ 0x5090010) & locals[66] ^ 0xdfa27fef) & locals[116] ^
                 (locals[5] ^ 0x1ba069ee) & locals[32] & 0xdbbfffff;
locals[2] = (locals[64] ^ 0xcd6dafff) & 0x76965004;
locals[30] = (locals[53] ^ 0x1df134cf) & locals[51];
locals[53] = ((locals[53] ^ 0xfde7ef8f) & locals[51] ^ locals[64] & 0x9492db54 ^ 0xc616da54) & locals[28];
locals[89] = ~(locals[64] & 0xff9fd1fb) & locals[51] & 0xc4e7ee05;
locals[74] = (((locals[2] ^ locals[30]) & locals[91] ^ locals[2] ^ locals[30]) & locals[28] ^
                  ((locals[64] & 0x26911051 ^ 0x4e12405) & locals[91] ^ locals[64] & 0x26911051 ^ 0x4e12405) & locals[51]
                  ^ ~locals[91] & locals[64] & 0xb212d000) & locals[55] ^
                 ((locals[64] & 0xf216d150 ^ locals[89] ^ locals[53] ^ 0xe216db50) & locals[55] ^ locals[64] & 0xf216d150 ^
                  locals[89] ^ locals[53] ^ 0xe216db50) & locals[56] ^ locals[28] & 0x861ada74 ^ locals[64] & 0xef9fd0fb;
locals[31] = ~(locals[34] >>> 0x1e) & locals[70] ^ locals[31];
locals[30] = (locals[106] & locals[34] ^ locals[104]) >>> 0x1e;
locals[2] = (locals[66] ^ 0x4301f879) & locals[87];
locals[89] = (locals[74] ^ locals[73]) >>> 0x1e;
locals[70] = locals[66] & 0xadeb0114 ^ locals[2] ^ 0x1abda9d4;
locals[44] = (((((locals[66] ^ locals[15] ^ 0xa4fec13e) & locals[87] ^ locals[116] & 0xfee23fc5 ^ 0xe45f9611) &
                       0xdbbfffff ^ (locals[116] & 0x98b7dfbf ^ 0x111cdeab) & locals[66]) & locals[57] ^
                   (locals[116] & locals[70] ^ 0xbcf7dfbf) & 0xdbbfffff) & locals[32] ^
                  (locals[57] & locals[70] ^ locals[66] & 0xadeb0114 ^ locals[2] ^ 0xa64a766b) & locals[116] & 0xdbbfffff ^
                  0xbcf7dfbf) & locals[37] ^
                 (((locals[32] & 0xe7ff3947 ^ locals[66] ^ 0x4301f879) & locals[87] ^ ~locals[32] & locals[57] & locals[70]) &
                     0xdbbfffff ^ (locals[32] & 0x98b7dfbf ^ 0x89ab0114) & locals[66] ^ 0x1ebda9d4) & locals[116] ^
                 (locals[5] ^ 0xe45f9611) & locals[32] & 0xdbbfffff;
locals[33] = locals[33] & locals[88];
locals[45] = ~(((locals[67] ^ locals[9]) & locals[7] ^ locals[69] ^ locals[67] ^ locals[9]) & locals[12]) ^ locals[67] ^ locals[33];
locals[46] = ~((~((~locals[33] ^ locals[67] ^ locals[9]) & locals[7]) ^ locals[9]) & locals[12]) ^ (locals[67] ^ locals[33]) & locals[9];
locals[91] = locals[66] & 0x98b7dfbf ^ locals[116] & 0xa4f71907;
locals[5] = (locals[116] & 0x3055debb ^ 0x111cdeab) & locals[66];
locals[70] = ~(locals[116] & 0xdfa27fef) & 0xe45f9611;
locals[2] = (~(locals[116] & 0xfee23fc5) & locals[66] & 0xdbbfffff ^ locals[116] & 0xa5ff0106 ^ 0xa4fec13e) &
                locals[87];
locals[69] = locals[70] ^ locals[5] ^ locals[2];
locals[88] = ((((locals[91] ^ 0xa4f6c13e) & locals[87] ^
                    (locals[6] ^ locals[116] & 0xdfaa3fc5 ^ 0xe75fb651) & 0xbcf7dfbf) & locals[57] ^
                   ((locals[116] & 0xdaa23fc5 ^ 0x43082040) & locals[66] ^ (locals[116] ^ 0x80000) & 0x1081801) &
                   locals[87] ^ (locals[116] & 0x8ca20104 ^ 0x1080000) & locals[66] ^
                   ~(locals[116] & 0x58a00984) & 0xd8bfdfbf) & locals[32] ^ locals[57] & locals[69] ^ locals[116] & 0x5cb5c9be
                  ^ locals[5] ^ locals[2] ^ 0xe45f9611) & locals[37] ^
                 (locals[32] & locals[69] ^ locals[70] ^ locals[5] ^ locals[2]) & locals[57] ^
                 (locals[32] & 0xdaa23fc5 ^ 0x1ea029c4) & locals[116] ^ locals[5] ^ locals[2] ^ 0xe45f9611;
locals[70] = (locals[44] ^ locals[43]) >>> 0x1e;
locals[107] = ~(~(locals[73] >>> 0x1e) & locals[40] >>> 0x1e) & locals[74] >>> 0x1e;
  }
}
