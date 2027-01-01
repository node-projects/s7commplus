import { readFileSync } from 'node:fs';

const kinds = new Set([
  'codePageTable', 'encodingAlias', 'dbcsEncodingTable', 'gb18030Table',
  'hzEncodingTable', 'hzPairTable', 'iso2022KrTable', 'iso2022KrPairTable',
  'iso2022JpTable', 'iso2022JpPairTable', 'isciiProfile', 'utf7EncodeTable', 'utf7Decoding',
]);
const vectors = JSON.parse(readFileSync(process.argv[2], 'utf8'));
process.stdout.write(JSON.stringify(vectors.filter(vector => kinds.has(vector.kind))));
