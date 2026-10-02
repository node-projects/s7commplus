import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusErrorClassifier } from '../dist/internal/error-classifier.js';
import { S7Consts, errorText } from '../dist/net/errors.js';
import { S7CommPlusException } from '../dist/index.js';

test('error classification and diagnostics match C# for every error, boundary, operation and detail', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'errorClassifier');
  const codes = new Set([...Object.entries(S7Consts).filter(([name]) => name.startsWith('err')).map(([, code]) => code), 0, -1, -2147483648, 2147483647, 0x2ffff, 0x3000a, 0x3000f, 0x30013]);
  assert.equal(cases.length, codes.size * 7 * 5);
  for (const v of cases) {
    assert.equal(errorText(v.code), v.text);
    assert.equal(S7CommPlusErrorClassifier.isTransient(v.code), v.transient);
    assert.equal(S7CommPlusErrorClassifier.isConnectionDefinitelyClosed(v.code), v.closed);
    const error = S7CommPlusErrorClassifier.createException(v.operation, 'plc:102', v.code, v.detail);
    assert.ok(error instanceof S7CommPlusException); assert.equal(error.name, v.className); assert.equal(error.message, v.message);
    assert.equal(error.operation, v.exceptionOperation); assert.equal(error.endpoint, v.Endpoint);
    assert.equal(error.errorCode, v.ErrorCode); assert.equal(error.isTransient, v.IsTransient);
  }
});
