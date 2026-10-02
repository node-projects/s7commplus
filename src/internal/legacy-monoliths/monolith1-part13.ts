// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
export class Monolith1Part13 {
  static execute(src: Uint32Array, dst: Uint32Array, locals: Uint32Array): void {
dst[10] = (((locals[89] ^ 0x74602f0c) & 0xf6f8af3d ^ locals[8]) & locals[3] ^
                   (locals[33] & 0x6d0750ca ^ locals[7] ^ 0xb29263b6) & locals[84] ^
                   (locals[85] & 0xf6f8af3d ^ 0xabf51c70) & locals[33] ^ 0xd67f2e7) & locals[63] ^
                  ((locals[51] & 0xf6f8af3d ^ locals[8] ^ 0xabf51c70) & locals[85] ^ (locals[8] ^ 0x296d9c41) & locals[51] ^
                   0xd7fe51da) & locals[3] ^ (locals[7] ^ 0xb29263b6) & locals[6] & locals[84] ^
                  (locals[33] & 0x74602f0c ^ 0xd67f2e7) & locals[85] ^ locals[33] & 0xd7fe51da ^ 0xce03ee6;
locals[7] = locals[3] & 0x7f737edd ^ locals[85] & 0xfdffffe6;
locals[8] = locals[33] & 0x7f737edd;
dst[0xb] = (((locals[89] ^ 0x879ed13b) & 0xfdffffe6 ^ locals[8]) & locals[3] ^
                    (locals[33] & 0x828c813b ^ locals[7] ^ 0x8f60dd48) & locals[84] ^
                    (locals[85] & 0xfdffffe6 ^ 0x88728d51) & locals[33] ^ 0xc26ec1f9) & locals[63] ^
                   ((locals[51] & 0xfdffffe6 ^ locals[8] ^ 0x88728d51) & locals[85] ^ (locals[8] ^ 0xf013a395) & locals[51] ^
                    0x3d8f3e2f) & locals[3] ^ (locals[7] ^ 0x8f60dd48) & locals[6] & locals[84] ^
                   (locals[33] & 0x859ed122 ^ 0xc26ec1f9) & locals[85] ^ locals[33] & 0x3d8f3e2f ^ 0x287856f8;
dst[0xc] = (((locals[55] ^ 0x2316a9c0) & 0xbbfeadf4 ^ locals[30] & 0xfeedf73f) & locals[27] ^
                    ((locals[2] ^ 0xdce9563f) & 0xbbfeadf4 ^ locals[30] & 0x45135acb) & locals[28] ^
                    (locals[69] & 0xbbfeadf4 ^ 0xe200a8ef) & locals[30] ^ 0xe4ff77ff) & locals[29] ^
                   ((locals[55] & 0xbbfeadf4 ^ 0x3ffbf610) & locals[27] ^ locals[55] & 0x1ced5fd0 ^ 0xa304e92c) &
                   locals[28] ^ (locals[28] & 0x45135acb ^ locals[27] & 0xfeedf73f ^ 0x59fe051b) & locals[30] & locals[69] ^
                   (locals[55] & 0xa713f224 ^ 0x780068c3) & locals[27] ^ 0x479be33e;
dst[0xd] = (((locals[2] ^ 0xff4effc0) & 0x67b7d3ff ^ locals[30] & 0x98682c1f) & locals[28] ^
                    ((locals[55] ^ 0xb1003f) & 0x67b7d3ff ^ locals[30] & 0xffdfffe0) & locals[27] ^
                    (locals[69] & 0x67b7d3ff ^ 0x9cf71bdb) & locals[30] ^ 0xf9ef6c3c) & locals[29] ^
                   ((locals[55] & 0x67b7d3ff ^ 0x6399e404) & locals[27] ^ locals[55] & 0x6328e43b ^ 0x1c9f17e3) &
                   locals[28] ^ (locals[28] & 0x98682c1f ^ locals[27] & 0xffdfffe0 ^ 0xfb40c824) & locals[30] & locals[69] ^
                   (locals[55] & 0x49f37c4 ^ 0x86e99fdb) & locals[27] ^ 0x91170f19;
dst[0xe] = (((locals[2] ^ 0x11280b) & 0xfdfdff6f ^ locals[30] & 0xbe8e91b0) & locals[28] ^
                    ((locals[55] ^ 0xffeed7f4) & 0xfdfdff6f ^ locals[30] & 0x43736edf) & locals[27] ^
                    (locals[69] & 0xfdfdff6f ^ 0xc36c4cab) & locals[30] ^ 0x5b4a8a93) & locals[29] ^
                   ((locals[55] & 0xfdfdff6f ^ 0x7df3f510) & locals[27] ^ locals[55] & 0x801f2274 ^ 0xe7e65fff) &
                   locals[28] ^ (locals[28] & 0xbe8e91b0 ^ locals[27] & 0x43736edf ^ 0x3e91b3c4) & locals[30] & locals[69] ^
                   (locals[55] & 0x7de2dd1b ^ 0xc15f207c) & locals[27] ^ 0x5130f710;
locals[3] = (~locals[70] ^ locals[36]) & locals[34];
locals[6] = (locals[56] ^ 0x4c054955) & 0xff7fdb7f;
locals[2] = locals[36] ^ locals[56];
locals[8] = locals[56] & 0x7460dc44;
locals[69] = ~locals[36];
dst[0xf] = ((locals[70] & 0x5d9d7fdd ^ locals[6]) & locals[36] ^ (locals[2] & 0xff7fdb7f ^ 0xc71a4e6e) & locals[13] ^
                    locals[3] & 0x5d9d7fdd ^ locals[8] ^ 0xabe7f963) & locals[16] ^
                   ((locals[70] & 0xa2e2a4a2 ^ locals[6]) & locals[36] ^ locals[3] & 0xa2e2a4a2 ^ locals[8] ^ 0x1b7d1799) &
                   locals[13] ^ ((locals[36] & 0xff7fdb7f ^ 0x7460dc44) & locals[70] ^ locals[69] & 0x7460dc44) & locals[34] ^
                   (locals[56] & 0xff7fdb7f ^ locals[70] & 0x8b1f073b ^ 0xfc9fa7af) & locals[36] ^ locals[8] ^ 0x39e9fdd8;
locals[6] = (locals[56] ^ 0x2f2a42a) & 0xdaf2beaf;
locals[8] = locals[56] & 0x9cf10469;
dst[0x10] = ((locals[70] & 0xa7ffe5ff ^ locals[6]) & locals[36] ^ (locals[2] & 0xdaf2beaf ^ 0x44f11eec) & locals[13] ^
                     locals[3] & 0xa7ffe5ff ^ locals[8] ^ 0xde99de99) & locals[16] ^
                    ((locals[70] & 0x7d0d5b50 ^ locals[6]) & locals[36] ^ locals[3] & 0x7d0d5b50 ^ locals[8] ^ 0xb306abc7) &
                    locals[13] ^ ((locals[36] & 0xdaf2beaf ^ 0x9cf10469) & locals[70] ^ locals[69] & 0x9cf10469) & locals[34]
                    ^ (locals[70] & 0x4603bac6 ^ locals[56] & 0xdaf2beaf ^ 0x6f6dd174) & locals[36] ^ locals[8] ^
                    0xdfad666d;
locals[6] = locals[56] & 0x30fa3d6;
dst[0x11] = (((locals[70] ^ 0xb10812c8) & 0xffffffb7 ^ locals[56] & 0xf7eff7d8) & locals[36] ^
                     (locals[2] & 0xf7eff7d8 ^ 0x45e8468e) & locals[13] ^ locals[3] & 0xffffffb7 ^ locals[6] ^ 0x601e8f4c)
                    & locals[16] ^
                    (((locals[56] ^ 0xb9181aa7) & 0xf7eff7d8 ^ locals[70] & 0x810086f) & locals[36] ^
                     locals[3] & 0x810086f ^ locals[6] ^ 0xfee7f53b) & locals[13] ^
                    ((locals[36] & 0xf7eff7d8 ^ 0x30fa3d6) & locals[70] ^ locals[69] & 0x30fa3d6) & locals[34] ^
                    (locals[70] & 0xf4e0540e ^ locals[56] & 0xf7eff7d8 ^ 0x2ff168f7) & locals[36] ^ locals[6] ^ 0xed90a085;
  }
}
