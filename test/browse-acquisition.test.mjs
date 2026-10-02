import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusProtocolSession } from '../dist/internal/s7commplus-protocol-session.js';
import { Writer, Ids } from '../dist/index.js';

test('browse, filtered datablock and type acquisition match actual C# packets, errors and results', async () => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_BROWSE_ACQUISITION_VECTORS
    ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browseAcquisition');
  assert.equal(vectors.length, 75);
  for (const v of vectors) {
    const session = new S7CommPlusProtocolSession({ readTimeout: 1000, disconnect() {} });
    session.setSessionIds(42, 43);
    const wire = session.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    const requests = [];
    wire.client.socket = { connected: true, setTimeouts() {}, close() { return 0; }, async send(bytes, size) {
      const packet = bytes.subarray(0, size), index = requests.length;
      requests.push(packet.subarray(11, -4).toString('hex'));
      assert.ok(index < v.replies.length, `${v.operation}/${v.mode}: unexpected request`);
      if (v.replies[index]) {
        const pdu = Buffer.from(v.replies[index], 'hex');
        // Use IsoTransport's packet decoder and the protocol receive channel.
        const framed = new Writer().u8(0x72).u8(2).u16(pdu.length - 1).bytes(pdu.subarray(1))
          .u8(0x72).u8(2).u16(0).build();
        wire.client.onDataReceived(framed, framed.length);
      }
      return v.sendResults[index];
    } };
    let result = null, output = null, fault = null;
    try {
      if (v.operation === 'liveSymbols') {
        output = [];
        for (const expected of v.output) {
          let tagResult = null, tagFault = null;
          try {
            const tag = await session.getPlcTagBySymbol(expected.symbol);
            if (tag) tagResult = { className: tag.constructor.name, name: tag.name, access: tag.address.getAccessString(), crc: tag.address.symbolCrc,
              elements: tag.aggregateElements.map(e => e.address.getAccessString()) };
          } catch (error) { tagFault = { type: error.name, message: error.message.replaceAll('\r\n', '\n') }; }
          output.push({ symbol: expected.symbol, tag: tagResult, fault: tagFault, requests: requests.length });
        }
      } else if (v.operation === 'datablocks') {
        const actual = await session.getListOfDatablocks(); result = actual.result;
        output = actual.dbInfoList.map(b => ({ ...b }));
      } else if (v.operation === 'typeInformation') {
        const actual = await session.getTypeInformation(Ids.ObjectOMSTypeInfoContainer); result = actual.result;
        output = actual.objList.map(o => ({ relationId: o.relationId, classId: o.classId, children: o.getObjects().map(c => c.relationId) }));
      } else {
        const actual = await session.browse(v.operation === 'browseExpanded'); result = actual.result;
        output = actual.varInfoList.map(v => ({ name: v.name, accessSequence: v.accessSequence, softdatatype: v.softdatatype,
          symbolCrc: v.symbolCrc, optAddress: v.optAddress, nonOptAddress: v.nonOptAddress, arrayElementCount: v.arrayElementCount,
          dimensions: v.arrayDimensions.map(d => ({ lowerBound: d.lowerBound, elementCount: d.elementCount })),
          containsIndexedArray: v.containsIndexedArray, hmiVisible: v.hmiVisible, hmiAccessible: v.hmiAccessible }));
      }
    } catch (error) { fault = { type: error.name, message: error.message.replaceAll('\r\n', '\n') }; }
    const label = `${v.operation}/${v.mode}`;
    assert.deepEqual(requests, v.requests, label);
    assert.deepEqual({ result, output, fault, lastError: session.lastError, sequence: session.sequenceNumber, integrity: session.integrityId },
      { result: v.result, output: v.output, fault: v.fault, lastError: v.lastError, sequence: v.sequence, integrity: v.integrity }, label);
    session.closeTransport();
  }
});
