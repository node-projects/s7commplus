// Port of Alarming/S7CommPlusAlarmStateChange.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Ids } from '../constants.js';
import { ValueStruct } from '../core/struct-values.js';
import { ValueUSInt } from '../core/primitive-values.js';
import { ValueTimestamp } from '../core/time-values.js';
import { Utils } from '../core/utils.js';
import { ValueBlobArray } from '../core/blob-values.js';
import { S7CommPlusAlarmAssociatedValues } from './alarm-associated-values.js';

export enum S7CommPlusAlarmStateChangeSubtypeIds { Coming = Ids.DAI_Coming, Going = Ids.DAI_Going }
export class S7CommPlusAlarmStateChange {
  subtypeId = 0;
  allStatesInfo = 0;
  /** UTC .NET ticks (100 ns since 0001-01-01). */
  timestamp = 0n;
  associatedValues: S7CommPlusAlarmAssociatedValues | null = null;
  ackTimestamp = 0n;
  toString(): string {
    if (this.associatedValues === null) throw new TypeError('AssociatedValues is null');
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>${EOL}`;
    const date = (ticks: bigint): string => {
      const d = new Date(Number(ticks / 10000n - 62135596800000n));
      const pad = (n: number, width = 2) => String(n).padStart(width, '0');
      return `${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/${pad(d.getUTCFullYear(), 4)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    };
    return '<S7CommPlusAlarmStateChange>' + EOL + tag('SubtypeId', this.subtypeId)
      + tag('SubtypeIdName', S7CommPlusAlarmStateChangeSubtypeIds[this.subtypeId] ?? String(this.subtypeId | 0))
      + tag('AllStatesInfo', this.allStatesInfo) + '<AssociatedValues>' + EOL + this.associatedValues.toString() + '</AssociatedValues>' + EOL
      + tag('Timestamp', date(this.timestamp)) + tag('AckTimestamp', date(this.ackTimestamp)) + '</S7CommPlusAlarmStateChange>' + EOL;
  }
  static fromValueStruct(str: ValueStruct): S7CommPlusAlarmStateChange {
    const result = new S7CommPlusAlarmStateChange();
    const states = str.getStructElement(Ids.AS_CGS_AllStatesInfo);
    if (!(states instanceof ValueUSInt)) throw new TypeError('AllStatesInfo must be ValueUSInt');
    result.allStatesInfo = states.getValue();
    const timestamp = str.getStructElement(Ids.AS_CGS_Timestamp);
    if (!(timestamp instanceof ValueTimestamp)) throw new TypeError('Timestamp must be ValueTimestamp');
    result.timestamp = Utils.dtFromValueTimestamp(timestamp.getValue());
    const associated = str.getStructElement(Ids.AS_CGS_AssociatedValues);
    if (!(associated instanceof ValueBlobArray)) throw new TypeError('AssociatedValues must be ValueBlobArray');
    result.associatedValues = S7CommPlusAlarmAssociatedValues.fromValueBlob(associated);
    const ack = str.getStructElement(Ids.AS_CGS_AckTimestamp);
    if (!(ack instanceof ValueTimestamp)) throw new TypeError('AckTimestamp must be ValueTimestamp');
    result.ackTimestamp = Utils.dtFromValueTimestamp(ack.getValue());
    return result;
  }
}
