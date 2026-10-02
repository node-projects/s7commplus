// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith3Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[11] = ~locals[50] ^ locals[65];
locals[31] = (~locals[8] ^ locals[65]) & locals[7];
locals[32] = (~(locals[8] & locals[11]) ^ ~locals[65] & locals[50] ^ locals[65]) & locals[27] ^
                 ~((~locals[7] ^ locals[50]) & locals[65]) & locals[8] ^ (locals[8] ^ locals[31] ^ locals[65]) & locals[28];
locals[43] = src[0x23];
locals[62] = ~src[0x22] & 4 ^ locals[43] & 0x2010;
locals[91] = ~locals[43];
locals[36] = src[0x22];
locals[61] = src[0x23];
locals[47] = ((((~(locals[43] & 0x9181842) & src[0x22] ^ 0x9181846) & 0xb9181aef ^ locals[85] & locals[62] ^
                    locals[43] & 0x39183a7a) & locals[72] ^
                   (locals[85] & locals[91] & 0x2014 ^ locals[53] & 0xa00030b3 ^ 0x80838f0) & src[0x22] ^
                   ~(locals[85] & 0x2000) & locals[53] & 0x900032ab ^ 0x81100207) & locals[84] ^
                  (((locals[43] & 0xdffdd42 ^ 0x3cefdf6a) & src[0x22] ^ (locals[53] ^ 0xcefdd42) & 0x7eefff6a) &
                   locals[72] ^ (locals[53] & 0x6642b022 ^ 0x4bf9fd60) & src[0x22] ^ locals[53] & 0x5442b22a ^
                   0x5162212) & locals[85] ^
                  (((locals[53] ^ 0xfeefffff) & src[0x22] ^ locals[91] & 0xfeefffff) & locals[72] ^ locals[43] & 0x4429002
                  ) & 0xdffdd42 ^ (locals[53] & 0x4429006 ^ 0x9f9dd44) & locals[36] ^ 0x5160006) & src[0xf] ^
                 ((((~(src[0x23] & 0xce7cd42) & locals[36] ^ 0xce7cd46) & 0xace7cde7 ^ src[0x23] & 0x6ee7ed72)
                   & locals[72] ^ (locals[53] & 0xe642a0b3 ^ 0x4ae1edf0) & locals[36] ^ locals[53] & 0xc442a0a3 ^
                   0x84062017) & locals[85] ^
                  ((~(locals[53] & 0xffffff5b) & src[0x22] ^ 0xffffff5f) & 0x91808e4 ^ locals[53] & 0x4b182870) &
                  locals[72] ^ (~(locals[53] & 0xf7f7f7bf) & src[0x22] ^ locals[53] & 0xf5f7f7af) & 0x4a0828f0 ^
                  0x1102014) & locals[84] ^
                 (((~(locals[43] & 0x4429002) & src[0x22] ^ 0x4429002) & 0x944292ab ^ locals[61] & 0x5442b22a) &
                     locals[72] ^ ((locals[61] ^ 0x4040b0a0) & src[0x22] & 0xeffffdf7 ^ locals[61] ^ 0xafbf6f57) &
                     0xd442b2ab) & locals[85] ^
                 ((locals[53] & 0x8e9dd40 ^ 0x81f1c707) & src[0x22] ^ locals[53] & 0x5162212 ^ 0x5160006) & locals[72]
                 ^ (src[0x23] & 0x8ca77d57 ^ 0x1f1f514) & src[0x22] ^
                 ~(src[0x23] & 0xfeebffeb) & 0x85162217;
locals[36] = src[0x23];
locals[48] = (locals[72] ^ 0xffffffef) & locals[36];
locals[61] = src[0x22];
locals[83] = (locals[36] ^ 0x4e7c500) & locals[72];
locals[48] = ((((~(locals[36] & 0xffffffeb) ^ src[0x22] & locals[91]) & 0x2014 ^ locals[72] & locals[62]) & locals[85] ^
                   ((locals[72] & 0x9181842 ^ 0x8003854) & locals[53] ^ 0x8082852) & locals[61] ^ ~locals[48] & 0x2010) &
                  src[0x10] ^
                  ((((src[0x23] ^ 0x5f7c500) & locals[61] ^ 0x1100000) & 0xdffdd42 ^ src[0x23] & 0x1100010) &
                      locals[72] ^ (locals[53] & 0x8a55d50 ^ 0xd1e0852) & locals[61] ^ 0x1100010) & locals[85] ^
                  (locals[53] & 0x8a57d54 ^ locals[83] & 0xdffdd42 ^ 0xc0e2852) & locals[61] ^ locals[48] & 0x2010 ^
                  0x1100004) & locals[51] ^
                 ((((locals[83] ^ 0xff1e3aff) & 0xce7cd42 ^ locals[53] & 0x8a54d44) & locals[85] ^
                   (locals[72] & 0x9180840 ^ 0x8000844) & locals[53] ^ 0x8080840) & locals[84] ^
                  ((locals[53] ^ 0xffffeffd) & locals[72] ^ locals[53] & 0x1000 ^ 0xffbf6fff) & locals[85] & 0x4429002 ^
                  (locals[53] ^ 0xfeeffffd) & locals[72] & 0x5160002 ^ locals[53] & 0x40004 ^ 0x9f9dd44) & locals[61];
locals[51] = ((~(locals[61] & 0x9181846) ^ locals[85] & 0x2014) & locals[84] & 0xb9183aff ^
                  (~src[0x22] & 0x1100004 ^ locals[53] & 0x1102010) & locals[72] ^
                  (locals[53] & 0x2014 ^ 0xceffd52) & locals[61] ^ (locals[61] & 0xdffdd42 ^ 0x7eefff6a) & locals[85] ^
                  ~(locals[53] & 0x2000) & 0xdfffd56) & locals[51] ^
                 (~(locals[61] & 0xce7cd46) & locals[85] & 0xeee7edf7 ^ ~(locals[61] & 0x9180844) & 0x4b1828f4) &
                 locals[84] ^ ((~(locals[43] & 0xdffdd42) & locals[61] ^ 0xdffdd46) & 0xbdffdfef ^ locals[53] & 0x7fffff7a
                 ) & locals[72] ^ (~(locals[61] & 0x4429002) & locals[85] ^ locals[53]) & 0xd442b2ab ^
                 (locals[53] & 0xe642b0b3 ^ 0x4ffffdf6) & locals[61];
locals[1] = (((((locals[71] & 0xf95847f4 ^ locals[63] & 0xda48e2ad ^ 0xa15060f8) & locals[52] ^
                    (locals[63] & 0xfb50e7d9 ^ 0x3248c4e5) & locals[71] ^ locals[63] & 0x9200a508 ^ 0x4358c1d9) &
                      locals[86] ^ (locals[1] ^ 0xfbbdefff) & 0x27e35c21) & src[0x19] ^
                  (((src[0x14] & 0x56ae9a87 ^ src[0x13] & 0x759f0bd6 ^ 0x211010d2) & locals[52] ^
                    (src[0x14] & 0x73b593d3 ^ 0x32a888c7) & src[0x13] ^ src[0x14] & 0x16838100 ^
                    0x439a89d1) & src[0x24] ^ 0x67414221) & src[0x1a] ^
                  ((src[0x13] & 0x541a06d2 ^ src[0x14] & 0x540ab28a ^ 0x1030da) & locals[52] ^
                   (src[0x14] & 0x5010b6da ^ 0x100884c2) & src[0x13] ^ src[0x14] & 0x1402a408 ^ 0x401a80d8
                  ) & src[0x24] ^ 0x23e14821) & src[0x26] ^ 0x67e35e21) & src[0x18] ^
                (((src[0x13] & locals[16] ^ src[0x14] & locals[14] ^ src[0x1a] & 0x80405022 ^ locals[20] ^ 0x21405020)
                        & src[0x12] ^ (src[0x14] & locals[17] ^ locals[1] & 0xe0c826 ^ locals[70] ^ 0x22e04c21) & src[0x13]
                                    ^ src[0x14] & locals[18] & 0x9683a508 ^ src[0x1a] & 0xc2c900 ^ locals[21] ^ 0x43c24801) &
                    src[0x26] ^ 0x32e8cce7) & src[0x24];
locals[43] = src[3];
locals[14] = ((~locals[47] ^ locals[75]) & locals[48] ^ (locals[89] ^ locals[44]) & locals[75] ^ locals[89]) & locals[51] ^
                 (locals[48] & locals[47] ^ locals[44]) & locals[75] ^ locals[48] ^ locals[47];
locals[36] = ~(locals[9] >>> 1) & locals[2] >>> 1;
locals[36] = ~locals[36] & locals[6] >>> 1 ^ locals[36];
locals[21] = src[5];
locals[71] = ((locals[79] ^ 0xfffee7fe) & locals[43] ^ locals[3] & 0xdfaafffd ^ locals[34] ^ 0xa00906) & src[0x17];
locals[84] = ~(locals[21] & 0x149601) & locals[56];
locals[34] = ((((locals[21] & 0x141001 ^ 0xc3aa3945) & locals[56] ^ (locals[54] ^ 0xbcffc7be) & 0xc7b63945) &
                      locals[43] ^ (locals[54] & 0x84a21905 ^ 0x1081801) & locals[56] ^ locals[54] & 0xc6a23945 ^ 0xe45f1003)
                  & locals[25] ^
                  (((locals[54] & 0xe7e33f47 ^ locals[84] ^ 0x403a) & locals[43] ^ locals[54] & 0xfee33fc5) & 0x5b1cfefb ^
                   (locals[54] & 0x1814debb ^ 0x111cdeab) & locals[56] ^ locals[71] & 0xa4f71907 ^ 0xc0bf9715) &
                  locals[39] ^ ((locals[21] & 0x148000 ^ 0xa8c93e) & locals[56] ^ locals[54] & 0xb40906 ^ 0xb4413e) &
                  locals[43] ^ (locals[54] & 0xa0c93e ^ 0x8c82a) & locals[56] ^ locals[54] & 0xa00904 ^ 0xa99117)
                 & locals[64] ^
                 ((((locals[54] ^ 0x1014deab) & locals[56] ^ locals[54] & 0xdfaa3fc5 ^ 0xe75fb651) & 0xbcf7dfbf ^
                   (locals[84] & 0x98b7dfbf ^ locals[54] & 0xa4e31f07 ^ 0xa4e2413e) & locals[43]) & locals[25] ^
                  ((locals[54] & 0x1001e03 ^ locals[84] ^ 0x402a) & locals[43] ^ ~(locals[54] & 0xfef7ffff) & locals[56] ^
                   locals[54] & 0xfee33fd5 ^ 0x1c9601) & 0x111cdeab) & locals[39] ^
                 ((~(locals[54] & 0x1601) & locals[56] & 0xdaa23fc5 ^ (locals[54] ^ 0xbdffc1be) & 0xc6a23f45) & locals[43]
                  ^ ((locals[54] ^ 0x10001e81) & locals[56] & 0xbdffdfbf ^ locals[54] ^ 0xe55fd63b) & 0xdea23fc5) &
                 locals[25] ^ (locals[56] & 0xc01f9611 ^ locals[15] ^ 0xa4421611) & locals[43] ^
                 (locals[54] & 0xa4579611 ^ 0x1c9601) & locals[56] ^ locals[54] & 0xc4021601 ^ 0x1ba069ee;
locals[72] = ((locals[50] ^ locals[59] ^ locals[40] ^ locals[65]) & locals[27] ^ (locals[50] ^ locals[65]) & (locals[59] ^ locals[40]) ^
                  locals[40]) & locals[76] ^ (locals[50] ^ locals[27] ^ locals[65]) & locals[59] ^ locals[27] ^ locals[65];
locals[63] = ~locals[72];
locals[84] = ~(((locals[63] ^ locals[60]) & locals[1] ^ (locals[1] ^ locals[60]) & locals[88] ^ (locals[72] ^ locals[1]) & locals[90] ^
                    locals[60]) & locals[30]) ^ (~(~locals[60] & locals[88]) ^ locals[63] & locals[90] ^ locals[72]) & locals[1] ^ locals[72] ^
                 locals[88];
locals[16] = (((locals[55] & 0x141ab09a ^ 0x408a0d2) & locals[92] ^ locals[55] & 0x5408b612 ^ 0x141a101a) & locals[37]
                  ^ ((src[8] ^ 0xdcffbfde) & 0xabe54921 ^ locals[57] & 0xab404125) & src[7] ^
                  (locals[57] & 0x23a50905 ^ 0x88e44924) & src[8] ^ 0x77fbfefb) & src[0x26] ^
                 ((((src[0x1f] ^ 0xfbf5fbe5) & 0x541a16da ^ locals[92] & 0x540ab6da) & locals[37] ^ locals[42] ^
                   locals[80] ^ locals[82]) & src[0x26] ^ locals[26] ^ 0x951f183e) & locals[73];
locals[11] = locals[11] & locals[27];
locals[3] = ((locals[7] ^ locals[50]) & locals[65] ^ locals[11] ^ locals[7]) & locals[8] ^
                ~((locals[8] ^ locals[65]) & locals[7]) & locals[28] ^ ~(~locals[27] & locals[50]) & locals[65];
locals[52] = ~locals[16];
locals[37] = ~(((locals[52] ^ locals[24]) & locals[5] ^ ~locals[24] & locals[16] ^ locals[24]) & locals[81]) ^
                 ~((locals[24] ^ locals[77]) & locals[5]) & locals[16] ^ (locals[52] ^ locals[5]) & locals[35] & locals[77];
locals[53] = ~locals[60] & locals[1];
locals[18] = (~((locals[72] ^ locals[60]) & locals[1]) ^ (~locals[30] ^ locals[60]) & locals[72] ^ (locals[63] ^ locals[30]) & locals[90])
            & locals[88] ^ (~locals[90] & locals[30] ^ locals[53] ^ locals[60]) & locals[72] ^ locals[1] ^ locals[30];
locals[85] = ~((~locals[48] ^ locals[47]) & locals[51]);
locals[43] = locals[85] ^ locals[23] ^ locals[48];
locals[85] = ~(((~((~locals[48] ^ locals[47]) & locals[46]) ^ locals[48] ^ locals[47]) & locals[51] ^
                    (~locals[23] ^ locals[48]) & locals[46] ^ ~(locals[43] & locals[87]) ^ locals[23] ^ locals[48]) & locals[19]) ^
                 (locals[85] ^ locals[48]) & locals[23] ^ locals[43] & locals[46] ^ locals[38];
locals[43] = locals[38] ^ ~locals[23];
locals[20] = locals[19] & (locals[22] ^ locals[87]);
locals[43] = (~(locals[43] & locals[48]) ^ locals[43] & locals[47] ^ locals[38] ^ locals[23]) & locals[51] ^
                 (locals[48] ^ ~locals[20] ^ locals[46]) & locals[38] ^ (locals[48] ^ locals[20] ^ locals[46]) & locals[23];
locals[61] = locals[43] ^ locals[48];
locals[38] = ((~(locals[47] & (locals[22] ^ locals[87])) ^ locals[46] ^ locals[87]) & locals[19] ^ (locals[38] ^ locals[46]) & locals[47]
                                                                             ^ locals[38] ^ locals[46]) & locals[51] ^
                 ((locals[38] ^ locals[20] ^ locals[46]) & locals[51] ^ locals[38] ^ locals[20] ^ locals[46]) & locals[48] ^
                 (locals[38] ^ ~locals[20] ^ locals[46]) & locals[23] ^ locals[38];
locals[23] = locals[47] ^ ~locals[51];
locals[19] = (~locals[90] ^ locals[60]) & locals[72];
locals[87] = (~((locals[51] ^ locals[47] ^ locals[44]) & locals[48]) ^ locals[23] & locals[44]) & locals[75] ^
                 ((locals[51] ^ locals[48] ^ locals[47]) & locals[75] ^ locals[51] ^ locals[48] ^ locals[47]) & locals[89] ^ locals[51];
locals[42] = (~((locals[63] ^ locals[1] ^ locals[90] ^ locals[60]) & locals[30]) ^ (~locals[1] ^ locals[90] ^ locals[60]) & locals[72] ^
                  locals[1] ^ locals[90] ^ locals[60]) & locals[88] ^
                 ((locals[63] ^ locals[90] ^ locals[60]) & locals[1] ^ locals[72] ^ locals[90] ^ locals[60]) & locals[30] ^
                 (locals[90] ^ locals[19] ^ locals[60]) & locals[1] ^ locals[90] ^ locals[19] ^ locals[60];
locals[20] = locals[48] ^ ~locals[51];
locals[19] = ~(~(locals[6] >>> 1) & locals[2] >>> 1) & locals[9] >>> 1;
locals[48] = ((locals[23] ^ locals[44]) & locals[48] ^ (locals[51] ^ locals[47]) & locals[44] ^ locals[47]) & locals[75] ^
                 (~((locals[47] ^ locals[20]) & locals[75]) ^ locals[51] ^ locals[48] ^ locals[47]) & locals[89] ^ locals[47] & locals[20] ^
                 locals[48];
locals[15] = locals[6] << 0x1f & ~(locals[2] << 0x1f) & ~(locals[9] << 0x1f) ^ locals[9] << 0x1f;
locals[8] = (locals[50] & locals[65] ^ ~locals[31] ^ locals[11]) & locals[28] ^
                (locals[8] & locals[7] ^ ~locals[27] & locals[50]) & locals[65] ^ locals[8];
locals[22] = ((((locals[21] & 0x149601 ^ 0x80a30104) & locals[56] ^ locals[54] & 0x80bf0704 ^ 0x80be8104) & locals[58]
                   ^ ((locals[56] ^ 0xfffeffff) & locals[54] & 0xdbabe7fc ^ locals[71]) & 0xa4f71907 ^ 0xdb1ffefb) &
                  locals[39] ^ (((locals[21] & 0x141001 ^ 0x150002) & locals[56] ^ (locals[54] ^ 0xfffeffff) & 0x20490002)
                      & locals[58] ^ (locals[54] ^ 0x140002) & locals[56] & 0x20550002 ^ 0xe7ff3945) & locals[25] ^
                  ((locals[21] & 0x148000 ^ 0x80160800) & locals[56] ^ locals[54] & 0xa44a0800 ^ 0xa44a8000) & locals[58]
                  ^ ((locals[54] ^ 0x140800) & locals[56] & 0xff573ec1 ^ ~(locals[54] & 0xdf033ec1)) & 0xa4fec93e) &
                 locals[64] ^ (~(((locals[56] ^ 0xffff6ffe) & locals[54] ^ 0xffffe9fe) & locals[58] & 0x149601) & locals[25] &
                     0xbcf7dfbf ^ (locals[68] ^ 0x1c8000) & locals[58] ^ 0x111cdeab) & locals[39] ^
                 (((locals[56] ^ 0x600) & locals[25] & 0x1601 ^ 0xe7ff3947) & locals[54] ^ locals[4] & 0xdbbfffff ^
                  0xa4fec13e) & locals[58] ^ (locals[54] & 0xbcf7dfbf ^ 0x111cdeab) & locals[56] ^
                 (locals[54] ^ locals[25]) & 0xdea23fc5;
locals[27] = (locals[35] ^ locals[5]) & locals[77];
locals[54] = (~locals[27] ^ locals[24] ^ locals[5]) & locals[16] ^ (locals[24] ^ locals[27] ^ locals[5]) & locals[81] ^ locals[5];
locals[5] = (locals[52] ^ locals[81]) & (locals[35] ^ locals[5]) & locals[77] ^ locals[81] ^ locals[5];
locals[73] = ((locals[87] ^ locals[14]) & (locals[13] ^ locals[41]) ^ locals[13] ^ locals[41]) & locals[48] ^ locals[14] ^ locals[41];
locals[50] = locals[34] ^ ~locals[22];
locals[27] = locals[50] & locals[69];
locals[11] = ~((~((~(locals[50] & locals[40]) ^ locals[22] ^ locals[34]) & locals[69]) ^ ~locals[74] & locals[40] ^ locals[74]) &
                   locals[59]) ^ ~((locals[74] ^ locals[27]) & locals[76]) & locals[40] ^ (~locals[27] ^ locals[74] ^ locals[40]) & locals[86]
                 ^ locals[22];
locals[27] = ~locals[69];
locals[39] = (~((locals[27] ^ locals[59] ^ locals[76]) & locals[40]) ^ locals[86] ^ locals[74] ^ locals[69] ^ locals[59]) & locals[22] ^
                 ~((~locals[22] ^ locals[40]) & locals[34]) & locals[69] ^ (locals[86] ^ ~locals[74] ^ locals[69] ^ locals[76]) & locals[40] ^
                 locals[74];
locals[21] = (~locals[59] ^ locals[76]) & locals[40];
locals[50] = locals[86] ^ locals[21];
locals[23] = ~((locals[9] & locals[6]) << 0x1f) & locals[2] << 0x1f ^ 0x7fffffff;
locals[55] = (locals[52] ^ locals[24]) & locals[81];
locals[64] = ((locals[34] ^ locals[50] ^ locals[59]) & locals[22] ^ (locals[50] ^ locals[59]) & locals[34] ^ locals[86] ^ locals[21] ^
                  locals[59]) & locals[69] ^ (locals[74] & (~locals[59] ^ locals[76]) ^ locals[86] ^ locals[22] ^ locals[76]) & locals[40] ^
                 (locals[86] ^ locals[22] ^ locals[59]) & locals[74] ^ locals[22];
locals[40] = ~((~locals[88] ^ locals[60]) & locals[1]);
locals[89] = (locals[37] ^ locals[88] ^ locals[40]) & locals[5] ^ (locals[88] ^ locals[40]) & locals[37] ^ locals[88];
locals[26] = ((locals[52] ^ locals[29]) & locals[49] ^ locals[16] & locals[29] ^ locals[55]) & locals[67] ^
                 (~(~locals[24] & locals[16]) ^ locals[24]) & locals[81] ^ (locals[16] ^ locals[52] & locals[29]) & locals[49] ^ locals[29];
locals[43] = locals[43] << 0x1f;
locals[43] = ~((locals[38] & locals[85]) << 0x1f & ~locals[43]) ^ locals[43];
locals[50] = (locals[38] ^ locals[85]) << 0x1f;
locals[40] = ~locals[5] ^ locals[37];
locals[56] = locals[54] & locals[40];
locals[20] = locals[38] >>> 1;
locals[4] = (~(locals[40] & locals[60]) ^ locals[88] & locals[40] ^ locals[5] ^ locals[37]) & locals[1] ^ locals[5] ^ locals[88] ^ locals[56];
locals[72] = locals[34] ^ locals[69];
locals[57] = (locals[72] & locals[78] ^ ~(locals[72] & locals[13])) & locals[22] ^ ~((locals[13] ^ locals[78]) & locals[69]) & locals[34]
                                                                 ^ ~locals[78] & locals[13] & locals[41];
locals[86] = ~locals[87];
locals[2] = ~locals[13];
locals[71] = ~((~((locals[86] ^ locals[13]) & locals[14]) ^ locals[86] & locals[13] ^ locals[87]) & locals[48]) ^
                 (~(locals[2] & locals[41]) ^ locals[13]) & locals[78] ^
                 ((locals[13] ^ locals[78]) & locals[41] ^ locals[2] & locals[78]) & locals[14] ^ locals[13] ^ locals[41];
locals[21] = (locals[64] ^ locals[11]) * 2;
locals[40] = ~locals[71];
locals[51] = locals[21] ^ 1;
locals[63] = locals[73] & locals[40] & 0x7fffffff;
locals[28] = (((locals[87] ^ locals[41]) & locals[48] ^ (locals[2] ^ locals[78]) & locals[41] ^ locals[2] & locals[78] ^ locals[13]) &
                     locals[14] ^ (locals[48] & locals[86] ^ locals[13] & locals[78]) & locals[41] ^ locals[13]) & (locals[73] ^ locals[40]) &
                 0x7fffffff;
locals[68] = ~locals[28];
locals[58] = (locals[38] & locals[61]) << 0x1f & ~(locals[85] << 0x1f) ^ locals[85] << 0x1f;
locals[17] = ~((locals[39] ^ locals[11]) >>> 1) & 0x7fffffff;
locals[21] = ~(locals[39] * 2 & ~(locals[64] * 2)) ^ locals[21];
locals[92] = ~(((locals[61] ^ locals[85]) & locals[38]) >>> 1);
locals[90] = locals[61] >>> 1 ^ locals[92];
locals[87] = (~locals[50] ^ locals[43]) & locals[58];
locals[70] = ~((~((locals[58] ^ locals[50]) & locals[43]) ^ (~locals[87] ^ locals[43]) & locals[36] ^ locals[10]) & locals[19]) ^
                 (locals[43] ^ locals[87]) & locals[10] ^ (locals[43] ^ ~locals[58]) & locals[50] ^ locals[58];
locals[61] = ~((locals[67] ^ locals[29] ^ locals[55]) & locals[49]) ^ (~locals[55] ^ locals[67]) & locals[29] ^ locals[16] ^ locals[67];
locals[71] = locals[71] ^ locals[73];
locals[49] = ((locals[67] ^ locals[29] ^ locals[24] ^ locals[49]) & locals[16] ^ (locals[67] ^ locals[29] ^ locals[49]) & locals[24] ^
                  locals[67] ^ locals[29] ^ locals[49]) & locals[81] ^
                 ((locals[16] ^ locals[29]) & locals[49] ^ locals[52] & locals[29]) & locals[67] ^
                 (locals[52] & locals[49] ^ locals[16]) & locals[29] ^ locals[49];
locals[38] = locals[71] & 0x7fffffff;
locals[16] = ~locals[39] & locals[64] & locals[11] & 0xfffffffd;
locals[55] = ~(locals[11] << 0x1f) & locals[39] << 0x1f;
  }
}
