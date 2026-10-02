// Port of Core/IS7pSerialize.cs. LGPL-3.0-or-later.
import type { Writer } from '../binary.js';
export interface IS7pSerialize {
  serialize(buffer: Writer): number;
}
