// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith2Part12 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
locals[108] = (~(~locals[44] & locals[7]) & locals[47] ^ locals[7]) & 0xff000000;
locals[92] = (~(locals[31] & locals[47] >>> 8) & locals[7] >>> 8 ^ locals[31]) & 0xffffff;
locals[47] = (~(~locals[47] & locals[7] & locals[44]) ^ ~locals[7] & locals[47]) & 0xff000000;
locals[31] = ~((~((locals[47] ^ locals[6] ^ locals[49]) & locals[14]) ^ locals[47] ^ locals[49]) & locals[92]) ^
                 (~locals[92] ^ locals[14]) & locals[47] & locals[108] ^ (locals[47] ^ locals[49]) & locals[14] ^ locals[49];
locals[44] = (~locals[6] ^ locals[49]) & locals[92];
locals[44] = (~locals[14] & locals[108] ^ ~locals[44] ^ locals[49]) & locals[47] ^ (locals[44] ^ locals[49]) & locals[14] ^ locals[92];
locals[14] = ((~locals[108] ^ locals[14] ^ locals[6] ^ locals[49]) & locals[92] ^ locals[108] ^ locals[14] ^ locals[49]) & locals[47] ^
                 locals[92] & locals[6] ^ locals[14];
locals[6] = ~locals[14] & locals[31] & 0xffff0000;
locals[49] = ~(locals[31] >>> 0x10) & locals[14] >>> 0x10 ^ locals[44] >>> 0x10 ^ 0xffff0000;
locals[92] = (~(locals[44] >>> 0x10) & locals[31] >>> 0x10 ^ ~(locals[14] >>> 0x10)) & 0xffff;
locals[50] = (locals[14] ^ locals[31]) & 0xffff0000;
locals[108] = ((~locals[44] ^ locals[31]) & locals[14] ^ ~(~locals[31] & locals[44])) & 0xffff0000;
locals[14] = (locals[44] & locals[31] ^ locals[14]) >>> 0x10;
locals[31] = (~locals[108] ^ locals[14] ^ locals[49]) & locals[50];
locals[31] = ~((~locals[50] ^ locals[92]) & locals[6]) & locals[108] ^ (locals[31] ^ locals[108] ^ locals[14] ^ locals[49]) & locals[92] ^
                 locals[31] ^ locals[14];
locals[44] = ~(((locals[108] ^ locals[92]) & locals[50] ^ locals[108] ^ locals[92]) & locals[49]) ^
                 ((locals[50] ^ locals[49]) & locals[92] ^ locals[50] ^ locals[49]) & locals[14] ^
                 (locals[50] ^ locals[49]) & locals[108] & locals[6] ^ locals[50] ^ locals[92];
locals[50] = ~((~locals[50] ^ locals[6]) & (locals[92] ^ locals[49]) & locals[108]) ^ ~(~locals[92] & locals[14]) & locals[49] ^
                 locals[50];
locals[1] = ~locals[50];
locals[13] = locals[1] ^ locals[44];
locals[6] = (locals[66] ^ locals[12]) & locals[34];
locals[7] = ~((~((~(locals[13] & locals[66]) ^ locals[50] ^ locals[44]) & locals[12]) ^ locals[13] & locals[66] ^ locals[50] ^ locals[44])
                  & locals[31]) ^ ((~locals[6] ^ locals[66] ^ locals[12]) & locals[44] ^ locals[6] ^ locals[66]) & locals[50] ^
                (locals[44] ^ locals[12]) & locals[66] ^ locals[44] ^ locals[12];
locals[8] = (~(locals[13] & locals[2]) ^ locals[50] ^ locals[44]) & locals[31];
locals[6] = ~locals[44];
locals[8] = ((~(~locals[2] & locals[44]) ^ locals[2]) & locals[50] ^ ~locals[8] ^ locals[74] ^ locals[2]) & locals[39] ^
                (locals[50] ^ locals[74]) & locals[2] ^ ~(~locals[2] & locals[44]) & locals[50] ^ locals[8];
locals[49] = ~(locals[6] & locals[31]) ^ locals[44];
locals[92] = locals[6] & locals[15] & locals[35];
locals[14] = ~(locals[1] & locals[44]);
locals[48] = locals[14] ^ locals[50];
locals[65] = ~locals[92];
locals[4] = (~((~((~((locals[6] ^ locals[35]) & locals[31]) ^ ~locals[35] & locals[44] ^ locals[35]) & locals[15]) ^
                    locals[49] & locals[35] ^ locals[44] ^ locals[31]) & locals[50]) ^ (locals[92] ^ locals[44]) & locals[31] ^ locals[44]) &
               locals[11] ^ (locals[14] & locals[15] & locals[35] ^ locals[50] & locals[44]) & locals[31] ^ locals[44];
locals[92] = ~((~((~((locals[15] ^ locals[35]) & locals[44]) ^ locals[15] ^ locals[35]) & locals[31]) ^ locals[44]) & locals[11]) ^
                 locals[65] & locals[31];
locals[14] = ~locals[31] & locals[44];
locals[32] = ~(locals[13] & locals[37]);
locals[108] = ~(locals[6] & locals[37] & locals[91]) ^ locals[44];
locals[75] = ~locals[14] & locals[37];
locals[46] = (~((~((locals[32] ^ locals[1] & locals[44] ^ locals[50]) & locals[91]) ^ locals[48] & locals[37] ^ locals[50] ^ locals[44]) &
                    locals[31]) ^ locals[108] & locals[50] ^ locals[37] ^ locals[91]) & locals[33] ^
                 (~locals[75] & locals[91] ^ locals[14] ^ locals[37]) & locals[50] ^ locals[37] ^ locals[91];
locals[47] = ~locals[79];
locals[51] = ~((~((~((~((locals[47] ^ locals[50]) & locals[44]) ^ locals[79] & locals[1] ^ locals[50]) & locals[68]) ^
                       ~(locals[47] & locals[50]) & locals[44] ^ locals[50]) & locals[31]) ^
                    ((~(locals[47] & locals[44]) ^ locals[79]) & locals[68] ^ locals[44]) & locals[50] ^ locals[79]) & locals[10]) ^
                 (~(~locals[68] & locals[79] & locals[50] & locals[31]) ^ locals[79] ^ locals[50]) & locals[44] ^ locals[79] ^ locals[50];
locals[32] = (~((locals[6] & locals[37] ^ locals[44]) & locals[91]) ^ ~locals[37] & locals[44]) & locals[50] ^
                 (~((locals[32] ^ locals[50] ^ locals[44]) & locals[91]) ^ locals[13] & locals[37] ^ locals[50] ^ locals[44]) & locals[31] ^
                 (locals[37] ^ locals[91]) & locals[33] ^ locals[37] ^ locals[91];
locals[47] = ~(locals[68] & locals[13]) ^ locals[50] ^ locals[44];
locals[63] = (locals[10] ^ locals[79]) & locals[44];
locals[48] = locals[48] & locals[31];
locals[64] = locals[6] & locals[66];
dst[0] = ~(((~(locals[6] & locals[50]) & locals[79] ^ locals[47] & locals[31] ^ locals[50]) & locals[10] ^
                    (locals[79] ^ locals[50]) & locals[44] ^ locals[79] & locals[47] & locals[31] ^ locals[51]) &
                   (~(((locals[10] ^ locals[79] ^ locals[63]) & locals[68] ^ locals[10] ^ locals[79] ^ locals[63]) & locals[50]) ^
                    ~(locals[79] & locals[13] & locals[31]) & locals[10] ^ locals[44])) ^ (~locals[22] ^ locals[24]) & locals[30] ^ locals[22] ^
                 locals[51];
locals[47] = locals[48] ^ locals[6] & locals[50];
dst[1] = (~(((~(((locals[50] ^ locals[34]) & locals[44] ^ locals[1] & locals[34]) & locals[66]) ^
                      ~(locals[50] & locals[34]) & locals[44] ^ locals[50]) & locals[31] ^ (locals[64] & locals[34] ^ locals[44]) & locals[50]
                                                                     ^ locals[66]) & locals[12]) ^
                  (locals[47] & locals[34] ^ locals[44]) & locals[66] ^ locals[48] ^ locals[7] ^ locals[50]) &
                 (~((~(locals[13] & locals[34]) ^ locals[50] ^ locals[44]) & (locals[66] ^ locals[12]) & locals[31]) ^
                  ((~locals[64] ^ locals[44]) & locals[12] ^ locals[64] ^ locals[44]) & locals[50] ^ locals[66]) ^
                 (~locals[52] ^ locals[20]) & locals[3] ^ locals[7] ^ locals[95];
dst[2] = (((~(locals[13] & locals[39]) ^ locals[50] ^ locals[44]) & locals[31] ^ (~(locals[6] & locals[39]) ^ locals[44]) & locals[50]
                                                                   ^ locals[2] ^ locals[39]) & locals[74] ^ ~locals[39] & locals[2] ^
                  locals[8]) &
               ((((locals[2] ^ locals[39]) & locals[44] ^ locals[2] ^ locals[39]) & locals[50] ^
                 ~((locals[2] ^ locals[39]) & locals[13] & locals[31])) & locals[74] ^ locals[39]) ^ (~locals[19] ^ locals[36]) & locals[38]
                                                                           ^ ~locals[36] & locals[19] ^ locals[8];
dst[3] = ~((((((locals[50] ^ locals[35]) & locals[44] ^ locals[1] & locals[35]) & locals[15] ^ ~(locals[50] & locals[35]) & locals[44]
                                                                             ^ locals[50]) & locals[31] ^
                     (locals[65] ^ locals[44]) & locals[50] ^ locals[44]) & locals[11] ^
                    locals[47] & locals[15] & locals[35] ^ locals[49] & locals[50] ^ locals[44] ^ locals[31]) & (locals[92] ^ locals[4])) ^
                 ~locals[92] & locals[4] ^ locals[92] ^ locals[67] ^ locals[90];
dst[4] = (((~((~((locals[6] ^ locals[31]) & locals[37]) ^ locals[14]) & locals[91]) ^ locals[75] ^ locals[44] ^ locals[31]) &
                         locals[50] ^ locals[108] & locals[31] ^ locals[37] ^ locals[91]) & locals[33] ^
                  (~((locals[75] ^ locals[44] ^ locals[31]) & locals[91]) ^ (locals[44] ^ locals[31]) & locals[37] ^ locals[14]) & locals[50]
                  ^ ((locals[37] ^ locals[91]) & locals[44] ^ locals[37] ^ locals[91]) & locals[31]) & (~locals[32] ^ locals[46]) ^
                 (~locals[17] ^ locals[9]) & locals[5] ^ ~locals[46] & locals[32] ^ ~locals[9] & locals[17];
  }
}
