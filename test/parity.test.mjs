import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, ItemAddress, Datatype, encodeValue, decodeValue, value } from '../dist/index.js';
import { header, readBody, writeBody } from '../dist/protocol.js';
import { Functioncode } from '../dist/constants.js';

// Missing vectors fail this suite; CI must run the C# oracle before npm test.
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
  .filter(vector => ['u32', 'i32', 'u64', 'i64', 'value', 'address', 'read', 'write'].includes(vector.kind));
test(`current C# serializer parity (${vectors.length} vectors)`, () => {
  for (const v of vectors) {
    const bytes = Buffer.from(v.hex, 'hex');
    let actual;
    if (/^[ui](32|64)$/.test(v.kind)) {
      const bits = Number(v.kind.slice(1)), signed = v.kind[0] === 'i', n = BigInt(v.input);
      actual = new Writer().vlq(n, bits, signed).build();
      assert.equal(new Reader(bytes).vlq(bits, signed), n, `decode ${v.kind} ${v.input}`);
    } else if (v.kind === 'value') {
      const r = new Reader(bytes);
      const decoded = v.blobElements === null ? decodeValue(r)
        : value(Datatype.Blob, v.blobElements.map(blob => ({ rootId: blob.rootId,
          data: Buffer.from(blob.dataHex, 'hex'), flags: blob.flags })), bytes[0]);
      if (v.blobElements === null) assert.equal(r.remaining, 0, v.input);
      actual = encodeValue(decoded).build();
    } else if (v.kind === 'address') actual = ItemAddress.parse(v.input).encode().build();
    else {
      const addresses = ['8A0E0001.1', '52.FF'].map(ItemAddress.parse);
      const fn = v.kind === 'read' ? Functioncode.GetMultiVariables : Functioncode.SetMultiVariables;
      const body = v.kind === 'read' ? readBody(addresses, 3) : writeBody(addresses, [value(Datatype.DInt, -42), value(Datatype.Bool, true)], 3);
      actual = header(fn, 7, 0x12345678).bytes(body).build();
    }
    assert.equal(actual.toString('hex'), v.hex, `${v.kind} ${v.input}`);
  }
});
