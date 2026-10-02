// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith4Part13 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[41] = (~(locals[32] >>> 0x18) & locals[105] >>> 0x18 ^ locals[44]) & 0xff;
locals[179] = ((locals[53] & 0xdae4f28b ^ 0x6f77f7fb) & locals[54] ^ (locals[68] ^ 0xdeeefaaf) & locals[106] ^
                   (locals[46] ^ 0xafddffd1) & 0xdeeefaaf) & locals[180] ^
                  (((locals[106] ^ 0xa15175fa) & 0xdeeefaaf ^ locals[68]) & locals[180] ^
                   (locals[106] ^ 0x5c8f0f04) & locals[54] & 0xfddf4ff6 ^ 0xa15070fa) & locals[82] ^
                  ((locals[53] & 0xdcce4aa6 ^ 0x5c8f0f04) & locals[55] ^ locals[53] & 0x6d5642d2 ^ 0x41da79d8) &
                  locals[54];
locals[173] = ~locals[74];
locals[149] = (~(locals[145] & locals[173]) ^ locals[74]) & locals[172];
locals[181] = (~(~locals[110] & locals[172]) ^ locals[110]) & locals[88];
locals[119] = ~((~((((locals[110] ^ locals[74]) & locals[172] ^ locals[110] ^ locals[74]) & locals[145] ^
                        (~(locals[173] & locals[172]) ^ locals[74]) & locals[110]) & locals[88]) ^ ~locals[149] & locals[110] ^ locals[74])
                    & locals[23]) ^ (~locals[181] ^ locals[110]) & locals[74] ^ locals[110];
locals[68] = ~locals[80];
locals[66] = (locals[34] ^ locals[175]) & locals[72];
locals[44] = (locals[68] & locals[79] ^ ~locals[66] ^ locals[34] ^ locals[175]) & locals[35] ^
                 (locals[66] ^ locals[34] ^ locals[175]) & locals[80] ^ locals[34];
locals[46] = (~locals[104] ^ locals[107]) & locals[176];
locals[176] = (locals[104] ^ locals[107]) & locals[176];
locals[46] = ~((~((locals[107] ^ locals[46]) & locals[42]) ^ locals[107] ^ locals[176] ^ locals[184]) & locals[123]) ^
                 (~locals[176] ^ locals[107] ^ locals[184]) & locals[42] ^ locals[107] ^ locals[46];
locals[66] = ~locals[71] ^ locals[111];
locals[104] = locals[66] ^ locals[168];
locals[107] = ~(((locals[104] ^ locals[24]) & locals[177] ^ locals[71] & locals[111] ^ locals[66] & locals[168]) & locals[92]) ^
                  (~(locals[104] & locals[24]) ^ locals[71] ^ locals[111] ^ locals[168]) & locals[177] ^
                  ~(~locals[168] & locals[71]) & locals[111] ^ locals[168];
locals[66] = (locals[145] ^ locals[110]) & locals[74];
locals[149] = ((~((~locals[66] ^ locals[145]) & locals[172]) ^ locals[145] ^ locals[66]) & locals[88] ^ locals[110] ^ locals[149] ^
                   locals[74]) & locals[23] ^ (locals[110] ^ locals[181]) & locals[74] ^ locals[110];
locals[176] = (locals[140] ^ locals[46]) & locals[86];
locals[66] = locals[140] & ~locals[46];
locals[42] = ~locals[46] ^ locals[86];
locals[104] = ~locals[176] ^ locals[66] ^ locals[46];
locals[140] = ((~(locals[42] & locals[67]) ^ locals[42] & locals[136] ^ locals[46] ^ locals[86]) & locals[140] ^
                   (~((~locals[67] ^ locals[136]) & locals[86]) ^ locals[67] ^ locals[136]) & locals[46] ^ locals[136]) & locals[94] ^
                  ~(locals[104] & locals[136]) & locals[67] ^ locals[66] ^ locals[176] ^ locals[46];
locals[42] = ~(((locals[79] ^ locals[35] ^ locals[72]) & locals[80] ^ locals[79] ^ locals[35] ^ locals[72]) & locals[34]) ^
                 ((locals[34] ^ locals[80]) & locals[72] ^ locals[34] ^ locals[80]) & locals[175] ^ locals[80] ^ locals[35];
locals[74] = ((locals[71] ^ locals[24]) & locals[177] ^ (locals[71] ^ locals[111]) & locals[168] ^ ~locals[71] & locals[111]) & locals[92]
                 ^ (~locals[111] & locals[168] ^ ~locals[24] & locals[177]) & locals[71] ^ locals[111] ^ locals[168];
locals[86] = ~((locals[68] ^ locals[35]) & locals[72]);
locals[35] = (~(locals[68] & locals[35]) ^ locals[80]) & locals[79] ^ (locals[86] ^ locals[80] ^ locals[35]) & locals[175] ^
                 locals[86] & locals[34] ^ locals[35];
locals[72] = (~((~locals[39] ^ locals[33] ^ locals[81]) & locals[45]) ^ (~locals[33] ^ locals[81]) & locals[39] ^ locals[81] ^ locals[141]
                 ) & locals[101] ^
                 ((locals[39] ^ locals[33] ^ locals[81]) & locals[45] ^ (locals[33] ^ locals[81]) & locals[39] ^ locals[81]) & locals[141] ^
                 (locals[39] ^ locals[45]) & locals[33] ^ locals[39] ^ locals[45];
locals[34] = (~(locals[81] & (locals[101] ^ locals[141])) ^ locals[39] ^ locals[141]) & locals[45] ^
                 (locals[39] & (locals[101] ^ locals[141]) ^ locals[101] ^ locals[141]) & locals[81] ^ ~locals[141] & locals[39] ^ locals[101];
locals[93] = ((locals[62] ^ locals[93] ^ locals[131]) & locals[87] ^ locals[62] ^ locals[77]) & locals[37] ^
                 (~locals[146] ^ locals[62]) & locals[84] ^ locals[62] ^ locals[146] ^ locals[93];
locals[84] = locals[93] ^ ~locals[121];
locals[86] = ~locals[93];
locals[84] = ~((((~(locals[84] & locals[160]) ^ locals[121] ^ locals[93]) & locals[187] ^ locals[121] ^ locals[93]) & locals[97] ^
                    (~((~(locals[86] & locals[160]) ^ locals[93]) & locals[187]) ^ locals[93]) & locals[121] ^ locals[160] & locals[187])
                   & locals[103]) ^ (~((~(locals[97] & locals[84]) ^ locals[121] & locals[86]) & locals[160]) ^ locals[97]) & locals[187] ^
                 locals[97];
locals[68] = (~((~(locals[97] & locals[86]) ^ locals[93]) & locals[121]) ^ locals[97]) & locals[160];
locals[86] = ~locals[187];
locals[87] = ~(((~(locals[121] & locals[86]) ^ locals[187]) & locals[97] & locals[93] ^ ~locals[68]) & locals[103]) ^ locals[68] ^
                 locals[187];
locals[62] = (locals[39] ^ locals[33]) & locals[45];
locals[68] = ~((~((~locals[114] ^ locals[117]) & locals[137]) ^ locals[114] & ~locals[117] ^ locals[117]) & locals[167]) ^
                 ((~locals[137] ^ locals[114]) & locals[41] ^ locals[137] ^ locals[114]) & locals[70] ^
                 ((~locals[41] ^ locals[117]) & locals[114] ^ locals[117]) & locals[137] ^ ~locals[114] & locals[117] ^ locals[41];
locals[177] = (~locals[92] ^ locals[24]) & locals[177];
locals[92] = (~locals[177] ^ locals[71] ^ locals[111]) & locals[168] ^ (locals[71] ^ locals[177]) & locals[111] ^ locals[71] ^ locals[92];
locals[77] = ~((locals[66] ^ locals[176] ^ locals[67] ^ locals[136] ^ locals[46]) & locals[94]) ^
                 (~locals[176] ^ locals[66] ^ locals[136] ^ locals[46]) & locals[67];
locals[45] = (locals[81] ^ locals[141] ^ locals[39] & locals[33] ^ locals[62]) & locals[101] ^
                 (~locals[62] ^ locals[81] ^ locals[39] & locals[33]) & locals[141] ^ locals[39] ^ locals[45];
locals[136] = ~locals[34];
locals[24] = ~((~((((locals[48] ^ locals[136]) & locals[31] ^ locals[34]) & locals[45] ^
                       (~(locals[48] & locals[136]) ^ locals[34]) & locals[31]) & locals[72]) ^
                    ~((~(~locals[48] & locals[45]) ^ locals[48]) & locals[31]) & locals[34] ^ locals[48]) & locals[186]) ^
                 (~(~(locals[48] & locals[31]) & locals[34] & locals[72]) ^ locals[34] ^ locals[48]) & locals[45] ^ locals[34] ^ locals[48];
locals[121] = (~(((locals[121] & (~locals[160] ^ locals[187]) ^ locals[160]) & locals[93] ^ locals[121] & locals[86] ^ locals[187]) &
                     locals[97]) ^ (~(locals[93] & locals[86]) ^ locals[187]) & locals[121]) & locals[103] ^
                  (locals[93] & locals[160] & ~locals[121] ^ locals[187]) & locals[97] ^ locals[187];
locals[101] = locals[41] ^ locals[114] ^ locals[70];
locals[66] = (locals[114] ^ locals[70]) & locals[117];
locals[62] = (locals[114] ^ locals[70] ^ locals[117]) & locals[41];
locals[62] = ~((~((locals[101] ^ locals[117]) & locals[167]) ^ locals[114] ^ locals[70] ^ locals[66] ^ locals[62]) & locals[137]) ^
                 (locals[101] & locals[117] ^ locals[41] ^ locals[114] ^ locals[70]) & locals[167] ^ locals[70] ^ locals[66] ^ locals[62];
locals[71] = (locals[75] ^ locals[151]) & locals[47];
locals[46] = ~locals[71] ^ locals[151];
locals[101] = (~(locals[121] & locals[46]) ^ locals[151] ^ locals[71]) & locals[84];
locals[101] = ~((locals[121] & (locals[151] ^ locals[71]) ^ locals[75] ^ locals[101]) & locals[87]) ^ ~locals[75] & locals[121] ^
                  locals[101];
locals[168] = (((locals[180] ^ locals[54]) & 0xa15070fa ^ 0x5eaf8f05) & locals[106] ^
                   (locals[54] & 0xa15070fa ^ 0x7fbf8f55) & locals[180] ^
                   (locals[53] & 0xa15070da ^ 0x204070ea) & locals[54] ^ locals[69] & 0xa15070fa ^ 0x7fbf8f3f) &
                  locals[82] ^ ((~(locals[53] & 0x8260f0ab) & locals[54] ^ 0xa370f0fb) & 0xfddf7ffe ^
                            locals[53] & 0xdeeefaaf) & locals[55] ^
                  (~((locals[106] ^ 0x21100050) & locals[54] & 0xa15070fa) ^ locals[106]) & locals[180] ^
                  (locals[53] & 0xdaa5a709 ^ 0x92e8cccd) & locals[54] ^ locals[53] & 0x9683a508 ^ 0x8ecdfac1;
locals[53] = locals[48] & (~locals[45] ^ locals[34]);
locals[66] = ~locals[117] & locals[167];
locals[54] = ~(((~(~locals[31] & locals[45]) ^ locals[31]) & locals[48] ^
                    (locals[45] & (locals[48] ^ locals[31]) ^ locals[48] ^ locals[31]) & locals[186]) & locals[34]) ^
                 (~((~locals[53] ^ locals[45] ^ locals[34]) & locals[186]) ^ locals[45] ^ locals[34] ^ locals[53]) & locals[72] ^ locals[45] ^
                 locals[186];
locals[167] = (~locals[167] ^ locals[117]) & locals[137];
locals[55] = ~((~locals[70] & locals[114] ^ ~locals[167] ^ locals[70] ^ locals[66] ^ locals[117]) & locals[41]) ^
                 (locals[66] ^ locals[167] ^ locals[117]) & locals[70] ^ locals[137] ^ locals[114];
locals[41] = ~((~(locals[87] & locals[46]) ^ locals[151] ^ locals[71]) & locals[121] & locals[84]) ^ locals[75] ^ locals[121];
locals[67] = ~(locals[104] & locals[67]) & locals[94] ^ locals[67];
locals[167] = (locals[42] ^ locals[44]) & locals[35];
locals[34] = ~((((locals[45] ^ locals[34]) & (locals[48] ^ locals[31]) ^ locals[48] ^ locals[31]) & locals[72] ^
                    (locals[48] ^ ~locals[48] & locals[45]) & locals[34] ^ locals[48]) & locals[186]) ^
                 ((~((~locals[45] ^ locals[34]) & locals[31]) ^ locals[45] ^ locals[34]) & locals[72] ^ locals[45] & locals[136] ^ locals[34])
                 & locals[48] ^ locals[34];
locals[136] = ~(((~((~locals[167] ^ locals[42]) & locals[153]) ^ locals[42] ^ locals[167]) & locals[134] ^ locals[42] ^ locals[153]) &
                    locals[154]) ^ ~locals[153] & locals[42];
locals[176] = locals[20] & 0xa15030f0;
locals[79] = locals[18] & 0x3110051e;
locals[80] = (locals[176] ^ locals[79] ^ 0xee3e32ac) & locals[179];
locals[48] = (~((~((~(locals[151] & locals[138]) ^ locals[47]) & locals[87]) ^ locals[47] ^ locals[151] & locals[138]) & locals[84]) ^
                  locals[87]) & locals[75] ^
                 (~(((~(locals[75] & locals[138]) ^ locals[47]) & locals[151] ^ locals[75]) & locals[87]) ^ locals[75]) & locals[121] ^
                 locals[87];
locals[167] = ~locals[92];
locals[66] = (~(locals[139] & locals[167]) ^ locals[92]) & locals[74];
locals[40] = ((locals[42] & locals[40] ^ locals[134]) & locals[153] ^ ~locals[42] & locals[134]) & locals[35] & locals[44] ^
                 (~((~(locals[35] & locals[154]) ^ locals[134]) & locals[42]) ^ locals[154] ^ locals[134]) & locals[153] ^
                 locals[42] & locals[40] ^ locals[134];
locals[111] = ((~((~(~locals[102] & locals[107]) ^ locals[102]) & locals[92]) ^ locals[102]) & locals[139] ^ locals[102] ^ locals[107]
                  ) & locals[74] ^ ~((~locals[66] ^ locals[139] & locals[167] ^ locals[92]) & locals[112] & locals[107]) ^
                  (locals[102] ^ locals[107]) & locals[139];
locals[177] = locals[18] & 0x6132012c;
locals[146] = locals[20] & 0x815070fa;
locals[81] = (locals[177] ^ locals[146] ^ 0x164a1ef) & locals[179];
locals[153] = ~((~(~locals[42] & locals[35] & locals[44]) ^ locals[42]) & locals[153]) & locals[154] ^
                  (~(~locals[44] & locals[153]) ^ locals[44]) & locals[35] & locals[42] & locals[134] ^ locals[153];
locals[134] = (locals[136] ^ locals[91]) & locals[170];
locals[45] = ~locals[24];
locals[33] = ((locals[153] ^ locals[170]) & locals[136] ^ locals[153] ^ locals[170]) & locals[91] ^
                 ~((locals[153] & (locals[136] ^ locals[91]) ^ locals[136] ^ locals[91]) & locals[40]) ^
                 (locals[136] ^ locals[134] ^ locals[91]) & locals[49];
locals[106] = locals[77] ^ locals[140];
locals[94] = (((locals[32] ^ locals[105]) & locals[24] ^ locals[32]) & locals[63] ^ locals[32] & locals[45]) & locals[34] & locals[54] ^
                 (~((~(locals[45] & locals[63]) ^ locals[24]) & locals[54]) ^ locals[45] & locals[63] ^ locals[24]) & locals[32] ^ locals[24]
                 ^ locals[63];
locals[53] = ~locals[40] ^ locals[136];
locals[175] = locals[153] & locals[53];
locals[93] = ~locals[136];
locals[31] = (((~(locals[49] & locals[53]) ^ locals[40] & locals[93] ^ locals[136]) & locals[153] ^
                   (~locals[49] ^ locals[136]) & locals[40] ^ locals[49] ^ locals[136]) & locals[170] ^
                  (~locals[175] ^ locals[40]) & locals[49]) & locals[91] ^
                 (~((~((~(~locals[170] & locals[153]) ^ locals[170]) & locals[40]) ^ locals[170]) & locals[136]) ^ locals[170]) &
                 locals[49] ^ locals[40] ^ locals[175];
locals[104] = locals[167] ^ locals[74];
locals[72] = (~(((locals[112] & locals[104] ^ locals[74]) & locals[102] ^ locals[112] & locals[167] ^ locals[74]) & locals[139]) ^
                  (~(locals[102] & locals[104]) ^ locals[92]) & locals[112]) & locals[107] ^
                 (~((~(locals[102] & locals[167]) ^ locals[92]) & locals[139]) ^ locals[102] & locals[167] ^ locals[92]) & locals[112] &
                 locals[74] ^ locals[102];
locals[167] = ~((locals[74] ^ locals[107]) & locals[92]);
locals[66] = ~((((~(locals[139] & locals[104]) ^ locals[92] ^ locals[74]) & locals[107] ^ locals[66]) & locals[112] ^
                    (locals[167] ^ locals[74] ^ locals[107]) & locals[139] ^ locals[74]) & locals[102]) ^
                 (~(~(~locals[139] & locals[112]) & locals[107]) ^ locals[139]) & locals[74] ^ locals[139] & locals[167];
locals[104] = locals[31] ^ locals[33];
locals[175] = ~(((~((~(locals[53] & locals[170]) ^ locals[40] ^ locals[136]) & locals[91]) ^
                      (~(locals[93] & locals[170]) ^ locals[136]) & locals[40] ^ locals[136] ^ locals[93] & locals[170]) & locals[153] ^
                     (~((locals[93] ^ locals[91]) & locals[170]) ^ locals[136] ^ locals[91]) & locals[40] ^ locals[136] ^ locals[134] ^
                     locals[91]) & locals[49]) ^ ~((~(~locals[153] & locals[40] & locals[136]) ^ locals[136]) & locals[170]) & locals[91] ^
                  locals[40] ^ locals[136] ^ locals[175];
locals[53] = locals[66] ^ locals[111];
locals[37] = ~locals[89] & locals[120] ^ ~((~locals[120] ^ locals[89]) & locals[166]) ^ locals[72] & locals[53] ^ locals[111];
locals[40] = ((~(locals[34] & locals[45]) ^ locals[24]) & locals[54] ^ locals[24]) & locals[105] & locals[63] ^
                 (~(~locals[63] & locals[34] & locals[54] & locals[24]) ^ locals[63]) & locals[32] ^ (~locals[34] ^ locals[24]) & locals[54] ^
                 locals[24];
locals[45] = ~locals[108] & locals[21] & locals[121];
locals[117] = ~((((locals[21] ^ locals[84]) & locals[108] ^ locals[21]) & locals[121] & locals[87] ^
                     ~(~((~(~locals[87] & locals[108]) ^ locals[87]) & locals[21]) & locals[84]) ^ locals[108]) & locals[133]) ^
                  (~(~locals[45] & locals[84]) ^ locals[108]) & locals[87];
locals[136] = locals[48] ^ locals[101];
locals[110] = ~((~(locals[41] & locals[136]) ^ locals[48]) & locals[23] & (locals[145] ^ locals[110])) ^
                  (locals[110] & locals[136] ^ locals[48] ^ locals[101]) & locals[41] ^ ~locals[110] & locals[48] ^ locals[110];
locals[167] = (locals[155] & (locals[55] ^ locals[68]) ^ locals[55] ^ locals[68]) & locals[62];
locals[134] = ((~(~locals[68] & locals[55]) ^ locals[68]) & locals[185] ^ locals[167]) & locals[135] ^ ~locals[167] & locals[185] ^
                  locals[55];
locals[139] = (~((~((~(locals[108] & ~locals[121]) ^ locals[121]) & locals[87]) ^ locals[108]) & locals[21]) ^ locals[87]) &
                  locals[84] ^ (~(~(~locals[84] & locals[121] & locals[87]) & locals[108]) ^ locals[84]) & locals[133] ^
                  ~locals[87] & locals[108] ^ locals[87];
  }
}
