import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmTexts, S7CommPlusAlarmAssociatedValue, S7CommPlusAlarmAssociatedValues, ValueBlobSparseArray, BlobEntry } from '../dist/index.js';
import { Ids } from '../dist/constants.js';
test('alarm texts match C# multilingual blobs, language selection, UTF-8 decoding and substitution', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmTexts'); assert.equal(cases.length, 4);
  const entries = new Map();
  for (const language of [1033, 0xa09c, 1031]) for (let text = 1; text <= 12; text++)
    entries.set(((language << 16) | text) >>> 0, new BlobEntry(0, text === 3 ? Buffer.from([0xef, 0xbb, 0xbf, 0xff]) : Buffer.from(`${language}/${text} Grüße @1%04d@\\nend`)));
  const blob = new ValueBlobSparseArray(entries);
  for (const v of cases) {
    const all = S7CommPlusAlarmTexts.fromNotificationBlobAllLanguages(blob), selected = S7CommPlusAlarmTexts.fromNotificationBlob(blob, v.requested);
    assert.deepEqual([...all.keys()], v.keys); assert.equal(S7CommPlusAlarmTexts.firstOrEmpty(all).languageId, v.first);
    assert.equal(selected.toString().replaceAll('\r\n', '\n'), v.before);
    const values = new S7CommPlusAlarmAssociatedValues(); values.sd1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_INT); values.sd1.setInt(-17n);
    selected.applyAssociatedValues(values); assert.equal(selected.toString().replaceAll('\r\n', '\n'), v.after);
    assert.equal(selected.unknownValue1, v.UnknownValue1); assert.equal(selected.unknownValue2, v.UnknownValue2);
  }
});
test('alarm text fallback preserves references and creates independent defaults', () => {
  const a = new S7CommPlusAlarmTexts(), b = new S7CommPlusAlarmTexts();
  assert.equal(S7CommPlusAlarmTexts.firstOrEmpty(new Map([[1033, a], [1031, b]])), b);
  assert.equal(S7CommPlusAlarmTexts.firstOrEmpty(null).languageId, 0);
  assert.notEqual(S7CommPlusAlarmTexts.firstOrEmpty(null), S7CommPlusAlarmTexts.firstOrEmpty(new Map()));
  a.languageId = 127; a.alarmText = '@1%t#list@';
  const values = new S7CommPlusAlarmAssociatedValues(); values.sd1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_INT); values.sd1.setInt(42n);
  a.applyAssociatedValues(values, (name, value, language) => { assert.deepEqual([name, value, language], ['list', 42n, 127]); return 'answer'; });
  assert.equal(a.alarmText, 'answer');
});
