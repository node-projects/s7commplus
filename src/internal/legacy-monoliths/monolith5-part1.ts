// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith5Part1 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[73] = src[0x2b];
locals[36] = src[0x2c];
locals[29] = src[0x18];
locals[30] = src[0x1a];
locals[31] = src[0x19];
locals[37] = src[0x2a];
locals[124] = locals[73] ^ ~locals[36];
locals[106] = locals[36] & 0x98580110;
locals[32] = src[8];
locals[35] = ((((~(locals[29] & locals[124] & 0x8000) & 0x29002 ^ src[0x2c]) & 0xa79902 ^
                 (locals[106] ^ 0x8000) & src[0x2b]) & locals[37] ^
                ((~src[0x2b] & locals[29] & 0x8000 ^ ~(src[0x2b] & 0x29002)) & src[0x2c] ^ 0x29000) &
                0x88079102) & src[0x1a] ^
                (((src[0x2b] ^ 0x100) & src[0x2a] ^ 0xefa7ffef) & locals[29] & 0x98580110 ^
                 (src[0x2b] & 0x98580110 ^ 0xa50900) & src[0x2a] ^ 0x105d0010) & src[0x2c] ^ 0xbb58e539)
               & src[0x19] ^
               (((src[0x2c] & 0x88400100 ^ 0x8000) & src[0x2b] ^ (src[0x2c] ^ 0x8002) & 0xa48902) &
                src[0x2a] ^
                (((src[0x2b] & 0x10180110 ^ 0xa50900) & src[0x2a] ^ 0x50100) & src[0x2c] ^ 0x8000) &
                locals[29] ^ ~(src[0x2b] & 0x8002) & src[0x2c] & 0x88048102 ^ 0x29002) & src[0x1a] ^
               (((locals[29] & 0x10180010 ^ 0x400000) & src[0x2b] ^ 0xa10800) & src[0x2a] ^
               ~(locals[29] & 0x10180110) & 0x98fc0910) & src[0x2c] ^ locals[29] & 0x731883d5;
locals[33] = src[7];
locals[34] = src[6];
locals[39] = (((locals[32] ^ 0x21000) & 0xa21800 ^ src[7] & 0x404020) & src[6] ^
               ((src[8] ^ 0xfffdafdf) & src[7] ^ ~locals[32]) & 0xe25820) & src[0x2c];
locals[38] = src[8];
locals[77] = src[8];
locals[80] = src[7];
locals[92] = src[0x14];
locals[22] = src[1];
locals[23] = src[2];
locals[40] = ((((locals[38] & 0x4a718c6 ^ 0x73fd4af5) & src[7] ^ locals[38] & 0x79106 ^ 0x67a31a01) & src[6] ^
                 (src[8] & 0x44e7db26 ^ 0x63e50a01) & src[7] ^ src[8] & 0x40e7db26 ^ 0x67e35a21) &
                src[0x2c] ^
                (((src[8] & 0x4000c4 ^ 0x731866fd) & src[7] ^ src[8] & 0xa08904 ^ 0x63002609) & src[6] ^
                 (locals[38] & 0xc8e08b04 ^ 0x63e04e21) & src[7] ^ locals[38] & 0xc8e08b04 ^ locals[39] ^ 0x63e00e01
                ) & src[0x2b] ^
                ((locals[77] & 0x40210c2 ^ 0x505866f8) & src[7] ^ locals[77] & 0xa29802 ^ 0x44a02e08) & src[6] ^
                (locals[77] & 0x44e2da22 ^ 0x40e00e00) & locals[80] ^ locals[77] & 0x4002d222 ^ 0x44000600) &
               src[0x2a] ^
               ((((locals[77] & 0x4e71802 ^ 0x33bd2c19) & locals[80] ^ src[8] & 0x79102 ^ 0x27a33c09) & src[6] ^
                 (src[8] & 0x8ce7d922 ^ 0x23e54c21) & locals[80] ^ src[8] & 0x88e7d922 ^ 0x27e35c21) &
                src[0x2c] ^
                ((src[8] & 0xe508c0 ^ 0x50bd0ad0) & src[7] ^ src[8] & 0x50100 ^ 0x40a10a00) & src[6] ^
               ((src[8] ^ 0x40e50a00) & src[7] ^ src[8] ^ 0x40e10a00) & 0xc8e50b00) & src[0x2b] ^
               ((((src[8] ^ 0xffbdeffd) & src[7] ^ 0xffbbfff9) & 0xe61806 ^ src[8] & 0x69106) & src[6] ^
               ((src[8] ^ 0xe44820) & src[7] ^ src[8] ^ 0xe25820) & 0x88e6d926) & src[0x2c] ^
               ((src[8] & 0x4e31800 ^ 0x10b98dd4) & src[7] ^ ~(src[8] & 0x31000) & 0x67a31e01) & src[6]
               ^ (src[8] & 0x4a35820 ^ 0x98b9a9dc) & src[7] ^ src[8] & 0x40e35a20 ^ 0x981ca1de;
locals[24] = src[0x13];
locals[60] = src[0x12];
locals[122] = src[0];
locals[1] = (locals[23] & 0xc0a0000a ^ 0xa00026) & locals[92];
locals[41] = (locals[23] ^ 0xbb5ffffb) & locals[92] & 0xc4a0002e;
locals[2] = (locals[23] ^ 0xfffffff7) & locals[92];
locals[74] = ((((locals[92] & 0xc4800026 ^ 0xaddd4ff2) & locals[22] ^ locals[23] & 0x8ccc4aaa ^ locals[41] ^
                 0xa15040fa) & locals[24] ^ (locals[92] & 0xc84c4aa6 ^ 0xa15040f2) & locals[22] ^
                 (locals[23] ^ 0xb7d3f5fa) & locals[92] & 0xc86c7aaf ^ ~(locals[23] & 0xdeefffaf) & 0xa15070fa) &
                locals[60] ^ ((locals[23] & 0x1ac6d281 ^ 0x215050d0) & locals[92] ^
                          (locals[92] & 0x39d747d0 ^ 0x20c84cc0) & locals[22] ^ locals[23] & 0x2c8c881 ^ 0x204040c0)
                         & locals[24] ^ ((locals[23] ^ 0xf97f7fff) & locals[92] & 0xf7b3a57e ^ locals[23]) & 0x8eccfa81
                ^ (locals[92] & 0x84810500 ^ 0x8ccd4ac0) & locals[22] ^ 0x804070c0) & locals[122] ^
               (((locals[23] & 0xa9d547da ^ locals[1] ^ 0x20c84ce2) & locals[22] ^
                 (locals[2] & 0xfffefaff ^ locals[23]) & 0x84810508 ^ 0x8ccd4ac0) & locals[24] ^
                ((locals[23] & 0xc864728b ^ 0x6848a7) & locals[92] ^ locals[23] & 0xa15070da ^ 0x204040e2) & locals[22]
                ^ (locals[23] & 0x80002008 ^ 0x884c7a81) & locals[92] ^ locals[23] & 0x80002008 ^ 0x804070c0) &
               locals[60] ^ ((~(locals[23] & 0xfff7f7ff) & 0x22c8ccc1 ^
                         (locals[23] ^ 0xf6eaecef) & locals[92] & 0x3bd5d7d1) & locals[22] ^
                         (locals[23] & 0x12838500 ^ 0xac5d2c1) & locals[92] ^ locals[23] & 0x2808400 ^ 0x52eac8ef) &
                        locals[24] ^
               ((locals[23] ^ 0x2808400) & locals[92] & 0x8281a500 ^ locals[23] & 0x8ac5f2c1 ^ 0x2c8c8c1) & locals[22] ^
               (locals[23] & 0x8681a500 ^ 0x10030008) & locals[92] ^ ~(locals[23] & 0xf7b3a53e) & 0x8ecdfac1;
locals[114] = src[0x28];
locals[26] = src[0x27];
locals[27] = src[0x29];
locals[3] = locals[27] ^ locals[114] & 0xdbbfffff;
locals[21] = src[0x29];
locals[42] = ((locals[3] ^ 0xfffee7fe) & locals[26] ^ (src[0x29] ^ 0x141803) & src[0x28] ^
                src[0x29] & 0xdfaafffd ^ 0xff5ff6f9) & src[0x17] & 0xa4f71907;
locals[38] = src[0x27];
locals[28] = src[0x1d];
locals[43] = ((((locals[27] & 0xa4f60106 ^ 0x42003841) & locals[114] ^ (locals[27] ^ 0x9d0bc6ba) & 0xe6f63947) &
                 locals[26] ^ ((locals[27] ^ 0x1801) & locals[114] & 0xbdffdfbf ^ locals[27] ^ 0xfd5fd6bb) & 0xc6a23945)
                & src[0x17] ^
                (((locals[21] & 0x80b6c13e ^ 0x99bedfaf) & locals[114] ^ locals[21] & 0x1081801 ^ 0xbc8114) & locals[26]
                 ^ (locals[27] & 0x1814debb ^ 0x111cdeab) & locals[114] ^ locals[27] & 0x18001e81 ^ locals[42] ^
                0x1c9611) & src[0x16] ^
                ((locals[21] & 0xa4f6c13e ^ 0x40bdd12d) & locals[114] ^ locals[27] & 0xc40b1003 ^ 0x40a19117) &
                locals[26] ^ (locals[27] & 0xa457d039 ^ 0x1cd029) & locals[114] ^ locals[27] & 0x41d0000 ^ 0x3a0a956) &
               src[0x15] ^
               ((((locals[21] & 0xa4f6c13e ^ 0x1815deab) & src[0x28] ^ locals[27] & 0x84a31905 ^ 0xa4568010) &
                 locals[26] ^ ((locals[27] ^ 0x1014deab) & locals[114] ^ locals[27] & 0xdfaa3fc5 ^ 0xe75fb651) &
                          0xbcf7dfbf) & src[0x17] ^
               ((~(src[0x29] & 0x14c02a) & src[0x28] ^ locals[21] & 0x1081801 ^ 0x1c8000) & locals[38] ^
                ~(locals[27] & 0xfef7ffff) & locals[114] ^ locals[21] & 0xfee33fd5 ^ 0x1c9601) & 0x111cdeab) &
               src[0x16] ^
               (((src[0x29] & 0x84a20104 ^ 0x5a003ec1) & src[0x28] ^ (locals[27] ^ 0xbd5fc6ba) & 0xc6a23945)
                & locals[38] ^
               ((locals[27] ^ 0x10001e81) & src[0x28] & 0xbdffdfbf ^ locals[27] ^ 0xe55fd63b) & 0xdea23fc5) &
               src[0x17] ^
               ((src[0x29] & 0xa4568010 ^ 0x401d9601) & src[0x28] ^ src[0x29] & 0x441d9011 ^ 0xa4fec13e)
               & locals[38] ^ (src[0x29] & 0xa4579611 ^ 0x1c9601) & src[0x28] ^ src[0x29] & 0xc4021601 ^
               0x1ba069ee;
locals[59] = src[9];
locals[75] = ~(locals[59] & 0xfbedafff);
locals[66] = src[0x1c];
locals[105] = src[0x1b];
locals[113] = src[0xb];
locals[63] = src[10];
locals[4] = (locals[59] ^ 0xffefefef) & locals[28];
locals[5] = locals[59] & 0x50;
locals[116] = locals[59] & 0x51050151;
locals[25] = (((~(locals[28] & 0x879ad030) & locals[66] & 0xfc77ffcf ^ locals[28] & 0xed07c08b ^ 0xd117d141) &
                 locals[105] ^
                ((locals[28] ^ 0x869ada74) & locals[66] ^ locals[28] & 0xc6efee75 ^ 0x1d61248f) & 0xfd77ffcf) &
                locals[113] ^ ((~(locals[28] & locals[75] & 0xfdf7f59b) & 0x861ada74 ^ locals[59] & 0xfaedafff) & locals[66]
                           ^ (locals[59] & 0xe885808b ^ 0x8402c000) & locals[28] ^ locals[59] & 0xd2058151 ^
                          0x8212d050) & locals[105] ^
                ((locals[59] & 0xf865afdf ^ 0x8412da54) & locals[28] ^ locals[75] & 0x861ada74) & locals[66] ^
                (locals[59] & 0xc0e5ae55 ^ 0x8402ca54) & locals[28] ^ locals[59] & 0x18e924af ^ 0x4080024) & locals[63]
               ^ ((((locals[4] & 0x9572ff14 ^ locals[59]) & 0xee9fd0fb ^ 0xc4e7ee05) & locals[66] ^
                   ((locals[59] ^ 0xd6ffff75) & locals[28] ^ 0xd27fff75) & 0xed87c08b ^ locals[59] & 0xc317d051) &
                  locals[105] ^ ((locals[59] & 0xed17d0db ^ 0xc467ee05) & locals[28] ^ locals[59] & 0x861ad070 ^
                            0x8402ca04) & locals[66] ^ (locals[59] & 0xc487c051 ^ 0xc4e7ee05) & locals[28] ^
                  locals[59] & 0xd8900ab ^ 0x4e12405) & locals[113] ^
               ((~(locals[59] & 0x10) & locals[28] & 0x8012d010 ^ locals[59] & 0x50050151 ^ 0x18fb74af) & locals[66] ^
                (locals[59] & 0x41050001 ^ 0xf9910fb) & locals[28] ^ locals[116] ^ 0x9313d001) & locals[105] ^
               ((locals[116] ^ 0x1d61249f) & locals[28] ^ locals[5] ^ 0x4080024) & locals[66] ^
               (locals[59] & 0x40050051 ^ 0x4e12455) & locals[28] ^ locals[59] & 0x11010001 ^ 0xe216db50;
locals[6] = ~locals[5];
locals[116] = ((~(locals[105] & 0x869ad070) ^ locals[28] & 0x40) & locals[113] & 0xfd77ffcf ^
                 (~locals[59] & locals[28] & 0x50 ^ locals[59]) & 0xfaedafff ^
                ~(locals[105] & locals[75] & 0xfffff5fb) & 0x861ada74) & locals[63] ^
                ((~(locals[28] & 0x50) & locals[59] ^ (locals[59] ^ 0xfde7ef8f) & locals[105] & 0x967aff74) & 0xef9fd0fb
                ^ 0xc4e7ee05) & locals[113] ^
                (~(locals[28] & 0x8512d010) & locals[66] & 0xfeffffff ^ locals[6] & 0xd71fd171 ^ locals[28] & 0xed87c08b
                ) & locals[105] ^ (locals[28] & 0xfd77ffdf ^ 0x861ada74) & locals[66] ^ locals[6] & locals[28] & 0xc4e7ee55
                ^ locals[116];
locals[7] = locals[59] & 0xf865afcf;
locals[115] = src[0x2f];
locals[64] = src[0x2e];
locals[94] = src[0x2d];
locals[8] = (locals[64] & 0x80008a44 ^ 0xe0048b40) & locals[59];
locals[70] = src[0x34];
locals[38] = ((((locals[115] & 0xc876f58e ^ locals[7] ^ 0x70767400) & locals[64] ^
                  (locals[59] & 0xe80580cb ^ 0xe1159a01) & locals[115] ^ locals[59] & 0x50050141 ^ 0x51165b00) &
                 locals[94] ^ ((locals[7] ^ 0x3900018a) & locals[64] ^ (locals[59] ^ 0x40040004) & 0xc065ae05) & locals[115]
                 ^ locals[8] ^ 0x60040100) & locals[63] ^
                (((locals[59] & 0xc896d08a ^ 0xc0e6e404) & locals[115] ^ locals[59] & 0xb093d101 ^ 0x20e26544) &
                 locals[64] ^ (locals[59] & 0x248a4020 ^ 0xa4919a41) & locals[115] ^ locals[59] & 0x10135101 ^
                0xe807cb8b) & locals[94] ^
                ((locals[59] & 0xfc17d18b ^ 0x64141144) & locals[115] ^ locals[59] & 0x8412d000 ^ 0x4101044) &
                locals[64] ^ (locals[59] & 0x8483c001 ^ 0xc4e5ae05) & locals[115] ^ locals[59] & 0xa012d100 ^ 0x20101140
               ) & locals[113] ^
               ((((locals[59] & 0xc8e4a58e ^ 0x8012d004) & locals[115] ^ locals[59] & 0x881018b ^ 0x125000) & locals[64]
                 ^ (locals[59] & 0x88888aaa ^ 0x80189a20) & locals[115] ^ locals[59] & 0x10a01 ^ 0x125a00) & locals[63]
                ^ ((~(locals[59] & 0x40040100) & locals[115] ^ 0x125100) & 0xc016d100 ^ locals[59] & 0x10101) &
                  locals[64] ^ ~(locals[115] & 0x40141000) & 0xe216da50 ^ locals[59] & 0x10001) & locals[94] ^
               (((locals[64] & 0x40652401 ^ 0xe12405) & locals[59] ^ 4) & locals[63] ^
               ((locals[59] ^ 0xfffefffe) & locals[64] ^ locals[59] & 0x10001) & 0x40050001) & locals[115];
locals[71] = src[0x35];
locals[72] = src[0x33];
locals[44] = (~(locals[70] & 2) & src[0x35] ^ 2) & 0x1002;
locals[77] = src[0x35];
locals[57] = src[0x11];
locals[17] = src[0x10];
locals[9] = locals[77] & 0xce7cd42;
locals[45] = (~src[0x35] ^ locals[70] & 2) & locals[72] ^ ~src[0x34] & locals[77] ^ 0xffbf7fff;
locals[76] = (locals[77] ^ 2) & src[0x34];
locals[18] = src[0xf];
locals[10] = src[0x35] & 0x4428002;
locals[11] = (locals[10] ^ 0x1002) & locals[70];
locals[46] = ((((~(locals[70] & 0xfee7efff) & locals[71] ^ 0xfeefefff) & locals[72] ^ locals[44]) & 0x9181842 ^
                locals[57] & locals[45] & 0x4428002) & locals[17] ^
                (((locals[9] ^ 0x1002) & locals[70] ^ locals[71] & 0x9bd4d40 ^ 0x8e9dd40) & locals[57] ^
                 locals[71] & 0x9fddd40 ^ locals[76] & 0xce7cd42 ^ 0xcaf4d42) & locals[72] ^ 0x8446b017) & locals[18] ^
               (((~(locals[70] & 0xfee7ffff) & locals[71] ^ 0xfeefffff) & 0x9180840 ^
                (locals[71] & 0xfbbd7ffd ^ locals[76] ^ 0xfbf9fffd) & locals[57] & 0xce7cd42) & locals[17] ^
                (locals[76] & 0x4060002 ^ 0xffffffff) & 0xdffdd42 ^ locals[11] & locals[57]) & locals[72] ^
               locals[70] & 0x400020a0;
locals[117] = (locals[36] ^ 0xa50900) & locals[73];
locals[77] = locals[36] ^ 0xfffffffb;
locals[65] = src[5];
locals[62] = src[3];
locals[125] = ((((locals[106] ^ 0x731826d9) & locals[73] ^ locals[30] & locals[124] & 0x8000 ^ locals[36] & 0x731803d1 ^
                  0x501826d8) & locals[37] ^ ((locals[30] & 0x8000 ^ 0x33182419) & locals[36] ^ 0x501802d0) & locals[73]
                  ^ (locals[30] & 0x8000 ^ 0x88000100) & locals[36] ^ 0x63000601) & locals[31] ^
                 (((locals[36] & 0x10180110 ^ 0x8104) & locals[73] ^ locals[77] & 0x4029006) & locals[37] ^
                  (locals[117] ^ 0xfffbfefd) & 0x4a79902 ^ locals[36] & 0xa39806) & locals[30] ^
                 ((locals[36] & 0x10180010 ^ 0x63002609) & locals[73] ^ locals[36] & 0x67021203 ^ 0x4402360a) &
                 locals[37] ^ (locals[36] & 0x2702340b ^ 0x40000200) & locals[73] ^ locals[36] & 0x101a1112 ^ 0x141a95d4
                ) & locals[29] ^
                ((((locals[106] ^ 0x88404120) & locals[73] ^ ~locals[36] & 0x4000000) & locals[37] ^
                  ~(locals[36] & 0xe14820) & 0x4e1c820 ^ (locals[36] ^ 0xfbffbfdf) & locals[73] & 0x8ce54920) &
                 locals[30] ^ ((locals[106] ^ 0x634046e1) & locals[73] ^ locals[36] & 0x630003c1 ^ 0x400006c0) & locals[37]
                 ^ (locals[36] & 0x23e54c21 ^ 0x40e50ac0) & locals[73] ^ locals[36] & 0x10b94830 ^ 0xd8b9ab18) &
                locals[31] ^ ((~(locals[36] & 0xffffbfdb) & locals[73] & 0x88404124 ^ locals[77] & 0x21004) & locals[37] ^
                          (locals[36] ^ 0xfffdafdf) & locals[73] & 0x88e65920 ^ locals[77] & 0xe25824) & locals[30] ^
                (~(locals[36] & 0x400000) & locals[73] & 0x63404621 ^ locals[36] & 0x67021201 ^ 0x44021600) & locals[37]
                ^ (locals[36] & 0x27e35c21 ^ 0x40e10a00) & locals[73] ^ locals[36] & 0xe35820 ^ 0x981ca1de;
locals[61] = src[4];
locals[12] = locals[65] & 0xa4f60106;
locals[13] = locals[65] & 0x84a20104;
locals[14] = ~(locals[65] & 0xfeffffff) & locals[61];
locals[124] = ~(locals[65] & 0xfff7ffff) & locals[61];
locals[47] = (locals[61] ^ ~locals[65]) & locals[62] ^ locals[124];
locals[106] = (locals[65] ^ 0x10001e81) & locals[61];
locals[77] = src[5];
locals[80] = src[0x2b];
locals[78] = ((((locals[65] & 0x80b60106 ^ 0x5b1dfefb) & locals[61] ^ locals[65] & 0xc3a33945 ^ 0xa0c13e) & locals[62]
                 ^ (locals[47] ^ 2) & src[0x17] & 0x1c0002 ^ (locals[65] & 0x98b7dfbf ^ 0x111cdeab) & src[4] ^
                 src[5] & 0xdaa23fc5 ^ 0x1ba069ee) & src[0x16] ^
                (((locals[12] ^ 0x431d3843) & src[4] ^ src[5] & 0xc7a33945 ^ 0xa00106) & src[3] ^
                 (src[5] & 0xa4f71907 ^ 0x11c1803) & src[4] ^ src[5] & 0xc6a23945 ^ 0x3a02946) &
                src[0x17] ^ ((locals[12] ^ 0x1cc03a) & src[4] ^ locals[13] ^ 0xa0c13e) & src[3] ^
                (src[5] & 0xa4f6c13e ^ 0x1cc02a) & src[4] ^ locals[13] ^ 0xa0412e) & src[0x15] ^
               ((((locals[12] ^ 0x18011e91) & locals[61] ^ locals[65] & 0x84b71907 ^ 0xb40114) & src[3] ^
                ((locals[65] ^ 0x18a00984) & 0xdfbeffef ^ locals[106]) & 0xbce31f95) & src[0x17] ^
                ((locals[65] & 0x140002 ^ 0x11005eab) & locals[61] ^ locals[65] & 0x11c1801 ^ 0x1c402a) & locals[62] ^
                (locals[65] & 0xfeffbfd5 ^ locals[14]) & 0x11005eab ^ 0x111c8880) & src[0x16] ^
               (((locals[13] ^ 0x5a003ec1) & src[4] ^ (src[5] ^ 0xa00104) & 0xc6a23945) & src[3] ^
               (locals[106] & 0xbdffdfbf ^ locals[77] ^ 0x1aa029c4) & 0xdea23fc5) & src[0x17] ^
               ((locals[77] & 0xa00106 ^ 0x1b0068ea) & src[4] ^ locals[77] & 0x3a02944 ^ 0xa45e4028) & src[3] ^
               (src[5] & 0x18a049ae ^ 0x110048aa) & src[4] ^ ~(locals[65] & 0xfeffbfd5) & 0x1ba069ee;
locals[77] = src[0x2c];
locals[19] = src[0x22];
locals[118] = ((((locals[77] ^ 0xfffffefb) & 0x8104 ^ locals[80]) & src[0x2a] ^
                  ((locals[77] ^ 0xffff3fdf) & locals[80] ^ 0x404020) & 0xfffffffb ^ locals[77]) & src[0x19] &
                 0x8840c124 ^
                 ((locals[77] & 0x33180011 ^ 0x501802d0) & src[0x2b] ^
                  (locals[80] ^ locals[77] ^ 0xdcfffffe) & src[0x2a] & 0x731802d1 ^ 0x63008201) & src[0x1a] ^
                 ((locals[80] ^ locals[77] ^ 0x101880d0) & src[0x2a] ^ 0xefe77f2f) & 0x331880d1 ^
                 (locals[77] & 0x33188011 ^ 0x101800d0) & src[0x2b] ^ locals[77] & 0x10188110) & src[0x18] ^
                ((((locals[77] & 0xffffdbf7 ^ src[0x2b] ^ 0x10182418) & src[0x2a] ^
                  (locals[77] ^ 0x10180010) & src[0x2b]) & 0x33182419 ^ 0x23008401) & src[0x1a] ^
                 ((locals[77] & 0x33180111 ^ src[0x2b] ^ 0x10180410) & src[0x2a] ^
                  (locals[77] ^ 0xdcffbbde) & src[0x2b] ^ 0x23004421) & 0xbb184531 ^ locals[77] & 0x10584030) &
                src[0x19] ^ src[0x1a] & 0x29002 ^ locals[77] & 0x98fd0910;
locals[58] = src[0x23];
locals[20] = src[0x21];
locals[48] = ~(locals[58] & 0xfee7ffff) & locals[19];
locals[79] = (locals[19] ^ locals[58] ^ 0xffffffdf) & locals[20] ^ ~(locals[58] & 0x20) & 0xfeefffff ^ locals[48];
locals[15] = ~locals[58];
locals[49] = locals[58] & 0x80008e4;
locals[77] = ((((locals[58] ^ 0x20) & locals[20] & 0x8000860 ^ locals[15] & 0x42002030) & locals[19] ^
                 (locals[58] ^ 0xf7fff7bf) & 0x4a000860 ^ locals[79] & locals[17] & 0x9180860) & locals[18] ^
                ((locals[49] & locals[19] ^ locals[58] & 0x43182034) & locals[20] ^ locals[58] & 0xa002840) & locals[17] ^
                ((locals[58] & 0xa0 ^ 0x8080840) & locals[19] ^ (locals[58] ^ 0x8080840) & 0x4a080860) & locals[20] ^
                ~(locals[58] & 0xfff7ffff) & locals[19] & 0xa082840 ^ 0x41102030) & locals[57] ^
               ((((locals[19] ^ 0x24) & locals[20] ^ 0xffffff5b) & locals[17] ^
                ((locals[19] ^ 4) & locals[20] ^ 0xfffffffb) & 0xffffff5f) & locals[18] & 0x80008e4 ^
                ((locals[19] & 0x80008e4 ^ 0x42002034) & locals[20] ^ 0xa002840) & locals[17] ^
                (locals[19] & 0x80008e0 ^ 0x42000020) & locals[20] ^ 0x400020b4) & locals[58];
locals[80] = locals[65] & 0xc038;
locals[80] = ~(((((locals[65] & 0x1cd83b ^ 0xc2a22144) & locals[61] ^ locals[80] ^ 0x40a01105) & locals[114] ^
                   ((locals[65] & 0x41c1803 ^ 0xc2a22144) & locals[61] ^ 0x40a01105) & locals[27] ^
                   (locals[65] & 0x41cc03a ^ 0x80a20104) & locals[61] ^ locals[80] ^ 0xa00104) & locals[26] ^
                  (((locals[65] & 0x414d83b ^ 0x80a20104) & locals[61] ^ locals[80] ^ 0xa01105) & locals[27] ^
                  ((locals[61] ^ 0xc028) & locals[65] ^ 0x1001) & 0x1cd82b) & locals[114] ^
                  ((locals[65] & 0x4001801 ^ 0xc2a22144) & locals[61] ^ 0xc4021001) & locals[27] ^
                  (locals[65] & 0x41c9011 ^ 0xc0020000) & locals[61] ^ locals[65] & 0x1c8012 ^ 0x87be2946) & locals[62])
               ^ (((locals[61] & 0x80aa0104 ^ 0xbc0104) & locals[26] ^
                   (locals[61] & 0x80a20114 ^ 0xb48114) & locals[114] ^ locals[61] & 0x80a20104 ^ 0x801ec03a) &
                  locals[65] ^ 0xa4fec13e) & locals[27] ^
               (((locals[61] & 0x80aa0114 ^ 0xbc8114) & locals[114] ^ locals[61] & 0x80aa0114 ^ 0xbc8114) & locals[26] ^
                ~(locals[61] & 0x80000) & locals[114] & 0x1c8000 ^ locals[61] & 0x800a0010 ^ 0x80a2412e) & locals[65];
locals[106] = src[3];
locals[81] = (locals[65] ^ 0xdbabfffd) & locals[61];
locals[56] = src[0x20];
locals[95] = locals[56] & 0x45e80e12;
locals[67] = src[0xc];
  }
}
