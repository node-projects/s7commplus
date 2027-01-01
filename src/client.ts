import { setTimeout as delay } from 'node:timers/promises';
import { S7CommPlusTraceReference, S7CommPlusTraceQueryOptions, S7CommPlusInstalledTrace, S7CommPlusStoredTraceMeasurement } from './trace-models.js';
import { EventEmitter } from 'node:events';
import { requireClrArgument, requireClrReference } from './internal/clr-reference.js';
import { emptyByteArray } from './internal/empty-byte-array.js';
import { S7CommPlusConnectionState, S7CommPlusConnectionStateChangedEventArgs, S7CommPlusCommunicationErrorEventArgs } from './client-events.js';
import { AsyncLocalStorage } from 'node:async_hooks';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
import { formatTimeSpanMilliseconds } from './internal/time-span-compatibility.js';
import { scheduleOperationDeadline } from './internal/operation-deadline.js';
import { S7CommPlusTimeoutException } from './exceptions.js';
import { S7CommPlusClientOptions } from './client-options.js';
import { S7CommPlusSecurityMode, S7CommPlusSessionRole } from './security.js';
import { S7CommPlusCommunicationResources } from './communication-resources.js';
import { S7CommPlusBrowseOptions } from './browse-options.js';
import { PlcStructureXmlParser } from './internal/plc-structure-xml-parser.js';
import { SymbolCatalog } from './internal/symbol-catalog.js';
import { S7CommPlusTagAccessorCatalog } from './tag-accessor-catalog.js';
import type { VarInfo } from './client-api/browser.js';
import { S7CommPlusTisWatchRequest, S7CommPlusTisWatchSubscription } from './tis-watch.js';
import type { S7CommPlusTisWatchNotification } from './tis-watch.js';
import { S7CommPlusTisWatchSubscriptionService } from './services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceRequest, S7CommPlusTisTraceSubscription } from './tis-trace.js';
import { S7CommPlusTisTraceSubscriptionService } from './services/tis-trace-subscription-service.js';
import { S7CommPlusWriteDisabledException } from './exceptions.js';
import { AggregateTagOperations } from './internal/aggregate-tag-operations.js';
import { S7CommPlusBatchResult, S7CommPlusReadResult, S7CommPlusTagReadResult, S7CommPlusWriteResult } from './results.js';
import { S7CommPlusProtocolSession } from './internal/s7commplus-protocol-session.js';
import { S7CommPlusMetadataService } from './services/metadata-service.js';
import { S7CommPlusAlarmBrowseService } from './services/alarm-browse-service.js';
import { AlarmData } from './services/alarm-data.js';
import { S7CommPlusTagSubscriptionService } from './services/tag-subscription-service.js';
import { S7CommPlusTagSubscription, S7CommPlusAlarmSubscription, S7CommPlusAlarmSubscriptionWithSnapshot } from './subscription-notifications.js';
import { S7CommPlusSubscriptionOptions, S7CommPlusSubscription } from './subscriptions.js';
import { S7CommPlusAlarmSubscriptionService } from './services/alarm-subscription-service.js';
import { S7CommPlusTextListCatalog } from './text-lists.js';
import type { S7CommPlusAlarm } from './alarming/alarm.js';
import { PlcTag } from './client-api/plc-tag.js';
import { PlcTags } from './client-api/plc-tags.js';
import type { PlcTagValueSession } from './client-api/plc-tag-operations.js';
import { S7CommPlusException, S7CommPlusConnectionException, S7CommPlusError, S7CommPlusTisWatchUnavailableException } from './exceptions.js';
export { S7CommPlusError } from './exceptions.js';
import { S7CommPlusErrorClassifier } from './internal/error-classifier.js';
import { S7Consts } from './net/errors.js';
import { ItemAddress } from './address.js';
import { Writer, ProtocolError, integer } from './binary.js';
import { Ids } from './constants.js';
import type { IsoTransport, TransportOptions } from './transport.js';
import type { PObject } from './protocol.js';
import { toProtocolValue } from './core/value-conversion.js';
import { S7CommPlusTextListService } from './services/text-list-service.js';
import type { PValue as ProtocolValue } from './core/p-value.js';
import type { PValue } from './values.js';
import type { IS7CommPlusSession } from './internal/session.js';
import type { S7CommPlusBlockInfo } from './metadata-types.js';
import { prepareDbPaths, resolveDbMembers } from './db-members.js';
import { S7CommPlusMemoryArea } from './memory-area.js';
import { ValueBlob } from './core/blob-values.js';
import { ValueByte, ValueUSInt, ValueByteArray, ValueUSIntArray } from './core/primitive-values.js';

/** Counts scalar values processed, including failed items, across completed write batches. */
export class S7CommPlusWriteProgress {
  constructor(readonly processed: number, readonly total: number) {}
  clone() { return new S7CommPlusWriteProgress(this.processed, this.total); }
  deconstruct(): [number, number] { return [this.processed, this.total]; }
  equals(other: unknown): boolean {
    return other instanceof S7CommPlusWriteProgress && other.processed === this.processed && other.total === this.total;
  }
  getHashCode(): number { return (Math.imul(this.processed, -1521134295) + this.total) | 0; }
}
type WriteProgressCallback = (progress: S7CommPlusWriteProgress) => void;

export interface ClientOptions {
  address: string; port?: number; localTsap?: number; remoteTsap?: Buffer;
  requestTimeout?: number; connectTimeout?: number; disconnectTimeout?: number; browseTimeout?: number;
  enableWrites?: boolean; password?: string; username?: string;
  autoReconnect?: boolean;
  tls?: TransportOptions['tls'];
  sessionRole?: S7CommPlusSessionRole;
  securityMode?: S7CommPlusSecurityMode;
  readPipelineDepth?: number;
  serverCertificateSha256Pin?: Uint8Array | null;
  serverCertificateValidator?: ((certificate: Buffer) => boolean) | null;
  legacyPublicKeyId?: string | null; legacyPublicKeyFallbackEnabled?: boolean;
  legacyPublicKeyResolver?: ((fingerprint: string) => Uint8Array) | null;
  legacySessionKeyRefreshEnabled?: boolean; legacySessionKeyRefreshInterval?: number;
}
export interface ReadResult { address: ItemAddress; value?: ProtocolValue; itemError: bigint; isSuccess: boolean }
export interface WriteResult { address: ItemAddress; itemError: bigint; isSuccess: boolean }
export interface WriteItem { address: ItemAddress; value: PValue }

/** One serialized native S7CommPlus TLS session. Writes are disabled by default. */
export class S7CommPlusClient extends EventEmitter {
  private static readonly defaultAlarmLanguageCount = 3;
  private readonly config: Required<Omit<ClientOptions, 'tls'>> & Pick<ClientOptions, 'tls'>;
  private get transport(): IsoTransport | undefined { return this.protocolSession.isoTransport; }
  private get sessionId(): number { return this.protocolSession.sessionId; }
  private set sessionId(value: number) { this.protocolSession.setSessionIds(value, this.protocolSession.sessionId2); }
  private get sessionId2(): number { return this.protocolSession.sessionId2; }
  private set sessionId2(value: number) { this.protocolSession.setSessionIds(this.protocolSession.sessionId, value); }
  private sessionGeneration = 0;
  private readonly protocolSession: S7CommPlusProtocolSession;
  private symbolCatalog: Map<string, VarInfo> | null = null;
  private tagsPerReadRequestMax = 20;
  private tagsPerWriteRequestMax = 20;
  private get traceSubscriptions(): S7CommPlusTisTraceSubscriptionService { return this.protocolSession.tisTraceSubscriptions; }
  private get watchSubscriptions(): S7CommPlusTisWatchSubscriptionService { return this.protocolSession.tisWatchSubscriptions; }
  private get metadata(): S7CommPlusMetadataService { return this.protocolSession.metadata; }
  private get alarmBrowse(): S7CommPlusAlarmBrowseService { return this.protocolSession.alarmBrowser; }
  private get tagSubscriptions(): S7CommPlusTagSubscriptionService { return this.protocolSession.tagSubscriptions; }
  private get alarmSubscriptions(): S7CommPlusAlarmSubscriptionService { return this.protocolSession.alarmSubscriptions; }
  private get textLists(): S7CommPlusTextListService { return this.protocolSession.textLists; }
  private queue: Promise<unknown> = Promise.resolve();
  private currentState: 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'disconnecting' | 'faulted' = 'disconnected';
  private sessionInvalidated = false;
  private sessionCreated = false;
  private disposed = false;
  private readonly legacyOptions: S7CommPlusClientOptions;
  private negotiatedMode: S7CommPlusSecurityMode | null = null;
  private observedCertificate: Buffer | null = null;
  /** DER leaf from the last connection attempt. Its presence does not imply trust. */
  get serverCertificate(): Buffer | null {
    return this.observedCertificate === null ? null : Buffer.from(this.observedCertificate);
  }
  private readonly connectOnDemand: boolean;
  private readonly operationTimeout = new AsyncLocalStorage<number>();
  private readonly operationAttempt = new AsyncLocalStorage<{ timeout: number; generation?: number; expired: boolean }>();
  private readonly clientCallbackFailures = new AsyncLocalStorage<WeakSet<object>>();
  constructor(options: ClientOptions | S7CommPlusClientOptions) {
    super();
    this.connectOnDemand = options instanceof S7CommPlusClientOptions || options.autoReconnect === true;
    this.legacyOptions = options instanceof S7CommPlusClientOptions ? options.clone() : Object.assign(new S7CommPlusClientOptions(), options,
      { remoteTsap: options.remoteTsap?.toString('ascii') ?? null });
    if (options instanceof S7CommPlusClientOptions) {
      options.validate();
      options = { ...options, remoteTsap: options.remoteTsapBytes, enableWrites: options.writeEnabled };
    }
    const client = this;
    this.protocolSession = new S7CommPlusProtocolSession({
      get endpoint() { return client.config.address; },
      get readTimeout() { return this.operationTimeout ?? Math.max(1, Math.trunc(client.config.requestTimeout)); },
      get operationTimeout() {
        const attempt = client.operationAttempt.getStore();
        // RunOperationAttemptAsync restores the session timeout when the public
        // wait ends, even while its Task.Run body is completing in the background.
        return attempt?.expired ? undefined : attempt?.timeout;
      },
      validateOperation() {
        const attempt = client.operationAttempt.getStore();
        if (attempt?.expired) throw new Error('Operation deadline expired');
        if (attempt?.generation !== undefined && attempt.generation !== client.sessionGeneration) throw new Error('Operation belongs to a closed session');
      },
      disconnect() { client.close(); },
      notificationReceived(pdu, notification) { client.emit('notification', pdu); client.emit('decodedNotification', notification); },
      receiveFailed(error) { client.close(error); },
      runSessionOperation(operation, action) { return client.run(operation, action, undefined, false); },
    });
    if (!options?.address?.trim()) throw new TypeError('PLC address is required');
    this.config = {
      port: 102, localTsap: 0x0600,
      requestTimeout: 5000, connectTimeout: 10000, disconnectTimeout: 2000, browseTimeout: 120000,
      enableWrites: false, password: '', username: '', ...options,
      autoReconnect: options.autoReconnect ?? false,
      sessionRole: options.sessionRole ?? S7CommPlusSessionRole.Hmi,
      securityMode: options.securityMode ?? S7CommPlusSecurityMode.Tls,
      readPipelineDepth: this.legacyOptions.readPipelineDepth,
      serverCertificateSha256Pin: this.legacyOptions.serverCertificateSha256Pin,
      serverCertificateValidator: this.legacyOptions.serverCertificateValidator,
      legacyPublicKeyId: options.legacyPublicKeyId ?? null, legacyPublicKeyResolver: options.legacyPublicKeyResolver ?? null,
      legacyPublicKeyFallbackEnabled: options.legacyPublicKeyFallbackEnabled ?? true,
      legacySessionKeyRefreshEnabled: options.legacySessionKeyRefreshEnabled ?? true,
      legacySessionKeyRefreshInterval: options.legacySessionKeyRefreshInterval ?? 25 * 60 * 1000,
      remoteTsap: Buffer.from(options.remoteTsap ?? this.legacyOptions.remoteTsapBytes), tls: options.tls ? { ...options.tls } : undefined
    };
    integer(this.config.port, 65535, 'port'); if (!this.config.port) throw new RangeError('Invalid port');
    integer(this.config.localTsap, 65535, 'localTsap');
    if (!this.config.remoteTsap.length || this.config.remoteTsap.length > 255) throw new RangeError('Remote TSAP must be 1..255 bytes');
    for (const timeout of [this.config.requestTimeout, this.config.connectTimeout, this.config.disconnectTimeout, this.config.browseTimeout]) {
      if (!Number.isFinite(timeout) || timeout <= 0 || timeout > 0x7fffffff) throw new RangeError('Timeout must be positive and fit Int32 milliseconds');
    }
    if (![0, 1].includes(this.config.sessionRole)) throw new RangeError('Unsupported session role');
    if (![0, 1, 2, 3].includes(this.config.securityMode)) throw new RangeError('Unsupported security mode');
    if (!Number.isInteger(this.config.readPipelineDepth) || this.config.readPipelineDepth < 1 || this.config.readPipelineDepth > 16)
      throw new RangeError('Read pipeline depth must be between 1 and 16.');
    if (this.config.serverCertificateSha256Pin !== null || this.config.serverCertificateValidator !== null)
      this.options.validate();
    if (this.config.legacySessionKeyRefreshEnabled) {
      if (!Number.isFinite(this.config.legacySessionKeyRefreshInterval) || this.config.legacySessionKeyRefreshInterval > 0x7fffffff || this.config.legacySessionKeyRefreshInterval <= 0) throw new RangeError('Legacy session-key refresh interval must be positive');
    }
  }
  get state(): S7CommPlusConnectionState {
    return { disconnected: S7CommPlusConnectionState.Disconnected, connecting: S7CommPlusConnectionState.Connecting,
      connected: S7CommPlusConnectionState.Connected, reconnecting: S7CommPlusConnectionState.Reconnecting,
      disconnecting: S7CommPlusConnectionState.Disconnecting, faulted: S7CommPlusConnectionState.Faulted }[this.currentState];
  }
  get options(): S7CommPlusClientOptions {
    return Object.assign(this.legacyOptions.clone(), {
      writeEnabled: this.config.enableWrites, autoReconnect: this.config.autoReconnect, securityMode: this.config.securityMode,
      requestTimeout: this.config.requestTimeout, connectTimeout: this.config.connectTimeout,
      disconnectTimeout: this.config.disconnectTimeout, browseTimeout: this.config.browseTimeout,
    });
  }
  get isConnected(): boolean { return this.protocolSession.isConnected && this.currentState === 'connected' && !this.sessionInvalidated; }
  get negotiatedSecurityMode(): S7CommPlusSecurityMode | null { return this.negotiatedMode; }
  executeWithTimeoutAsync<T>(timeout: number, operation: (signal?: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!Number.isFinite(timeout) || timeout <= 0 || timeout > 0x7fffffff) throw new RangeError('Operation timeout must be positive and fit Int32 milliseconds');
    if (typeof operation !== 'function') throw new TypeError('operation is required');
    this.throwIfDisposed();
    return this.operationTimeout.run(timeout, () => operation(signal));
  }
  getCpuState(signal?: AbortSignal) { return this.executeReadOperationAsync('getCpuState', () => this.protocolSession.getCpuState(), signal); }
  getCpuCultureInfo(signal?: AbortSignal) { return this.executeReadOperationAsync('getCpuCultureInfo', () => this.protocolSession.getCpuCultureInfo(), signal); }
  getTextLists(languageIds: Iterable<number> | null = null, signal?: AbortSignal) {
    const languages = languageIds === null ? null : [...languageIds];
    return this.executeReadOperationAsync('getTextLists', () => this.protocolSession.getTextLists(languages), signal);
  }
  async subscribeTagsAsync(tags: Iterable<PlcTag>, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusTagSubscription> {
    requireClrArgument(tags, 'tags');
    const tagList = [...tags];
    if (tagList.length === 0) throw Object.assign(new TypeError("At least one tag is required. (Parameter 'tags')"), { name: 'ArgumentException', paramName: 'tags' });
    if (tagList.some(tag => tag == null)) throw Object.assign(new TypeError("Tag list cannot contain null entries. (Parameter 'tags')"), { name: 'ArgumentException', paramName: 'tags' });
    const subscriptionOptions = (options ?? new S7CommPlusSubscriptionOptions()).clone(); subscriptionOptions.validate(true);
    const subscription = new S7CommPlusTagSubscription(new Map(tagList.map((tag, index) => [index + 1, tag])));
    const operationTimeout = this.operationTimeout.getStore() ?? this.config.requestTimeout;
    let operationGateAcquired = false;
    try {
      return await this.run('CreateTagSubscription', async () => {
        const { result, subscriptionObjectId } = await this.runOperationAttemptAsync('CreateTagSubscription',
          () => this.protocolSession.createTagSubscription(tagList, subscriptionOptions.cycleTimeMilliseconds, subscriptionOptions.initialCreditLimit), operationTimeout, signal);
        this.throwIfError('CreateTagSubscription', result);
        subscription.start(() => this.runTagSubscriptionLoopAsync(subscription, subscriptionOptions, subscriptionObjectId));
        return subscription;
      }, signal, true, () => { operationGateAcquired = true; });
    } catch (error) {
      if (operationGateAcquired && error instanceof S7CommPlusException) {
        if (error instanceof S7CommPlusTisWatchUnavailableException) this.stateChanged('faulted', error);
        subscription.markFaulted(error);
      }
      throw error;
    }
  }
  private async runTagSubscriptionLoopAsync(subscription: S7CommPlusTagSubscription, options: S7CommPlusSubscriptionOptions, objectId: number): Promise<void> {
    const generation = this.sessionGeneration;
    try {
      await this.runSubscriptionLoopAsync('WaitForTagSubscriptionNotifications', subscription, options,
        () => this.protocolSession.waitForTagSubscriptionNotifications(objectId, options.notificationTimeoutMilliseconds, options.creditLimitStep),
        notification => subscription.publish(notification));
    } finally {
      await this.tryDeleteSubscriptionAsync('DeleteTagSubscription', subscription, options,
        () => this.protocolSession.deleteTagSubscription(objectId), generation);
    }
  }
  subscribeAlarmsAsync(options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription>;
  subscribeAlarmsAsync(languageId: number, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription>;
  subscribeAlarmsAsync(languageId: number, textLists: S7CommPlusTextListCatalog | null, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription>;
  subscribeAlarmsAsync(languageIds: Iterable<number> | null, alarmTextLanguageId?: number, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription>;
  subscribeAlarmsAsync(languageIds: Iterable<number> | null, alarmTextLanguageId: number, textLists: S7CommPlusTextListCatalog | null, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription>;
  subscribeAlarmsAsync(...args: unknown[]): Promise<S7CommPlusAlarmSubscription> {
    return this.subscribeAlarmsCoreAsync(...S7CommPlusClient.normalizeAlarmSubscriptionArguments(args));
  }
  private static normalizeAlarmSubscriptionArguments(args: readonly unknown[]): [Iterable<number> | null, number, S7CommPlusTextListCatalog | null, S7CommPlusSubscriptionOptions | null | undefined, AbortSignal | undefined] {
    const first = args[0];
    let languages: Iterable<number> | null = null, textLanguage = 0, tail: readonly unknown[];
    if (typeof first === 'number') {
      languages = [first]; textLanguage = first; tail = args.slice(1);
    } else if ((first != null && typeof (first as Iterable<number>)[Symbol.iterator] === 'function') ||
      (first == null && typeof args[1] === 'number')) {
      languages = first as Iterable<number> | null; textLanguage = (args[1] ?? 0) as number; tail = args.slice(2);
    } else {
      tail = args;
    }
    let catalog: S7CommPlusTextListCatalog | null = null;
    // Null is legal in both catalog and options positions. A following options
    // instance or the full catalog/options/signal shape identifies the catalog slot.
    if (tail[0] instanceof S7CommPlusTextListCatalog ||
      (tail[0] == null && (tail.length >= 3 || tail[1] instanceof S7CommPlusSubscriptionOptions))) {
      catalog = (tail[0] ?? null) as S7CommPlusTextListCatalog | null; tail = tail.slice(1);
    }
    return [languages, textLanguage, catalog, tail[0] as S7CommPlusSubscriptionOptions | null | undefined, tail[1] as AbortSignal | undefined];
  }
  private async subscribeAlarmsCoreAsync(languageIds: Iterable<number> | null, alarmTextLanguageId: number, textLists: S7CommPlusTextListCatalog | null,
    options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscription> {
    let languages = [...(languageIds ?? [])];
    if (languages.some(id => !Number.isInteger(id) || id < 0 || id > 2147483647))
      throw Object.assign(new RangeError("Language ids must be positive LCID values. (Parameter 'languageIds')"), { name: 'ArgumentOutOfRangeException', paramName: 'languageIds' });
    if (!Number.isInteger(alarmTextLanguageId) || alarmTextLanguageId < 0 || alarmTextLanguageId > 2147483647)
      throw Object.assign(new RangeError("Language ids must be positive LCID values. (Parameter 'alarmTextLanguageId')"), { name: 'ArgumentOutOfRangeException', paramName: 'alarmTextLanguageId' });
    const subscriptionOptions = (options ?? new S7CommPlusSubscriptionOptions()).clone(); subscriptionOptions.validate(false);
    let subscription: S7CommPlusAlarmSubscription | null = null;
    const operationTimeout = this.operationTimeout.getStore() ?? this.config.requestTimeout;
    try {
      return await this.run('CreateAlarmSubscription', async () => {
        if (!languages.length) {
          const { result, cultureInfo } = await this.runOperationAttemptAsync('GetCpuCultureInfo',
            () => this.protocolSession.getCpuCultureInfo(), operationTimeout, signal);
          this.throwIfError('GetCpuCultureInfo', result);
          languages = (cultureInfo?.languageIds ?? []).filter(id => id > 0).slice(0, S7CommPlusClient.defaultAlarmLanguageCount);
        }
        const effectiveAlarmTextLanguageId = alarmTextLanguageId !== 0 ? alarmTextLanguageId : languages[0] ?? 0;
        const classNames = await this.tryReadAlarmClassNamesCoreAsync(operationTimeout, signal);
        subscription = new S7CommPlusAlarmSubscription(languages, effectiveAlarmTextLanguageId,
          S7CommPlusClient.createTextListResolver(textLists), classNames, this.legacyOptions.logger);
        const { result, subscriptionObjectId } = await this.runOperationAttemptAsync('CreateAlarmSubscription',
          () => this.protocolSession.createAlarmSubscription(languages, subscriptionOptions.initialCreditLimit), operationTimeout, signal);
        this.throwIfAlarmSubscriptionError('CreateAlarmSubscription', result);
        subscription.start(() => this.runAlarmSubscriptionLoopAsync(subscription!, subscriptionOptions, subscriptionObjectId));
        return subscription;
      }, signal);
    } catch (error) {
      if (error instanceof S7CommPlusException) (subscription as S7CommPlusAlarmSubscription | null)?.markFaulted(error);
      throw error;
    }
  }
  subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscriptionWithSnapshot>;
  subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, languageId: number, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscriptionWithSnapshot>;
  subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, languageId: number, textLists: S7CommPlusTextListCatalog | null, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscriptionWithSnapshot>;
  subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, languageIds: Iterable<number> | null, alarmTextLanguageId?: number, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscriptionWithSnapshot>;
  subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, languageIds: Iterable<number> | null, alarmTextLanguageId: number, textLists: S7CommPlusTextListCatalog | null, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusAlarmSubscriptionWithSnapshot>;
  async subscribeAlarmsWithSnapshotAsync(snapshotClient: S7CommPlusClient, ...args: unknown[]): Promise<S7CommPlusAlarmSubscriptionWithSnapshot> {
    requireClrArgument(snapshotClient, 'snapshotClient');
    if (snapshotClient === this) throw Object.assign(new TypeError("The snapshot client must be a separate S7CommPlusClient instance. (Parameter 'snapshotClient')"), { name: 'ArgumentException', paramName: 'snapshotClient' });
    const [languageIds, alarmTextLanguageId, textLists, options, signal] = S7CommPlusClient.normalizeAlarmSubscriptionArguments(args);
    const subscription = await this.subscribeAlarmsAsync(languageIds, alarmTextLanguageId, textLists, options, signal);
    try {
      const activeAlarms = await snapshotClient.getActiveAlarmsCoreAsync(subscription.alarmTextLanguageId, S7CommPlusClient.createTextListResolver(textLists), signal);
      for (const alarm of activeAlarms) subscription.applyAlarmClassName(alarm);
      return new S7CommPlusAlarmSubscriptionWithSnapshot(activeAlarms, subscription);
    } catch (error) {
      await subscription.disposeAsync(); throw error;
    }
  }
  private async runAlarmSubscriptionLoopAsync(subscription: S7CommPlusAlarmSubscription, options: S7CommPlusSubscriptionOptions, objectId: number): Promise<void> {
    const generation = this.sessionGeneration;
    try {
      await this.runSubscriptionLoopAsync('WaitForAlarmNotifications', subscription, options,
        () => this.protocolSession.waitForAlarmNotifications(objectId, options.notificationTimeoutMilliseconds, options.creditLimitStep),
        notification => subscription.publish(notification));
    } finally {
      await this.tryDeleteSubscriptionAsync('DeleteAlarmSubscription', subscription, options,
        () => this.protocolSession.deleteAlarmSubscription(objectId), generation);
    }
  }
  get lastTraceDiagnostic(): string { return this.protocolSession.lastTisTraceDiagnostic; }
  getInstalledTracesAsync(signal?: AbortSignal): Promise<readonly S7CommPlusInstalledTrace[]>;
  getInstalledTracesAsync(options: S7CommPlusTraceQueryOptions, signal?: AbortSignal): Promise<readonly S7CommPlusInstalledTrace[]>;
  getInstalledTracesAsync(optionsOrSignal: S7CommPlusTraceQueryOptions | AbortSignal = new S7CommPlusTraceQueryOptions(), signal?: AbortSignal): Promise<readonly S7CommPlusInstalledTrace[]> {
    requireClrArgument(optionsOrSignal, 'options');
    const options = optionsOrSignal instanceof AbortSignal ? new S7CommPlusTraceQueryOptions() : optionsOrSignal;
    signal = optionsOrSignal instanceof AbortSignal ? optionsOrSignal : signal;
    return this.executeReadOperationAsync('GetInstalledTraces', async () => {
      const result = await this.protocolSession.getInstalledTraces(options.includeResultData); this.throwIfError('GetInstalledTraces', result.result); return result.traces ?? [];
    }, signal);
  }
  async getInstalledTraceAsync(reference: S7CommPlusTraceReference, options: S7CommPlusTraceQueryOptions | null = null, signal?: AbortSignal): Promise<S7CommPlusInstalledTrace | null> {
    requireClrArgument(reference, 'trace');
    return this.executeReadOperationAsync('GetInstalledTrace', async () => {
      const result = await this.protocolSession.getInstalledTraces(options?.includeResultData ?? false); this.throwIfError('GetInstalledTrace', result.result);
      return S7CommPlusClient.resolveInstalledTrace(reference, result.traces);
    }, signal);
  }
  getStoredTraceMeasurementsAsync(includeResultData = false, signal?: AbortSignal): Promise<readonly S7CommPlusStoredTraceMeasurement[]> {
    return this.executeReadOperationAsync('GetStoredTraceMeasurements', async () => {
      const result = await this.protocolSession.getStoredTraceMeasurements(includeResultData);
      this.throwIfError('GetStoredTraceMeasurements', result.result); return result.measurements ?? [];
    }, signal);
  }
  async deleteStoredTraceMeasurementAsync(measurementObjectId: number, signal?: AbortSignal): Promise<void> {
    if (measurementObjectId === 0) throw Object.assign(new RangeError("Specified argument was out of the range of valid values. (Parameter 'measurementObjectId')"), { name: 'ArgumentOutOfRangeException', paramName: 'measurementObjectId' });
    await this.executeWriteOperationAsync('DeleteStoredTraceMeasurement', async () => this.throwIfError('DeleteStoredTraceMeasurement', await this.protocolSession.deleteStoredTraceMeasurement(measurementObjectId)), signal);
  }
  async openTisTraceAsync(request: S7CommPlusTisTraceRequest, options?: S7CommPlusSubscriptionOptions, signal?: AbortSignal): Promise<S7CommPlusTisTraceSubscription> {
    requireClrArgument(request, 'request');
    if (!this.config.enableWrites) throw new S7CommPlusWriteDisabledException(this.endpoint);
    const traceRequest = request.clone(); traceRequest.validate();
    const subscriptionOptions = (options ?? new S7CommPlusSubscriptionOptions()).clone(); subscriptionOptions.validate(false);
    traceRequest.activateOnCreate = subscriptionOptions.activateTisTraceOnCreate;
    let subscription: S7CommPlusTisTraceSubscription | null = null;
    const operationTimeout = this.operationTimeout.getStore() ?? this.config.requestTimeout;
    let operationGateAcquired = false;
    try {
      return await this.run('CreateTisTraceSubscription', async () => {
        const { result, jobObjectId, subscriptionObjectId } = await this.runOperationAttemptAsync('CreateTisTraceSubscription',
          () => this.protocolSession.createTisTraceSubscription(traceRequest), operationTimeout, signal);
        const operation = isNullOrWhiteSpace(traceRequest.lastLifecycleStage) ? 'CreateTisTraceSubscription' : `CreateTisTraceSubscription (${traceRequest.lastLifecycleStage})`;
        this.throwIfError(operation, result);
        subscription = new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference(`tis-object:${jobObjectId.toString(16).toUpperCase().padStart(8, '0')}`, traceRequest.jobName!, jobObjectId));
        const created = subscription;
        subscription.start(() => this.runTisTraceSubscriptionLoopAsync(created, subscriptionOptions, subscriptionObjectId));
        return subscription;
      }, signal, true, () => { operationGateAcquired = true; });
    } catch (error) { if (operationGateAcquired && error instanceof S7CommPlusException) (subscription as S7CommPlusTisTraceSubscription | null)?.markFaulted(error); throw error; }
  }
  async attachTisTraceAsync(trace: S7CommPlusTraceReference, options?: S7CommPlusSubscriptionOptions | null, signal?: AbortSignal): Promise<S7CommPlusTisTraceSubscription> {
    S7CommPlusClient.validateTraceReference(trace);
    const subscriptionOptions = (options ?? new S7CommPlusSubscriptionOptions()).clone(); subscriptionOptions.validate(false);
    return this.run('AttachTisTraceSubscription', async () => {
      const current = await this.runOperationAttemptAsync('GetInstalledTraces', () => this.resolveCurrentTraceReference(trace, 'AttachTisTrace'), this.operationTimeout.getStore() ?? this.config.requestTimeout, signal);
      const result = await this.runOperationAttemptAsync('AttachTisTraceSubscription', () => this.protocolSession.attachTisTraceSubscription(current.objectId, current.name), this.operationTimeout.getStore() ?? this.config.requestTimeout, signal);
      this.throwIfError('AttachTisTraceSubscription', result.result);
      const subscription = new S7CommPlusTisTraceSubscription(current);
      subscription.start(() => this.runTisTraceSubscriptionLoopAsync(subscription, subscriptionOptions, result.subscriptionObjectId)); return subscription;
    }, signal);
  }
  activateTraceAsync(trace: S7CommPlusTraceReference, signal?: AbortSignal): Promise<void> { return this.setTraceEnabledAsync('ActivateTrace', trace, true, signal); }
  deactivateTraceAsync(trace: S7CommPlusTraceReference, signal?: AbortSignal): Promise<void> { return this.setTraceEnabledAsync('DeactivateTrace', trace, false, signal); }
  async deleteTraceAsync(trace: S7CommPlusTraceReference, signal?: AbortSignal): Promise<void> {
    S7CommPlusClient.validateTraceReference(trace);
    await this.executeWriteOperationAsync('DeleteTrace', async () => {
      const current = await this.resolveCurrentTraceReference(trace, 'DeleteTrace'); this.throwIfError('DeleteTrace', await this.protocolSession.deleteTisTraceJob(current.objectId));
    }, signal);
  }
  private async setTraceEnabledAsync(operation: string, trace: S7CommPlusTraceReference, enabled: boolean, signal?: AbortSignal): Promise<void> {
    S7CommPlusClient.validateTraceReference(trace);
    await this.executeWriteOperationAsync(operation, async () => {
      const current = await this.resolveCurrentTraceReference(trace, operation); this.throwIfError(operation, await this.protocolSession.setTisTraceJobEnabled(current.objectId, enabled));
    }, signal);
  }
  private async resolveCurrentTraceReference(trace: S7CommPlusTraceReference, operation: string): Promise<S7CommPlusTraceReference> {
    const result = await this.protocolSession.getInstalledTraces(false); this.throwIfError(operation, result.result);
    const installed = S7CommPlusClient.resolveInstalledTrace(trace, result.traces);
    if (!installed) throw Object.assign(new Error(`Trace '${trace.name}' is no longer installed on the PLC.`), { name: 'KeyNotFoundException' });
    return installed.reference;
  }
  private static isConnectionLocalTraceReference(trace: S7CommPlusTraceReference): boolean { return trace.persistentId === `tis-object:${trace.objectId.toString(16).toUpperCase().padStart(8, '0')}`; }
  private static validateTraceReference(trace: S7CommPlusTraceReference): void {
    requireClrArgument(trace, 'trace'); if (trace.objectId === 0) throw Object.assign(new TypeError("Trace reference does not contain a PLC object ID for the current connection. (Parameter 'trace')"), { name: 'ArgumentException', paramName: 'trace' });
  }
  private static resolveInstalledTrace(reference: S7CommPlusTraceReference | null, traces: Iterable<S7CommPlusInstalledTrace> | null): S7CommPlusInstalledTrace | null {
    if (!reference || !traces) return null;
    const items = [...traces].filter(trace => trace != null), identity = items.find(trace => trace.reference.persistentId === reference.persistentId);
    if (identity) return identity;
    if (reference.creationTimestamp !== null) return items.find(trace => trace.reference.name === reference.name && trace.reference.creationTimestamp === reference.creationTimestamp) ?? null;
    return this.isConnectionLocalTraceReference(reference) ? items.find(trace => trace.reference.objectId === reference.objectId && trace.reference.name === reference.name) ?? null : null;
  }
  async openBlockOnlineViewAsync(request: S7CommPlusTisWatchRequest, options?: S7CommPlusSubscriptionOptions, signal?: AbortSignal): Promise<S7CommPlusTisWatchSubscription> {
    requireClrArgument(request, 'request');
    request.validate(); const watchRequest = request.clone();
    const subscriptionOptions = (options ?? new S7CommPlusSubscriptionOptions()).clone(); subscriptionOptions.validate(false);
    const subscription = new S7CommPlusTisWatchSubscription(watchRequest.resultModel);
    const operationTimeout = this.operationTimeout.getStore() ?? this.config.requestTimeout;
    let operationGateAcquired = false;
    try {
      return await this.run('CreateTisWatchSubscription', async () => {
        const { result, subscriptionObjectId } = await this.runOperationAttemptAsync('CreateTisWatchSubscription',
          () => this.protocolSession.createTisWatchSubscription(watchRequest), operationTimeout, signal);
        const operation = isNullOrWhiteSpace(watchRequest.lastLifecycleStage) ? 'CreateTisWatchSubscription'
          : `CreateTisWatchSubscription (${watchRequest.lastLifecycleStage})`;
        this.throwIfError(operation, result);
        subscription.start(() => this.runTisWatchSubscriptionLoopAsync(subscription, subscriptionOptions, subscriptionObjectId));
        return subscription;
      }, signal, true, () => { operationGateAcquired = true; });
    } catch (error) {
      if (operationGateAcquired && error instanceof S7CommPlusException) {
        if (error instanceof S7CommPlusTisWatchUnavailableException) this.stateChanged('faulted', error);
        subscription.markFaulted(error);
      }
      throw error;
    }
  }
  private async runSubscriptionLoopAsync<T>(operation: string, subscription: S7CommPlusSubscription,
    options: S7CommPlusSubscriptionOptions, wait: () => Promise<{ result: number; notifications: T[] }>,
    publish: (notification: T) => void): Promise<void> {
    let consecutiveTimeouts = 0;
    const generation = this.sessionGeneration;
    while (!requireClrReference(subscription).isStopRequested) {
      try {
        if (generation !== this.sessionGeneration || !this.isConnected)
          throw S7CommPlusErrorClassifier.createException(operation, this.endpoint, S7Consts.errTCPNotConnected);
        const timeout = requireClrReference(options).notificationTimeout + 1000;
        const { result, notifications } = await this.runWithTimeoutAsync(operation,
          () => this.operationTimeout.run(timeout, () => this.operationAttempt.run({ timeout: this.config.requestTimeout,
            generation, expired: false }, requireClrArgument(wait, 'function'))), timeout);
        if (generation !== this.sessionGeneration)
          throw S7CommPlusErrorClassifier.createException(operation, this.endpoint, S7Consts.errTCPNotConnected);
        if (result === S7Consts.errCliJobTimeout || result === S7Consts.errTCPReceiveTimeout) {
          consecutiveTimeouts++;
          if (options.maxConsecutiveTimeoutsBeforeFault > 0 && consecutiveTimeouts >= options.maxConsecutiveTimeoutsBeforeFault)
            throw this.createException(operation, result);
          continue;
        }
        this.throwIfError(operation, result);
        consecutiveTimeouts = 0;
        for (const notification of notifications ?? []) publish(notification);
      } catch (error) {
        const wrapped = error instanceof S7CommPlusException ? error : new S7CommPlusConnectionException(operation, this.endpoint,
          S7Consts.errCliFunctionRefused, true, `${operation} failed for PLC ${this.endpoint}.`, error as Error);
        this.raiseCommunicationError(wrapped);
        if (wrapped.isTransient) this.stateChanged('faulted', wrapped);
        requireClrReference(subscription).markFaulted(wrapped);
        throw wrapped;
      }
    }
  }
  private async runTisWatchSubscriptionLoopAsync(subscription: S7CommPlusTisWatchSubscription,
    options: S7CommPlusSubscriptionOptions, objectId: number): Promise<void> {
    const generation = this.sessionGeneration;
    try {
      await this.runTisWatchLoopAsync('WaitForTisWatchNotifications', subscription, options,
        () => this.run('WaitForTisWatchNotifications', () => generation === this.sessionGeneration
          ? this.protocolSession.waitForTisWatchNotifications(objectId, options.notificationTimeoutMilliseconds)
          : Promise.resolve({ result: S7Consts.errTCPNotConnected, notifications: [] }), undefined, false),
        notification => subscription.publish(notification));
    } finally {
      await this.tryDeleteSubscriptionAsync('DeleteTisWatchSubscription', subscription, options,
        () => this.protocolSession.deleteTisWatchSubscription(objectId), generation);
    }
  }
  private async runTisWatchLoopAsync(operation: string, subscription: S7CommPlusSubscription,
    options: S7CommPlusSubscriptionOptions,
    wait: () => Promise<{ result: number; notifications: S7CommPlusTisWatchNotification[] }>,
    publish: (notification: S7CommPlusTisWatchNotification) => void): Promise<void> {
    let consecutiveTimeouts = 0;
    const generation = this.sessionGeneration;
    while (!requireClrReference(subscription).isStopRequested) {
      try {
        if (generation !== this.sessionGeneration || !this.isConnected)
          throw this.createException(operation, S7Consts.errTCPNotConnected);
        const timeout = requireClrReference(options).notificationTimeout + this.config.requestTimeout + 1000;
        const result = await this.runWithTimeoutAsync(operation,
          () => this.operationTimeout.run(timeout, () => this.operationAttempt.run({ timeout: this.config.requestTimeout,
            generation, expired: false }, requireClrArgument(wait, 'function'))), timeout);
        if (generation !== this.sessionGeneration)
          throw this.createException(operation, S7Consts.errTCPNotConnected);
        if (result.result === S7Consts.errCliJobTimeout || result.result === S7Consts.errTCPReceiveTimeout) {
          consecutiveTimeouts++;
          if (options.maxConsecutiveTimeoutsBeforeFault > 0 && consecutiveTimeouts >= options.maxConsecutiveTimeoutsBeforeFault)
            throw this.createTisWatchException(operation, result.result);
          continue;
        }
        this.throwIfTisWatchError(operation, result.result);
        consecutiveTimeouts = 0;
        for (const notification of result.notifications ?? []) publish(notification);
      } catch (error) {
        const wrapped = error instanceof S7CommPlusException ? error : new S7CommPlusConnectionException(operation, this.endpoint,
          S7Consts.errCliFunctionRefused, true, `${operation} failed for PLC ${this.endpoint}.`, error as Error);
        this.raiseCommunicationError(wrapped);
        if (wrapped.isTransient) this.stateChanged('faulted', wrapped);
        requireClrReference(subscription).markFaulted(wrapped);
        throw wrapped;
      }
    }
  }
  private async runTisTraceSubscriptionLoopAsync(subscription: S7CommPlusTisTraceSubscription,
    options: S7CommPlusSubscriptionOptions, objectId: number): Promise<void> {
    const operation = 'WaitForTisTraceNotifications';
    let generation = this.sessionGeneration;
    try {
      let consecutiveTimeouts = 0;
      while (!requireClrReference(subscription).isStopRequested) {
        try {
          if (generation !== this.sessionGeneration || !this.isConnected) throw this.createException(operation, S7Consts.errTCPNotConnected);
          const timeout = requireClrReference(options).notificationTimeout + 1000;
          const result = await this.runWithTimeoutAsync(operation,
            () => this.operationTimeout.run(timeout, () => this.operationAttempt.run({ timeout: this.config.requestTimeout,
              generation, expired: false }, () => this.run(operation, () => generation === this.sessionGeneration
                ? this.protocolSession.waitForTisTraceNotifications(objectId, options.notificationTimeoutMilliseconds)
                : Promise.resolve({ result: S7Consts.errTCPNotConnected, notifications: [] }), undefined, false))), timeout);
          if (generation !== this.sessionGeneration) throw this.createException(operation, S7Consts.errTCPNotConnected);
          if (result.result === S7Consts.errCliJobTimeout || result.result === S7Consts.errTCPReceiveTimeout) {
            consecutiveTimeouts++;
            if (options.maxConsecutiveTimeoutsBeforeFault > 0 && consecutiveTimeouts >= options.maxConsecutiveTimeoutsBeforeFault) throw this.createException(operation, result.result);
            continue;
          }
          this.throwIfError(operation, result.result); consecutiveTimeouts = 0;
          for (const notification of result.notifications ?? []) subscription.publish(notification);
        } catch (error) {
          if (!this.config.autoReconnect || !(error instanceof S7CommPlusException) || !error.isTransient || subscription.isStopRequested) throw error;
          this.raiseCommunicationError(error); this.stateChanged('faulted', error);
          objectId = await this.reattachTraceSubscriptionAsync(subscription); generation = this.sessionGeneration; consecutiveTimeouts = 0;
        }
      }
    } catch (error) {
      if (subscription?.isStopRequested && error instanceof Error && error.name === 'AbortError') return;
      const wrapped = error instanceof S7CommPlusException ? error : new S7CommPlusConnectionException(operation, this.endpoint,
        S7Consts.errCliFunctionRefused, true, `Trace notification failed for PLC ${this.endpoint}.`, error as Error);
      this.raiseCommunicationError(wrapped); if (wrapped.isTransient) this.stateChanged('faulted', wrapped);
      requireClrReference(subscription).markFaulted(wrapped); throw wrapped;
    } finally {
      await this.tryDeleteSubscriptionAsync('DeleteTisTraceSubscription', subscription, options, () => this.protocolSession.deleteTisTraceSubscription(objectId), generation);
    }
  }
  private async reattachTraceSubscriptionAsync(subscription: S7CommPlusTisTraceSubscription): Promise<number> {
    let reconnectDelay = 1000, forceReconnect = true;
    while (!subscription.isStopRequested) {
      try {
        return await this.run('ReattachTisTraceSubscription', async () => {
          if (forceReconnect && this.protocolSession.isConnected) await this.reconnectCore(subscription.stopToken);
          else await this.ensureConnectedCoreAsync(subscription.stopToken);
          forceReconnect = false;
          const result = await this.runOperationAttemptAsync('GetInstalledTraces', () => this.protocolSession.getInstalledTraces(false), this.config.requestTimeout, subscription.stopToken);
          this.throwIfError('GetInstalledTraces', result.result);
          const resolved = S7CommPlusClient.resolveInstalledTrace(subscription.traceReference, result.traces);
          if (!resolved) throw this.createException('ReattachTisTraceSubscription', S7Consts.errCliItemNotAvailable);
          const attached = await this.runOperationAttemptAsync('AttachTisTraceSubscription', () => this.protocolSession.attachTisTraceSubscription(resolved.reference.objectId, resolved.reference.name), this.config.requestTimeout, subscription.stopToken);
          this.throwIfError('AttachTisTraceSubscription', attached.result); subscription.updateTraceReference(resolved.reference); return attached.subscriptionObjectId;
        }, subscription.stopToken, false);
      } catch (error) {
        if (subscription.isStopRequested) break;
        if (error instanceof S7CommPlusException && error.errorCode === S7Consts.errTlsServerCertificateRejected) throw error;
        this.logClientMessage('warning', `Unable to reattach trace ${subscription.traceReference.persistentId} on ${this.endpoint}; retrying.`, error as Error);
      }
      await delay(reconnectDelay, undefined, { signal: subscription.stopToken }); reconnectDelay = Math.min(30000, reconnectDelay * 2);
    }
    throw new DOMException('Operation aborted', 'AbortError');
  }
  private async tryDeleteSubscriptionAsync(operation: string, subscription: S7CommPlusSubscription,
    options: S7CommPlusSubscriptionOptions, deleteSubscription: () => Promise<number>, generation = this.sessionGeneration): Promise<void> {
    if (!requireClrReference(options).deleteOnStop || generation !== this.sessionGeneration || !this.transport || this.sessionInvalidated) return;
    const fault = requireClrReference(subscription).faultException;
    if (fault && S7CommPlusErrorClassifier.isConnectionDefinitelyClosed(fault.errorCode)) {
      this.logClientMessage('debug', `Skipping ${operation} for ${this.endpoint} because the subscription already observed connection loss ${fault.errorCode}.`);
      return;
    }
    try {
      const result = await this.runWithTimeoutAsync(operation, () => this.run(operation,
        () => generation === this.sessionGeneration ? deleteSubscription() : Promise.resolve(0), undefined, false), this.config.disconnectTimeout);
      if (result !== 0) {
        const exception = S7CommPlusErrorClassifier.createException(operation, this.endpoint, result, this.protocolSession.lastErrorDetail);
        this.raiseCommunicationError(exception); subscription.markFaulted(exception);
        this.logClientMessage('warning', `PLC subscription delete for ${this.endpoint} returned error ${result}.`);
      }
    } catch (error) {
      if (!(error instanceof S7CommPlusException)) throw error;
      this.raiseCommunicationError(error); subscription.markFaulted(error);
      this.logClientMessage('warning', `PLC subscription delete for ${this.endpoint} failed or timed out.`, error);
    }
  }
  getActiveAlarms(languageId: number, textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null, signal?: AbortSignal) {
    return this.executeReadOperationAsync('getActiveAlarms', () => this.protocolSession.getActiveAlarms(languageId, textListResolver), signal);
  }
  getActiveAlarmsAsync(signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]>;
  getActiveAlarmsAsync(languageId: number, signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]>;
  getActiveAlarmsAsync(textLists: S7CommPlusTextListCatalog | null, signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]>;
  getActiveAlarmsAsync(languageId: number, textLists: S7CommPlusTextListCatalog | null, signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]>;
  getActiveAlarmsAsync(languageOrCatalogOrSignal: number | S7CommPlusTextListCatalog | AbortSignal | null = 0,
    catalogOrSignal?: S7CommPlusTextListCatalog | AbortSignal | null, signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]> {
    const languageId = typeof languageOrCatalogOrSignal === 'number' ? languageOrCatalogOrSignal : 0;
    if (!Number.isInteger(languageId) || languageId < 0 || languageId > 0x7fffffff)
      throw Object.assign(new RangeError("Language ids must be positive LCID values. (Parameter 'languageId')"), { name: 'ArgumentOutOfRangeException', paramName: 'languageId' });
    const cancellation = languageOrCatalogOrSignal instanceof AbortSignal ? languageOrCatalogOrSignal
      : catalogOrSignal instanceof AbortSignal ? catalogOrSignal : signal;
    const catalog = typeof languageOrCatalogOrSignal === 'number' ? catalogOrSignal instanceof AbortSignal ? null : catalogOrSignal ?? null
      : languageOrCatalogOrSignal instanceof AbortSignal ? null : languageOrCatalogOrSignal;
    if (catalog !== null && !(catalog instanceof S7CommPlusTextListCatalog)) throw new TypeError('Text-list catalog required');
    return this.getActiveAlarmsCoreAsync(languageId, S7CommPlusClient.createTextListResolver(catalog), cancellation);
  }
  private getActiveAlarmsCoreAsync(alarmTextLanguageId: number,
    textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null,
    signal?: AbortSignal): Promise<readonly S7CommPlusAlarm[]> {
    return this.executeReadOperationAsync('GetActiveAlarms', async () => {
      const { result, alarmList } = await this.protocolSession.getActiveAlarms(alarmTextLanguageId, textListResolver);
      this.throwIfError('GetActiveAlarms', result);
      return (alarmList ?? []).filter((alarm): alarm is S7CommPlusAlarm => alarm !== null);
    }, signal);
  }
  private static createTextListResolver(textLists: S7CommPlusTextListCatalog | null): ((name: string, value: bigint, languageId: number) => string | null) | null {
    return textLists === null ? null : Object.assign(textLists.resolveText.bind(textLists), { languageIds: textLists.languageIds });
  }
  getAlarmClassesAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetAlarmClasses', async () => {
      const { result, classes } = await this.protocolSession.getAlarmClasses();
      this.throwIfError('GetAlarmClasses', result);
      return classes ?? [];
    }, signal);
  }
  private async tryReadAlarmClassNamesCoreAsync(timeout: number, signal?: AbortSignal): Promise<ReadonlyMap<number, string>> {
    signal?.throwIfAborted();
    try {
      // Wait for this optional read to finish before starting a subscription on the same connection.
      const { result, classes } = await this.operationAttempt.run(
        { timeout: Math.ceil(timeout), generation: this.sessionGeneration, expired: false },
        () => this.protocolSession.getAlarmClasses());
      signal?.throwIfAborted();
      if (result === 0 && classes != null) {
        const names = new Map<number, string>([[33, 'Acknowledgement'], [34, 'No Acknowledgement']]);
        for (const item of classes) names.set(item.id, item.name);
        return names;
      }
    } catch (error) {
      signal?.throwIfAborted();
      this.logClientMessage('debug', 'Alarm class metadata could not be read; subscribing without class names.', error as Error);
    }
    return new Map();
  }
  getTextListsAsync(signal?: AbortSignal): Promise<S7CommPlusTextListCatalog>;
  getTextListsAsync(languageIds: Iterable<number> | null, signal?: AbortSignal): Promise<S7CommPlusTextListCatalog>;
  getTextListsAsync(languageIdsOrSignal: Iterable<number> | AbortSignal | null = null, signal?: AbortSignal): Promise<S7CommPlusTextListCatalog> {
    const cancellation = languageIdsOrSignal instanceof AbortSignal ? languageIdsOrSignal : signal;
    const languageIds = languageIdsOrSignal instanceof AbortSignal ? [] : [...(languageIdsOrSignal ?? [])];
    if (languageIds.some(id => !Number.isInteger(id) || id < 0 || id > 0xffff))
      throw Object.assign(new RangeError("Language ids must be positive LCID values. (Parameter 'languageIds')"), { name: 'ArgumentOutOfRangeException', paramName: 'languageIds' });
    return this.executeReadOperationAsync('GetTextLists', async () => {
      const { result, catalog } = await this.protocolSession.getTextLists(languageIds);
      this.throwIfError('GetTextLists', result); return catalog ?? S7CommPlusTextListCatalog.empty;
    }, cancellation);
  }
  exploreASAlarms(languageId: number, signal?: AbortSignal) {
    return this.executeReadOperationAsync('exploreASAlarms', async () => {
      const alarms = new Map<bigint, AlarmData>();
      const result = await this.alarmBrowse.exploreASAlarms(alarms, languageId);
      return { result, alarms };
    }, signal);
  }
  getCpuCycleTime(signal?: AbortSignal) { return this.executeReadOperationAsync('getCpuCycleTime', () => this.protocolSession.getCpuCycleTime(), signal); }
  getCpuMemoryUsage(signal?: AbortSignal) { return this.executeReadOperationAsync('getCpuMemoryUsage', () => this.protocolSession.getCpuMemoryUsage(), signal); }
  getCpuInfo(signal?: AbortSignal) { return this.executeReadOperationAsync('getCpuInfo', () => this.protocolSession.getCpuInfo(), signal); }
  browseBlocks(signal?: AbortSignal) { return this.executeReadOperationAsync('browseBlocks', () => this.protocolSession.browseBlocks(), signal); }
  getBlockContent(relationId: number, signal?: AbortSignal) { return this.executeReadOperationAsync('getBlockContent', () => this.protocolSession.getBlockContent(relationId), signal); }
  getPlcStructureXml(signal?: AbortSignal) { return this.executeReadOperationAsync('getPlcStructureXml', () => this.protocolSession.getPlcStructureXml(), signal); }
  getSymbolComments(relationId: number, signal?: AbortSignal) { return this.executeReadOperationAsync('getSymbolComments', () => this.protocolSession.getSymbolComments(relationId), signal, this.config.browseTimeout); }
  private raiseCommunicationError(exception: S7CommPlusException): void {
    try { this.emit('communicationError', new S7CommPlusCommunicationErrorEventArgs(exception)); }
    catch (error) { this.recordClientCallbackFailure(error); throw error; }
  }
  private stateChanged(state: typeof this.currentState, exception: Error | null = null): void {
    if (this.currentState === state) return;
    const oldState = this.state; this.currentState = state;
    try { this.emit('connectionStateChanged', new S7CommPlusConnectionStateChangedEventArgs(oldState, this.state, exception)); }
    catch (error) { this.recordClientCallbackFailure(error); throw error; }
  }
  private recordClientCallbackFailure(error: unknown): void {
    if ((typeof error === 'object' && error !== null) || typeof error === 'function') this.clientCallbackFailures.getStore()?.add(error as object);
  }
  private isClientCallbackFailure(error: unknown): boolean {
    return ((typeof error === 'object' && error !== null) || typeof error === 'function') && this.clientCallbackFailures.getStore()?.has(error as object) === true;
  }
  private logClientMessage(level: string, message: string, error?: Error): void {
    try { this.legacyOptions.logger?.log(level, message, error); }
    catch (failure) { this.recordClientCallbackFailure(failure); throw failure; }
  }
  private close(error?: Error): void {
    this.sessionInvalidated = true;
    this.negotiatedMode = null;
    this.sessionGeneration++;
    const classified = error ? this.classifyOperationError('Receive', error) : null;
    this.protocolSession.closeTransport(this.config.disconnectTimeout,
      classified instanceof S7CommPlusException ? classified.errorCode
        : error instanceof ProtocolError ? S7Consts.errIsoInvalidPDU : S7Consts.errTCPNotConnected,
      error ?? new Error('Connection closed'));
    this.protocolSession.resetNotifications(classified instanceof S7CommPlusException ? classified.errorCode
      : error instanceof ProtocolError ? S7Consts.errIsoInvalidPDU : S7Consts.errTCPNotConnected);
    if (!error) this.stateChanged('disconnected');
  }
  private executeReadOperationAsync<T>(operation: string, action: () => Promise<T>, signal?: AbortSignal, timeout = this.config.requestTimeout): Promise<T> {
    return this.executeOperationAsync(operation, true, action, timeout, signal);
  }
  private executeSessionOperationAsync<T>(operation: string, action: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    return this.executeOperationAsync(operation, false, action, this.config.requestTimeout, signal);
  }
  private executeWriteOperationAsync<T>(operation: string, action: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!this.config.enableWrites) throw new S7CommPlusWriteDisabledException(this.endpoint);
    return this.executeOperationAsync(operation, false, action, this.config.requestTimeout, signal);
  }
  private executeOperationAsync<T>(operation: string, allowReconnect: boolean, action: () => Promise<T>, timeout: number, signal?: AbortSignal): Promise<T> {
    const effectiveTimeout = this.operationTimeout.getStore() ?? timeout;
    return this.run(operation, async () => {
      try { return await action(); }
      catch (cause) { throw this.classifyOperationBodyError(operation, cause, effectiveTimeout); }
    }, signal, true, undefined, allowReconnect, timeout);
  }
  private run<T>(operation: string, action: () => Promise<T>, signal?: AbortSignal, requireConnection = true,
    onGateAcquired?: () => void, allowReconnect = false, requestTimeout = this.config.requestTimeout, perBatchTimeout = false): Promise<T> {
    const ownsOperationAttempts = ['CreateTagSubscription', 'CreateAlarmSubscription', 'CreateTisWatchSubscription', 'CreateTisTraceSubscription', 'AttachTisTraceSubscription', 'ReattachTisTraceSubscription'].includes(operation);
    // Ordinary calls check the client first; subscription creation and invalidation
    // encounter the disposed gate first. Retain its C# diagnostic name without a CLR dependency.
    if (operation !== 'disconnect') {
      try { this.throwIfDisposed(ownsOperationAttempts || operation === 'InvalidateSymbolCatalog'
        ? 'System.Threading.SemaphoreSlim' : 'S7CommPlusClient'); }
      catch (error) { return Promise.reject(error); }
    }
    let gateAcquired = false;
    const subscriptionCleanup = ['DeleteTagSubscription', 'DeleteAlarmSubscription', 'DeleteTisWatchSubscription', 'DeleteTisTraceSubscription'].includes(operation);
    const dedicated = operation === 'connect' || operation === 'disconnect'
      || operation === 'WaitForTisWatchNotifications' || operation === 'WaitForTisTraceNotifications' || subscriptionCleanup;
    const timeout = operation === 'connect' ? this.config.connectTimeout * (this.config.securityMode === S7CommPlusSecurityMode.Auto ? 2 : 1)
      : operation === 'disconnect' || subscriptionCleanup ? this.config.disconnectTimeout
      : this.operationTimeout.getStore() ?? requestTimeout;
    const next = this.queue.then(() => this.clientCallbackFailures.run(new WeakSet(), async () => {
      this.throwIfDisposed('System.Threading.SemaphoreSlim');
      signal?.throwIfAborted();
      gateAcquired = true;
      onGateAcquired?.();
      this.throwIfDisposed();
      try {
        if (requireConnection) await this.ensureConnectedCoreAsync(signal);
        // Disconnect owns its cleanup deadline; subscription creation owns its C# operation attempts.
        try { return operation === 'disconnect' || ownsOperationAttempts || perBatchTimeout
          ? await action() : await this.runOperationAttempt(operation, action, timeout, dedicated, signal); }
        catch (cause) {
          if (perBatchTimeout && signal?.aborted && cause === signal.reason) throw cause;
          if (!this.isClientCallbackFailure(cause) && (cause instanceof ProtocolError || cause instanceof RangeError)) this.close(cause);
          const error = this.classifyOperationError(operation, cause);
          if (!allowReconnect || !requireConnection || !this.config.autoReconnect
            || !(error instanceof S7CommPlusException) || !error.isTransient) throw error;
          this.raiseCommunicationError(error);
          this.logClientMessage('warning', `Transient ${operation} failure for ${this.endpoint}; reconnecting and retrying once.`, error);
          await this.reconnectCore(signal);
          return await this.runOperationAttempt(operation, action, timeout, dedicated, signal);
        }
      }
      catch (cause) {
        if (perBatchTimeout && signal?.aborted && cause === signal.reason) throw cause;
        if (!this.isClientCallbackFailure(cause) && (cause instanceof ProtocolError || cause instanceof RangeError)) this.close(cause);
        const error = this.classifyOperationError(operation, cause);
        if (requireConnection && error instanceof S7CommPlusException) {
          this.raiseCommunicationError(error);
          if (error.isTransient) this.stateChanged('faulted', error);
        }
        throw error;
      }
    }));
    this.queue = next.catch(() => {});
    if (!signal) return next;
    // Cancel the public wait promptly even while another operation owns the gate.
    // The queued action still checks the signal before acquiring any session state.
    return new Promise<T>((resolve, reject) => {
      const abort = () => {
        if (!gateAcquired) reject(signal.reason ?? new DOMException('Operation aborted', 'AbortError'));
      };
      if (signal.aborted) { abort(); return; }
      signal.addEventListener('abort', abort, { once: true });
      next.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
    });
  }
  private async runOperationAttemptAsync<T>(operation: string, action: () => Promise<T>, timeout: number, signal?: AbortSignal): Promise<T> {
    // Async-local timeout changes restore the caller's session defaults after this attempt, as in C#.
    return this.operationAttempt.run({ timeout: Math.ceil(timeout), generation: this.sessionGeneration, expired: false },
      () => this.runWithTimeoutAsync(operation, action, timeout, signal));
  }
  private async runOperationAttempt<T>(operation: string, action: () => Promise<T>, timeout: number, dedicated: boolean, signal?: AbortSignal): Promise<T> {
    let cancelDeadline: (() => void) | undefined;
    let abort: (() => void) | undefined;
    const context = { timeout: dedicated ? Math.max(1, Math.trunc(this.config.requestTimeout)) : Math.ceil(timeout),
      generation: operation === 'connect' ? undefined : this.sessionGeneration, expired: false };
    const cancellation = signal ? new Promise<never>((_resolve, reject) => {
      abort = () => {
        context.expired = true;
        const name = operation === 'connect' ? 'Connect' : operation;
        const error = new S7CommPlusConnectionException(name, this.endpoint, S7Consts.errCliFunctionRefused, true,
          `${name} failed for PLC ${this.endpoint}.`, signal.reason);
        reject(error);
        if (operation !== 'WaitForTisWatchNotifications' && operation !== 'WaitForTisTraceNotifications'
          && !['DeleteTagSubscription', 'DeleteAlarmSubscription', 'DeleteTisWatchSubscription', 'DeleteTisTraceSubscription'].includes(operation)) this.close(error);
      };
      if (signal.aborted) abort(); else signal.addEventListener('abort', abort, { once: true });
    }) : undefined;
    const deadline = new Promise<never>((_resolve, reject) => {
      cancelDeadline = scheduleOperationDeadline(() => {
        context.expired = true;
        const error = new S7CommPlusTimeoutException(operation, this.endpoint, S7Consts.errCliJobTimeout,
          `${operation} timed out after ${formatTimeSpanMilliseconds(timeout)}.`,
          Object.assign(new Error('The operation has timed out.'), { name: 'TimeoutException' }));
        if (operation !== 'WaitForTisWatchNotifications' && operation !== 'WaitForTisTraceNotifications'
          && !['DeleteTagSubscription', 'DeleteAlarmSubscription', 'DeleteTisWatchSubscription', 'DeleteTisTraceSubscription'].includes(operation)) this.close(error);
        reject(error);
      }, timeout);
    });
    try {
      return await Promise.race([...(cancellation ? [cancellation] : []), this.operationAttempt.run(context, action), deadline]);
    } finally { cancelDeadline?.(); if (abort) signal?.removeEventListener('abort', abort); }
  }
  private async runWithTimeoutAsync<T>(operation: string, action: () => Promise<T>, timeout: number, signal?: AbortSignal): Promise<T> {
    let cancelDeadline: (() => void) | undefined;
    let abort: (() => void) | undefined;
    const cancellationMarker = Symbol('operation cancellation');
    const cancellation = signal ? new Promise<never>((_resolve, reject) => {
      // An arbitrary caller reason may itself be a PLC exception; keep cancellation distinct.
      abort = () => reject(cancellationMarker);
      if (signal.aborted) abort();
      else signal.addEventListener('abort', abort, { once: true });
    }) : undefined;
    const deadline = new Promise<never>((_resolve, reject) => {
      cancelDeadline = scheduleOperationDeadline(() => reject(new S7CommPlusTimeoutException(operation, this.endpoint,
        S7Consts.errCliJobTimeout, `${operation} timed out after ${formatTimeSpanMilliseconds(timeout)}.`,
        Object.assign(new Error('The operation has timed out.'), { name: 'TimeoutException' }))), timeout);
    });
    try {
      requireClrArgument(action, 'function');
      return await Promise.race([Promise.resolve().then(action), deadline, ...(cancellation ? [cancellation] : [])]);
    }
    catch (error) {
      if (error instanceof S7CommPlusException) throw error;
      if ((error as Error)?.name === 'TimeoutException') throw new S7CommPlusTimeoutException(operation, this.endpoint,
        S7Consts.errCliJobTimeout, `${operation} timed out after ${formatTimeSpanMilliseconds(timeout)}.`, error as Error);
      throw new S7CommPlusConnectionException(operation, this.endpoint, S7Consts.errCliFunctionRefused, true,
        `${operation} failed for PLC ${this.endpoint}.`, (error === cancellationMarker ? signal?.reason : error) as Error);
    } finally { cancelDeadline?.(); if (abort) signal?.removeEventListener('abort', abort); }
  }
  private classifyOperationError(operation: string, cause: unknown): Error {
    if (cause instanceof S7CommPlusError || cause instanceof S7CommPlusException) return cause;
    // Preserve C#'s typed catch boundaries for callbacks outside protocol calls.
    if (this.isClientCallbackFailure(cause)) return cause as Error;
    const message = (cause as Error).message, code = (cause as NodeJS.ErrnoException).code;
    let errorCode: number | undefined;
    if (code === 'ECONNRESET' || message === 'PLC transport closed' || message === 'TLS connection closed') errorCode = S7Consts.errTCPConnectionReset;
    else if (code === 'ECONNREFUSED') errorCode = S7Consts.errTCPConnectionFailed;
    else if (code === 'ETIMEDOUT' || message === 'PLC connection timed out') errorCode = S7Consts.errTCPConnectionTimeout;
    else if (message.startsWith('PLC request timed out')) errorCode = S7Consts.errCliJobTimeout;
    else if (message === 'Legacy packet digest mismatch') errorCode = S7Consts.errS7CommPlusDigestMismatch;
    else if (message === 'Legacy request exceeds single-frame payload limit') errorCode = S7Consts.errS7CommPlusLegacyRequestTooLarge;
    else if (cause instanceof ProtocolError) errorCode = S7Consts.errIsoInvalidPDU;
    else if (message === 'Client is not connected') errorCode = S7Consts.errTCPNotConnected;
    if (errorCode !== undefined) return S7CommPlusErrorClassifier.createException(operation, this.endpoint, errorCode, message);
    return new S7CommPlusConnectionException(operation, this.endpoint, S7Consts.errCliFunctionRefused, true,
      `${operation} failed for PLC ${this.endpoint}.`, cause as Error);
  }
  private classifyOperationBodyError(operation: string, cause: unknown, timeout: number): Error {
    if (cause instanceof S7CommPlusException || this.isClientCallbackFailure(cause)) return cause as Error;
    if ((cause as Error)?.name === 'TimeoutException') return new S7CommPlusTimeoutException(operation, this.endpoint,
      S7Consts.errCliJobTimeout, `${operation} timed out after ${formatTimeSpanMilliseconds(timeout)}.`, cause as Error);
    // A thrown decoder exception crosses RunWithTimeoutAsync's generic catch in C#.
    // A returned invalid-PDU status is already a typed, nontransient PLC exception.
    if (cause instanceof ProtocolError || cause instanceof RangeError) return new S7CommPlusConnectionException(operation,
      this.endpoint, S7Consts.errCliFunctionRefused, true, `${operation} failed for PLC ${this.endpoint}.`, cause);
    return this.classifyOperationError(operation, cause);
  }
  connect(signal?: AbortSignal): Promise<void> {
    return this.run('connect', () => this.connectCore(signal), signal, false);
  }
  private async ensureConnectedCoreAsync(signal?: AbortSignal): Promise<void> {
    if (this.isConnected) return;
    if (!this.connectOnDemand) throw new Error('Client is not connected');
    await this.runOperationAttempt('connect', () => this.connectCore(signal),
      this.config.connectTimeout * (this.config.securityMode === S7CommPlusSecurityMode.Auto ? 2 : 1), true, signal);
  }
  private async connectCore(signal?: AbortSignal, connectingState: 'connecting' | 'reconnecting' = 'connecting'): Promise<void> {
      if (this.isConnected) return;
      this.observedCertificate = null;
      const options = this.legacyOptions.clone();
      this.stateChanged(connectingState);
      this.sessionCreated = true;
      this.logClientMessage('information', `Connecting to PLC ${this.endpoint}.`);
      const attempt = this.operationAttempt.getStore();
      try {
        const result = await this.protocolSession.connect({ ...this.config, connectTimeout: Math.max(1, Math.trunc(this.config.connectTimeout)) }, options, signal, () => {
          if (attempt?.expired) throw new Error('Operation deadline expired');
          this.stateChanged(connectingState); this.sessionInvalidated = false;
        }, this.config.securityMode);
        if (attempt?.expired) return;
        this.observedCertificate = options.observedServerCertificate;
        this.legacyOptions.negotiatedSecurityMode = options.negotiatedSecurityMode;
        this.legacyOptions.legacyPublicKeyFingerprintOverride = options.legacyPublicKeyFingerprintOverride;
        if (typeof result === 'number' && result !== 0) {
          const exception = this.createException('Connect', result);
          this.sessionCreated = false;
          throw exception;
        }
        const cached = await this.protocolSession.getCachedCommunicationResources?.();
        if (attempt?.expired) return;
        signal?.throwIfAborted();
        const limits = cached?.result === 0 ? cached.resources : null;
        this.tagsPerReadRequestMax = Math.max(1, limits?.tagsPerReadRequestMax ?? 20);
        this.tagsPerWriteRequestMax = Math.max(1, limits?.tagsPerWriteRequestMax ?? 20);
        this.negotiatedMode = this.protocolSession.negotiatedSecurityMode; this.stateChanged('connected');
        this.logClientMessage('information', `Connected to PLC ${this.endpoint}.`);
      } catch (e) {
        const error = this.classifyOperationBodyError('Connect', e,
          this.config.connectTimeout * (this.config.securityMode === S7CommPlusSecurityMode.Auto ? 2 : 1));
        if (!attempt?.expired && !this.isClientCallbackFailure(e)) {
          this.observedCertificate = options.observedServerCertificate;
          this.close(error);
          if (error instanceof S7CommPlusException && error.errorCode === S7Consts.errTlsServerCertificateRejected)
            this.stateChanged('faulted', error);
        }
        throw error;
      }
  }
  disconnect(signal?: AbortSignal): Promise<void> {
    if (this.disposed) return Promise.resolve();
    return this.run('disconnect', () => this.disconnectCore(signal), signal, false);
  }
  private async reconnectCore(signal?: AbortSignal): Promise<void> {
    this.stateChanged('reconnecting');
    await this.disconnectCore(signal);
    await this.runOperationAttempt('connect', () => this.connectCore(signal, 'reconnecting'),
      this.config.connectTimeout * (this.config.securityMode === S7CommPlusSecurityMode.Auto ? 2 : 1), true, signal);
  }
  private async disconnectCore(signal?: AbortSignal): Promise<void> {
    if (!this.sessionCreated && !this.transport && this.currentState === 'disconnected') return;
    const sessionExists = this.sessionCreated || this.transport !== undefined;
    this.stateChanged('disconnecting');
    this.sessionCreated = false;
    let failure: Error | undefined;
    try {
      if (sessionExists) {
        try {
          const result = await this.runOperationAttempt('Disconnect', async () => {
            try {
              // C# starts the captured disconnect body even when WaitAsync has
              // already observed cancellation. Transport ownership guards keep
              // its late cleanup separate from a replacement connection.
              return await this.protocolSession.tryDisconnect(Math.max(1, Math.trunc(this.config.disconnectTimeout)));
            } catch (cause) { throw this.classifyOperationBodyError('Disconnect', cause, this.config.disconnectTimeout); }
          }, this.config.disconnectTimeout, true, signal);
          if (result !== 0) {
            // C# detaches the session before disconnecting, so its error has no session detail.
            const exception = S7CommPlusErrorClassifier.createException('Disconnect', this.endpoint, result);
            this.raiseCommunicationError(exception);
            this.logClientMessage('warning', `PLC disconnect for ${this.endpoint} returned error ${result}.`);
          }
        } catch (cause) {
          const classified = this.classifyOperationError('Disconnect', cause);
          if (this.isClientCallbackFailure(cause) && !(classified instanceof S7CommPlusException)) throw cause;
          const exception = classified instanceof S7CommPlusException ? classified
            : new S7CommPlusConnectionException('Disconnect', this.endpoint, S7Consts.errCliFunctionRefused, true,
              `Disconnect failed for PLC ${this.endpoint}.`, classified);
          this.raiseCommunicationError(exception);
          this.logClientMessage('warning', `PLC disconnect for ${this.endpoint} failed or timed out.`, exception);
        }
      }
      this.stateChanged('disconnected');
    } catch (cause) { failure = cause as Error; throw cause; }
    finally { this.close(failure); }
  }
  async dispose(): Promise<void> {
    if (this.disposed) return;
    let failure: Error | undefined;
    try { await this.disconnect(); }
    catch (error) {
      failure = error as Error;
      this.logClientMessage('warning', `Error while disposing S7CommPlusClient for ${this.endpoint}.`, failure);
    } finally {
      this.disposed = true;
      // Native sockets still need releasing when a callback interrupted C#'s state transition.
      this.close(failure);
    }
  }
  async [Symbol.asyncDispose](): Promise<void> { await this.dispose(); }
  connectAsync(signal?: AbortSignal): Promise<void> { return this.connect(signal); }
  disconnectAsync(signal?: AbortSignal): Promise<void> { return this.disposed ? Promise.resolve() : this.disconnect(signal); }
  disposeAsync(): Promise<void> { return this.dispose(); }
  private throwIfDisposed(objectName = 'S7CommPlusClient'): void {
    if (!this.disposed) return;
    const error = new Error(`Cannot access a disposed object.\nObject name: '${objectName}'.`);
    error.name = 'ObjectDisposedException';
    throw Object.assign(error, { objectName });
  }
  private static byteRange(area: number | S7CommPlusMemoryArea, offset: number, count: number): ItemAddress {
    let address: ItemAddress;
    if (typeof area === 'number') {
      if (!Number.isInteger(area) || area < 1 || area > 65535) throw new RangeError('dbNumber');
      address = ItemAddress.datablock(area);
    } else {
      let id: number;
      switch (area) {
        case S7CommPlusMemoryArea.Inputs: id = Ids.NativeObjects_theIArea_Rid; break;
        case S7CommPlusMemoryArea.Outputs: id = Ids.NativeObjects_theQArea_Rid; break;
        case S7CommPlusMemoryArea.Markers: id = Ids.NativeObjects_theMArea_Rid; break;
        default: throw new RangeError('area');
      }
      address = new ItemAddress(id, Ids.ControllerArea_ValueActual);
    }
    integer(offset, 0x7fffffff, 'byteOffset');
    if (!integer(count, 0x7fffffff, 'byteCount')) throw new RangeError('byteCount');
    address.addLocalId(3); // ClassicBlobLocalId
    address.addLocalId(offset);
    address.addLocalId(count);
    return address;
  }
  private throwIfByteRangeError(operation: string, address: ItemAddress, itemError: bigint): void {
    if (itemError !== 0n) throw new S7CommPlusException(operation, this.endpoint, S7Consts.errCliFunctionRefused, false,
      `PLC item error 0x${itemError.toString(16).toUpperCase().padStart(16, '0')} for byte range ${address.getAccessString()}.`);
  }
  async readBytesAsync(area: number | S7CommPlusMemoryArea, byteOffset: number, byteCount: number, signal?: AbortSignal): Promise<Buffer> {
    const address = S7CommPlusClient.byteRange(area, byteOffset, byteCount);
    const { value, itemError } = (await this.readAsync([address], signal)).items[0];
    this.throwIfByteRangeError('ReadBytes', address, itemError);
    const data = value instanceof ValueBlob || value instanceof ValueByteArray || value instanceof ValueUSIntArray
      ? value.getValue() : value instanceof ValueByte || value instanceof ValueUSInt ? [value.getValue()] : null;
    if (data?.length !== byteCount)
      throw new S7CommPlusException('ReadBytes', this.endpoint, S7Consts.errCliInvalidPlcAnswer, false,
        `The PLC did not return the requested ${byteCount}-byte range at ${address.getAccessString()}.`);
    return Buffer.from(data);
  }
  async writeBytesAsync(area: number | S7CommPlusMemoryArea, byteOffset: number, data: Uint8Array, signal?: AbortSignal): Promise<void> {
    requireClrArgument(data, 'data');
    const address = S7CommPlusClient.byteRange(area, byteOffset, data.length);
    const result = await this.writeAsync([address], [new ValueBlob(0, data)], signal);
    this.throwIfByteRangeError('WriteBytes', address, result.items[0].itemError);
  }
  readAsync(addresses: Iterable<ItemAddress>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusReadResult>>;
  readAsync(tags: Iterable<PlcTag>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusTagReadResult>>;
  async readAsync(items: Iterable<ItemAddress | PlcTag>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusReadResult | S7CommPlusTagReadResult>> {
    if (items == null) throw new TypeError('Addresses or tags are required');
    const list = [...items];
    if (!list.length) return new S7CommPlusBatchResult([]);
    if (list.some(item => item == null)) throw new TypeError('Read list cannot contain null entries.');
    if (list[0] instanceof PlcTag) {
      if (!list.every(item => item instanceof PlcTag)) throw new TypeError('Read list must contain only tags or only addresses.');
      return this.readTagsAsync(list as PlcTag[], signal);
    }
    if (!list.every(item => item instanceof ItemAddress)) throw new TypeError('Read list must contain only tags or only addresses.');
    const addresses = list as ItemAddress[];
    return this.executeReadOperationAsync('Read', async () => {
      const { result, values, errors } = await this.protocolSession.readValues(addresses);
      this.throwIfError('Read', result);
      return new S7CommPlusBatchResult(addresses.map((address, index) =>
        new S7CommPlusReadResult(address, values[index] ?? null, errors[index] ?? 0xffffffffffffffffn)));
    }, signal);
  }
  writeAsync(tags: Iterable<PlcTag>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusWriteResult>>;
  writeAsync(tags: Iterable<PlcTag>, progress: WriteProgressCallback | null, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusWriteResult>>;
  writeAsync(addresses: Iterable<ItemAddress>, values: Iterable<ProtocolValue>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusWriteResult>>;
  async writeAsync(items: Iterable<PlcTag | ItemAddress>, valuesOrSignal?: Iterable<ProtocolValue> | AbortSignal | WriteProgressCallback | null,
    signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusWriteResult>> {
    if (valuesOrSignal === undefined || valuesOrSignal instanceof AbortSignal)
      return this.writeTagsAsync(items as Iterable<PlcTag>, valuesOrSignal);
    if (typeof valuesOrSignal === 'function')
      return this.writeTagsAsync(items as Iterable<PlcTag>, signal, valuesOrSignal);
    if (items == null) throw new TypeError('Addresses are required');
    if (valuesOrSignal === null) {
      const tags = [...items];
      if (tags.length === 0 || !tags.every(item => item instanceof PlcTag)) throw new TypeError('Values are required');
      return this.writeTagsAsync(tags, signal, null);
    }
    const addresses = [...items] as ItemAddress[], values = [...valuesOrSignal];
    if (addresses.length !== values.length) throw new TypeError('Address and value counts must match.');
    if (!addresses.length) return new S7CommPlusBatchResult([]);
    return this.executeWriteOperationAsync('Write', async () => {
      const { result, errors } = await this.protocolSession.writeValues(addresses, values);
      this.throwIfError('Write', result);
      return new S7CommPlusBatchResult(addresses.map((address, index) =>
        new S7CommPlusWriteResult(address, errors[index] ?? 0xffffffffffffffffn)));
    }, signal);
  }
  read(addresses: readonly ItemAddress[], signal?: AbortSignal): Promise<ReadResult[]> {
    const copy = addresses.map(a => new ItemAddress(a.accessArea, a.accessSubArea, a.copyLocalIds(), a.symbolCrc));
    return this.executeReadOperationAsync('read', async () => {
      signal?.throwIfAborted(); return this.readCore(copy);
    }, signal);
  }
  browse(expandPrimitiveArrayElements = true, signal?: AbortSignal) {
    return this.executeReadOperationAsync('browse', () => this.protocolSession.browseVariables(expandPrimitiveArrayElements), signal, this.config.browseTimeout);
  }
  browseAsync(signal?: AbortSignal): Promise<readonly VarInfo[]>;
  browseAsync(options: S7CommPlusBrowseOptions | null, signal?: AbortSignal): Promise<readonly VarInfo[]>;
  browseAsync(optionsOrSignal: S7CommPlusBrowseOptions | AbortSignal | null = new S7CommPlusBrowseOptions(), signal?: AbortSignal): Promise<readonly VarInfo[]> {
    const options = optionsOrSignal instanceof AbortSignal ? new S7CommPlusBrowseOptions() : optionsOrSignal;
    if (optionsOrSignal instanceof AbortSignal) signal = optionsOrSignal;
    const expand = requireClrArgument(options, 'options').expandPrimitiveArrayElements;
    return this.executeReadOperationAsync('Browse', async () => {
      const reply = await this.protocolSession.browseVariables(expand); this.throwIfError('Browse', reply.result); return reply.varInfoList ?? [];
    }, signal, this.config.browseTimeout);
  }
  private throwIfError(operation: string, result: number): void {
    if (result !== 0) throw this.createException(operation, result);
  }
  private throwIfTisWatchError(operation: string, errorCode: number): void {
    if (errorCode === 0) return;
    throw this.createTisWatchException(operation, errorCode);
  }
  private createTisWatchException(operation: string, errorCode: number): S7CommPlusException {
    const diagnostic = this.protocolSession.lastTisWatchDiagnostic;
    const effectiveOperation = isNullOrWhiteSpace(diagnostic) ? operation : `${operation}: ${diagnostic}`;
    return this.createException(effectiveOperation, errorCode);
  }
  private throwIfAlarmSubscriptionError(operation: string, errorCode: number): void {
    if (errorCode === 0) return;
    throw this.createAlarmSubscriptionException(operation, errorCode);
  }
  private createAlarmSubscriptionException(operation: string, errorCode: number): S7CommPlusException {
    const diagnostic = this.protocolSession.lastAlarmSubscriptionDiagnostic;
    const effectiveOperation = isNullOrWhiteSpace(diagnostic) ? operation : `${operation}: ${diagnostic}`;
    return this.createException(effectiveOperation, errorCode);
  }
  private createException(operation: string, errorCode: number): S7CommPlusException {
    return S7CommPlusErrorClassifier.createException(operation, this.endpoint, errorCode, this.protocolSession.lastErrorDetail);
  }
  private get endpoint(): string { return `${this.config.address}:${this.config.port}`; }
  getCpuInfoAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetCpuInfo', async () => { const r = await this.protocolSession.getCpuInfo(); this.throwIfError('GetCpuInfo', r.result); return r.cpuInfo; }, signal);
  }
  getOnlineCapabilitiesAsync(signal?: AbortSignal): Promise<Buffer> {
    return this.executeReadOperationAsync('GetOnlineCapabilities', async () => {
      const { result, capabilities } = await this.protocolSession.getOnlineCapabilities();
      this.throwIfError('GetOnlineCapabilities', result);
      return capabilities ?? emptyByteArray;
    }, signal);
  }
  getCommunicationResourcesAsync(signal?: AbortSignal): Promise<S7CommPlusCommunicationResources> {
    return this.executeReadOperationAsync('GetCommunicationResources', async () => {
      const { result, resources } = await this.protocolSession.getCommunicationResources();
      this.throwIfError('GetCommunicationResources', result);
      const snapshot = new S7CommPlusCommunicationResources(resources);
      this.tagsPerReadRequestMax = Math.max(1, snapshot.tagsPerReadRequestMax);
      this.tagsPerWriteRequestMax = Math.max(1, snapshot.tagsPerWriteRequestMax);
      return snapshot;
    }, signal);
  }
  getCpuStateAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetCpuState', async () => { const r = await this.protocolSession.getCpuState(); this.throwIfError('GetCpuState', r.result); return r.cpuState; }, signal);
  }
  getCpuCycleTimeAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetCpuCycleTime', async () => { const r = await this.protocolSession.getCpuCycleTime(); this.throwIfError('GetCpuCycleTime', r.result); return r.cycleTime; }, signal);
  }
  getCpuMemoryUsageAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetCpuMemoryUsage', async () => { const r = await this.protocolSession.getCpuMemoryUsage(); this.throwIfError('GetCpuMemoryUsage', r.result); return r.memoryUsage; }, signal);
  }
  getCpuCultureInfoAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetCpuCultureInfo', async () => { const r = await this.protocolSession.getCpuCultureInfo(); this.throwIfError('GetCpuCultureInfo', r.result); return r.cultureInfo; }, signal);
  }
  browseBlocksAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('BrowseBlocks', async () => { const r = await this.protocolSession.browseBlocks(); this.throwIfError('BrowseBlocks', r.result); return r.exploreData ?? []; }, signal);
  }
  browseBlocksWithChangeStampsAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('BrowseBlocksWithChangeStamps', async () => {
      const stamps = new Map<number, string>();
      const reply = await (this.protocolSession.browseBlocksWithChangeStamps?.(stamps) ?? this.protocolSession.browseBlocks());
      this.throwIfError('BrowseBlocksWithChangeStamps', reply.result);
      return { blocks: reply.exploreData ?? [], stamps };
    }, signal, this.config.browseTimeout);
  }
  getPlcStructureHashAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetPlcStructureHash', async () => {
      const { result, hash } = await this.protocolSession.getPlcStructureHash();
      this.throwIfError('GetPlcStructureHash', result);
      return hash;
    }, signal);
  }
  resolveDbMembersAsync(dbRelationId: number, paths: Iterable<string>, signal?: AbortSignal) {
    const requested = prepareDbPaths(dbRelationId, paths);
    return this.executeReadOperationAsync('ResolveDbMembers', () => resolveDbMembers(this.protocolSession, dbRelationId,
      requested, false, code => this.throwIfError('ResolveDbMembers', code), signal), signal, this.config.browseTimeout);
  }
  resolvePublishedDbMembersAsync(dbRelationId: number, paths: Iterable<string>, signal?: AbortSignal) {
    const requested = prepareDbPaths(dbRelationId, paths);
    return this.executeReadOperationAsync('ResolveDbMembers', () => resolveDbMembers(this.protocolSession, dbRelationId,
      requested, true, code => this.throwIfError('ResolveDbMembers', code), signal), signal, this.config.browseTimeout);
  }
  getBlockContentsAsync(relationIds: readonly number[], signal?: AbortSignal, sourceOnly = false) {
    return this.getBlockBatchAsync(relationIds, signal, sourceOnly, false);
  }
  getBlockCallMetadataAsync(blocks: readonly S7CommPlusBlockInfo[], signal?: AbortSignal) {
    requireClrArgument(blocks, 'blocks');
    if (blocks.length < 1 || blocks.length > 16 || blocks.some(block => block == null))
      throw new TypeError('Provide one to sixteen distinct blocks.');
    return this.getBlockBatchAsync(blocks.map(block => block.relationId), signal, true, true);
  }
  private getBlockBatchAsync(relationIds: readonly number[], signal: AbortSignal | undefined, sourceOnly: boolean, callMetadataOnly: boolean) {
    requireClrArgument(relationIds, 'relationIds');
    if (relationIds.length < 1 || relationIds.length > 16 || new Set(relationIds).size !== relationIds.length)
      throw new TypeError('Provide one to sixteen distinct block relation IDs.');
    const ids = relationIds.map(id => integer(id, 0xffffffff, 'relationId'));
    return this.executeReadOperationAsync('GetBlockContents', async () => {
      if (this.protocolSession.getBlockContents) {
        const { result, contents } = await this.protocolSession.getBlockContents(ids, sourceOnly, callMetadataOnly);
        this.throwIfError('GetBlockContents', result);
        return contents;
      }
      const blocks = [];
      for (const id of ids) {
        const { result, blockContent } = await this.protocolSession.getBlockContent(id);
        this.throwIfError('GetBlockContent', result);
        blocks.push(blockContent!);
      }
      return blocks;
    }, signal, this.config.browseTimeout);
  }
  getBlockContentAsync(relationId: number, signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetBlockContent', async () => { const r = await this.protocolSession.getBlockContent(relationId); this.throwIfError('GetBlockContent', r.result); return r.blockContent; }, signal);
  }
  getPlcStructureXmlAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('GetPlcStructureXml', async () => {
      const r = await this.protocolSession.getPlcStructureXml(); this.throwIfError('GetPlcStructureXml', r.result);
      return r.plcStructure ?? PlcStructureXmlParser.createSnapshot('');
    }, signal);
  }
  browseBlockStructureAsync(signal?: AbortSignal) {
    return this.executeReadOperationAsync('BrowseBlockStructure', async () => {
      const r = await this.protocolSession.getPlcStructureXml(); this.throwIfError('BrowseBlockStructure', r.result);
      try { return r.plcStructure?.structure ?? []; }
      catch (error) {
        throw new S7CommPlusConnectionException('BrowseBlockStructure', this.endpoint, S7Consts.errIsoInvalidPDU, false,
          `BrowseBlockStructure failed for PLC ${this.endpoint}: PLC structure XML could not be parsed.`, error as Error);
      }
    }, signal);
  }
  getSymbolCommentsAsync(relationId: number, signal?: AbortSignal) {
    if (relationId === 0) throw Object.assign(new RangeError("A PLC block or area relation ID is required. (Parameter 'relationId')"),
      { name: 'ArgumentOutOfRangeException', paramName: 'relationId' });
    if (!Number.isInteger(relationId) || relationId <= 0 || relationId > 0xffffffff) throw new RangeError('A PLC block or area relation ID is required.');
    return this.executeReadOperationAsync('GetSymbolComments', async () => {
      try { const r = await this.protocolSession.getSymbolComments(relationId); this.throwIfError('GetSymbolComments', r.result); return r.comments; }
      catch (error) {
        if (error instanceof S7CommPlusException) throw error;
        throw new S7CommPlusConnectionException('GetSymbolComments', this.endpoint, S7Consts.errIsoInvalidPDU, false,
          `GetSymbolComments failed for PLC ${this.endpoint}: PLC comment metadata could not be parsed.`, error as Error);
      }
    }, signal, this.config.browseTimeout);
  }
  getTypeInformation(exploreId: number, signal?: AbortSignal) {
    return this.executeReadOperationAsync('getTypeInformation', () => this.protocolSession.getTypeInformation(exploreId), signal);
  }
  getListOfDatablocks(signal?: AbortSignal) { return this.executeReadOperationAsync('getListOfDatablocks', () => this.protocolSession.getListOfDatablocks(), signal); }
  getPlcTagBySymbol(symbol: string, signal?: AbortSignal) { return this.executeReadOperationAsync('getPlcTagBySymbol', () => this.protocolSession.getPlcTagBySymbol(symbol), signal); }
  getTagBySymbolAsync(symbol: string | null, signal?: AbortSignal): Promise<PlcTag> {
    if (isNullOrWhiteSpace(symbol)) throw Object.assign(new TypeError("Symbol is required. (Parameter 'symbol')"), { name: 'ArgumentException', paramName: 'symbol' });
    return this.executeReadOperationAsync('GetTagBySymbol', async () => {
      let tag: PlcTag | null;
      try { tag = await this.protocolSession.getPlcTagBySymbol(symbol!); }
      catch (error) {
        if (error instanceof S7CommPlusException) throw error;
        const inner = error instanceof Error ? error : new Error(String(error));
        if (['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'DecoderFallbackException'].includes(inner.name))
          throw new S7CommPlusConnectionException('GetTagBySymbol', this.endpoint, S7Consts.errCliItemNotAvailable, false,
            `PLC tag '${symbol}' has invalid symbolic array syntax: ${inner.message}`, inner);
        throw new S7CommPlusConnectionException('GetTagBySymbol', this.endpoint, S7Consts.errCliFunctionRefused, true,
          `Unexpected failure while resolving PLC tag '${symbol}': ${inner.message}`, inner);
      }
      if (tag == null) throw new S7CommPlusConnectionException('GetTagBySymbol', this.endpoint, S7Consts.errCliItemNotAvailable, false,
        `PLC tag '${symbol}' could not be resolved.`);
      return tag;
    }, signal);
  }
  static createTagAccessorCatalog(variables: Iterable<VarInfo | null> | null, symbols: Iterable<string | null> | null, programStructureHash: string | null): S7CommPlusTagAccessorCatalog {
    requireClrArgument(variables, 'variables');
    S7CommPlusClient.validateProgramStructureHash(programStructureHash);
    const requested = S7CommPlusClient.normalizeRequestedSymbols(symbols);
    return new S7CommPlusTagAccessorCatalog(programStructureHash, requested,
      S7CommPlusClient.resolveTagsBySymbols(S7CommPlusClient.createSymbolCatalog(variables!), requested));
  }
  createTagAccessorCatalogAsync(symbols: Iterable<string | null> | null, programStructureHash: string | null, signal?: AbortSignal): Promise<S7CommPlusTagAccessorCatalog> {
    S7CommPlusClient.validateProgramStructureHash(programStructureHash);
    const requested = S7CommPlusClient.normalizeRequestedSymbols(symbols);
    if (!requested.size) return Promise.resolve(new S7CommPlusTagAccessorCatalog(programStructureHash, requested, new Map()));
    return this.executeReadOperationAsync('CreateTagAccessorCatalog', async () => {
      const { result, varInfoList } = await this.protocolSession.browseVariables(false);
      this.throwIfError('CreateTagAccessorCatalog', result);
      const catalog = S7CommPlusClient.createSymbolCatalog(varInfoList ?? []);
      return new S7CommPlusTagAccessorCatalog(programStructureHash, requested, S7CommPlusClient.resolveTagsBySymbols(catalog, requested));
    }, signal, this.config.browseTimeout);
  }
  getTagsBySymbolsAsync(symbols: Iterable<string | null> | null, signal?: AbortSignal): Promise<ReadonlyMap<string, PlcTag>> {
    const requested = S7CommPlusClient.normalizeRequestedSymbols(symbols);
    if (!requested.size) return Promise.resolve(new Map());
    return this.executeReadOperationAsync('GetTagsBySymbols', async () => {
      const catalog = await this.getOrCreateSymbolCatalog(this.protocolSession);
      return S7CommPlusClient.resolveTagsBySymbols(catalog, requested);
    }, signal, this.config.browseTimeout);
  }
  private static validateProgramStructureHash(hash: string | null): asserts hash is string {
    requireClrArgument(hash, 'programStructureHash');
    if (isNullOrWhiteSpace(hash)) throw Object.assign(new TypeError("A verified PLC program-structure hash is required. (Parameter 'programStructureHash')"),
      { name: 'ArgumentException', paramName: 'programStructureHash' });
  }
  private static normalizeRequestedSymbols(symbols: Iterable<string | null> | null): Set<string> {
    return SymbolCatalog.normalizeRequestedSymbols(symbols);
  }
  private static createSymbolCatalog(variables: Iterable<VarInfo | null>): Map<string, VarInfo> {
    return SymbolCatalog.createSymbolCatalog(variables as Iterable<VarInfo>);
  }
  private static resolveTagsBySymbols(catalog: ReadonlyMap<string, VarInfo>, symbols: Iterable<string>): Map<string, PlcTag> {
    const resolved = new Map<string, PlcTag>();
    for (const symbol of symbols) {
      if (catalog.has(symbol)) {
        const tag = S7CommPlusProtocolSession.createResolvedPlcTag(catalog.get(symbol)!);
        if (tag !== null) resolved.set(symbol, tag);
      } else {
        const tag = this.tryResolveAggregateArrayElement(catalog, symbol);
        if (tag !== null) resolved.set(symbol, tag);
      }
    }
    return resolved;
  }
  private static tryResolveAggregateArrayElement(catalog: ReadonlyMap<string, VarInfo>, symbol: string): PlcTag | null {
    return SymbolCatalog.tryResolveAggregateArrayElement(catalog, symbol);
  }
  private async getOrCreateSymbolCatalog(session: typeof this.protocolSession): Promise<ReadonlyMap<string, VarInfo>> {
    if (this.symbolCatalog !== null) return this.symbolCatalog;
    const { result, varInfoList } = await session.browseVariables(false);
    this.throwIfError('GetTagsBySymbols', result);
    this.symbolCatalog = S7CommPlusClient.createSymbolCatalog(varInfoList ?? []);
    return this.symbolCatalog;
  }
  invalidateSymbolCatalogAsync(signal?: AbortSignal): Promise<void> {
    return this.run('InvalidateSymbolCatalog', async () => {
      this.symbolCatalog = null;
      this.protocolSession.invalidateSymbolMetadata?.();
    }, signal, false);
  }
  stopCpuAsync(signal?: AbortSignal): Promise<void> { return this.setCpuOperatingStateAsync('StopCpu', 1, signal); }
  startCpuAsync(signal?: AbortSignal): Promise<void> { return this.setCpuOperatingStateAsync('StartCpu', 3, signal); }
  private async setCpuOperatingStateAsync(operation: string, state: number, signal?: AbortSignal): Promise<void> {
    await this.executeWriteOperationAsync(operation, async () => {
      const error = await this.protocolSession.setCpuOperatingState(state);
      this.throwIfError(operation, error);
    }, signal);
  }
  private tagValueSession(signal?: AbortSignal): PlcTagValueSession {
    return {
      readValues: async addresses => {
        const results = await this.read(addresses, signal);
        return { result: 0, values: results.map(item => item.value ?? null), errors: results.map(item => item.itemError) };
      },
      writeValues: async (addresses, values) => {
        const results = await this.write(addresses.map((address, index) => ({ address, value: values[index] })), signal);
        return { result: 0, errors: results.map(item => item.itemError) };
      },
    };
  }
  readTags(tags: Iterable<PlcTag>, signal?: AbortSignal): Promise<number> { return PlcTags.readTags(this.tagValueSession(signal), tags); }
  writeTags(tags: Iterable<PlcTag>, signal?: AbortSignal): Promise<number> { return PlcTags.writeTags(this.tagValueSession(signal), tags); }
  async readTagsAsync(tags: Iterable<PlcTag>, signal?: AbortSignal): Promise<S7CommPlusBatchResult<S7CommPlusTagReadResult>> {
    const list = AggregateTagOperations.materialize(tags);
    if (!list.length) return new S7CommPlusBatchResult([]);
    return this.executeReadOperationAsync('ReadTags', async () => {
      const expanded = AggregateTagOperations.expandAggregateTags(list);
      const { values, itemErrors } = await this.readTagValuesInBatches(this.protocolSession, expanded);
      return AggregateTagOperations.completeRead(list, values, itemErrors);
    }, signal);
  }
  async writeTagsAsync(tags: Iterable<PlcTag>, signal?: AbortSignal, progress?: WriteProgressCallback | null): Promise<S7CommPlusBatchResult<S7CommPlusWriteResult>> {
    const list = AggregateTagOperations.materialize(tags);
    if (!list.length) return new S7CommPlusBatchResult([]);
    const write = async () => {
      for (const tag of list) tag.prepareAggregateWrite();
      const expanded = AggregateTagOperations.expandAggregateTags(list);
      const itemErrors: bigint[] = [];
      const timeout = this.operationTimeout.getStore() ?? this.config.requestTimeout;
      while (itemErrors.length < expanded.length) {
        const start = itemErrors.length;
        const batch = () => this.writeTagBatch(this.protocolSession, expanded, start);
        if (progress !== undefined) signal?.throwIfAborted();
        const errors = progress === undefined ? await batch() : await this.runOperationAttemptAsync('WriteTags', batch, timeout, signal);
        for (const error of errors) itemErrors.push(error);
        try { progress?.(new S7CommPlusWriteProgress(itemErrors.length, expanded.length)); }
        catch (error) { this.recordClientCallbackFailure(error); throw error; }
      }
      return AggregateTagOperations.completeWrite(list, itemErrors);
    };
    if (progress === undefined) return this.executeWriteOperationAsync('WriteTags', write, signal);
    if (!this.config.enableWrites) throw new S7CommPlusWriteDisabledException(this.endpoint);
    return this.run('WriteTags', write, signal, true, undefined, false, this.config.requestTimeout, true);
  }
  private async readTagValuesInBatches(session: IS7CommPlusSession, requestTags: readonly PlcTag[]): Promise<{ values: (ProtocolValue | null)[]; itemErrors: bigint[] }> {
    if ((this.config.readPipelineDepth > 1 && session.supportsBulkRead)
      || (requestTags.length > 0 && requestTags.length <= this.tagsPerReadRequestMax)) {
      const reply = await session.readValues(requestTags.map(tag => tag.address));
      this.throwIfError('ReadTags', reply.result);
      return { values: reply.values, itemErrors: reply.errors };
    }
    const values: (ProtocolValue | null)[] = [], itemErrors: bigint[] = [];
    for (let batchStart = 0; batchStart < requestTags.length; batchStart += this.tagsPerReadRequestMax) {
      const batchCount = Math.min(this.tagsPerReadRequestMax, requestTags.length - batchStart);
      const addresses: ItemAddress[] = [];
      for (let index = 0; index < batchCount; index++) addresses.push(requestTags[batchStart + index].address);
      const reply = await session.readValues(addresses); this.throwIfError('ReadTags', reply.result);
      for (let index = 0; index < batchCount; index++) {
        values.push(reply.values[index] ?? null); itemErrors.push(reply.errors[index] ?? 0xffffffffffffffffn);
      }
    }
    return { values, itemErrors };
  }
  private async writeTagBatch(session: IS7CommPlusSession, requestTags: readonly PlcTag[], start: number): Promise<bigint[]> {
    const batch = requestTags.slice(start, start + this.tagsPerWriteRequestMax);
    const reply = await session.writeValues(batch.map(tag => tag.address), batch.map(tag => tag.getWriteValue()));
    this.throwIfError('WriteTags', reply.result);
    return reply.errors.length === batch.length ? reply.errors : batch.map((_, index) => reply.errors[index] ?? 0xffffffffffffffffn);
  }
  private async readCore(addresses: readonly ItemAddress[]): Promise<ReadResult[]> {
    const { result, values, errors } = await this.protocolSession.readValues(addresses);
    this.throwIfError('ReadValues', result);
    return addresses.map((address, i) => {
      const itemError = errors[i];
      return { address, value: values[i] ?? undefined, itemError, isSuccess: itemError === 0n };
    });
  }
  write(items: readonly WriteItem[], signal?: AbortSignal): Promise<WriteResult[]> {
    if (!this.config.enableWrites) return Promise.reject(new S7CommPlusError('Writes are disabled', 'write', this.config.address));
    // Snapshot and validate every value before sending any writes. Never retry a write.
    const copy = items.map(item => {
      const value = toProtocolValue(item.value);
      value.serialize(new Writer()); // Validate the entire snapshot before the first request.
      return { address: new ItemAddress(item.address.accessArea, item.address.accessSubArea, item.address.copyLocalIds(), item.address.symbolCrc), value };
    });
    return this.run('write', async () => {
      signal?.throwIfAborted();
      const { result, errors } = await this.protocolSession.writeValues(copy.map(item => item.address), copy.map(item => item.value));
      this.throwIfError('WriteValues', result);
      return copy.map(({ address }, index) => ({ address, itemError: errors[index], isSuccess: errors[index] === 0n }));
    }, signal);
  }
  getVariable(objectId: number, attribute: number, signal?: AbortSignal): Promise<PValue> {
    return this.executeReadOperationAsync('getVariable', () => this.getVariableCore(objectId, attribute), signal);
  }
  private async getVariableCore(objectId: number, attribute: number): Promise<PValue> {
    integer(attribute, 65535, 'attribute');
    const { result, value } = await this.protocolSession.getVarSubstreamed(objectId, attribute);
    this.throwIfError('GetVarSubstreamed', result);
    return value!;
  }
  explore(objectId: number, attributes: readonly number[] = [], recursive = false, signal?: AbortSignal): Promise<PObject[]> {
    return this.executeReadOperationAsync('explore', async () => {
      const { result, response } = await this.protocolSession.explore(objectId, [...attributes], recursive ? 1 : 0, 0);
      this.throwIfError('Explore', result);
      return response!.objects!;
    }, signal);
  }
  legitimate(password: string, username = '', signal?: AbortSignal): Promise<void> {
    return this.run('legitimate', () => this.legitimateCore(password, username), signal);
  }
  legitimateAsync(password: string, username: string | null = '', signal?: AbortSignal): Promise<void> {
    if (password == null) throw new TypeError('Password is required.');
    return this.executeSessionOperationAsync('Legitimate', () => this.legitimateCore(password, username ?? ''), signal);
  }
  private async legitimateCore(password: string, username: string): Promise<void> {
    this.throwIfError('Legitimate', await this.protocolSession.legitimate(password, username));
  }
}
