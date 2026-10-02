// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part3 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[17] = ((locals[32] ^ 0xbdffc7be) & 0xc6a23945 ^ locals[63] & 0xdaa23fc5) & locals[64];
locals[52] = ((locals[32] ^ 0x10001e81) & locals[63] & 0xbdffdfbf ^ locals[32] ^ 0xe55fd63b) & 0xdea23fc5;
locals[74] = locals[52] ^ locals[17];
locals[31] = (locals[32] & 0x3d5d0682 ^ 0x67413841) & locals[64];
locals[14] = locals[32] & 0xeef72146 ^ locals[31] ^ 0xe5430802;
locals[38] = locals[64] & 0x42003841 ^ 0x1aa029c4;
locals[2] = locals[77] ^ locals[12];
locals[62] = ~(((locals[14] & locals[44] ^ locals[32] & 0xeef72146 ^ locals[31] ^ 0xe5430802) & locals[63] ^
                    (locals[74] & locals[44] ^ locals[52] ^ locals[17]) & locals[18] ^
                    (locals[38] & locals[44] ^ locals[64] & 0x42003841 ^ 0x1aa029c4) & locals[32]) & locals[71]) ^
                 ((locals[14] & locals[63] ^ locals[38] & locals[32]) & locals[18] ^ 0xdea23fc5) & locals[44] ^
                 locals[32] & 0xdea23fc5;
locals[17] = locals[35] << 2;
locals[14] = ((locals[32] & 0x3d5d0682 ^ 0xbcfec7be) & locals[63] ^ locals[32] & 0xa5ff0106 ^ 0xa4fec13e) & locals[64];
locals[31] = (locals[32] & 0x5200fef9 ^ 0xf45fd6a9) & locals[63];
locals[28] = (~(locals[32] & 0xdfa27fef) & 0xe45f9611 ^ locals[74] & locals[18] ^ locals[31] ^ locals[14]) & locals[71];
locals[28] = ~(((locals[32] & 0xc4021601 ^ locals[31] ^ locals[14] ^ 0x3afda9d4) & locals[18] ^
                    ~(locals[63] & 0xe7fff97f) & 0xdea23fc5 ^ locals[28]) & locals[44]) ^
                 (~locals[18] ^ locals[63] & 0xe7fff97f) & locals[32] & 0xdea23fc5 ^ locals[28];
locals[74] = ~locals[9];
locals[96] = (locals[36] ^ locals[40] ^ locals[93]) & locals[9];
locals[96] = ~(((locals[74] ^ locals[10]) & locals[93] ^ locals[9] & locals[10]) & locals[94]) ^
                 (~locals[96] ^ locals[66] ^ locals[40] ^ locals[93]) & locals[10] ^ locals[40] ^ locals[96];
locals[36] = ~(~locals[61] & locals[77]) & locals[12] ^ locals[61];
locals[77] = ~(~(~locals[77] & locals[12]) & locals[61]) ^ locals[77];
locals[38] = locals[40] & locals[74];
locals[12] = (locals[9] ^ locals[10]) & locals[93];
locals[59] = (locals[93] ^ locals[10]) & locals[94];
locals[58] = (~locals[12] ^ locals[9] ^ locals[38] ^ locals[59] ^ locals[10]) & locals[66] ^
                 (locals[54] & locals[94] ^ ~locals[38]) & locals[93] ^ locals[9] ^ locals[10];
locals[14] = locals[6] & (locals[95] ^ locals[35]);
locals[52] = locals[14] << 2;
locals[45] = (~locals[13] & locals[78] ^ locals[17] ^ locals[52]) & locals[43] ^
                 (~(locals[95] << 2) ^ 0xffffffff ^ locals[17]) & locals[6] << 2 ^ (~locals[17] ^ locals[78]) & locals[13] ^
                 locals[17];
locals[31] = (locals[69] & locals[72] ^ locals[79]) >>> 0x1e;
locals[6] = ((locals[63] ^ 0x42003841) & locals[64] ^ 0x1aa029c4) & 0xdaa23fc5;
locals[97] = ((((locals[63] & 0xdaa23fc5 ^ 0x84a20104) & locals[64] ^ locals[63] & 0x10001e81) & ~locals[32] ^
                   locals[32] & 0xc4021601 ^ 0x1aa029c4) & locals[44] ^ ~locals[32] & 0xdea23fc5) & locals[18] ^
                 ((locals[63] & 0x8ca20104 ^ locals[6]) & locals[44] ^ locals[63] & 0x8ca20104 ^ locals[6]) & locals[71] & locals[32]
                 ^ (locals[44] & 0xdea2fffd ^ ~(locals[32] & 0xdea2fffd)) & locals[63] & 0xe7ff3947;
locals[98] = (~((~(locals[40] & locals[57]) ^ locals[81]) & locals[9] & locals[66]) ^ locals[81] ^ locals[40] & locals[57]) & locals[41] ^
                 ~((~(locals[66] & locals[74]) ^ locals[9]) & locals[26] & locals[81]) & locals[40] ^ locals[9];
locals[55] = ~(locals[62] << 2);
locals[54] = ~(locals[28] << 2) & locals[62] << 2 ^ ~(locals[97] << 2 & locals[55]);
locals[44] = locals[57] & locals[41];
locals[39] = (locals[77] & locals[2] ^ locals[36]) << 2;
locals[59] = ((locals[40] ^ locals[10]) & locals[9] ^ locals[40] ^ locals[59] ^ locals[12] ^ locals[10]) & locals[66] ^
                 ((locals[40] ^ locals[94] ^ locals[10]) & locals[9] ^ locals[40] ^ locals[94] ^ locals[10]) & locals[93] ^
                 ((locals[29] ^ locals[94]) & locals[9] ^ locals[40] ^ locals[94]) & locals[10] ^ locals[9];
locals[61] = locals[97] >>> 0x1e;
locals[27] = (((locals[30] & locals[41] ^ locals[26] ^ locals[27]) & locals[58] ^ locals[26] & (~locals[44] ^ locals[81])) & locals[59] ^
                  (~((~(locals[58] & locals[3]) ^ locals[26]) & locals[41]) ^ locals[58]) & locals[81]) & locals[96] ^
                 ((~((~(locals[3] & locals[59]) ^ locals[26]) & locals[41]) ^ locals[59]) & locals[58] ^ locals[3] & locals[41]) & locals[81]
                 ^ locals[26];
locals[95] = locals[62] >>> 0x1e;
locals[82] = (~locals[95] & locals[61] ^ locals[95]) & locals[28] >>> 0x1e ^ locals[95];
locals[37] = locals[37] >>> 0x1e;
locals[71] = locals[69] >>> 0x1e;
locals[6] = ~(~(locals[79] >>> 0x1e) & locals[71]) ^ ~locals[71] & locals[37];
locals[10] = ~(locals[42] << 2) & locals[76] << 2;
locals[30] = ~((locals[77] ^ locals[36]) << 2) & locals[2] << 2 ^ locals[77] << 2;
locals[74] = locals[81] & (locals[9] ^ locals[40]);
locals[38] = (~((locals[66] & (locals[9] ^ locals[40]) ^ locals[9] ^ locals[40]) & locals[26]) ^ locals[9] ^ locals[40]) & locals[81] ^
                 ((locals[9] ^ locals[40] ^ locals[74]) & locals[66] ^ locals[9] ^ locals[40] ^ locals[74]) & locals[41] ^ locals[9] ^ locals[38];
locals[74] = (locals[76] ^ locals[42]) << 2;
locals[18] = ~(locals[56] << 2 & ~locals[74]);
locals[3] = ~((~((~((~((locals[3] ^ locals[41]) & locals[58]) ^ locals[3] & locals[41]) & locals[59]) ^
                      (~(locals[58] & locals[70]) ^ locals[41]) & locals[26]) & locals[81]) ^
                   ((~(locals[70] & locals[59]) ^ locals[41]) & locals[58] ^ locals[41]) & locals[26]) & locals[96]) ^
                (~((~((~locals[44] ^ locals[81]) & locals[59]) ^ locals[81] ^ locals[44]) & locals[58]) ^ locals[44]) & locals[26];
locals[44] = (locals[97] ^ locals[62]) >>> 0x1e;
locals[12] = (locals[28] ^ locals[62]) << 2;
locals[71] = ~(~locals[37] & locals[71]) ^ locals[79] >>> 0x1e;
locals[83] = ~((~((~(locals[9] & locals[57]) ^ locals[81]) & locals[66]) ^ locals[81] ^ locals[9] & locals[57]) & locals[40] & locals[41])
                 ^ ((~(locals[66] & locals[9] & locals[29]) ^ locals[40]) & locals[26] ^ locals[9] ^ locals[40]) & locals[81] ^
                 locals[9] & locals[29];
locals[29] = ~(~(locals[97] << 2) & locals[28] << 2 & locals[55]);
locals[40] = (locals[18] ^ 0xfffffffd) & locals[74] ^ ~(~locals[10] & locals[18]) & 2 ^ locals[10];
locals[55] = locals[18] & locals[10] ^ locals[74];
locals[26] = (~(((locals[58] ^ locals[96]) & locals[59] ^ ~locals[96] & locals[58] ^ locals[96]) & locals[26]) ^ locals[96]) & locals[81]
                 ^ locals[26] & locals[96];
locals[9] = ~(locals[38] << 2) ^ locals[98] << 2;
locals[37] = locals[24] ^ ~locals[25];
locals[57] = locals[53] & ~locals[25];
locals[58] = ~((~(locals[37] & locals[71]) ^ locals[37] & locals[6] ^ locals[25] ^ locals[24]) & locals[31]) ^
                 (~locals[53] ^ locals[71]) & locals[25] ^ (locals[57] ^ locals[71]) & locals[24] ^ locals[53] ^ locals[71] ^ locals[6];
locals[37] = ~((locals[18] & 0xfffffffd ^ 0xfffffffd) & locals[74]) ^ (locals[18] ^ locals[10]) & 0xfffffffd;
locals[18] = ~(~(locals[3] << 2) & locals[26] << 2) & locals[27] << 2;
locals[66] = locals[18] ^ locals[26] << 2;
locals[41] = ~(locals[23] << 2) & locals[80] << 2 ^ locals[99] & locals[23] << 2;
locals[10] = (locals[83] ^ locals[38]) >>> 0x1e;
locals[96] = locals[67] ^ locals[41];
locals[61] = ~(~locals[61] & locals[95]) & locals[28] >>> 0x1e ^ locals[61];
locals[74] = locals[15] & locals[96] ^ locals[67] ^ locals[44];
locals[99] = (locals[74] ^ locals[82]) & locals[61] ^ locals[74] & locals[82] ^ locals[15];
locals[59] = ~(locals[77] << 2) & locals[2] << 2 ^ locals[36] << 2;
locals[74] = (~((locals[24] ^ locals[53]) & locals[25]) ^ (locals[25] ^ locals[71]) & locals[31] ^ locals[24] ^ locals[53] ^ locals[71]) &
               locals[6] ^ (locals[31] & ~locals[71] ^ locals[71]) & locals[25] ^ locals[24];
locals[18] = (locals[26] & locals[3]) << 2 ^ locals[18];
locals[31] = (~locals[71] ^ locals[6]) & locals[31];
locals[6] = (~locals[31] ^ locals[71] ^ locals[6]) & locals[25] ^ (locals[31] ^ locals[57] ^ locals[71] ^ locals[6]) & locals[24] ^ locals[6];
locals[53] = ~locals[20] & locals[74];
locals[71] = ~locals[74];
locals[57] = ~(((((locals[74] ^ locals[20]) & locals[21] ^ locals[53]) & locals[68] ^ (locals[71] & locals[21] ^ locals[74]) & locals[20]
                                                                    ^ locals[74]) & locals[6] ^
                    (~(locals[68] & locals[71]) ^ locals[74]) & locals[20] & locals[21]) & locals[58]) ^
                 (~((~locals[20] & locals[21] ^ locals[20]) & locals[74]) ^ locals[20]) & locals[68] ^ locals[20];
locals[25] = ~((locals[96] ^ locals[44]) & locals[15]);
locals[100] = (locals[26] ^ locals[27]) & locals[3];
locals[70] = ((~locals[15] ^ locals[44]) & locals[82] ^ locals[67] ^ locals[25]) & locals[61] ^
                 (locals[15] & ~locals[44] ^ locals[44]) & locals[82] ^ locals[67] & ~locals[15];
locals[95] = locals[3] ^ locals[27];
locals[93] = ~(locals[98] >>> 0x1e) & locals[83] >>> 0x1e ^ (locals[38] & locals[98]) >>> 0x1e ^ 0xfffffffc;
locals[73] = locals[100] ^ locals[26] ^ locals[27];
locals[31] = locals[73] & locals[59];
locals[81] = ~((locals[38] & locals[83]) >>> 0x1e) & 3;
locals[31] = ((locals[95] & locals[30] ^ locals[3] ^ locals[27]) & locals[26] ^ locals[31] ^ locals[3] ^ locals[27]) & locals[39] ^
                 locals[95] & locals[26] ^ locals[31];
locals[96] = locals[95] << 2;
locals[84] = ~locals[38];
locals[94] = ((((locals[71] ^ locals[20]) & locals[21] ^ locals[53]) & locals[68] ^ ~(~locals[21] & locals[20]) & locals[74]) & locals[6]
                  ^ (~locals[53] ^ locals[20]) & locals[68] & locals[21]) & locals[58] ^
                 (~((locals[68] & ~locals[21] ^ locals[21]) & locals[74]) ^ locals[68]) & locals[20] ^ locals[74];
locals[53] = (~((~locals[55] ^ locals[40]) & locals[38]) ^ locals[55] ^ locals[40]) & locals[37];
locals[21] = ~locals[83] ^ locals[98];
locals[85] = ~((locals[84] & locals[55] ^ ~locals[53] ^ locals[38] ^ locals[98]) & locals[83]) ^ (locals[55] ^ locals[98]) & locals[38] ^
                 locals[53] ^ locals[55];
locals[53] = (~locals[55] ^ locals[40]) & locals[37];
locals[24] = (~((~(locals[21] & locals[37]) ^ locals[83] ^ locals[98]) & locals[55]) ^
                  (~(locals[21] & locals[40]) ^ locals[83] ^ locals[98]) & locals[37]) & locals[38] ^
                 ~((locals[53] ^ locals[55]) & locals[83]) & locals[98];
locals[61] = ~(((locals[15] ^ locals[44]) & locals[61] ^ locals[67] ^ locals[25] ^ locals[44]) & locals[82]) ^
                 (~locals[44] & locals[61] ^ locals[41]) & locals[15] ^ locals[61];
locals[15] = ~locals[60];
locals[25] = ~((locals[95] & locals[39] ^ locals[3] ^ locals[27]) & locals[59]) & locals[26] ^
                 (~(locals[73] & locals[30]) ^ locals[100] ^ locals[26] ^ locals[27]) & locals[39];
locals[40] = (locals[80] ^ locals[15]) & locals[23];
locals[44] = (locals[80] ^ locals[40]) & locals[99];
locals[73] = ~(((~locals[99] & locals[60] ^ locals[80] ^ locals[99]) & locals[23] ^ ~((locals[23] & locals[15] ^ locals[44]) & locals[70])
                                                                  ^ locals[80] ^ locals[99]) & locals[61]) ^
                 ~(~locals[23] & locals[70] & locals[99]) & locals[80] ^
                 (locals[80] ^ locals[99]) & locals[23];
  }
}
