// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
import { NinePart1 } from './nine-part1.js';
import { NinePart2 } from './nine-part2.js';
import { NinePart3 } from './nine-part3.js';
import { NinePart4 } from './nine-part4.js';
import { NinePart5 } from './nine-part5.js';
import { NinePart6 } from './nine-part6.js';
import { NinePart7 } from './nine-part7.js';
import { NinePart8 } from './nine-part8.js';
import { NinePart9 } from './nine-part9.js';
import { NinePart10 } from './nine-part10.js';
import { NinePart11 } from './nine-part11.js';
import { TenPart1 } from './ten-part1.js';
import { TenPart2 } from './ten-part2.js';
import { TenPart3 } from './ten-part3.js';
import { Monolith1Part1 } from './monolith1-part1.js';
import { Monolith1Part2 } from './monolith1-part2.js';
import { Monolith1Part3 } from './monolith1-part3.js';
import { Monolith1Part4 } from './monolith1-part4.js';
import { Monolith1Part5 } from './monolith1-part5.js';
import { Monolith1Part6 } from './monolith1-part6.js';
import { Monolith1Part7 } from './monolith1-part7.js';
import { Monolith1Part8 } from './monolith1-part8.js';
import { Monolith1Part9 } from './monolith1-part9.js';
import { Monolith1Part10 } from './monolith1-part10.js';
import { Monolith1Part11 } from './monolith1-part11.js';
import { Monolith1Part12 } from './monolith1-part12.js';
import { Monolith1Part13 } from './monolith1-part13.js';
import { Monolith2Part1 } from './monolith2-part1.js';
import { Monolith2Part2 } from './monolith2-part2.js';
import { Monolith2Part3 } from './monolith2-part3.js';
import { Monolith2Part4 } from './monolith2-part4.js';
import { Monolith2Part5 } from './monolith2-part5.js';
import { Monolith2Part6 } from './monolith2-part6.js';
import { Monolith2Part7 } from './monolith2-part7.js';
import { Monolith2Part8 } from './monolith2-part8.js';
import { Monolith2Part9 } from './monolith2-part9.js';
import { Monolith2Part10 } from './monolith2-part10.js';
import { Monolith2Part11 } from './monolith2-part11.js';
import { Monolith2Part12 } from './monolith2-part12.js';
import { Monolith3Part1 } from './monolith3-part1.js';
import { Monolith3Part2 } from './monolith3-part2.js';
import { Monolith3Part3 } from './monolith3-part3.js';
import { Monolith3Part4 } from './monolith3-part4.js';
import { Monolith3Part5 } from './monolith3-part5.js';
import { Monolith3Part6 } from './monolith3-part6.js';
import { Monolith3Part7 } from './monolith3-part7.js';
import { Monolith4Part1 } from './monolith4-part1.js';
import { Monolith4Part2 } from './monolith4-part2.js';
import { Monolith4Part3 } from './monolith4-part3.js';
import { Monolith4Part4 } from './monolith4-part4.js';
import { Monolith4Part5 } from './monolith4-part5.js';
import { Monolith4Part6 } from './monolith4-part6.js';
import { Monolith4Part7 } from './monolith4-part7.js';
import { Monolith4Part8 } from './monolith4-part8.js';
import { Monolith4Part9 } from './monolith4-part9.js';
import { Monolith4Part10 } from './monolith4-part10.js';
import { Monolith4Part11 } from './monolith4-part11.js';
import { Monolith4Part12 } from './monolith4-part12.js';
import { Monolith4Part13 } from './monolith4-part13.js';
import { Monolith4Part14 } from './monolith4-part14.js';
import { Monolith4Part15 } from './monolith4-part15.js';
import { Monolith4Part16 } from './monolith4-part16.js';
import { Monolith4Part17 } from './monolith4-part17.js';
import { Monolith4Part18 } from './monolith4-part18.js';
import { Monolith5Part1 } from './monolith5-part1.js';
import { Monolith5Part2 } from './monolith5-part2.js';
import { Monolith5Part3 } from './monolith5-part3.js';
import { Monolith5Part4 } from './monolith5-part4.js';
import { Monolith5Part5 } from './monolith5-part5.js';
import { Monolith5Part6 } from './monolith5-part6.js';
import { Monolith5Part7 } from './monolith5-part7.js';
import { Monolith5Part8 } from './monolith5-part8.js';
import { Monolith6Part1 } from './monolith6-part1.js';
import { Monolith6Part2 } from './monolith6-part2.js';
import { Monolith6Part3 } from './monolith6-part3.js';
import { Monolith6Part4 } from './monolith6-part4.js';
import { Monolith6Part5 } from './monolith6-part5.js';
import { Monolith6Part6 } from './monolith6-part6.js';
import { Monolith6Part7 } from './monolith6-part7.js';
import { Monolith6Part8 } from './monolith6-part8.js';
import { Monolith7Part1 } from './monolith7-part1.js';
import { Monolith7Part2 } from './monolith7-part2.js';
import { Monolith7Part3 } from './monolith7-part3.js';
import { Monolith7Part4 } from './monolith7-part4.js';
import { Monolith7Part5 } from './monolith7-part5.js';
import { Monolith7Part6 } from './monolith7-part6.js';
import { Monolith7Part7 } from './monolith7-part7.js';
import { Monolith8Part1 } from './monolith8-part1.js';
import { Monolith8Part2 } from './monolith8-part2.js';
import { Monolith8Part3 } from './monolith8-part3.js';
import { Monolith8Part4 } from './monolith8-part4.js';
import { Monolith8Part5 } from './monolith8-part5.js';
import { Monolith8Part6 } from './monolith8-part6.js';
import { Monolith8Part7 } from './monolith8-part7.js';
import { Monolith8Part8 } from './monolith8-part8.js';
import { Monolith8Part9 } from './monolith8-part9.js';
import { Monolith8Part10 } from './monolith8-part10.js';
import { Monolith8Part11 } from './monolith8-part11.js';
import { Monolith8Part12 } from './monolith8-part12.js';
import { Monolith11Part1 } from './monolith11-part1.js';
import { Monolith11Part2 } from './monolith11-part2.js';
import { Monolith11Part3 } from './monolith11-part3.js';
import { Monolith11Part4 } from './monolith11-part4.js';
export class Monolith9 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 788 || destination.length < 24) throw new RangeError('Monolith9 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 197 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(6), locals = new Uint32Array(831);
    NinePart1.execute(src, dst, locals);
    NinePart2.execute(src, dst, locals);
    NinePart3.execute(src, dst, locals);
    NinePart4.execute(src, dst, locals);
    NinePart5.execute(src, dst, locals);
    NinePart6.execute(src, dst, locals);
    NinePart7.execute(src, dst, locals);
    NinePart8.execute(src, dst, locals);
    NinePart9.execute(src, dst, locals);
    NinePart10.execute(src, dst, locals);
    NinePart11.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
}
export class Monolith10 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 72 || destination.length < 768) throw new RangeError('Monolith10 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 18 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(192), locals = new Uint32Array(301);
    TenPart1.execute(src, dst, locals);
    TenPart2.execute(src, dst, locals);
    TenPart3.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
}
export class Monolith1 {
  static execute(destination: Uint8Array, source: Uint8Array): number {
    if (source.length < 72 || destination.length < 72) throw new RangeError('Monolith1 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 18 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(18), locals = new Uint32Array(117);
    Monolith1Part1.execute(src, dst, locals);
    Monolith1Part2.execute(src, dst, locals);
    Monolith1Part3.execute(src, dst, locals);
    Monolith1Part4.execute(src, dst, locals);
    Monolith1Part5.execute(src, dst, locals);
    Monolith1Part6.execute(src, dst, locals);
    Monolith1Part7.execute(src, dst, locals);
    Monolith1Part8.execute(src, dst, locals);
    Monolith1Part9.execute(src, dst, locals);
    Monolith1Part10.execute(src, dst, locals);
    Monolith1Part11.execute(src, dst, locals);
    Monolith1Part12.execute(src, dst, locals);
    Monolith1Part13.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
    return locals[99];
  }
  static loop(destination: Uint8Array, source: Uint8Array): void {
    let execResult = this.execute(destination, source);
    while (execResult === 0) {
      source.set(destination.subarray(0, 72));
      execResult = this.execute(destination, source);
    }
  }
}
export class Monolith2 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 72 || destination.length < 20) throw new RangeError('Monolith2 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 18 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(5), locals = new Uint32Array(109);
    Monolith2Part1.execute(src, dst, locals);
    Monolith2Part2.execute(src, dst, locals);
    Monolith2Part3.execute(src, dst, locals);
    Monolith2Part4.execute(src, dst, locals);
    Monolith2Part5.execute(src, dst, locals);
    Monolith2Part6.execute(src, dst, locals);
    Monolith2Part7.execute(src, dst, locals);
    Monolith2Part8.execute(src, dst, locals);
    Monolith2Part9.execute(src, dst, locals);
    Monolith2Part10.execute(src, dst, locals);
    Monolith2Part11.execute(src, dst, locals);
    Monolith2Part12.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
}
export class Monolith3 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 168 || destination.length < 144) throw new RangeError('Monolith3 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 42 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(36), locals = new Uint32Array(93);
    Monolith3Part1.execute(src, dst, locals);
    Monolith3Part2.execute(src, dst, locals);
    Monolith3Part3.execute(src, dst, locals);
    Monolith3Part4.execute(src, dst, locals);
    Monolith3Part5.execute(src, dst, locals);
    Monolith3Part6.execute(src, dst, locals);
    Monolith3Part7.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
  static withCopy(destination1: Uint8Array, destination2: Uint8Array, source1: Uint8Array, source2: Uint8Array, source3: Uint8Array): void {
    if (source1.length < 72) throw new RangeError('Source buffer too short');
    if (source2.length < 72) throw new RangeError('Source buffer too short');
    if (source3.length < 24) throw new RangeError('Source buffer too short');
    if (destination1.length < 72) throw new RangeError('Destination buffer too short');
    if (destination2.length < 72) throw new RangeError('Destination buffer too short');
    const monolithSrc = Buffer.alloc(168), monolithDst = Buffer.alloc(144);
    monolithSrc.set(source1.subarray(0, 72), 0);
    monolithSrc.set(source2.subarray(0, 72), 72);
    monolithSrc.set(source3.subarray(0, 24), 144);
    this.execute(monolithDst, monolithSrc);
    destination1.set(monolithDst.subarray(0, 72));
    destination2.set(monolithDst.subarray(72, 144));
  }
}
export class Monolith4 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 144 || destination.length < 72) throw new RangeError('Monolith4 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 36 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(18), locals = new Uint32Array(189);
    Monolith4Part1.execute(src, dst, locals);
    Monolith4Part2.execute(src, dst, locals);
    Monolith4Part3.execute(src, dst, locals);
    Monolith4Part4.execute(src, dst, locals);
    Monolith4Part5.execute(src, dst, locals);
    Monolith4Part6.execute(src, dst, locals);
    Monolith4Part7.execute(src, dst, locals);
    Monolith4Part8.execute(src, dst, locals);
    Monolith4Part9.execute(src, dst, locals);
    Monolith4Part10.execute(src, dst, locals);
    Monolith4Part11.execute(src, dst, locals);
    Monolith4Part12.execute(src, dst, locals);
    Monolith4Part13.execute(src, dst, locals);
    Monolith4Part14.execute(src, dst, locals);
    Monolith4Part15.execute(src, dst, locals);
    Monolith4Part16.execute(src, dst, locals);
    Monolith4Part17.execute(src, dst, locals);
    Monolith4Part18.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
  static withCopy(destination1: Uint8Array, source1: Uint8Array, source2: Uint8Array): void {
    if (source1.length < 72) throw new RangeError('Source buffer too short');
    if (source2.length < 72) throw new RangeError('Source buffer too short');
    if (destination1.length < 72) throw new RangeError('Destination buffer too short');
    const monolithSrc = Buffer.alloc(144), monolithDst = Buffer.alloc(72);
    monolithSrc.set(source1.subarray(0, 72), 0);
    monolithSrc.set(source2.subarray(0, 72), 72);
    this.execute(monolithDst, monolithSrc);
    destination1.set(monolithDst.subarray(0, 72));
  }
}
export class Monolith5 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 216 || destination.length < 48) throw new RangeError('Monolith5 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 54 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(12), locals = new Uint32Array(129);
    Monolith5Part1.execute(src, dst, locals);
    Monolith5Part2.execute(src, dst, locals);
    Monolith5Part3.execute(src, dst, locals);
    Monolith5Part4.execute(src, dst, locals);
    Monolith5Part5.execute(src, dst, locals);
    Monolith5Part6.execute(src, dst, locals);
    Monolith5Part7.execute(src, dst, locals);
    Monolith5Part8.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
  static withCopy(destination1: Uint8Array, destination2: Uint8Array, source1: Uint8Array, source2: Uint8Array, source3: Uint8Array): void {
    if (source1.length < 72) throw new RangeError('Source buffer too short');
    if (source2.length < 72) throw new RangeError('Source buffer too short');
    if (source3.length < 72) throw new RangeError('Source buffer too short');
    if (destination1.length < 24) throw new RangeError('Destination buffer too short');
    if (destination2.length < 24) throw new RangeError('Destination buffer too short');
    const monolithSrc = Buffer.alloc(216), monolithDst = Buffer.alloc(48);
    monolithSrc.set(source1.subarray(0, 72), 0);
    monolithSrc.set(source2.subarray(0, 72), 72);
    monolithSrc.set(source3.subarray(0, 72), 144);
    this.execute(monolithDst, monolithSrc);
    destination1.set(monolithDst.subarray(0, 24));
    destination2.set(monolithDst.subarray(24, 48));
  }
}
export class Monolith6 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 216 || destination.length < 144) throw new RangeError('Monolith6 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 54 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(36), locals = new Uint32Array(131);
    Monolith6Part1.execute(src, dst, locals);
    Monolith6Part2.execute(src, dst, locals);
    Monolith6Part3.execute(src, dst, locals);
    Monolith6Part4.execute(src, dst, locals);
    Monolith6Part5.execute(src, dst, locals);
    Monolith6Part6.execute(src, dst, locals);
    Monolith6Part7.execute(src, dst, locals);
    Monolith6Part8.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
  static withCopy(destination1: Uint8Array, destination2: Uint8Array, source1: Uint8Array, source2: Uint8Array, source3: Uint8Array): void {
    if (source1.length < 72) throw new RangeError('Source buffer too short');
    if (source2.length < 72) throw new RangeError('Source buffer too short');
    if (source3.length < 72) throw new RangeError('Source buffer too short');
    if (destination1.length < 72) throw new RangeError('Destination buffer too short');
    if (destination2.length < 72) throw new RangeError('Destination buffer too short');
    const monolithSrc = Buffer.alloc(216), monolithDst = Buffer.alloc(144);
    monolithSrc.set(source1.subarray(0, 72), 0);
    monolithSrc.set(source2.subarray(0, 72), 72);
    monolithSrc.set(source3.subarray(0, 72), 144);
    this.execute(monolithDst, monolithSrc);
    destination1.set(monolithDst.subarray(0, 72));
    destination2.set(monolithDst.subarray(72, 144));
  }
}
export class Monolith7 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 96 || destination.length < 144) throw new RangeError('Monolith7 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 24 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(36), locals = new Uint32Array(106);
    Monolith7Part1.execute(src, dst, locals);
    Monolith7Part2.execute(src, dst, locals);
    Monolith7Part3.execute(src, dst, locals);
    Monolith7Part4.execute(src, dst, locals);
    Monolith7Part5.execute(src, dst, locals);
    Monolith7Part6.execute(src, dst, locals);
    Monolith7Part7.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
  static withCopy(destination1: Uint8Array, destination2: Uint8Array, source1: Uint8Array, source2: Uint8Array): void {
    if (source1.length < 24) throw new RangeError('Source buffer too short');
    if (source2.length < 72) throw new RangeError('Source buffer too short');
    if (destination1.length < 72) throw new RangeError('Destination buffer too short');
    if (destination2.length < 72) throw new RangeError('Destination buffer too short');
    const monolithSrc = Buffer.alloc(96), monolithDst = Buffer.alloc(144);
    monolithSrc.set(source1.subarray(0, 24), 0);
    monolithSrc.set(source2.subarray(0, 72), 24);
    this.execute(monolithDst, monolithSrc);
    destination1.set(monolithDst.subarray(0, 72));
    destination2.set(monolithDst.subarray(72, 144));
  }
}
export class Monolith8 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 72 || destination.length < 60) throw new RangeError('Monolith8 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 18 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(15), locals = new Uint32Array(106);
    Monolith8Part1.execute(src, dst, locals);
    Monolith8Part2.execute(src, dst, locals);
    Monolith8Part3.execute(src, dst, locals);
    Monolith8Part4.execute(src, dst, locals);
    Monolith8Part5.execute(src, dst, locals);
    Monolith8Part6.execute(src, dst, locals);
    Monolith8Part7.execute(src, dst, locals);
    Monolith8Part8.execute(src, dst, locals);
    Monolith8Part9.execute(src, dst, locals);
    Monolith8Part10.execute(src, dst, locals);
    Monolith8Part11.execute(src, dst, locals);
    Monolith8Part12.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
}
export class Monolith11 {
  static execute(destination: Uint8Array, source: Uint8Array): void {
    if (source.length < 120 || destination.length < 20) throw new RangeError('Monolith11 buffer too short');
    const sourceView = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const src = Uint32Array.from({ length: 30 }, (_, i) => sourceView.getUint32(i * 4, true));
    const dst = new Uint32Array(5), locals = new Uint32Array(109);
    Monolith11Part1.execute(src, dst, locals);
    Monolith11Part2.execute(src, dst, locals);
    Monolith11Part3.execute(src, dst, locals);
    Monolith11Part4.execute(src, dst, locals);
    const output = new DataView(destination.buffer, destination.byteOffset, destination.byteLength);
    for (let i = 0; i < dst.length; i++) output.setUint32(i * 4, dst[i], true);
  }
}
