// Port of S7CommPlusCommunicationResources and its protocol snapshot. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { ItemAddress } from './address.js';
import { Ids } from './constants.js';
import { ValueDInt } from './core/primitive-values.js';
import type { PlcTagValueSession } from './client-api/plc-tag-operations.js';
import { S7CommPlusProtocolConstants } from './internal/protocol-constants.js';
export class S7CommPlusCommunicationResourceSnapshot {
  constructor(public tagsPerReadRequestMax = 20, public tagsPerWriteRequestMax = 20) {}
  plcAttributesMax = 0; plcAttributesFree = 0; plcSubscriptionsMax = 0; plcSubscriptionsFree = 0;
  subscriptionMemoryMax = 0; subscriptionMemoryFree = 0;
  async readMax(session: Pick<PlcTagValueSession, 'readValues'>): Promise<number> {
    const reply = await session.readValues([S7CommPlusProtocolConstants.systemLimitTagsPerReadRequest, S7CommPlusProtocolConstants.systemLimitTagsPerWriteRequest,
      S7CommPlusProtocolConstants.systemLimitPlcSubscriptions, S7CommPlusProtocolConstants.systemLimitPlcAttributes,
      S7CommPlusProtocolConstants.systemLimitSubscriptionMemory].map(id => new ItemAddress(Ids.ObjectRoot, Ids.SystemLimits, [id])));
    this.applyMax(reply.values, reply.errors); return reply.result;
  }
  applyMax(values: readonly unknown[], errors: readonly bigint[]): void {
    const fields = ['tagsPerReadRequestMax', 'tagsPerWriteRequestMax', 'plcSubscriptionsMax', 'plcAttributesMax', 'subscriptionMemoryMax'] as const;
    values.forEach((value, index) => { if (index < fields.length && errors[index] === 0n && value instanceof ValueDInt) this[fields[index]] = value.getValue(); });
  }
  async readFree(session: Pick<PlcTagValueSession, 'readValues'>): Promise<number> {
    const reply = await session.readValues([S7CommPlusProtocolConstants.systemLimitPlcSubscriptions, S7CommPlusProtocolConstants.systemLimitPlcAttributes,
      S7CommPlusProtocolConstants.systemLimitSubscriptionMemory].map(id => new ItemAddress(Ids.ObjectRoot, Ids.FreeItems, [id])));
    const fields = ['plcSubscriptionsFree', 'plcAttributesFree', 'subscriptionMemoryFree'] as const;
    reply.values.forEach((value, index) => { if (index < fields.length && reply.errors[index] === 0n && value instanceof ValueDInt) this[fields[index]] = value.getValue(); });
    return reply.result;
  }
  toString(): string {
    const fields = ['tagsPerReadRequestMax', 'tagsPerWriteRequestMax', 'plcAttributesMax', 'plcAttributesFree', 'plcSubscriptionsMax', 'plcSubscriptionsFree', 'subscriptionMemoryMax', 'subscriptionMemoryFree'] as const;
    return '<S7CommPlusCommunicationResourceSnapshot>' + EOL + fields.map(field => {
      const name = field[0].toUpperCase() + field.slice(1); return `<${name}>${this[field]}</${name}>` + EOL;
    }).join('') + '</S7CommPlusCommunicationResourceSnapshot>' + EOL;
  }
}
export class S7CommPlusCommunicationResources {
  readonly tagsPerReadRequestMax: number; readonly tagsPerWriteRequestMax: number;
  readonly plcAttributesMax: number; readonly plcAttributesFree: number; readonly plcSubscriptionsMax: number; readonly plcSubscriptionsFree: number;
  readonly subscriptionMemoryMax: number; readonly subscriptionMemoryFree: number;
  constructor(resources: S7CommPlusCommunicationResourceSnapshot) {
    if (resources == null) {
      const error = new TypeError('Object reference not set to an instance of an object.');
      error.name = 'NullReferenceException'; throw error;
    }
    this.tagsPerReadRequestMax = resources.tagsPerReadRequestMax; this.tagsPerWriteRequestMax = resources.tagsPerWriteRequestMax;
    this.plcAttributesMax = resources.plcAttributesMax; this.plcAttributesFree = resources.plcAttributesFree;
    this.plcSubscriptionsMax = resources.plcSubscriptionsMax; this.plcSubscriptionsFree = resources.plcSubscriptionsFree;
    this.subscriptionMemoryMax = resources.subscriptionMemoryMax; this.subscriptionMemoryFree = resources.subscriptionMemoryFree;
  }
}
