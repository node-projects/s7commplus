// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part2 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[96] = (locals[95] ^ 0x90801000) & src[0x1e];
locals[106] = (((src[0x15] ^ locals[65] & 0x1c0002) & 0x80be0106 ^ (locals[61] ^ 0xc028) & 0x1cc02a) & locals[106]
                 ^ (src[0x15] & 0x1c0002 ^ locals[106] & 0xa4f60106 ^ 0x14c02a) & src[0x17] ^
                locals[124] & 0x1cc02a) & src[0x16] ^
                ((src[0x17] & 0xdfabfffd ^ locals[81]) & 0xfff7ffff ^ ~src[0x17] & src[0x15] ^
                locals[65] & 0x205c0002) & locals[106] & 0xa4fe0106;
locals[68] = src[0xe];
locals[93] = src[0xd];
locals[119] = (locals[56] & 0x5690c12 ^ locals[96] ^ 0x40e00600) & src[0x1f];
locals[82] = (src[0x1e] & 0xd0001200 ^ 0x40800200) & locals[56];
locals[124] = src[0x20];
locals[97] = ((((locals[56] & 0x45680e12 ^ 0x90001000) & src[0x1e] ^ src[0x20] & 0x5680c12 ^ 0x40600600) &
                 src[0x1f] ^ ~((src[0x1e] ^ 0x40000200) & src[0x20] & 0xd0911220) & 0xff6effdf) & locals[67]
                ^ ((locals[56] & 0x40800200 ^ 0x90801000) & src[0x1e] ^ 0x40800200) & src[0x1f] ^ locals[82] ^
               0xf09012c4) & src[0xe] ^
               ~(((((locals[56] & 0x4880812 ^ 0x90801000) & src[0x1e] ^ src[0x20] & 0x4090812 ^ 0x800000) &
                   src[0x1f] ^ (src[0x1e] & 0x90001000 ^ 0x800000) & src[0x20] ^ 0xbe9fb9bb) & locals[67] ^
                  (locals[82] ^ locals[119] ^ 0xddfb5eff) & locals[68] ^ locals[82] ^ locals[119] ^ 0xd7edbf12) & locals[93]) ^
               ((~(locals[67] & 0xfeffffff) & locals[124] & 0x5080812 ^ 0x2e9fa9bb) & src[0x1f] ^
                locals[124] & 0x6f6eefdf ^ 0x409e9f6) & src[0x1e] ^
               ((locals[67] & 0x4090812 ^ 0xd8f256ed) & locals[124] ^ 0xd7edbf12) & src[0x1f] ^
               locals[67] & 0x409e9f6 ^ locals[124] & 0xf09012c4;
locals[16] = src[2] & 0x10020008;
locals[83] = src[0x12] & 0x16828000;
locals[98] = (((locals[22] & 0xffdffff7 ^ locals[23] ^ 0x2a) & locals[122] ^ locals[16]) & 0x5022002e ^
                (locals[92] & 0xc4a0002e ^ 0x5002000c) & src[0x12] ^
                (locals[23] & 0x5020000a ^ 0x10200026) & locals[22] ^ (locals[92] ^ 0x40020008) & 0xc022200a) &
               locals[24] ^ ((locals[22] & 0xfdff5ff7 ^ locals[23] ^ 0xe97d7fff) & locals[122] ^
                         (locals[23] ^ 0x12808000) & locals[22] & 0xfbfdffff ^ locals[83] ^ locals[23]) & locals[92] &
                        0x9682a008;
locals[82] = src[0x17];
locals[119] = src[3];
locals[124] = (((locals[93] ^ 0x4090812) & 0x94891812 ^ locals[68] & 0xd5681e12) & locals[67] ^
                 (~locals[68] & locals[93] ^ locals[68] & 0xfa96f3ed ^ locals[56] & 0x5690c12) & 0xd5e91e12 ^ locals[96]) &
                src[0x1f] ^
                ((locals[67] & 0xbffffdff ^ ~locals[68]) & src[0xd] ^ ~(locals[67] & 0xff7fffff) & src[0xe] ^
                src[0x1e] & 0xff7fffff) & locals[124] & 0xd0801200;
locals[50] = src[4] & ~locals[65];
locals[84] = ((locals[81] ^ 0xa00106) & 0xa4f60106 ^ locals[65] & 0x205c0002) & locals[119];
locals[81] = src[4];
locals[96] = src[5];
locals[69] = src[0x24];
locals[123] = src[0x26];
locals[51] = ((((locals[12] ^ 0x80b6c12e) & src[4] ^ src[5] & 0x20400000 ^ 0xb4c12c) & locals[119] ^
                 locals[50] & 0x14c02a ^ 0xbce35fbf) & locals[82] ^
                ((locals[65] & 0x140002 ^ 0x402a) & src[4] ^ src[5] & 0x1c0000 ^ 0x4028) & locals[119] ^
               ~(locals[50] & 0x402a) & 0x111cdeab) & src[0x16] ^
               ~((((((src[5] ^ 0xffebfffd) & locals[81] ^ 0xa00106) & 0x80b60106 ^ locals[65] & 0x1c0002) &
                   locals[119] ^ ~((locals[47] ^ 0xfffffffd) & locals[82] & 0x1c0002) & 0xdbbfffff) & src[0x16] ^
                  (locals[84] ^ 0xe7ff3947) & locals[82] ^ locals[84] ^ 0xa4fec13e) & src[0x15]) ^
               ((locals[96] & 0xa4560000 ^ 0x5bbdffff) & locals[81] ^ locals[96] & 0xc7a33947 ^ 0xa4fec13e) &
               locals[119] ^ (~(((locals[96] ^ 0xfbffffff) & locals[81] ^ 0xa00104) & locals[119] & 0xa5ffc13e) & locals[82]
                         ^ locals[96]) & 0xdea23fc5 ^ (locals[96] & 0xbcf7dfbf ^ 0x111cdeab) & locals[81];
locals[82] = src[0x25];
locals[12] = (locals[123] ^ 0x12808400) & locals[82];
locals[84] = (locals[82] & 0x71120536 ^ locals[123] & 0x5022002e ^ 0x2110003a) & locals[69];
locals[107] = (locals[123] & 0x7130051a ^ 0x30200426) & locals[82];
locals[119] = src[0x20];
locals[81] = src[0x1e];
locals[96] = src[0x1f];
locals[47] = ((((locals[82] & 0xfdff4ffe ^ locals[123] ^ 0xf57b7dfe) & locals[23] & 0x8ac4f281 ^
                  locals[123] & 0xc46878ae ^ locals[82] & 0xe55848f6 ^ 0xa15070fa) & locals[69] ^
                 ((locals[123] ^ 0x2c0c081) & locals[23] & 0x8ac4f281 ^ locals[123] & 0xe17070da ^ 0x206848e6) &
                 locals[82] ^ (locals[23] & 0x8280a000 ^ 0x84002008) & locals[123] ^ 0x517240fc) & locals[22] ^
                (((locals[82] & 0xfdff4ff6 ^ locals[123] ^ 0xe17175fe) & locals[69] ^
                 (locals[123] ^ 0x10020008) & 0xf7b3a57e) & 0x9ecefa89 ^
                (locals[123] & 0x9ac4f289 ^ 0x12c8c881) & locals[82]) & locals[23] ^
                (locals[82] & 0xf15240f6 ^ locals[123] & 0xd06270ae ^ 0xa15070fa) & locals[69] ^
                (locals[123] & 0xf17070da ^ 0x306040e6) & locals[82] ^ locals[123] & 0x90022008 ^ 0x7132001c) &
               locals[122] ^ ((((locals[123] ^ 0xed7f7fff) & 0x9280a008 ^ locals[82] & 0x90810500) & locals[69] ^
                          (locals[12] ^ locals[123] ^ 0x10000508) & 0x9281a508) & locals[23] ^
                          (locals[82] & 0x71180d36 ^ locals[123] & 0x5028082e ^ 0x2110003a) & locals[69] ^
                          (locals[123] & 0x7130051a ^ 0x30280c26) & locals[82] ^ locals[123] & 0x10000508 ^
                         0xe1b1003e) & locals[22] ^
               (((locals[123] ^ 0xe97d7fff) & 0x9682a008 ^ locals[82] & 0x94830500) & locals[69] ^
               (locals[12] & 0xfbfdffff ^ locals[123] ^ 0x10020508) & 0x9683a508) & locals[23] ^
               locals[123] & 0x10020508 ^ locals[107] ^ locals[84] ^ 0x8ecdfac1;
locals[85] = ((((locals[56] & 0x45680e12 ^ 0x2e0ea99b) & locals[96] ^ (locals[119] ^ 0x408e9d6) & 0x2f6eeddf) &
                 locals[81] ^ (locals[119] & 0xd80252cd ^ 0x4264a700) & locals[96] ^ locals[119] & 0x600002c4 ^
                0x6a60e7c1) & src[0xe] ^
                (((locals[56] & 0x4880812 ^ 0x2e1fa9bb) & locals[96] ^ locals[119] & 0x2e0ea99b ^ 0x409a9b2) &
                 locals[81] ^ (locals[119] & 0x989210a9 ^ 0x284a100) & locals[96] ^ locals[119] & 0x20900080 ^
                0x2a80a181) & locals[93] ^
                ((~(locals[119] & 0xfffe5e5f) & locals[96] & 0xffffbfbb ^ ~(locals[119] & 0xfffeffdf)) & locals[81] ^
                 locals[119] & 0xc4 ^ 0xe1c0) & 0x409e9f6 ^ (locals[119] & 0x40e4 ^ 0xa100) & locals[96]) & locals[67] ^
               ((((locals[95] ^ 0xc1b08bb) & locals[96] ^ locals[119] & 0xd6a4cdf ^ 0x40948f6) & locals[81] ^
                 (locals[119] & 0xd89252ed ^ 0x40e00600) & locals[96] ^ locals[119] & 0x409002c4 ^ 0x48e046c1) &
                locals[68] ^ ((locals[95] ^ 0x60da912) & locals[96] ^ locals[119] & 0x76cad12 ^ 0x409a912) & locals[81] ^
                (locals[119] & 0xd0801200 ^ 0x42e4a700) & locals[96] ^ ~(locals[119] & 0xfd9f5aff) & 0x42e0a700) &
               locals[93] ^ (((locals[56] & 0x40800200 ^ 0x20100080) & locals[96] ^ (locals[119] ^ 0xc4) & 0x200000c4) &
                         locals[81] ^ (locals[119] ^ 0x40800200) & locals[96] & 0xd09012c4 ^
                        (locals[119] ^ 0xffeffffb) & 0x609002c4) & locals[68] ^
               ((locals[119] & 0x40e00600 ^ 0x2a00a181) & locals[96] ^ (locals[119] ^ 0xe1c0) & 0x2a60e5c1) & locals[81]
               ^ (locals[119] & 0x488042c1 ^ 0x9709b912) & locals[96] ^ locals[119] & 0xb00010c0 ^ 0x951f183e;
locals[95] = (locals[32] & 0x67a79bc3 ^ 0x23a58805) & locals[33];
locals[86] = locals[32] & 0x10180010;
locals[108] = ~((((locals[31] & 0xfb58e7fd ^ locals[30] ^ 0xdc5af6fa) & locals[29] ^ locals[32] & 0xff5966f9 ^
                    locals[30] & 0xa69906 ^ 0x23a50905) & 0x77bf9bd7 ^
                   (locals[30] & 0x37bf9913 ^ 0x50bd0bd0) & locals[31] ^ locals[95]) & locals[34]) ^
                ((locals[31] ^ ~locals[30]) & locals[29] ^ ~(locals[30] & 0x10180010) & locals[31] ^ locals[86]) & locals[33] &
                0x501802d0;
locals[52] = (locals[71] ^ 0x2014) & locals[70];
locals[126] = locals[71] & 0x4ce7ed62;
locals[87] = ((locals[71] & 0x44a010 ^ locals[70] & 0x80000005 ^ 0x448004) & locals[72] ^
               (locals[71] & 0xfffbffeb ^ locals[52] ^ 0xffbf7fff) & 0x8044a015) & locals[57];
locals[96] = ~src[0x35] & locals[70];
locals[120] = ((((locals[126] ^ 0x80001023) & locals[70] ^ locals[71] & 0x9b94d50 ^ 0x8eddd40) & locals[72] ^
                  (locals[71] & 0x80040011 ^ 0x40000030) & locals[70] ^ ~(locals[71] & 0xfffbffef) & 0x80040011) &
                 locals[57] ^ (((locals[71] & 0x8000862 ^ 0x800000a3) & locals[70] ^
                           (locals[71] ^ 0xfeefcfef) & 0x9183850) & locals[72] ^
                           (locals[71] & 0x80002011 ^ 0x20b0) & locals[70] ^ locals[71] & 0x80003001 ^ locals[87] ^
                          0x80002011) & locals[17] ^
                 ((locals[9] ^ 0x80000003) & locals[70] ^ locals[71] & 0x9fdfd50 ^ 0xcaf4d42) & locals[72] ^
                 (locals[71] ^ 0x2010) & locals[70] & 0x8040a011 ^ locals[71] & 0x8040b001 ^ 0x84022013) & locals[18] ^
                ((((locals[126] ^ 0xa2) & locals[70] ^ locals[71] & 0x8a54d40 ^ 0x8e1cd40) & locals[57] ^
                  (locals[71] & 0x48002860 ^ 0xa0) & locals[70] ^ (locals[71] ^ 0xfeefffff) & 0x9180840) & locals[17] ^
                 (locals[71] & 0x4442a022 ^ 0x10a2) & locals[70] & locals[57] ^ locals[76] & 0x4062002) & locals[72] ^
                (~locals[57] & locals[17] ^ locals[57]) & locals[70] & 0x400000a0;
locals[56] = src[0x17];
locals[81] = src[0x16];
locals[50] = ((((locals[71] & 0xffffff7b ^ locals[70] ^ 0xffffff5f) & locals[72] ^ locals[71] & 0xa0 ^ locals[96] ^ 4) &
                 locals[19] & 0x80008e4 ^
                 ((locals[10] ^ 0x1026) & locals[70] ^ locals[71] & 0x42002030 ^ 0x409004) & locals[72] ^
                (locals[71] & 0xfdffffeb ^ locals[96] ^ 0x2014) & 0x42002034) & locals[58] ^
                (~(locals[71] & 2) & locals[70] & locals[19] & 0x1002 ^ locals[11] ^ 0x4020002) & locals[72] ^ 0x4429002) &
               locals[20] ^ ((locals[76] & locals[19] & 0x4428002 ^ ~(locals[71] & 0xf5bf473f) & 0x4a40b8f0 ^
                         (locals[10] ^ 0x10a6) & locals[70]) & locals[72] ^ ~(locals[71] & 0xf5ffd7bf) & 0x4a0028e0 ^
                        locals[96] & 0x400000b4) & locals[58] ^ ~(locals[76] & 0x4020002) & locals[72] & 0x4f5ab8f6;
locals[11] = ((locals[114] & 0x80030010 ^ 0x158010) & locals[56] ^ ~(locals[114] & 0x80000) & 0x1c8000) & locals[81] ^
               ~(locals[56] & 0xfff6ffef) & locals[114] & 0x800b0010;
locals[53] = ~(((((src[0x29] & 0xc0be0106 ^ 0x41bc0106) & src[0x28] ^ src[0x29] & 0x61551001 ^
                   0x60fd1105) & src[0x27] ^ (src[0x29] & 0xa05e0002 ^ 0x11c0002) & src[0x28] ^
                  ~(src[0x29] & 0x1d0000) & 0x205d0000) & locals[56] ^
                  (((src[0x29] & 0xc0bec13e ^ 0x82022040) & src[0x28] ^ src[0x29] & 0x82abb757 ^
                   0xc003562b) & src[0x27] ^
                   (~(src[0x28] & 0xa80114) & src[0x29] ^ 0xfd435eab) & 0xc2bfa154 ^ locals[42]) & locals[81] ^
                  ((src[0x29] & 0x80bec13e ^ 0x40011003) & src[0x28] ^ src[0x29] & 0x40a99115 ^
                  0xe45f5029) & src[0x27] ^ (src[0x29] ^ 0x1003) & src[0x28] & 0x80ab1117 ^
                  src[0x29] & 0x80a38114 ^ 0x40011001) & src[0x15]) ^
               ((((locals[21] & 0x80b6c13e ^ 0xa10104) & locals[114] ^ locals[27] & 0x9613 ^ 0xa1572f) & locals[56] ^
                 (locals[114] & 0x1cc02a ^ 0x89603) & locals[27] ^ 0x562b) & locals[81] ^
                ((locals[27] ^ 0x40a00104) & locals[114] & 0xc0a20104 ^ ~(locals[27] & 0xff5ffefb) & 0x40a01705) &
                locals[56] ^ (locals[27] & 0xc01e8010 ^ 0x40010000) & locals[114] ^ locals[27] & 0xc01e1601 ^ 0xe4579611
               ) & locals[26] ^ (locals[11] ^ 0x1d8010) & locals[27];
locals[88] = ((((locals[59] ^ 0xa44) & locals[115] & 0x28e02ece ^ (locals[59] ^ 0xef9fdaff) & 0x9268af74) & locals[64]
                 ^ (locals[59] & 0x40050001 ^ 0x4125000) & locals[115] ^ (locals[59] ^ 0x8ffbfeff) & 0xf2048150) &
                locals[94] ^ (((locals[115] & 0x28602ece ^ 0x9060af44) & locals[64] ^ locals[115] & 0x45175001 ^
                          0xf1048140) & locals[94] ^ (locals[115] ^ 0xc6fffe75) & locals[64] & 0xbd12dbce ^
                          locals[115] & 0xc406ca00 ^ 0xe016db40) & locals[113] ^
                ((locals[59] & 0xb8008bce ^ 0x8412da44) & locals[115] ^ locals[75] & 0x861ada74) & locals[64] ^
                (locals[59] & 0xc0048a00 ^ 0x8402ca00) & locals[115] ^ locals[59] & 0xe2048b50 ^ 0x8212da50) &
               locals[63] ^ ((((locals[59] & 0x288000ca ^ 0xe02e04) & locals[115] ^ locals[59] & 0x82088070 ^ 0x8060ae04
                          ) & locals[64] ^ (locals[59] ^ 0xfeefefff) & locals[115] & 0x45175001 ^
                          locals[59] & 0xe3048050 ^ 0x280100cb) & locals[94] ^
                         ((locals[59] & 0xad12d0ca ^ 0x8402ca04) & locals[115] ^ locals[59] & 0x861ad070 ^
                         0x8402ca04) & locals[64] ^ (locals[59] & 0xc406c000 ^ 0x4636405) & locals[115] ^
                         locals[59] & 0xe216d050 ^ 0xc006ca00) & locals[113] ^
               ((~(locals[59] & 0x40) & locals[115] & 0x20000a40 ^ locals[59] & 0x10000150 ^ 0x82008b50) & locals[64] ^
                (locals[59] & 0x41050001 ^ 0x8012da00) & locals[115] ^ locals[59] & 0x51040150 ^ 0xea8d81fb) &
               locals[94] ^ ((locals[59] & 0x11000140 ^ 0xa012db40) & locals[115] ^ locals[6] & 0x8212da50) & locals[64] ^
               (locals[59] & 0x40040000 ^ 0xe36405) & locals[115] ^ ~(locals[59] & 0x40040150) & 0xe216db50;
locals[121] = ~(((((locals[82] & 0x3c060242 ^ locals[123] & 0x1e06b203 ^ 0x20003042) & locals[69] ^
                     (locals[123] ^ 0xf7fbcdff) & locals[82] & 0x3a04b243 ^ locals[123] & 0x1602a000 ^ 0x30020002) &
                    locals[23] ^ ((locals[82] & 0xffdfcff7 ^ locals[123] ^ 0x3008) & locals[69] ^
                              (locals[123] ^ 0x200000) & locals[82] & 0xfbffffff ^ locals[123] & 0x4002008) &
                             0xc243208 ^ 0x306240ca) & locals[22] ^
                   ((((locals[82] ^ 0x404080) & 0xffdfffff ^ locals[123]) & locals[69] ^ 0xffbfbf7f) & 0x40604084 ^
                   (locals[123] & 0x40604080 ^ 0x604084) & locals[82]) & locals[23] ^
                   (locals[123] & 0x50624084 ^ (locals[82] ^ 0x4040c0) & 0x504240c4) & locals[69] ^
                   (locals[123] & 0x506040c0 ^ 0x106040c4) & locals[82] ^ locals[123] & 0x10020000 ^ 0x204040ea) &
                 locals[122]) ^
                (((locals[82] & 0x6d5642d2 ^ locals[123] & 0x4c665283 ^ 0x215050d2) & locals[69] ^
                  (locals[123] ^ 0x206040c3) & locals[82] & 0x697452d3 ^ locals[123] & 0x4020000 ^ 0x61320012) &
                 locals[23] ^ (locals[123] & 0x4242c089 ^ locals[82] & 0x415240d0 ^ 0x15040d8) & locals[69] ^
                 (locals[123] ^ 0x240c0c1) & locals[82] & 0x4350c0d9 ^ locals[123] & 0x2028008 ^ 0xbee5f7c3) &
                locals[22];
locals[56] = src[0x29];
locals[96] = src[4];
locals[10] = src[0x29];
locals[42] = ~(((((locals[27] & 0x40080000 ^ 0xc0030010) & locals[114] ^ locals[27] & 0x401c9611 ^ 0x40011601) &
                   locals[81] ^ ((locals[27] & 0x64480000 ^ 0xc0030000) & locals[114] ^ locals[27] & 0x605c1001 ^
                            0x40011001) & src[0x17] ^ (src[0x29] & 0x24480000 ^ 0x80020010) & src[0x28]
                   ^ src[0x29] & 0x205c8010 ^ 0xe45f1001) & src[0x27] ^
                  ((src[0x28] & 0x800b0010 ^ 0x1d8010) & locals[81] ^
                   (src[0x28] & 0x800b0000 ^ 0x1d0000) & src[0x17] ^ src[0x28] & 0x800a0010 ^ 0xc0039011
                  ) & src[0x29] ^ 0xe7ff3947) & src[0x15]) ^
               ((((locals[56] & 0x24400000 ^ 0x80030010) & locals[114] ^ locals[56] & 0x20549611 ^ 0x11601) &
                 src[0x17] ^ (locals[56] & ~(locals[114] & 0x80000) ^ 0x1601) & 0x1c9601) & locals[81] ^
                ((locals[56] & 0x44000000 ^ 0xc0020000) & locals[114] ^ ~locals[27] & 0x40001601) & src[0x17] ^
                (locals[27] & 0x64480000 ^ 0xc0030010) & locals[114] ^ locals[10] & 0xe04a1601 ^ 0xa4fec13e) &
               src[0x27] ^ (locals[11] ^ 0xc0021601) & locals[10];
locals[56] = src[5];
locals[54] = (locals[56] & 0xffff3fc7 ^ ~locals[96]) & locals[10] & 0x80bec13e;
locals[89] = (locals[56] & 0x80b6c13e ^ 0x1cc02a) & locals[96] ^ locals[56] & 0x80a20104 ^ 0x801e8010;
locals[81] = src[5];
locals[10] = src[5];
locals[11] = src[5];
locals[99] = (((~(locals[56] & 0x8c038) & locals[96] & 0x191ddebb ^ src[5] & 0xc2a3f97d ^ locals[54] ^ 0xc01ec038)
                 & src[0x28] ^
                 ((src[5] & 0x4080000 ^ 0x11dd83b) & locals[96] ^ src[5] & 0xe6e33945 ^ 0xe45ec038) &
                 src[0x29] ^ (locals[81] & 0x408c038 ^ 0x1cc03a) & locals[96] ^ locals[81] & 0xa4e2c13c ^ 0xa45ec038
                ) & src[3] ^
                ((locals[81] & 0x181ddeab ^ 0x111cdeab) & locals[96] ^ src[0x29] & locals[89] ^ locals[10] & 0xda1ebed1
                ^ 0xc01f9611) & src[0x28] ^
                ((locals[10] & 0x245dd83b ^ 0x11cd82b) & locals[96] ^ locals[10] & 0xc61e3841 ^ 0xe45f9011) &
                src[0x29] ^ ~(locals[10] & 0xdfbfffff) & 0xa45e8010 ^
               (locals[10] ^ 0x1cc02a) & locals[96] & 0x245cc02a) & src[0x27] ^
               ((((locals[10] & 0x400c038 ^ 0x98bfdfaf) & locals[96] ^ src[5] & 0x9d839 ^ 0xbcc12c) & src[0x29]
                ^ (~(src[5] & 0x8c028) & locals[96] ^ src[5] & 0xd829 ^ 0x1cc028) & 0x111cdeab) & src[0x28]
                ^ ((src[5] & 0x4000000 ^ 0x18bc9f95) & locals[96] ^ src[5] & 0xe65e3841 ^ 0x605c8010) &
                  src[0x29] ^ (src[5] & 0x4088010 ^ 0x1d9611) & locals[96] ^ src[5] & 0xe45f9013 ^
               0xe5428012) & src[3] ^
               (((locals[65] & 0x98b7dfbf ^ 0x101cdeab) & locals[96] ^ locals[11] & 0x18b49f95 ^ 0x1d9601) &
                src[0x29] ^ ((locals[56] ^ 0x1c9601) & 0xfeffbfd5 ^ locals[14]) & 0x111cdeab) & src[0x28] ^
               ((locals[11] & 0x3cf49f95 ^ 0x101c9e81) & locals[96] ^ locals[11] & 0x5e1cfefb ^ 0x40a0572f) &
               src[0x29] ^
               ((locals[56] ^ 0x1c9601) & locals[96] & 0x245d9601 ^ ~(locals[11] & 0xdfbeffff)) & 0xe45f9611;
locals[56] = src[0x29];
locals[55] = ~locals[106] & locals[51];
locals[109] = (locals[3] ^ 0xbcfec7be) & src[0x27] ^ locals[56] & 0xdea2fffd;
locals[81] = src[0x28];
locals[96] = src[0x29];
locals[10] = src[0x32];
locals[14] = ~locals[10];
locals[100] = ((((locals[56] & 0x2bc3145 ^ src[0x28] ^ 0xbc8104) & src[0x27] ^ src[0x29] & 0xffe37fff ^
                  locals[55]) & 0xabcb745 ^ ~(src[0x29] & 0x8b49705) & src[0x28]) & 0x1bbcffef ^
                (src[0x28] ^ 0x13a069fe) & locals[106]) & locals[78] & 0xdbbfffff ^
                (((locals[51] ^ 0xe6e32144) & 0xdbbfffff ^ locals[56] & 0xa4f71907) & locals[81] ^
                 (locals[109] ^ 0xfc5fd6b9) & 0xe7ff3947 ^ locals[51]) & locals[106] ^
                ((locals[56] & 0xc3bf3947 ^ 0x80bec13e) & locals[81] ^ locals[96] & 0xe7ff3947 ^ 0xa4fec13e) &
                src[0x27] ^ ((locals[51] ^ 0x1ba069ee) & 0xdbbfffff ^ locals[96] & 0xfee23fc5) & locals[81] ^
                locals[96] & 0xdea23fc5 ^ locals[51] ^ 0xe45f9611;
locals[127] = (locals[10] ^ 0x4044) & src[0x31];
locals[76] = locals[10] ^ 0x44;
locals[12] = locals[10] ^ 0xa100;
locals[90] = (((src[0x31] ^ 0x4080812) & 0xbe9ff9ff ^ locals[10]) & src[0x30] ^ locals[14] & src[0x31] ^
                locals[10] & 0xfa97f3ed ^ 0xbf9ff9ff) & src[0x20] & 0xd5681e12;
locals[81] = src[0x1e];
locals[110] = ((((locals[10] & 0x408a9b2 ^ 0x90801000) & src[0x31] ^ locals[12] & 0x9409b932) & src[0x30] ^
                  (locals[10] & 0x94881832 ^ 0x9080b100) & src[0x31] ^ (locals[10] ^ 0xfb76f7cd) & 0x94891832 ^
                 locals[90]) & src[0x1e] ^
                 (((locals[10] & 0x40848f6 ^ 0x4094856) & src[0x31] ^ locals[10] & 0x1610420 ^ 0x4090812) &
                  src[0x30] ^ (locals[10] & 0x1614424 ^ 0x5690c16) & src[0x31] ^ locals[10] & 0x4090832 ^
                 0x5090812) & src[0x20] ^
                 ((locals[10] & 0x408a912 ^ 0x800000) & src[0x31] ^ locals[12] & 0x4469af12) & src[0x30] ^
                 (locals[10] & 0x44e80e12 ^ 0x40e0a700) & src[0x31] ^ locals[10] & 0x44890a12) & src[0x1f] ^
                ((((locals[12] & 0xffffbf3b ^ locals[127]) & src[0x20] & 0xffffffdf ^ locals[127]) & 0x408e9f6 ^
                 locals[12] & 0x409a932) & src[0x1e] ^
                 (locals[76] & src[0x20] & 0xc4 ^ (locals[10] ^ 4) & 0x4080836) & src[0x31] ^ locals[10] & 0x4090832
                ^ 0x409a912) & src[0x30] ^
                (((locals[10] & 0x4084816 ^ 0xa104) & src[0x20] ^ locals[10] & 0x4084836 ^ 0xa104) & locals[81] ^
                 (locals[14] & src[0x20] & 4 ^ locals[10]) & 0x4080836 ^ 0x408e9d2) & src[0x31] ^
                ~(~(locals[119] & 0xfffeffdf) & locals[81]) & locals[10] & 0x4090832;
locals[119] = src[0x1f];
locals[3] = locals[10] & 0x4084812;
locals[96] = src[0x20];
locals[11] = src[0x30];
locals[101] = ((((src[0x31] & 0x1a180 ^ 0x408a912) & locals[10] ^ 0xa100) & src[0x1f] ^
                  (locals[127] & 0xe1c4 ^ locals[12] & 0x408a912) & src[0x20] ^ locals[127] & 0x1e1c4 ^
                 locals[12] & 0x408a912) & src[0x30] ^
                ((locals[10] & 0x4080812 ^ 0xa100) & locals[119] ^ (locals[3] ^ 0xa104) & locals[96] ^ locals[3] ^ 0xa104) &
                src[0x31]) & locals[81] ^
                (((((locals[10] ^ 0x4044) & src[0x30] ^ 4) & 0x140c4 ^ locals[3]) & locals[96] ^
                  (locals[11] & 0x1a100 ^ 0x4080812) & locals[10] ^ 0x408a912) & src[0x31] ^
                 ~(~(locals[96] & 0xffff5eff) & locals[10] & 0xfffeffff) & locals[11] & 0x409a912 ^ 0xd5e91e12) &
                locals[119] ^ (((locals[10] ^ 4) & locals[11] ^ locals[14] & 4) & 0x10004 ^
                          (locals[76] & locals[11] ^ 4) & locals[96] & 0xc4) & src[0x31] ^
                ~(locals[11] & 0x10000) & locals[10] & 0x4090836;
locals[127] = ~locals[123];
locals[111] = locals[127] & locals[82];
locals[102] = ~locals[82];
locals[91] = ~(((((locals[123] & 0xdfffffbf ^ locals[82] ^ 0xeb7dffff) & locals[69] ^
                    (locals[123] ^ 0x30c040c2) & locals[82] & 0xfbfdffff ^ locals[123] & 0xdfbfbf3d ^ 0x30020002) &
                   locals[23] & 0xb4c240c2 ^
                   (((locals[123] ^ 0xfffefeff) & 0xfbfdffff ^ locals[69]) & locals[82] ^
                   ~(locals[69] & 0xfffefaff) & locals[123]) & 0x14830500 ^ 0x204045c2) & locals[22] ^
                  (~(locals[123] & 0xffffffdf) & locals[82] ^ (locals[127] ^ locals[82]) & locals[69] ^ 0x22) & locals[23] &
                  0x4040a2 ^ ((locals[123] & 0xffffffbf ^ locals[102]) & locals[69] ^ locals[111]) & 0x4040c0 ^
                 0x5022000c) & locals[122]) ^
               (((locals[23] & 0x4020000 ^ 0x820100) & locals[69] ^ (locals[123] ^ 0xfffffeff) & 0x800100) & locals[82]
                ^ (~locals[69] & locals[123] ^ 0x20000) & locals[23] & 0x4020000 ^
                ~(locals[69] & 0xfffffeff) & locals[123] & 0x820100 ^ 0x6b76f3db) & locals[22];
locals[96] = src[0x31];
locals[11] = src[0x30];
locals[3] = src[0x20];
locals[12] = src[0x31];
locals[90] = ((((~(locals[10] & 0x408e9d6) & locals[96] ^ 0x40848d6) & 0xbe0ef9df ^ locals[10] & 0xfb6656cd) &
                 locals[11] ^ (locals[10] & 0xd96216c9 ^ 0xd76c1e16) & locals[96] ^ locals[10] & 0xf4081ad6 ^ 0x950e181e
                ) & locals[3] ^
                (((~(locals[10] & 0x408a9b2) & locals[96] ^ locals[10] & 0xfbe756ed ^ 0x40908b2) & locals[11] ^
                  locals[10] & 0xf5f95ef6 ^ 0x41f083a) & 0x2e1fa9bb ^
                 (locals[10] & 0x8130089 ^ 0x60d0812) & locals[96] ^ locals[90]) & locals[119] ^
                ((~(locals[10] & 0xfffeffff) & locals[96] ^ ~(locals[10] & 0x140e4) & 0xffff5eff) & locals[11] ^
                (locals[10] ^ 0xffffff3f) & 0xffff1eff) & 0x409e9f6 ^
               (locals[10] & 0x100c0 ^ 0x4090816) & locals[96]) & locals[81] ^
               ((((locals[10] & 0x40848f6 ^ 0x989250ed) & locals[12] ^ (locals[10] ^ 0x40e4) & 0xdc0b5aff) & locals[11]
                 ^ (locals[10] & 0xdc9a1adb ^ 0xd0801204) & locals[12] ^ locals[10] & 0xd4991af6 ^ 0x9012102c) &
                locals[3] ^ (~(locals[10] & 0x408a912) & locals[11] & 0x960db912 ^
                        ~(locals[10] & 0xfdfbffff) & 0x93051000) & locals[12] ^
                (locals[11] & 0x93051000 ^ 0x94091812) & locals[10] ^ 0x950d1812) & locals[119] ^
               ((~(locals[10] & 0xc4) & locals[12] & 0xb09010c4 ^ (locals[10] ^ 0xc4) & 0xf00012c4) & locals[11] ^
                (locals[10] & 0xd09012c0 ^ 0xd0801204) & locals[12] ^ (locals[10] ^ 0x9f7ffd3f) & 0xf09012c4) &
               locals[3] ^ (~(locals[10] & 0x4080836) & locals[12] & 0x941f183e ^ locals[10] & 0x950e183e ^ 0xa124) &
                       locals[11] ^ (locals[10] & 0x951b181e ^ 0x9105f1c0) & locals[12] ^ locals[10] & 0x94191836 ^
               0x6ae0e7c1;
locals[119] = (locals[71] ^ 0xf7fff71b) & locals[70];
locals[103] = locals[71] & 0xb1808d0;
locals[112] = ((((locals[71] ^ 0xf7fff79f) & locals[70] & 0x4a002870 ^ locals[71] & 0xb180850 ^ 0x8082850) &
                  locals[58] ^ locals[71] & 0x8000844 & locals[70] ^ locals[71] & 0x9589840 ^ 0xc0a0842) & locals[72] ^
                (((locals[71] & 0x80008e4 ^ 0x1002) & locals[70] ^ (locals[71] ^ 0xfeefff7f) & 0x91818c2) & locals[72] ^
                 locals[58] & locals[45] & 0x4428002 ^ locals[44]) & locals[19]) & locals[20] ^
                ~(((locals[71] & 0xa0008d0 ^ locals[119] ^ 0x8002850) & locals[19] ^ ~(locals[71] & 0x80) & 0xffffdfff ^
                  locals[71] & locals[70] & 0xf5fff7ab) & locals[72]) & locals[58] & 0x4a0028f4 ^
                ((locals[119] & 0x4a0028f4 ^ locals[103] ^ 0x8082850) & locals[19] ^
                 (locals[71] ^ 0xfffffffb) & locals[70] & 0x2014 ^ locals[71] & 0x1100010 ^ 0x442b012) & locals[72];
locals[104] = (locals[71] & 0x84062017 ^ 0x1102014) & locals[70];
locals[9] = ((((locals[71] & 0x8000862 ^ 0x39181a4c) & locals[70] ^ locals[71] & 0x3000223a ^ 0x1101006) & locals[72]
                ^ (locals[71] & 0x280028f6 ^ 0x9182854) & locals[70] ^ locals[71] & 0x100022aa ^ locals[87] ^ 0x1102216)
               & locals[17] ^
               (((locals[126] ^ 0xb9180a49) & locals[70] ^ locals[71] & 0x7646b22a ^ 0x5120002) & locals[72] ^
                (locals[71] & 0xeee3ed63 ^ 0xb182840) & locals[70] ^ locals[71] & 0xd442b22b ^ 0x85122203) & locals[57]
               ^ ((locals[9] ^ 0x89181845) & locals[70] ^ locals[71] & 0x4022012 ^ 0x5569006) & locals[72] ^
               (locals[71] & 0x8ca76d57 ^ 0x9182854) & locals[70] ^ locals[71] & 0x84022003 ^ 0x8154b015) & locals[18] ^
              ((((locals[126] ^ 0xa8000845) & locals[70] ^ locals[71] & 0x6642a032 ^ 0x4060006) & locals[72] ^
               ((locals[71] ^ 0xa002854) & locals[70] ^ locals[71] & 0xd55ab2ab ^ 0x951e321f) & 0xeee7edf7) & locals[57]
               ^ ((locals[71] & 0x48002860 ^ 0x9180844) & locals[70] ^ locals[71] & 0x42002030 ^ 0x1100004) & locals[72]
               ^ (locals[71] & 0x4a0028f4 ^ 0xb182854) & locals[70] ^ locals[71] & 0x400020a0 ^ 0x1102014) & locals[17]
              ^ (((locals[71] & 0x4442a022 ^ 0x90000209) & locals[70] ^ (locals[71] ^ 0x4020002) & 0x5442b22a) &
                 locals[72] ^ (locals[71] & locals[70] & 0xefffedf7 ^ locals[71] ^ 0xafbf6f57) & 0xd442b2ab) & locals[57] ^
              ((locals[71] & 0x4062002 ^ 0x81100205) & locals[70] ^ locals[71] & 0x4022212 ^ 0x8e9dd44) & locals[72] ^
              ~(locals[71] & 0xfeebffeb) & 0x85162217 ^ locals[104];
locals[12] = ((((locals[27] & 0x11c1803 ^ locals[114] ^ 0x1cc02a) & locals[26] ^ locals[21] & 0xfee33fd5 ^ locals[55]) &
                 0x111cdeab ^ (locals[114] ^ 0x1000c6a8) & locals[106] ^ 0xabcb745) & 0xdbbfffff ^
               (locals[27] & 0x1014deab ^ 0xabcb745) & locals[114]) & locals[78] ^
               ((locals[27] & 0x4215e07a ^ locals[51] ^ 0xf54348ba) & 0xdbbfffff ^
               (locals[56] & 0xc3bf3947 ^ 0x5b013ec1) & locals[26]) & locals[114];
locals[44] = locals[12] ^ ((locals[51] ^ 0xe7ff3947) & locals[114] & 0xdbbfffff ^ 0xe7ff3947) & locals[106];
locals[21] = src[0x31];
locals[126] = (locals[10] ^ 0xffff1e3f) & 0x6a60e7c1 ^ locals[21] & 0x2a80a181;
locals[45] = locals[10] & 0x48e046c1 ^ 0x42e0a700;
locals[119] = src[0x30];
locals[11] = ((~(locals[10] & 0xfdfb5eff) & locals[21] ^ locals[10] & 0xf89252ed) & 0xd7edbf12 ^
                (locals[10] & 0xd76cbf12 ^ locals[21] & 0x968db912 ^ 0xd3651600) & locals[119] ^
               ~(locals[85] & 0xd7ffbf3e) & 0x6af2e7ed) & locals[124] ^
               (locals[126] & locals[85] ^ locals[21] & 0xbe9fb9bb ^ locals[10] & 0xff6effdf ^ 0x409e9f6) & locals[119] ^
               (~(~locals[124] & locals[85] & 0x6ae0e7c1) ^ locals[124]) & locals[97] ^
               (locals[45] & locals[85] ^ locals[10] & 0xddfb5eff ^ 0xd7edbf12) & locals[21] ^
               ~(locals[85] & 0x608002c0) & locals[10] & 0xf09012c4 ^ 0x6ae0e7c1;
locals[128] = (locals[58] & 0xeee7edf7 ^ 0x4b1828f4) & locals[19];
locals[87] = ~locals[49] & locals[19];
locals[3] = ~(((~(locals[57] & 0x9180860) ^ locals[49]) & locals[17] & 0xb9181aef ^
                 (locals[58] & 0x4a002870 ^ 0x3dffdf4a) & locals[57] ^ ~(locals[58] & 0xfa002afd) & 0xdffdd46) &
               locals[18]) ^
              ((((locals[19] ^ 0xffffffdf) & 0x9180860 ^ locals[58]) & locals[20] ^ locals[48]) & 0x4b182870 ^
              ~(locals[58] & 0x80)) & locals[57] & 0xdf5abafb ^
              (~(locals[58] & 0x4a0028f4) & locals[57] ^ ~(locals[58] & 0xfee7ffff) & 0x4b1828f4) & locals[17] &
              0xefffedf7 ^ ((locals[58] ^ 0xdffdd46) & 0x3dffdf4e ^ locals[87] & 0xb9181aef) & locals[20] ^
              locals[58] & 0xde42baff ^ locals[128];
locals[21] = src[0x31];
  }
}
