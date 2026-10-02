// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[81] = (locals[10] & 0xdd6a5edf ^ 0x69620689) & locals[21];
locals[96] = locals[10] & 0xf6eed1b ^ locals[97];
locals[126] = (((locals[10] & 0x280240cd ^ locals[97]) & 0xff6effdf ^ (locals[21] ^ 0xffefff7f) & 0x281200a9) &
                 src[0x30] ^ (locals[97] & 0x6ae0e7c1 ^ locals[119] & 0xff6effdf ^ 0x42f2a72c) & locals[85] ^
                 (locals[21] & 0x81240ed ^ 0x201000c4) & locals[10] ^ 0xd7ffbf3e) & locals[124] ^
                ((locals[10] & 0xf59f1afe ^ ~locals[97]) & 0x6ae0e7c1 ^ src[0x31] & locals[45] ^ src[0x30] & locals[126]
                ) & locals[85] ^ ((locals[96] ^ 0x6e680e17) & 0xff6effdf ^ locals[81]) & src[0x30];
locals[127] = ~((((((~(locals[82] & 0xffffdff7) ^ locals[123] & 0xdeefffef) & locals[69] ^ locals[123] & 0xdeefffcd ^
                     0x2110003a) & 0xa110203a ^ (locals[123] & 0xa110201a ^ 0x20000022) & locals[82]) & locals[92] ^
                   (locals[127] & locals[69] ^ locals[102] & locals[123] ^ 8) & 0x2008) & locals[24] ^
                   (((locals[123] ^ 0xfeefffef) & locals[82] ^ locals[102] & locals[69]) & 0x21100010 ^ 0x1100012) &
                   locals[92] ^ 0x32e0c4c3) & locals[60]) ^
                ((((~(locals[82] & 0xfffffff7) ^ locals[123] & 0x28) & locals[69] ^ locals[123] & 8 ^ 0xfffffff7) &
                  0x1100038 ^ (locals[123] & 0x1100018 ^ 0x20) & locals[82]) & locals[92] ^
                (~(locals[102] & locals[123] & 8) ^ locals[127] & locals[69] & 8) & 0x12818508) & locals[24] ^
                (~((locals[123] & 0x22 ^ locals[102]) & locals[69]) & 0x21100032 ^
                (locals[123] & 0x21100012 ^ 0x20000022) & locals[82]) & locals[92];
locals[84] = (((((locals[82] ^ 0xfffffbff) & 0x15044f0 ^ locals[123] & 0x6040a1) & locals[69] ^
                  (locals[123] & 0x17044d1 ^ 0x6044e1) & locals[82] ^ ~(locals[123] & 0x400) & 0x1300430) & locals[92] ^
                 ((locals[82] ^ 0xb3f1f5fb) & 0xed5e4af6 ^ locals[123] & 0xce6ecaa7) & locals[69] ^
                 (locals[123] & 0xeb74c2d3 ^ 0x2268c8e7) & locals[82] ^ locals[123] & 0x86028000 ^ 0x61320036) &
                locals[24] ^ ((locals[82] & 0xfd9e0e34 ^ locals[123] & 0xde8eba2c ^ 0xa1103038) & locals[69] ^
                          (locals[123] & 0xfb94b618 ^ 0x32888c24) & locals[82] ^ locals[123] & 0x9682a408 ^
                         0x5112043e) & locals[92] ^
                (locals[82] & 0xb1100432 ^ locals[123] & 0x9020302a ^ 0xa110303a) & locals[69] ^
                (locals[123] & 0xb130341a ^ 0x30200422) & locals[82] ^ locals[123] & 0x90002408 ^ 0x3130043a) &
               locals[60] ^ (((locals[82] & 0xf8c547e2 ^ locals[123] & 0xdae4f2a3 ^ 0xa04070e2) & locals[69] ^
                          (locals[123] & 0xfae5f7c3 ^ 0x32e0c4e3) & locals[82] ^ locals[123] & 0x9281a500 ^
                         0x7020052a) & locals[92] ^
                         ((locals[82] ^ 0xeff7f2fb) & 0x30484de6 ^ locals[123] & 0x106848a7) & locals[69] ^
                         (locals[123] & 0x306045c3 ^ 0x30684ce7) & locals[82] ^
                        ~(locals[123] & 0x10000500) & 0x30200526) & locals[24] ^
               ((locals[123] & 0x9682a02a ^ locals[82] & 0xb5930532 ^ 0xa110203a) & locals[69] ^
                (locals[123] & 0xb391a51a ^ 0x32808422) & locals[82] ^ (locals[123] ^ 0x10020500) & 0x9683a508) &
               locals[92] ^ ~(locals[123] & 0x10020508) & 0x7132053e ^ locals[107] ^ locals[84];
locals[56] = ~(((((locals[27] & 0x3a02946 ^ locals[114] ^ 0xa0412e) & locals[26] ^ locals[55]) & 0xffe369fe ^
                  ~(locals[27] & 0xfee329d4)) & 0x1bbcffef ^ (locals[27] & 0x18a049ae ^ 0xaa02144) & locals[114] ^
                 locals[106] & 0xfd4348aa) & locals[78]) ^
               ((locals[56] & 0xa4f71907 ^ 0xc2a32144) & locals[114] ^ (locals[109] ^ 0x3a02946) & 0xe7ff3947) &
               locals[106] ^ locals[114] & 0xdbbfffff;
locals[45] = locals[12] << 0x1f & ~(locals[100] << 0x1f) ^ locals[100] << 0x1f ^ 0x7fffffff;
locals[39] = ((((locals[32] & 0x731883d5 ^ 0xab400105) & locals[34] ^ locals[32] & 0x33b86c3d ^ 0xbbb84df1) &
                 locals[33] ^ ~(~(locals[34] & 0xffffbfdf) & locals[32]) & 0xa04820 ^ locals[39]) & locals[73] ^
                (((locals[32] & 0x731883d5 ^ 0x23404125) & locals[34] ^ locals[32] & 0x33584035 ^ 0x335801d1) &
                 locals[33] ^ ~locals[32] & 0x404020) & locals[36] ^
                ((locals[32] & 0x501882d0 ^ 0x404020) & locals[33] ^ ~(locals[32] & 0xfffdefff) & 0xa21800) & locals[34]
                ^ (locals[32] & 0x10f86c38 ^ 0x10f80cd0) & locals[33] ^ ~(locals[32] & 0x4020) & 0xe04820) & locals[37]
               ^ ((((locals[32] & 0x33188111 ^ 0xab404121) & locals[36] ^ locals[32] & 0x501803d0 ^ 0x88400100) &
                   locals[73] ^ (locals[32] & 0x8104 ^ 0x88404124) & locals[36] ^ locals[32] & 0x63000201 ^ 0x5058c3f4)
                  & locals[33] ^ 0x77bf9bd7) & locals[34] ^
               (((locals[32] & 0x33182419 ^ 0xbb184531) & locals[36] ^ ~locals[86] & 0x981801d0) & locals[73] ^
                (locals[32] & 4 ^ 0x88004120) & locals[36] ^ locals[32] & 0x63400601 ^ 0x23004421) & locals[33] ^
               locals[32] & 0x40e10a00;
locals[21] = src[0x31];
locals[15] = (((((locals[58] ^ 0x9181846) & 0x39181a4e ^ locals[87]) & locals[20] ^ locals[79] & locals[57] & 0x9180860 ^
                  locals[58] & 0xdee7fffb ^ 0xc7f7e717) & 0xb9181aef ^
                (locals[58] & 0xa80008e7 ^ 0x91808e4) & locals[19]) & locals[17] ^
                (((locals[58] & 0x8000860 ^ 0x39181a4a) & locals[19] ^ (locals[58] ^ 0xdffdd42) & 0x7fffff7a) &
                 locals[20] ^ (locals[58] & 0x2ce7cd42 ^ 0x9180840) & locals[19] ^ locals[58] & 0x1e42ba4a ^ 0x47162232)
                & locals[57] ^
                ((~(locals[58] & 0xfee7effd) & locals[19] & 0xfb183aff ^ locals[15]) & locals[20] ^ locals[58] & 0xfe42bafb
                ^ 0x5160006) & 0xdffdd46 ^ (locals[58] & 0xce7cd46 ^ 0x9180844) & locals[19]) & locals[18] ^
               ((((locals[58] ^ 0xdffcd46) & 0x2dffcd46 ^ locals[87] & 0xa91808e7) & locals[20] ^
                 locals[58] & 0xce4288e3 ^ locals[128] ^ 0x840e2017) & locals[57] ^
               ((locals[15] & 0xffffff5f ^ locals[48]) & locals[20] & 0x91808e4 ^ locals[58] & 0xfee7dfeb ^ locals[48] ^
               0x1102014) & 0x4b1828f4) & locals[17] ^
               ((~(locals[58] & 0xa0) & locals[19] & 0x98081aeb ^ (locals[58] ^ 0xc4a9842) & 0x1e4aba4a) & locals[20] ^
                (locals[58] & 0xce4288e3 ^ 0x4a0808e0) & locals[19] ^ locals[58] & 0xd442b2ab ^ 0x8e0a2a43) & locals[57]
               ^ ((locals[58] & 0x80008e0 ^ 0x81100207) & locals[19] ^ locals[58] & 0x47162232 ^ 0x5160006) & locals[20]
               ^ (locals[58] & 0x84062017 ^ 0x1102014) & locals[19] ^ locals[58] & 0x8e022a43 ^ 0x85162217;
locals[57] = src[0x30];
locals[119] = (((locals[10] ^ locals[97]) & 0xff6effdf ^ (locals[21] ^ 0x2c0ba93b) & 0xbe9fb9bb) & locals[57] ^
                 (locals[10] & 0xddfb5eff ^ 0xd7edbf12) & locals[21] ^
                 (locals[119] & 0xff6effdf ^ 0x951f183e) & locals[85] ^ locals[10] & 0xf09012c4 ^ 0x6ae0e7c1) &
                locals[124] ^ ((locals[96] ^ 0x9197f1e8) & 0xff6effdf ^ locals[81]) & locals[57] ^
                ~(locals[57] & 0xff7fffff) & locals[85] & 0x6ae0e7c1;
locals[79] = (((((src[0x26] ^ 0x206044c3) & locals[82] ^ src[0x26] & 0xdf9fbf3c ^ 0x2020040a) & 0xa06064cb
                 ^ (locals[82] & 0xa04044c2 ^ locals[123] & 0x8060608b ^ 0xa04060ca) & locals[69]) & locals[92] ^
                 ((locals[123] ^ 0xfffedef7) & locals[82] ^ locals[123] & 0xffdffffe ^ 0xfd7e5ffe) & 0x12a1a509 ^
                ((locals[123] ^ 0x2008) & 0x12a0a009 ^ locals[82] & 0x10810500) & locals[69]) & locals[24] ^
                (((locals[123] ^ 0xffdffffe) & 0x604083 ^ locals[82] & 0x404482) & locals[69] ^
                 ~(locals[123] & 0x400) & 0x20200400 ^ locals[111] & 0x604483) & locals[92] ^
                (locals[123] & 0x10604080 ^ (locals[82] ^ 0x4040c0) & 0x104044c0) & locals[69] ^
                (locals[123] & 0xff9fbf3f ^ locals[111]) & 0x106044c0 ^ 0x22c0c0c3) & locals[60] ^
               (((locals[123] ^ 0xfffffef7) & locals[82] ^ locals[92] & 8 ^ locals[123]) & 0x2808108 ^
                ((locals[123] ^ 8) & 0x2808008 ^ locals[82] & 0x800100) & locals[69] ^ 0x9281a400) & locals[24] ^
               locals[92] & 0x2110003a;
locals[81] = ((locals[10] ^ 0x80) & 0xff6fffff ^ locals[21]) & locals[57] ^
               ((locals[10] ^ 0xffefff7f) & locals[21] ^ 0xff7fff7f) & 0xdfffffff ^ locals[10];
locals[21] = src[0x1c];
locals[48] = ~(((((~src[0x30] & locals[10] ^ 0xdfffffff) & 0xff6fff7f ^ locals[81] & locals[93]) & 0xb0901080 ^
                  ((locals[10] & 0x90001004 ^ 0x20000004) & src[0x30] ^ ~(locals[10] & 0xfffffffb) & 0x90001004)
                  & src[0x31]) & src[0xc] ^
                  ((~(locals[10] & 0xffffff7f) & src[0x31] ^ locals[14] & 0x80) & src[0x30] & 0x90001084 ^
                   (locals[10] & 0x100080 ^ 0x100004) & src[0x31] ^ (locals[10] ^ 0xffffff7f) & 0x100080) &
                  src[0xd] ^
                  ((~(locals[10] & 0xdf6fff7f) & src[0x31] ^ (locals[10] ^ 0x80) & 0x20000080) & src[0x30] ^
                  locals[10] & 0xdf7fff7b) & 0xb0901084 ^ (locals[10] & 0x800080 ^ 0x90101004) & src[0x31]) &
                src[0xe]) ^
               (((~(locals[10] & 0xffefffff) & src[0x30] ^ 0x100000) & locals[93] & 0x90101000 ^
                ~(locals[14] & src[0x30]) & 4) & src[0xc] ^
                ((locals[14] & locals[93] & 0xffeffffb ^ ~(locals[10] & 0xffefffff)) & src[0x30] ^
                locals[10] & 0xfffffffb) & 0x90101004 ^ 0x40900204) & src[0x31] ^ locals[10] & 0xbe9fb9bb;
locals[57] = src[9];
locals[17] = src[0xb];
locals[75] = ~(((((src[0x1d] ^ 0x4125000) & locals[21] & 0x8412d000 ^ src[0x1d] & 0x101040 ^ 0x4000040) &
                   locals[17] ^ ~(locals[57] & 0xffefefff) & src[0x1d] & 0x2181070 ^
                   ~(locals[57] & 0x80070) & 0x4080070 ^ (locals[28] & locals[75] ^ 0x4125000) & locals[21] & 0x8412d010
                  ) & src[10] ^
                  ((((locals[57] ^ 0xffefefff) & 0x4125000 ^ locals[4]) & locals[21] ^ 0x4000000) & 0x8412d010 ^
                  (src[0x1d] & 0x2181070 ^ 0x4080070) & src[9]) & locals[17] ^
                  ((locals[59] & 0x10 ^ 0x4000000) & src[0x1d] ^ 0x4000000) & locals[21] ^
                  (locals[5] ^ 0x80020) & src[0x1d] ^ locals[6] & 0x8212d050) & src[0x1b]) ^
               ~((~locals[17] & src[9] ^ ~locals[59] & src[10]) & locals[21] & 0x10) & src[0x1d] & 0x50;
locals[17] = (locals[119] ^ locals[11]) >>> 1;
locals[96] = locals[126] >>> 1 & ~locals[17];
locals[12] = locals[44] ^ locals[100];
locals[18] = (locals[12] & locals[56]) << 0x1f;
locals[19] = ~locals[18];
locals[21] = src[0x35];
locals[20] = locals[12] << 0x1f;
locals[57] = src[0x34];
locals[49] = (((((locals[21] ^ 0xfbbd7ffd) & src[0x34] ^ locals[21] & 0x44280a2 ^ 0x4020006) & 0xc4288e6 ^
                 (locals[21] & 0xc428862 ^ src[0x34] & 0x80008e6 ^ 0xc428846) & src[0x33]) & src[0x23] ^
                 ((~(src[0x35] & 0x80008e6) & src[0x34] ^ src[0x35] & 0x300002a8 ^ 0x1101004) &
                  src[0x33] ^ src[0x35] & 0xd6e7e7b9 ^ 0xc7f7e715) & 0xb9181aef ^
                (src[0x35] & 0xa80008e5 ^ 0x91808e4) & src[0x34]) & src[0x22] ^
                (((src[0x35] & 0x4e42a872 ^ 0x7b182a5c) & src[0x34] ^ src[0x35] & 0x36e7d71a ^ 0x5b76516
                 ) & src[0x33] ^ (src[0x35] & 0x2ce7cd46 ^ 0x9180844) & src[0x34] ^
                 src[0x35] & 0x1442920a ^ 0x5160206) & src[0x23] ^
                ((src[0x35] & 0xc428846 ^ 0x9181844) & src[0x34] ^ src[0x35] & 0x4a74502 ^ 0x1b54504) &
                src[0x33] ^ (src[0x35] & 0xca74d46 ^ 0x9180844) & locals[57] ^ src[0x35] & 0x4020002 ^
               0x1549004) & src[0x21] ^
               ((((src[0x35] & 0x4e42a8f6 ^ 0xea0028f5) & locals[57] ^ src[0x35] & 0x64e7e5a2 ^ 0x4a76516) &
                 locals[72] ^ ((locals[71] ^ 0x4a0028f4) & locals[57] ^ locals[71] & 0xd55ab2ab ^ 0x951e321f) &
                          0xeee7edf7) & locals[58] ^
               (~(locals[71] & 0xfee7ffff) & locals[70] ^ locals[71] & 0xf4e7f7ab ^ 0x1102014) & ~locals[72] &
               0x4b1828f4) & src[0x22] ^
               (((locals[71] & 0x4442a0a2 ^ 0xd000220d) & locals[70] ^ locals[71] & 0x1442b29a ^ 0x4e0208f2) &
                locals[72] ^ locals[52] & 0x8442a017 ^ locals[71] & 0x9442b20b ^ 0x84022217) & locals[58] ^
               ((locals[71] & 0x4022016 ^ 0x81102215) & locals[70] ^ locals[71] & 0x4062202 ^ 0x4e0e08e2) & locals[72] ^
               locals[71] & 0x84022203 ^ locals[104] ^ 0x7ae9dde8;
locals[57] = locals[115] & 0xef9fd0fb ^ locals[64] & 0xfaedafff;
locals[21] = locals[115] & 0xc4e7ee05;
locals[4] = (locals[115] & 0xfd77ffcf ^ 0x861ada74) & locals[64];
locals[58] = ((locals[57] ^ 0xaefafeae) & locals[94] ^ locals[21] ^ locals[4] ^ 0x1de924af) & (locals[75] ^ locals[116]) ^
               ((locals[75] ^ 0xaefafeae) & locals[116] ^ ~locals[75] & 0x51050151) & locals[25] ^ locals[94];
locals[5] = ~(((((locals[7] ^ locals[115] & 0xe016db40 ^ 0x1873748b) & locals[64] ^
                   (locals[59] & 0xe80580cb ^ 0x49151acb) & locals[115] ^ locals[59] & 0x50050141 ^ 0xf117db01) &
                  locals[94] ^ ((locals[7] ^ 0x7965258b) & locals[64] ^ (locals[59] ^ 0x40652401) & 0xc065ae05) &
                           locals[115] ^ locals[8] ^ 0x60040100) & locals[63] ^
                 (((locals[59] & 0xe016d040 ^ 0xc006ca00) & locals[115] ^ locals[59] & 0xd816d18a ^ 0x60676545) &
                  locals[64] ^ (locals[59] & 0x8e02c0da ^ 0x24111a41) & locals[115] ^ locals[59] & 0xb212d100 ^
                 0x68064b8a) & locals[94] ^
                 ((locals[59] & 0xbc12d18a ^ 0x24713545) & locals[115] ^ locals[59] & 0x8412d000 ^ 0x4101044) &
                 locals[64] ^ (locals[59] & 0x8402c000 ^ 0xc4048a00) & locals[115] ^ locals[59] & 0xa012d100 ^
                0xdd67ee8f) & locals[113]) ^
              ((((locals[59] & 0xe0048b40 ^ 0x8012da40) & locals[115] ^ locals[59] & 0x60040100 ^ 0x125000) & locals[64]
                ^ (locals[59] & 0x22000a50 ^ 0x2101a50) & locals[115] ^ locals[59] & 0xa2008a00 ^ 0x8212da00) &
               locals[63] ^ (~(locals[59] & 0x40040140) & locals[115] ^ ~(locals[59] & 0xdfedafff) & 0x60165100) &
                        locals[64] & 0xe016db40 ^ locals[115] & locals[6] & 0xe2149050 ^ 0x488d01fb) & locals[94] ^
              locals[115] & 0xc0e5ae05;
locals[41] = ((((locals[92] & 0xc4800026 ^ 0x50020004) & locals[22] ^ (locals[23] ^ 8) & 0x5002000c ^ locals[41]) &
                 locals[60] ^ (locals[92] & 0xc0020002 ^ 0x10000026) & locals[22] ^
                 (locals[23] ^ 0xbfddffff) & locals[92] & 0xc022200a ^ (locals[23] ^ 0x22) & 0x10200026) & locals[24] ^
                ((locals[83] ^ 0x10020008) & locals[23] ^ 8) & locals[92] ^
                ~((locals[60] ^ 0xfb7fffff) & locals[92] & 0x14820000) & locals[22] & 0xfddf4ff6 ^
                locals[23] & 0xdeeefaaf ^ 0xa15070fa) & locals[122] ^
               (((locals[23] & 0x50000008 ^ locals[1] ^ 0x10000004) & locals[22] ^ locals[2] & 0x84800008 ^ locals[16] ^
                0xfddf4ff6) & locals[24] ^
                ((~locals[23] & locals[22] & 0xfbfdffff ^ locals[23]) & 0x16828000 ^ 0xd86e7aaf) & locals[92] ^
               0xa15070fa) & locals[60] ^
               (((locals[23] ^ 0x200002) & locals[92] & 0xc020200a ^ ~(locals[23] & 0xffffffdb) & 0x10200026) &
                locals[22] ^ (locals[23] & 0x80022008 ^ 0x7bf5d7db) & locals[92] ^
               ~(locals[23] & 0x10000000) & 0x32e8cce7) & locals[24] ^
               ((locals[2] & 0x10000008 ^ locals[23]) & 0xfbf5f7db ^ 0x32e8cce7) & locals[22] ^
               (~locals[16] & locals[92] ^ locals[23]) & 0x9683a508;
locals[59] = (locals[41] ^ locals[121]) & locals[74];
locals[2] = ~locals[121];
locals[113] = (~((~locals[91] ^ locals[121]) & locals[47]) ^ (locals[41] ^ locals[91]) & locals[121] ^ locals[41] ^ locals[59]) &
                locals[98] ^ (~(locals[2] & locals[74]) ^ locals[121]) & locals[41] ^ (~(locals[91] & locals[2]) ^ locals[121]) & locals[47]
                ^ locals[91] ^ locals[121] ^ locals[74];
locals[92] = src[0x30];
locals[1] = ((((locals[10] & 0x4c9b0abb ^ 0x90801000) & locals[92] ^ locals[10] & 0x81200a9 ^ 0x40800200) & locals[93]
                ^ ((locals[10] & 0x6e0eab9b ^ 0x90001000) & locals[92] ^ locals[10] & 0xa06a189 ^ 0x40000200) &
                  locals[67] ^ (locals[10] & 0x60900280 ^ 0x90801000) & locals[92] ^ locals[10] & 0x100080 ^ 0xd0001200)
               & src[0x31] ^
               ((locals[92] & 0xba061009 ^ 0x240e089a) & locals[67] ^ (locals[92] & 0x98031029 ^ 0x48b08ba) & locals[93]
                ^ locals[92] & 0xb0001000 ^ 0x90101000) & locals[10] ^ 0xb0901080) & locals[68] ^
              ((((locals[10] & 0x2e9fa9bb ^ 0x90801000) & locals[92] ^ locals[10] & 0xa16a1a9 ^ 0x800000) & locals[67] ^
                (locals[10] & 0x468dab12 ^ 0x90801000) & locals[92] ^ locals[10] & 0x204a100 ^ 0x40800200) & locals[93]
               ^ ((locals[67] & 0x409a9b2 ^ 0x41f083a) & locals[10] ^ 0x90001000) & locals[92] ^
               (locals[67] & 0xa1a0 ^ 0x90061028) & locals[10] ^ 0xd0901204) & src[0x31] ^
              (((locals[92] & 0xba071029 ^ 0x248f08ba) & locals[93] ^ ~(locals[92] & 0x10020) & 0x40908b2) & locals[67]
               ^ (locals[92] & 0x92051000 ^ 0x48d0812) & locals[93] ^ locals[92] & 0x90071028 ^ 0xba90b181) & locals[10];
locals[92] = (locals[61] & 0x141803 ^ 0x11c0002) & locals[65];
locals[8] = ~(((((locals[65] & 0x141803 ^ 0xc038) & locals[61] ^ locals[65] & 0x11c0002 ^ 0xd03b) & locals[27] ^
                  (~(locals[61] & 0xfff7ffff) & locals[65] ^ 2) & 0x1c0002 ^
                 (locals[54] ^ locals[92] ^ 0x1003) & locals[114]) & locals[26] ^
                 (((locals[65] & 0x141803 ^ 0x80aa0114) & locals[61] ^ locals[65] & 0xa4fe0106 ^ 0xa4ea1117) &
                  locals[27] ^ locals[92] ^ 0x1003) & locals[114] ^
                 ((locals[65] & 0x1801 ^ 0xbc8114) & locals[61] ^ locals[65] & 0x20fc0104 ^ 0xa45e9011) & locals[27] ^
                 (locals[61] & 0x141001 ^ 2) & locals[65] ^ 0xc6a23145) & locals[62]) ^
              ((((locals[65] ^ 0xffffffef) & locals[61] ^ 0xffffbfd7) & 0xc038 ^ locals[114] & locals[89]) & locals[26] ^
               ((locals[65] & 0xa4e20114 ^ 0x80000) & locals[61] ^ locals[13] ^ 0xa44a0010) & locals[114] ^
               (locals[65] & 0x20f48114 ^ 0x1c8000) & locals[61] ^ locals[65] & 0x801ec03a ^ 0x205c8010) & locals[27] ^
              locals[65] & 0x80bec13e;
locals[92] = ~locals[15];
locals[13] = locals[92] ^ locals[77];
locals[52] = ((locals[77] ^ locals[71]) & 0x74e7f7aa ^ (locals[71] & 0x1e429ade ^ 0x2f5a98f6) & locals[70] ^
                locals[15] & 0x4b1828f4 ^ 0x5f7f516) & locals[72] ^
               (~(locals[13] & locals[72] & 0x4b1828f4) ^ locals[13] & locals[70] & 0xd442b2ab ^ locals[15] ^ locals[77]) &
               locals[3] ^ (((locals[15] ^ locals[77]) & 0xd55ab2ab ^ locals[71]) & 0xfee7ffff ^ 0x5b5898fc) & locals[70] ^
               locals[71] & 0xd442b2ab ^ locals[15] ^ 0x85162217;
locals[60] = (~(locals[64] & 0xfeffffff) ^ locals[115] & 0xeffffeff) & locals[94] ^ locals[115] & 0xeefffeaf;
locals[114] = (locals[115] & 0x51050141 ^ 0x50) & locals[64];
locals[6] = ((locals[94] ^ ~locals[75] & 0x51050151) & locals[116] ^ (locals[60] ^ 0x11010001) & 0x51050151 ^ locals[114])
              & locals[25] ^
              ((locals[115] & 0xfd77ffcf ^ 0x7cf7758b) & locals[64] ^ locals[75] & locals[116] ^ locals[115] & 0x2b783efe ^
              0x4cec25fe) & locals[94] ^ locals[75] ^ locals[116];
locals[22] = src[0x31];
locals[16] = ~(((~locals[8] ^ locals[99] ^ locals[106]) & locals[51] ^ (~locals[8] ^ locals[99] ^ locals[51]) & locals[78] ^ locals[8] ^
                  locals[99] ^ locals[106]) & locals[80]) ^
               (~((locals[99] ^ locals[106]) & locals[51]) ^ locals[8] & locals[99] ^ locals[106]) & locals[78] ^
               ((locals[8] ^ locals[106]) & locals[51] ^ locals[8] ^ locals[106]) & locals[99];
locals[122] = (locals[10] ^ 0xbf7ffdff) & locals[22];
locals[23] = src[0x30];
locals[24] = src[0x31];
locals[14] = (((((locals[10] ^ 0xff6fffff) & locals[22] ^ locals[14] & 0x409a9b2) & locals[23] ^
                  locals[81] & locals[68] & 0xf1f056c4 ^ locals[14] & 0xd57f5e7e) & 0xbe9fb9bb ^
                (locals[10] & 0x968db912 ^ 0x961db912) & locals[22]) & locals[93] ^
                (((locals[10] ^ 0xe0ea99f) & src[0x31] & 0xfe0ebb9f ^ (locals[10] ^ 0x408e9d6) & 0xf568ffd6) &
                 locals[23] ^ (locals[10] ^ 0x76cad16) & src[0x31] & 0x476cef56 ^ locals[10] & 0x640e0a5e ^
                0x50e081e) & src[0xe] ^
               (~(src[0x31] & 0xffffbfbf) & locals[14] & locals[23] ^
                (locals[10] ^ 0xffffbfbf) & src[0x31] & 0xffffff5f ^ (locals[10] ^ 0xffffffbf) & 0xffff1e7f) &
               0x409e9f6) & src[0xc] ^
               ((((locals[10] ^ 0xbf7ffd7f) & src[0x31] & 0xdc9b1abf ^ (locals[10] ^ 0x4094876) & 0x45694e76) &
                 locals[23] ^ (locals[10] ^ 0xbf7fbd3f) & src[0x31] & 0xd5f95ed6 ^ locals[10] & 0xd40b1afe ^
                0x950b183e) & locals[68] ^
                ((locals[122] ^ 0x409a912) & 0xd68dbb12 ^ locals[10] & 0x4569af12) & locals[23] ^
               (locals[10] & 0xfc1f5aff ^ locals[122] ^ 0xbd1f58ff) & 0xd7edbf12) & locals[93] ^
               (((locals[10] ^ 0x9feffd7f) & locals[24] & 0xf0901284 ^ locals[76] & 0x60000244) & locals[23] ^
                (locals[10] & 0xd00012c4 ^ 0x100004) & locals[24] ^ locals[10] & 0x40000244 ^ 0x20800084) & locals[68] ^
               (((locals[10] ^ 0xffefffff) & locals[24] ^ 0x4090836) & 0x941f183e ^ locals[10] & 0x5090836) & locals[23]
               ^ (locals[10] & 0x51d0816 ^ 0x950d1812) & locals[24] ^ ~(locals[10] & 0xfeffffff) & 0x951f183e;
locals[7] = ~(((locals[71] & 0x5442b22a ^ locals[3] & 0x4b1828f4 ^ locals[70] & 0x900012ab ^ 0x4442b0a2) & locals[72]
                 ^ (~locals[3] & locals[15] ^ locals[71] ^ 0x504090a8) & 0xd442b2ab ^
                (locals[71] & 0xc442a0a3 ^ 0x9442920b) & locals[70]) & locals[77]) ^
              ((locals[71] ^ 0x20000b0) & locals[70] & 0xfee7ffff ^ locals[3] & locals[92] ^ locals[15] ^ locals[103] ^
              0xf7f7d7af) & locals[72] & 0x4b1828f4 ^ locals[70] & 0xd442b2ab;
locals[61] = ~(~(locals[126] << 0x1f) & locals[119] << 0x1f) ^ locals[11] << 0x1f;
locals[22] = ~locals[99] ^ locals[51];
locals[62] = (locals[22] & locals[80] ^ locals[99] & locals[51]) & locals[8] ^
               ((locals[106] ^ locals[80] ^ locals[78]) & locals[99] ^ locals[106] ^ locals[78]) & locals[51] ^
               (locals[106] ^ locals[78]) & locals[99] ^ locals[106] ^ locals[80];
locals[122] = (locals[60] ^ 0xeefefffe) & 0x51050151;
locals[54] = ((locals[75] ^ locals[57] ^ 0x51050151) & locals[94] ^ locals[75] ^ locals[21] ^ locals[4] ^ 0x1de924af) &
               locals[116] ^ ((locals[75] & 0xaefafeae ^ locals[94] ^ 0x51050151) & locals[116] ^ locals[122] ^ locals[114]) &
                         locals[25] ^
               ((locals[57] ^ 0x51050151) & locals[94] ^ locals[21] ^ locals[4] ^ 0x1de924af) & locals[75] ^
               (locals[21] ^ locals[4] ^ 0xe216db50) & locals[94] ^ locals[21] ^ locals[4] ^ 0x1de924af;
locals[23] = (locals[54] & locals[6]) << 0x1f;
locals[24] = locals[32] & 0xa69902;
locals[25] = (locals[75] ^ locals[116]) & locals[25];
locals[83] = ((((locals[32] & 0x630083c1 ^ 0xd85867f8) & locals[33] ^ ~(locals[32] & 0x8104) & 0x1018a5dc) &
                 locals[34] ^ (locals[32] & 0xab40e529 ^ 0x985801d0) & locals[33] ^ locals[32] & 0x8840c124 ^ 0x63404621
                ) & locals[31] ^
                (((locals[32] & 0x67a79bc3 ^ 0x50bd0bd0) & locals[33] ^ locals[32] & 0xa69906 ^ 0x101c81d6) & locals[34]
                 ^ (locals[32] & 0x27a79903 ^ 0x10bd09d0) & locals[33] ^ locals[32] & 0xa69906 ^ 0x67a31a01) &
                locals[30] ^ ((locals[32] & 0x440292c2 ^ 0x501826d8) & locals[33] ^ locals[32] & 0x29002 ^ 0x1018a4da) &
                         locals[34] ^ (locals[32] & 0x402b40a ^ 0x101800d0) & locals[33] ^ locals[32] & 0x29002 ^
               0x44021600) & locals[29] ^
               (((~(locals[32] & 0x40a50bc0) & locals[33] ^ locals[32] & 0xa40900 ^ 0x101c01d0) & locals[34] ^
                 (~(locals[32] & 0xefe7ff2f) & locals[33] ^ locals[32] & 0xefe6ff2f) & 0xbffffdff ^ 0x40e10a00) &
                0xd8fd0bd0 ^
               (((locals[32] & 0x27a79903 ^ 0x98fd6d38) & locals[33] ^ locals[24] ^ 0x101ca51a) & locals[34] ^
                (locals[32] & 0xafe7fd2b ^ 0x98fd0910) & locals[33] ^ locals[32] & 0x88e6d922 ^ 0x27e35c21) & locals[30]
               ) & locals[31] ^
               (((locals[24] ^ 0x88e44920) & locals[33] ^ (locals[32] ^ 0x48106) & 0xa69906) & locals[34] ^
               (((locals[32] ^ 0xfffd2fdd) & locals[33] ^ 0xe25820) & 0xfffffffb ^ locals[32]) & 0x88e6d926) &
               locals[30] ^ ((locals[32] & 0x481c2 ^ 0x6344c625) & locals[33] ^ locals[32] & 0x77bb1ad1 ^ 0x33b98cd3) &
                        locals[34] ^ (locals[32] & 0x37fb5c31 ^ 0x10f908d0) & locals[33] ^
               ~(locals[32] & 0xe25820) & 0x67e35e21;
locals[63] = locals[5] ^ locals[88];
locals[60] = (locals[25] ^ locals[75] ^ locals[38]) & locals[63];
locals[93] = locals[123] & 0x9683a508;
locals[87] = ((locals[123] & 0xfbf5f7db ^ locals[98] ^ 0x13f9c9b7) & locals[82] ^
                (locals[123] & 0xdeeefaaf ^ locals[82] & 0xfddf4ff6 ^ 0x5eaf8f05) & locals[69] ^ locals[93] ^ 0x7132053e
               ) & locals[41] ^
               ((locals[123] & 0xdeeefaaf ^ 0xa370c0f3) & locals[69] ^ locals[123] & 0x6d7652d3 ^ locals[98] ^
               0xbc253626) & locals[82] ^ (locals[82] ^ locals[41]) & locals[98] & locals[74] ^ locals[69];
locals[116] = ((((locals[64] ^ locals[115] & 0xef9fd0fb ^ 0x50050151) & locals[94] ^ locals[115] & 0xc5f7fe05 ^
                  0xe716db50) & 0xfaedafff ^ (locals[115] & 0xf865afcf ^ 0x82088a74) & locals[64]) & locals[66] ^
                 (((locals[115] ^ locals[64] & 0xfaedafff ^ 0x41050051) & locals[94] ^ locals[115] & 0xd4e7ef05 ^
                  0xf276ff54) & 0xef9fd0fb ^ (locals[115] & 0xed17d0cb ^ 0x861ad070) & locals[64]) & locals[28] ^
                 locals[122] ^ locals[114]) & locals[105] ^
                ((((locals[115] ^ 0x869ada74) & locals[64] ^ locals[115] & 0xc6efee35 ^ 0xe29edb70) & 0xfd77ffcf ^
                 (locals[64] & 0xf865afcf ^ locals[115] & 0xed17d0cb ^ 0x51050141) & locals[94]) & locals[28] ^
                 (~(locals[115] & 0xfdf7ffcf) & locals[64] ^ locals[115] & 0xfde7ef8f ^ 0xfbf7ffdb) & 0x861ada74 ^
                ((locals[115] ^ 0x50) & 0x861ad070 ^ locals[64] & 0x82088a74) & locals[94]) & locals[66] ^
                (((locals[115] ^ 0x40050001) & 0xc487c001 ^ locals[64] & 0xc0e5ae05) & locals[94] ^
                (((locals[115] ^ 0xbf9adbfe) & locals[64] ^ 0xfb9edbfa) & 0xff7fffff ^ locals[115]) & 0xc4e7ee05) &
                locals[28] ^ ((locals[64] ^ 0x40040150) & 0xe2048b50 ^ locals[115] & 0xe216d050) & locals[94] ^
                ~(locals[115] & 0xddefeeaf) & 0xe216db50 ^ (locals[115] & 0xe016db40 ^ 0x8212da50) & locals[64];
locals[122] = ~(~(locals[11] << 0x1f) & locals[126] << 0x1f) ^ locals[119] << 0x1f;
locals[57] = ~(locals[54] << 0x1f) ^ locals[6] << 0x1f;
locals[64] = ~(locals[100] >>> 1) & locals[56] >>> 1;
locals[114] = locals[12] >>> 1 ^ locals[64];
locals[65] = (~locals[120] ^ locals[46]) & locals[9] ^ locals[15] & locals[77] ^ (locals[15] ^ locals[77]) & locals[3] ^ locals[120];
locals[26] = ~locals[14] ^ locals[85];
locals[66] = ~locals[85];
locals[76] = ((locals[66] ^ locals[124]) & locals[97] ^ ~(locals[26] & locals[48]) ^ locals[66] & locals[14] ^ locals[85] ^ locals[124]) &
               locals[1] ^ (~locals[97] & locals[124] ^ locals[48] & locals[14]) & locals[85] ^ locals[48] ^ locals[97];
locals[105] = (locals[32] ^ 0x8000) & locals[33];
locals[115] = (locals[32] ^ 0xa50800) & locals[33];
locals[67] = ((((locals[32] & 0x77bf9b13 ^ 0x23a58805) & locals[33] ^ locals[32] & 0x77b80ad1 ^ 0x33b988d3) &
                 locals[36] ^ ((locals[32] & 0x73588311 ^ 0x23008005) & locals[33] ^ locals[32] & 0x731802d1 ^
                          0x331880d1) & locals[73] ^ locals[105] & 0x541a9212 ^ locals[32] & 0x541802d0 ^ 0x10ba98d2
                ) & locals[34] ^
                ((~locals[33] & locals[73] & 0xff1ff7ff ^ ~(locals[33] & 0xff1ff7ff)) & 0x40e00a00 ^
                ~(locals[33] & 0xfffeffff) & locals[36] & 0x40010200) & locals[32] ^ 0xe25820) & locals[37] ^
               ((((locals[32] ^ 0xeba5eeed) & locals[33] ^ locals[32] & 0xffb86efd ^ 0xfbb9eeff) & locals[36] &
                 0x37ff9913 ^ locals[115] & 0x50fd0b10 ^ locals[32] & 0x50b80ad0 ^ 0x10b908d0) & locals[73] ^
                ((locals[32] & 0xe69902 ^ 0xa48804) & locals[33] ^ ~(locals[32] & 0xffff7ffd) & 0xa08802) & locals[36] ^
                (locals[32] & 0x67e31a01 ^ 0x50b98bd4) & locals[33] ^ locals[32] & 0x67a00a01 ^ 0x541e93d6) & locals[34]
               ^ (~(locals[36] & 0x10000) & locals[73] & 0x40010200 ^ 0xe00800) & locals[32] ^
               ((locals[73] & 0x40000200 ^ 0x400000) & locals[32] ^ 0xfb58e7fd) & locals[33];
locals[68] = ~(((~locals[41] ^ locals[74]) & locals[98] ^ (locals[121] ^ locals[74]) & locals[47] ^ locals[41] ^ locals[59]) & locals[91])
               ^ (locals[41] & locals[98] ^ locals[2] & locals[47] ^ locals[121]) & locals[74] ^ locals[121] ^ locals[98];
locals[10] = ((~locals[120] ^ locals[77]) & locals[15] ^ locals[120] & locals[77]) & locals[3] ^
               (~((~locals[9] ^ locals[77]) & locals[120]) ^ locals[9] ^ locals[77]) & locals[15] ^
               (locals[15] ^ locals[120]) & locals[9] & locals[46];
locals[12] = (((locals[82] & 0xfddf4ff6 ^ locals[123] ^ 0xa15175fa) & 0xdeeefaaf ^ locals[98]) & locals[69] ^
                (locals[123] & 0xdae4f28b ^ 0xcc063208) & locals[82] ^ locals[123] & 0x9682a008 ^ 0xafddffd1) &
               locals[41] ^ ((locals[123] & 0xfbf5f7db ^ 0x30c87cee) & locals[82] ^ locals[123] & 0x486d5fa7 ^ locals[98] ^
                        0xd06275c4) & locals[69] ^ (locals[41] & 0xdeeefaaf ^ locals[69]) & locals[98] & locals[74] ^ locals[82];
locals[26] = (locals[26] ^ locals[124]) & locals[48];
locals[27] = (~locals[14] & locals[1] ^ locals[14] ^ locals[85] ^ locals[124]) & locals[48] ^
               (locals[1] & (locals[48] ^ locals[14]) ^ ~locals[26]) & locals[97] ^ locals[1] ^ locals[85];
locals[21] = ~(((locals[54] ^ locals[6]) & locals[58]) << 0x1f) ^ locals[23];
locals[2] = (((locals[82] ^ 0xfffefaff) & 0x21110550 ^ locals[98]) & locals[69] ^
               ((locals[123] ^ 0x1110110) & 0x21110550 ^ locals[98]) & locals[82] ^ locals[123] & 0x10500 ^ locals[98] ^
              0xfffeffbf) & locals[41] ^ ~((~(locals[41] & 0x21110550) ^ locals[69] ^ locals[82]) & locals[74]) & locals[98] ^
              ((locals[123] & 0x251b0d74 ^ 0x91980c14) & locals[82] ^ locals[93] ^ locals[98] ^ 0x8ecdfac1) & locals[69] ^
              (locals[93] ^ locals[98] ^ 0x7132053e) & locals[82] ^ locals[93] ^ 0x7132053e;
locals[69] = ~(~(locals[12] >>> 1) & locals[87] >>> 1) ^ locals[2] >>> 1;
locals[92] = locals[92] ^ locals[120];
locals[28] = locals[41] ^ locals[121] ^ locals[47];
locals[93] = ~(locals[2] & 0xfffffffd) ^ locals[12] & 0xfffffffd;
locals[59] = (locals[86] ^ 0x40000200) & locals[33];
locals[91] = ((locals[41] ^ locals[47] ^ locals[74]) & locals[121] ^ (locals[28] ^ locals[74]) & locals[91] ^ locals[47]) & locals[98] ^
               (~(locals[91] & locals[28]) ^ (locals[41] ^ locals[47]) & locals[121] ^ locals[47]) & locals[74] ^
               (locals[91] ^ locals[121]) & locals[41] ^ locals[91];
locals[4] = ((((locals[32] & 0x630083c1 ^ 0x23008005) & locals[33] ^ locals[32] & 0x731802d1 ^ 0x40000304) &
                locals[34] ^ locals[59] ^ 0xfb58e7fd) & locals[31] ^
               ((locals[32] & 0x771902d1 ^ locals[95] ^ 0x44061304) & locals[34] ^ locals[59] ^ 0x77bf9bd7) & locals[30] ^
               ((locals[105] ^ 0xffff7f3d) & 0x440292c2 ^ locals[32] & 0x541802d0) & locals[34] ^ locals[59] ^
              0x541ab6da) & locals[29] ^
              (((((locals[32] ^ 0xfbfdeefd) & locals[33] ^ 0x4061100) & 0x27a79903 ^ locals[32] & 0x37190011) &
                locals[30] ^ (locals[115] ^ 0xff5ef73f) & 0x40a50bc0 ^ locals[32] & 0x501902d0) & locals[34] ^
               (locals[32] & ~locals[30] & 0x10180010 ^ 0x40000200) & locals[33] ^ locals[30] & 0xbffffd3b ^ 0xd8fd0bd0)
              & locals[31] ^
              ((locals[32] & 0x481c2 ^ 0xfb5c67f9) & locals[33] ^ locals[32] & 0x67a79b07 ^ 0x541eb7de) & locals[34] ^
              (((locals[24] ^ 0xa48804) & locals[33] ^ 0x61104) & locals[34] ^ 0x88e6d926) & locals[30] ^
              (locals[32] & 0xafe7fd2b ^ 0xd8fd0bd0) & locals[33] ^ locals[32] & 0x88e6d926;
locals[41] = ((locals[112] ^ locals[50]) & (locals[92] ^ locals[10]) ^ locals[92] ^ locals[10]) & locals[49] ^
               (locals[112] & (locals[92] ^ locals[10]) ^ locals[92] ^ locals[10]) & locals[50] ^ ~(locals[65] & ~locals[10]) & locals[92] ^
               locals[112];
locals[82] = (locals[36] & 0x141ab41a ^ 0x501802d0) & locals[73];
locals[28] = (locals[36] & 0x541a92d2 ^ locals[73] & 0x5018a6d8 ^ 0x541826d8) & locals[37] ^ locals[82];
locals[47] = locals[37] & 0x88e6d926;
locals[9] = locals[36] & 0x29002;
locals[123] = ((locals[36] & 0x23a50905 ^ locals[73] & 0x2300250d ^ 0x88406428) & locals[37] ^
                 (locals[4] & 0x23a52d0d ^ locals[47] ^ 0x77bf9bd7) & locals[108] ^ locals[36] & 0xa40904 ^
                 locals[117] & 0x23a52d09 ^ 0x541eb3de) & locals[83];
locals[95] = locals[123] ^ ((locals[36] & 0x88e6d922 ^ 0xa4c824) & locals[73] ^ locals[36] & 0x88404020 ^ 0xe0c822) &
                         locals[37] ^
               ((locals[47] ^ 0x541ab6da) & locals[4] ^ locals[9] ^ locals[28] ^ 0x44021600) & locals[108];
  }
}
