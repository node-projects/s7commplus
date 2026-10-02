import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, sep } from 'node:path';

export const packageUrl = new URL('../', import.meta.url);
export const packageRoot = fileURLToPath(packageUrl);
// Development default for the sibling repositories; CI sets the environment variable.
export const csharpRoot = resolve(process.env.S7COMMPLUS_CSHARP_ROOT ??
  resolve(packageRoot, '../../dotnetprojects/S7CommPlusDriver'));
export const csharpUrl = pathToFileURL(csharpRoot + sep);
