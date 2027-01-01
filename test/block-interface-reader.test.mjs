import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusBlockInterfaceReader as Reader } from '../dist/internal/block-interface-reader.js';
import { parseXml } from '../dist/internal/xml-tree.js';
import { PlcStructureXmlParser } from '../dist/internal/plc-structure-xml-parser.js';
import { S7CommPlusArrayDimension as Dimension } from '../dist/browse-options.js';
import { VarInfo } from '../dist/client-api/browser.js';

test('one-level DB interface browsing matches the C# XML reader for structures, arrays and failures', async () => {
  const file = process.env.S7COMMPLUS_BLOCK_INTERFACE_VECTORS ?? new URL('./parity-vectors.json', import.meta.url);
  const vectors = JSON.parse(readFileSync(file)).filter(v => v.kind === 'blockInterfaceReader');
  assert.equal(vectors.length, 13);
  for (const { input, xml, dbName, rid, segments, expected } of vectors) {
    const result = Reader.browseInDbAsync(parseXml(xml), dbName, rid, segments, null, null);
    if (expected.error) {
      await assert.rejects(result, { name: 'InvalidOperationException', message: expected.error }, input);
    } else {
      const nodes = expected.map(node => Object.fromEntries(Object.entries(node).map(([k, v]) => [k[0].toLowerCase() + k.slice(1), v])));
      assert.deepEqual((await result).map(node => ({ ...node })), nodes, input);
    }
  }
});

test('symbolic bounds are cached by quoted path and only unresolved arrays call the resolver', async () => {
  const root = parseXml(`<Interface><Part Kind="DBSource"><Payload><Root>
    <Member Name="samples" RID="02010001" Type="Array[1..max] of Bool"/>
    <Member Name="fixed" RID="02010001" Type="Array[0..1] of Bool"/>
  </Root></Payload></Part></Interface>`);
  const cache = new Map(), calls = [];
  const browse = (...segments) => Reader.browseInDbAsync(root, 'a.b', 5, ['"a.b"', ...segments], cache, async path => {
    calls.push(path);
    return { arrayDimensions: [new Dimension(1, 3)] };
  });
  assert.deepEqual((await browse()).map(node => node.arrayDimension), [3, 2]);
  assert.deepEqual((await browse('samples')).map(node => node.symbolPath), ['"a.b".samples[1]', '"a.b".samples[2]', '"a.b".samples[3]']);
  assert.deepEqual(calls, ['"a.b".samples']);
});

test('catalog fallback groups direct children and retains addresses and array metadata', () => {
  const entry = (name, data) => Object.assign(new VarInfo(), { name }, data);
  const nodes = Reader.buildVarInfoChildNodes('"plant.a".timer', [
    entry('plant.a.timer.flags.one'), entry('plant.a.timer.flags.two'), entry('plant.a.timer2.other'),
    entry('plant.a.timer.labels', { accessSequence: '8A0E0001.C', maxStringLength: 12, arrayElementCount: 6 }),
    entry('plant.a.timer.labels[0]')
  ]);
  assert.deepEqual(nodes.map(node => node.toString()), ['"plant.a".timer.flags', '"plant.a".timer.labels']);
  assert.equal(nodes[0].isStructure, true);
  assert.equal(nodes[1].stringLength, 12);
  assert.equal(nodes[1].arrayDimension, 6);
  assert.equal(nodes[1].accessSequence, '8A0E0001.C');
});

test('a shared XML document yields the same PLC structure and program marker', () => {
  const xml = '<Entity Id="Target"><GroupStructureV2><Unit Name="PLC"/></GroupStructureV2></Entity>';
  assert.deepEqual(PlcStructureXmlParser.createSnapshot(xml, parseXml(xml)), PlcStructureXmlParser.createSnapshot(xml));
});
