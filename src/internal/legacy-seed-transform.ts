// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT.
// See THIRD-PARTY-NOTICES.md.
import { randomFillSync } from 'node:crypto';
import { Transform7 } from './legacy-transform7.js';
import { Transform13 } from './legacy-family0-transforms.js';
import { Transform7Data } from './legacy-monoliths/transform7-data.js';
import { Monolith1, Monolith2, Monolith8, Monolith11 } from './legacy-monoliths/index.js';

export class SeedTransform {
  static readonly destinationSize = 60;
  static readonly publicKeyLength = 40;
  static readonly transform1Size = 60;
  static execute(destination: Uint8Array, publicKey: Uint8Array, transform1: Uint8Array,
    fillRandom: (buffer: Uint8Array) => void = randomFillSync): void {
    if (destination.length < 60 || publicKey.length < 40 || transform1.length < 60) throw new RangeError('Seed transform buffer too short');
    const prngBuffer1 = Buffer.alloc(20); fillRandom(prngBuffer1);
    const prngBuffer2 = Buffer.alloc(20), transform7Destination = Buffer.alloc(72), workBuffer = Buffer.alloc(20);
    let t7Loop = 0;
    while (t7Loop === 0) {
      fillRandom(prngBuffer2);
      Transform7.execute(transform7Destination, prngBuffer1, prngBuffer2, Transform7Data.data.subarray(0xd8));
      Monolith1.loop(transform7Destination, transform7Destination);
      Monolith2.execute(workBuffer, transform7Destination);
      t7Loop = 0;
      for (let i = 0; i < 5; i++) t7Loop |= workBuffer.readUInt32LE(i * 4);
    }
    destination.set(workBuffer, 20); destination.set(prngBuffer1, 40);
    Transform7.execute(transform7Destination, prngBuffer1, prngBuffer2, publicKey);
    Monolith1.loop(transform7Destination, transform7Destination);
    const monolith8Buffer = Buffer.alloc(92);
    Monolith8.execute(monolith8Buffer.subarray(20), transform7Destination);
    const monolith11Buffer = Buffer.alloc(120);
    Transform13.execute(monolith11Buffer.subarray(60), monolith8Buffer.subarray(20));
    monolith11Buffer.set(transform1.subarray(0, 60));
    Monolith11.execute(monolith8Buffer, monolith11Buffer);
    destination.set(monolith8Buffer.subarray(0, 20));
  }
}
