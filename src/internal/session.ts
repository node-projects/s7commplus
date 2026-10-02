// Port of IS7CommPlusSession.cs. LGPL-3.0-or-later.
import type { S7CommPlusClientOptions } from '../client-options.js';
import type { S7CommPlusProtocolBrowser } from './protocol-browser.js';
import type { S7CommPlusMetadataService } from '../services/metadata-service.js';
import type { S7CommPlusTextListService } from '../services/text-list-service.js';
import type { S7CommPlusAlarmBrowseService } from '../services/alarm-browse-service.js';
import type { S7CommPlusTagSubscriptionService } from '../services/tag-subscription-service.js';
import type { S7CommPlusAlarmSubscriptionService } from '../services/alarm-subscription-service.js';
import type { S7CommPlusTisWatchSubscriptionService } from '../services/tis-watch-subscription-service.js';
import type { S7CommPlusTisTraceSubscriptionService } from '../services/tis-trace-subscription-service.js';
import type { S7CommPlusCommunicationResourceSnapshot } from '../communication-resources.js';
import type { ItemAddress } from '../address.js';
import type { PValue } from '../core/p-value.js';

/** Native asynchronous session boundary; C# out parameters become named result fields. */
export interface IS7CommPlusSession {
  readonly isConnected: boolean;
  readonly lastErrorDetail: string;
  readonly requestTimeoutMilliseconds: number;
  setRequestTimeout(timeoutMilliseconds: number): void;
  connect(options: S7CommPlusClientOptions | null, signal?: AbortSignal): Promise<number>;
  disconnect(timeoutMilliseconds: number): Promise<number>;
  closeTransport(timeoutMilliseconds: number): number;
  legitimate(password: string, username: string): Promise<number>;
  browseVariables: S7CommPlusProtocolBrowser['browse'];
  browseBlocks: S7CommPlusMetadataService['browseBlocks'];
  getPlcStructureXml: S7CommPlusMetadataService['getPlcStructureXml'];
  getBlockContent: S7CommPlusMetadataService['getBlockContent'];
  getSymbolComments: S7CommPlusMetadataService['getSymbolComments'];
  getPlcTagBySymbol: S7CommPlusProtocolBrowser['getPlcTagBySymbol'];
  getCpuInfo: S7CommPlusMetadataService['getCpuInfo'];
  getOnlineCapabilities(): Promise<{ result: number; capabilities: Buffer | null }>;
  getCpuState: S7CommPlusMetadataService['getCpuState'];
  getCpuCycleTime: S7CommPlusMetadataService['getCpuCycleTime'];
  getCpuMemoryUsage: S7CommPlusMetadataService['getCpuMemoryUsage'];
  setCpuOperatingState(operatingStateRequest: number): Promise<number>;
  getCpuCultureInfo: S7CommPlusMetadataService['getCpuCultureInfo'];
  getTextLists(languageIds: Iterable<number> | null): ReturnType<S7CommPlusTextListService['getTextLists']>;
  getCommunicationResources(): Promise<{ result: number; resources: S7CommPlusCommunicationResourceSnapshot }>;
  getActiveAlarms: S7CommPlusAlarmBrowseService['getActiveAlarms'];
  readValues(addresses: readonly ItemAddress[]): Promise<{ result: number; values: (PValue | null)[]; errors: bigint[] }>;
  writeValues(addresses: readonly ItemAddress[], values: readonly PValue[]): Promise<{ result: number; errors: bigint[] }>;
  createTagSubscription: S7CommPlusTagSubscriptionService['create'];
  waitForTagSubscriptionNotifications: S7CommPlusTagSubscriptionService['waitForNotifications'];
  deleteTagSubscription: S7CommPlusTagSubscriptionService['delete'];
  createAlarmSubscription: S7CommPlusAlarmSubscriptionService['create'];
  waitForAlarmNotifications(subscriptionObjectId: number, timeoutMilliseconds: number, creditLimitStep: number): ReturnType<S7CommPlusAlarmSubscriptionService['waitForNotifications']>;
  deleteAlarmSubscription: S7CommPlusAlarmSubscriptionService['delete'];
  createTisWatchSubscription: S7CommPlusTisWatchSubscriptionService['create'];
  waitForTisWatchNotifications: S7CommPlusTisWatchSubscriptionService['waitForNotifications'];
  readonly lastTisWatchDiagnostic: string;
  readonly lastAlarmSubscriptionDiagnostic: string;
  deleteTisWatchSubscription: S7CommPlusTisWatchSubscriptionService['delete'];
  createTisTraceSubscription: S7CommPlusTisTraceSubscriptionService['create'];
  waitForTisTraceNotifications: S7CommPlusTisTraceSubscriptionService['waitForNotifications'];
  readonly lastTisTraceDiagnostic: string;
  deleteTisTraceSubscription: S7CommPlusTisTraceSubscriptionService['delete'];
}
