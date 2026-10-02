// Native port of HarpoS7 1.1.4; copyright 2024 bonk, MIT. See THIRD-PARTY-NOTICES.md.
import { Monolith3, Monolith4, Monolith5, Monolith6, Monolith7 } from './legacy-monoliths/index.js';
import { Transform7Data } from './legacy-monoliths/transform7-data.js';
import { BigIntAddition, BigIntOperations } from './legacy-bigint.js';
import { Transform12 } from './legacy-family0-transforms.js';
export class Transform7 {
  static readonly destinationSize = 72;
  static execute(destination: Uint8Array, prng1: Uint8Array, prng2: Uint8Array, source: Uint8Array): void {
    if (destination.length < 72 || prng1.length < 20 || prng2.length < 20 || source.length < 40) throw new RangeError('Seed transform buffer too short');

        const prng1Dwords = new DataView(prng1.buffer, prng1.byteOffset, prng1.byteLength);
        const prng2Dwords = new DataView(prng2.buffer, prng2.byteOffset, prng2.byteLength);
        const sourceDwords = new DataView(source.buffer, source.byteOffset, source.byteLength);
        
        
        const workBuffer = Buffer.alloc(2400);
        
        const workBufferDwords = new DataView(workBuffer.buffer, workBuffer.byteOffset, workBuffer.byteLength);
        
        workBuffer.set(prng1.subarray(0, 20), 48);
        workBufferDwords.setUint32(0xC * 4, workBufferDwords.getUint32(0xC * 4, true) | 4, true);
        
        workBuffer.set(source.subarray(0, 20));
        workBuffer.set(source.subarray(20, 40), 72);
        workBufferDwords.setUint32(0x12 * 4, workBufferDwords.getUint32(0x12 * 4, true) | 4, true);

        const data = Transform7Data.data;
        Monolith3.withCopy(
            workBuffer.subarray(0xA8),
            workBuffer.subarray(0x60),
            data, 
            data.subarray(0x48),
            workBuffer.subarray(0x30)
        );
        Monolith3.withCopy(
            workBuffer.subarray(0x2A0),
            workBuffer.subarray(0x210),
            data, 
            data.subarray(0x48),
            workBuffer.subarray(0x48)
        );
        Monolith3.withCopy(
            workBuffer.subarray(0x1C8),
            workBuffer.subarray(0xF0),
            workBuffer.subarray(0xA8), 
            workBuffer.subarray(0x60),
            workBuffer
        );
        Monolith3.withCopy(
            workBuffer.subarray(0x180),
            workBuffer.subarray(0x138),
            workBuffer.subarray(0x1C8), 
            workBuffer.subarray(0xF0),
            workBuffer.subarray(0x48)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x4E0), workBuffer.subarray(0x180), workBuffer.subarray(0x138));

        
        
        
        
        const ctx = Buffer.alloc(Transform12.contextSize);
        
        Monolith5.withCopy(
            ctx.subarray(0x450),
            workBuffer.subarray(0x18),
            workBuffer.subarray(0x4E0),
            workBuffer.subarray(0x180),
            workBuffer.subarray(0x138)
        );
        
        BigIntAddition.execute(
            ctx.subarray(0x450),
            ctx.subarray(0x450),
            workBuffer.subarray(0x18)
        );
        
        Monolith3.withCopy(
            workBuffer.subarray(0x498), 
            workBuffer.subarray(0x768),
            workBuffer.subarray(0x180), 
            workBuffer.subarray(0x138),
            workBuffer.subarray(0x30)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x648), data, data.subarray(0x48));
        Monolith6.withCopy(
            workBuffer.subarray(0x8D0),
            workBuffer.subarray(0x888),
            workBuffer.subarray(0x648),
            workBuffer.subarray(0xA8),
            workBuffer.subarray(0x60)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x570), workBuffer.subarray(0x498), workBuffer.subarray(0x768));
        Monolith6.withCopy(
            workBuffer.subarray(0x330),
            workBuffer.subarray(0x690),
            workBuffer.subarray(0x570),
            workBuffer.subarray(0x2A0),
            workBuffer.subarray(0x210)
        );
        
        
        
        Monolith4.withCopy(workBuffer.subarray(0x840), workBuffer.subarray(0xA8), workBuffer.subarray(0x60));
        Monolith6.withCopy(
            workBuffer.subarray(0x7F8),
            workBuffer.subarray(0x6D8),
            workBuffer.subarray(0x840),
            workBuffer.subarray(0x1C8),
            workBuffer.subarray(0xF0)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x5B8), workBuffer.subarray(0x7F8), workBuffer.subarray(0x6D8));
        Monolith6.withCopy(
            workBuffer.subarray(0x3C0),
            workBuffer.subarray(0x450),
            workBuffer.subarray(0x5B8),
            workBuffer.subarray(0x2A0),
            workBuffer.subarray(0x210)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x600), workBuffer.subarray(0x3C0), workBuffer.subarray(0x450));
        Monolith5.withCopy(
            ctx.subarray(0x690),
            workBuffer.subarray(0x18),
            workBuffer.subarray(0x600),
            workBuffer.subarray(0x3C0),
            workBuffer.subarray(0x450)
        );
        
        BigIntAddition.execute(
            ctx.subarray(0x690),
            ctx.subarray(0x690),
            workBuffer.subarray(0x18)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x378), workBuffer.subarray(0x330), workBuffer.subarray(0x690));
        Monolith6.withCopy(
            workBuffer.subarray(0x2E8),
            workBuffer.subarray(0x258),
            workBuffer.subarray(0x378),
            workBuffer.subarray(0x3C0),
            workBuffer.subarray(0x450)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x408), workBuffer.subarray(0x2E8), workBuffer.subarray(0x258));
        Monolith5.withCopy(
            ctx.subarray(0x480),
            workBuffer.subarray(0x18),
            workBuffer.subarray(0x408),
            workBuffer.subarray(0x2E8),
            workBuffer.subarray(0x258)
        );
        
        BigIntAddition.execute(
            ctx.subarray(0x480),
            ctx.subarray(0x480),
            workBuffer.subarray(0x18)
        );
        
        
        BigIntOperations.rotateRight30(workBuffer.subarray(0, 24));
        
        Monolith3.withCopy(
            workBuffer.subarray(0xA8),
            workBuffer.subarray(0x60),
            data, 
            data, 
            workBuffer
        );
        Monolith5.withCopy(
            ctx.subarray(0x8D0),
            workBuffer.subarray(0x18),
            data, 
            workBuffer.subarray(0xA8), 
            workBuffer.subarray(0x60)
        );
        
        BigIntAddition.execute(
            ctx.subarray(0x8D0),
            ctx.subarray(0x8D0),
            workBuffer.subarray(0x18)
        );

        for (let i = 0; i < 0xA0; ++i)
        {
            let prng2Index = ((0x9F - i) >>> 0x5);
            let transform12DataIndex = (prng2Dwords.getUint32(prng2Index * 4, true) >>> ((0xffffffff - i) & 0x1F)) & 1;
            transform12DataIndex += i * 2;
            
            Transform12.execute(
                ctx, 
                Transform7Data.indexes[transform12DataIndex], 
                Transform7Data.counts[transform12DataIndex]
            );
        }

        for (let i = 0xA0; i < 0xF9; ++i)
        {
            
            let transform12DataIndex = workBufferDwords.getUint32(((i - 0xA0 >>> 5) + 0xC) * 4, true);
            transform12DataIndex >>>= i & 0x1F;
            transform12DataIndex &= 1;
            transform12DataIndex += i * 2;
            
            Transform12.execute(
                ctx,
                Transform7Data.indexes[transform12DataIndex], 
                Transform7Data.counts[transform12DataIndex]
            );
        }
        
        BigIntOperations.prepareFinalize(ctx.subarray(0x918));
        BigIntOperations.prepareFinalize(ctx.subarray(0x6A8));
        BigIntOperations.prepareFinalize(ctx.subarray(0x5B8));
        BigIntOperations.prepareFinalize(ctx.subarray(0x288));
        
        Monolith7.withCopy(
            workBuffer.subarray(0x7B0),
            workBuffer.subarray(0x720), 
            ctx.subarray(0x288), 
            data.subarray(0x90)
        );
        Monolith4.withCopy(workBuffer.subarray(0x528), workBuffer.subarray(0x7B0), workBuffer.subarray(0x720));
        
        Monolith7.withCopy(
            workBuffer.subarray(0xA8),
            workBuffer.subarray(0x60), 
            ctx.subarray(0x288), 
            workBuffer.subarray(0x528)
        );
        Monolith4.withCopy(workBuffer.subarray(0x2A0), workBuffer.subarray(0xA8), workBuffer.subarray(0x60));
        
        Monolith7.withCopy(
            workBuffer.subarray(0x210),
            workBuffer.subarray(0x1C8), 
            ctx.subarray(0x5B8), 
            workBuffer.subarray(0x2A0)
        );
        Monolith4.withCopy(workBuffer.subarray(0xF0), workBuffer.subarray(0x210), workBuffer.subarray(0x1C8));
        
        Monolith7.withCopy(
            workBuffer.subarray(0x180),
            workBuffer.subarray(0x138), 
            ctx.subarray(0x918), 
            workBuffer.subarray(0xF0)
        );
        Monolith7.withCopy(
            workBuffer.subarray(0x4E0),
            workBuffer.subarray(0x498), 
            ctx.subarray(0x6A8), 
            workBuffer.subarray(0xF0)
        );
        
        Monolith4.withCopy(workBuffer.subarray(0x330), workBuffer.subarray(0x180), workBuffer.subarray(0x138));
        
        Monolith6.withCopy(
            workBuffer.subarray(0x2E8),
            workBuffer.subarray(0x258), 
            workBuffer.subarray(0x330), 
            workBuffer.subarray(0xA8),
            workBuffer.subarray(0x60)
        );
        Monolith6.withCopy(
            workBuffer.subarray(0x378),
            workBuffer.subarray(0x408), 
            workBuffer.subarray(0x528), 
            workBuffer.subarray(0x2E8),
            workBuffer.subarray(0x258)
        );
        
        Monolith4.withCopy(destination, workBuffer.subarray(0x378), workBuffer.subarray(0x408));
      }
}
