import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Windows resolves default LCIDs and pseudo-locale number formats using
// the host locale. The shipped native catalog freezes the de-DE reference.
export function cultureVectors() {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const numbers = vectors.filter(v => v.kind === 'numberCulture');
  const alias = id => id >= 8192 && id <= 19456 && id % 1024 === 0;
  const hostName = numbers.find(v => v.id === 8192).name;
  const host = numbers.find(v => !alias(v.id) && v.name === hostName && v.id >= 1024);
  const reference = numbers.find(v => v.id === 1031);
  assert.equal(reference.name, 'de-DE');
  for (const v of numbers) {
    if (!alias(v.id) && ![1281, 1534, 2305, 2559, 65663].includes(v.id)) continue;
    assert.deepEqual(v.culture, host.culture);
    v.culture = reference.culture;
    if (alias(v.id)) {
      assert.equal(v.name, host.name);
      v.name = reference.name;
    }
  }
  for (const v of vectors) {
    if (v.kind !== 'cpuCultureModel' || !alias(v.input?.[0])) continue;
    const descriptor = { name: host.name, lcid: host.id };
    assert.deepEqual(v.output.cultures, [descriptor]);
    assert.deepEqual(v.output.primaryCulture, descriptor);
    v.output.primaryCulture = { name: reference.name, lcid: reference.id };
    v.output.cultures = [v.output.primaryCulture];
  }
  return vectors;
}
