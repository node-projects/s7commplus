import { readFileSync } from 'node:fs';
const coverage = JSON.parse(readFileSync(new URL('../parity.json', import.meta.url), 'utf8'));
if (coverage.completeCSharpFeatureParity !== true || coverage.notYetPorted.length !== 0) {
  throw new Error(`npm release blocked: full C# feature parity is required. Remaining work:\n${coverage.notYetPorted.join('\n')}`);
}
