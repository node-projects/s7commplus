// Native port of S7CommPlusProtocolSession.cs and its partial classes. LGPL-3.0-or-later.
import { requireClrArgument, requireClrReference } from './clr-reference.js';
import { isNullOrWhiteSpace } from './string-compatibility.js';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Reader, Writer, ProtocolError } from '../binary.js';
import { header } from '../protocol.js';
import { S7CommPlusException, S7CommPlusError } from '../exceptions.js';
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
import { ProtocolSessionAdapter } from './protocol-session-adapter.js';
import type { IS7CommPlusSession, IS7CommPlusBulkReadSession } from './session.js';
import { DriverRegex } from './driver-regex.js';
import { indexDbFields, resolveDbMember } from '../db-members.js';
import { InitSslRequest, DeleteObjectRequest, GetVarSubstreamedRequest, SetVariableRequest, type IS7pRequest } from '../core/basic-requests.js';
import { GetVarSubstreamedResponse } from '../core/get-var-substreamed-response.js';
import { SetVariableResponse } from '../core/set-variable-response.js';
import { ValueUDInt, ValueWString, ValueUSIntArray, ValueByteArray } from '../core/primitive-values.js';
import { ValueBlob } from '../core/blob-values.js';
import { ValueBlobSparseArray } from '../core/blob-values.js';
import { ValueWStringSparseArray } from '../core/primitive-values.js';
import { BlobDecompressor } from '../core/blob-decompressor.js';
import { ExploreRequest } from '../core/explore-request.js';
import { ExploreResponse } from '../core/explore-response.js';
import { createHash } from 'node:crypto';
import { LegitimationCrypto } from '../legitimation/legitimation-crypto.js';
import { setTimeout as delay } from 'node:timers/promises';
import { S7CommPlusClientOptions, type S7CommPlusLogger } from '../client-options.js';
import { S7CommPlusProtocolLegacyChallenge, type LegacyAuthenticationData } from './protocol-legacy-challenge.js';
import { LegacyChallengeHandshake, LegacyServerSessionRole, LegacyAuthenticationFrameKind, LegacyOmsPublicKeyFamily } from './legacy-challenge-handshake.js';
import { KeyExtensions, EPublicKeyFamily } from './legacy-blob-metadata.js';
import { InitSslResponse } from '../core/init-ssl-response.js';
import { connectAfterPlaintextProbe } from './protocol-plaintext.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { CreateObjectResponse } from '../core/create-object-response.js';
import { GetMultiVariablesRequest, SetMultiVariablesRequest } from '../core/multi-variable-requests.js';
import { SetMultiVariablesResponse } from '../core/multi-variable-responses.js';
import { GetMultiVariablesReadResponse } from '../core/get-multi-variables-read-response.js';
import { S7CommPlusReadPipeline } from './read-pipeline.js';
import type { ItemAddress } from '../address.js';
import type { PValue } from '../core/p-value.js';
import { S7CommPlusCommunicationResourceSnapshot } from '../communication-resources.js';
import { ValueStruct } from '../core/struct-values.js';
import { DeleteObjectResponse } from '../core/delete-object-response.js';
import type { IS7pResponse } from '../core/multi-variable-responses.js';
import { Notification } from '../core/notification.js';
import { SystemEvent } from '../core/system-event.js';
import { S7CommPlusErrorClassifier } from './error-classifier.js';
import { Opcode, Functioncode, Ids, AccessLevel, LegitimationType } from '../constants.js';
import { S7Consts } from '../net/errors.js';
import { ReceivedS7PlusPdu, S7CommPlusReceiveChannel } from './receive-channel.js';
import { S7CommPlusMetadataService } from '../services/metadata-service.js';
import * as blockBatch from './block-batch-session.js';
import { S7CommPlusProtocolBrowser } from './protocol-browser.js';
import { S7CommPlusProtocolSymbols } from './protocol-symbols.js';
import type { VarInfo } from '../client-api/browser.js';
import type { PVartypeListElement } from '../core/p-vartype-list.js';
import { S7CommPlusProtocolRequests } from './protocol-requests.js';
import { S7CommPlusProtocolControl } from './protocol-control.js';
import { S7CommPlusTextListService } from '../services/text-list-service.js';
import { S7CommPlusAlarmBrowseService } from '../services/alarm-browse-service.js';
import { S7CommPlusTagSubscriptionService } from '../services/tag-subscription-service.js';
import { S7CommPlusAlarmSubscriptionService } from '../services/alarm-subscription-service.js';
import { S7CommPlusTisWatchSubscriptionService } from '../services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceSubscriptionService } from '../services/tis-trace-subscription-service.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import type { S7CommPlusTisWatchRequest } from '../tis-watch.js';
import type { S7CommPlusTisTraceRequest } from '../tis-trace.js';
import { IsoTransport, type TransportOptions } from '../transport.js';
import { emptyByteArray } from './empty-byte-array.js';
import { formatTimeSpanMilliseconds } from './time-span-compatibility.js';
import { S7CommPlusSecurityMode } from '../security.js';
export interface NativeSessionTransport {
  readonly endpoint?: string;
  readonly sessionId?: number; readonly sessionId2?: number; readonly readTimeout: number;
  readonly operationTimeout?: number;
  readonly legacyDigestActive?: boolean;
  validateOperation?(): void;
  exchange?(request: IS7pRequest): Promise<Reader>;
  send?(request: IS7pRequest): Promise<void>;
  disconnect(): void; clearSessionIds?(): void;
  notificationReceived?(pdu: Buffer, notification: Notification): void;
  receiveFailed?(error: Error): void;
  runSessionOperation?(operation: string, action: () => Promise<void>): Promise<void>;
}
// Payload probes need the byte count without retaining each serialized chunk.
class PayloadLengthWriter extends Writer {
  private count = 0;
  override get length(): number { return this.count; }
  override bytes(value: Uint8Array): this { this.count += value.length; return this; }
}

export interface NativeProtocolResponse { reader: Reader; sequence: number; integrity: number; returnValue: bigint }
export interface NativeRequestOptions { version?: number; integrity?: boolean; flags?: number; timeout?: number; protocolRequest?: IS7pRequest; pipelinedRead?: boolean }
interface PendingResponse {
  functionCode: number;
  sending: boolean;
  pipelinedRead: boolean;
  onFailure(error: Error | number): void;
  resolve(reader: Reader): void;
  reject(error: Error): void;
  restartTimeout(): void;
}
export class S7CommPlusProtocolSession implements IS7CommPlusProtocolSession, IS7CommPlusSession, IS7CommPlusBulkReadSession, blockBatch.IS7CommPlusBlockBatchSession {
  static readonly indexDbFields = indexDbFields;
  static readonly resolveDbMember = resolveDbMember;
  static collectDatablockInfos(objects: Iterable<import('../core/p-object.js').PObject | null> | null,
    target: import('./protocol-browser.js').DatablockInfo[]): void {
    S7CommPlusProtocolBrowser.collectDatablockInfos(objects, target);
  }
  static isAggregatePrimitiveArray(varType: PVartypeListElement | null, remainingSymbol: string | null): boolean {
    return S7CommPlusProtocolSymbols.isAggregatePrimitiveArray(varType, remainingSymbol);
  }
  static createResolvedPlcTag(varInfo: VarInfo | null): PlcTag | null {
    return S7CommPlusProtocolSymbols.createResolvedPlcTag(varInfo);
  }
  static getAggregateArrayElementAccessIds(varType: PVartypeListElement | null): number[] {
    return S7CommPlusProtocolSymbols.getAggregateArrayElementAccessIds(varType);
  }
  static createAggregateArrayElementAddress(aggregateAccessSequence: string | null, accessId: number, requiresRelationSelector = false): ItemAddress {
    return S7CommPlusProtocolSymbols.createAggregateArrayElementAddress(aggregateAccessSequence, accessId, requiresRelationSelector);
  }
  static tryCreateResolvedPrimitiveArrayElement(aggregateVariable: VarInfo | null, requestedSymbol: string | null, indicesText: string | null): { resolved: boolean; tag: PlcTag | null } {
    return S7CommPlusProtocolSymbols.tryCreateResolvedPrimitiveArrayElement(aggregateVariable, requestedSymbol, indicesText);
  }
  private wireTransport?: IsoTransport;
  negotiatedSecurityMode: S7CommPlusSecurityMode | null = S7CommPlusSecurityMode.Tls;
  private activeSessionId?: number;
  private activeSessionId2?: number;
  // C# owns these temporary budgets on a distinct synchronous session attempt.
  // Native attempts can outlive their deadline, so retain the same assignments
  // inside an async scope rather than exposing them to a replacement attempt.
  private readonly requestTimeoutScope = new AsyncLocalStorage<{ value?: number }>();
  private unscopedRequestTimeoutOverride?: number;
  private get requestTimeoutOverride(): number | undefined {
    const scope = this.requestTimeoutScope.getStore();
    return scope ? scope.value : this.unscopedRequestTimeoutOverride;
  }
  private set requestTimeoutOverride(value: number | undefined) {
    const scope = this.requestTimeoutScope.getStore();
    if (scope) scope.value = value; else this.unscopedRequestTimeoutOverride = value;
  }
  private configuredRequestTimeout?: number;
  serverSessionVersion?: ValueStruct;
  omsSecret?: Buffer;
  legacyAuthentication?: LegacyAuthenticationData;
  private legacyChallengeService?: S7CommPlusProtocolLegacyChallenge;
  private legacySessionKeyRefreshTimer?: ReturnType<typeof setTimeout>;
  private legacySessionKeyRefreshGeneration = 0;
  private legacySessionKeyRefreshIntervalMilliseconds = 0;
  private legacySessionKeyFamily: EPublicKeyFamily = 0;
  private legacySessionPublicKey?: Buffer;
  private legacySessionKeyRefreshLogger?: S7CommPlusLogger | null;
  private legacySessionKeyRefreshEndpoint?: string;
  communicationResources = new S7CommPlusCommunicationResourceSnapshot();
  lastError = 0;
  lastErrorDetail = '';
  receivedPdu = new Reader(Buffer.alloc(0));
  private receivedPdus = new S7CommPlusReceiveChannel();
  private sequenceNumber = 0;
  private integrityId = 0;
  private integrityIdSet = 0;
  private readonly pendingResponses = new Map<number, PendingResponse>();
  // Send errors are returned by C# before its receive wait, without setting protocol LastError.
  private readonly sendFailures = new WeakMap<Error, number>();
  private readonly receiveFailures = new WeakMap<Error, number>();
  private readonly responseDecodeFailures = new WeakSet<Error>();
  private readonly connectionCallbackFailures = new AsyncLocalStorage<WeakSet<object>>();
  private notificationQueues = new Map<number, Notification[]>();
  private waiters: { id: number; finish: (result: number, notification: Notification | null) => void; fail: (error: unknown) => void }[] = [];
  private metadataService?: S7CommPlusMetadataService;
  private protocolSessionAdapter?: ProtocolSessionAdapter;
  private protocolBrowser?: S7CommPlusProtocolBrowser;
  private protocolRequests?: S7CommPlusProtocolRequests;
  private protocolControl?: S7CommPlusProtocolControl;
  private textListService?: S7CommPlusTextListService;
  private alarmBrowseService?: S7CommPlusAlarmBrowseService;
  private tagSubscriptionService?: S7CommPlusTagSubscriptionService;
  private alarmSubscriptionService?: S7CommPlusAlarmSubscriptionService;
  private tisWatchSubscriptionService?: S7CommPlusTisWatchSubscriptionService;
  private tisTraceSubscriptionService?: S7CommPlusTisTraceSubscriptionService;
  constructor(private readonly transport: NativeSessionTransport = { readTimeout: 5000, disconnect() {} }) {}
  get isoTransport(): IsoTransport | undefined { return this.wireTransport; }
  get isConnected(): boolean { return this.wireTransport?.isConnected === true; }
  connect(address: string, password?: string, username?: string, timeoutMs?: number, port?: number,
    localTsap?: number, remoteTsap?: Uint8Array | null): Promise<number>;
  connect(options: S7CommPlusClientOptions | null, signal?: AbortSignal): Promise<number>;
  connect(transportOptions: TransportOptions, options: S7CommPlusClientOptions, signal?: AbortSignal,
    beforeAttempt?: () => void, securityMode?: S7CommPlusSecurityMode): Promise<number>;
  connect(first: string | TransportOptions | S7CommPlusClientOptions | null, ...args: unknown[]): Promise<number> {
    if (typeof first === 'string') {
      const [password = '', username = '', timeoutMs = 5000, port = 102, localTsap = 0x0600, remoteTsap = null] = args as
        [string?, string?, number?, number?, number?, (Uint8Array | null)?];
      return this.connectTls(first, password, username, timeoutMs, port, localTsap, remoteTsap);
    }
    if (first === null) return Promise.resolve(S7Consts.errCliInvalidParams);
    return this.connectWithOptions(first, args[0] as S7CommPlusClientOptions | AbortSignal | undefined,
      args[1] as AbortSignal | undefined, args[2] as (() => void) | undefined, args[3] as S7CommPlusSecurityMode | undefined);
  }
  private async connectTls(address: string, password: string, username: string, timeoutMs: number, port: number,
    localTsap: number, remoteTsap: Uint8Array | null): Promise<number> {
    if (timeoutMs > 0) this.setRequestTimeout(timeoutMs);
    try {
      await this.initializeTlsServerSession({ address, port, localTsap,
        remoteTsap: Buffer.from(remoteTsap ?? 'SIMATIC-ROOT-HMI'), connectTimeout: timeoutMs }, undefined, password, username);
      return 0;
    } catch (error) {
      if (error instanceof S7CommPlusException) return error.errorCode;
      if (error instanceof S7CommPlusError && error.code !== undefined) return Number(error.code);
      throw error;
    }
  }
  private async connectWithOptions(first: TransportOptions | S7CommPlusClientOptions, second?: S7CommPlusClientOptions | AbortSignal,
    signal?: AbortSignal, beforeAttempt?: () => void, securityMode?: S7CommPlusSecurityMode): Promise<number> {
    return this.connectionCallbackFailures.run(new WeakSet(), () => this.requestTimeoutScope.run({ value: this.requestTimeoutOverride }, async () => {
      const options = first instanceof S7CommPlusClientOptions ? first : second as S7CommPlusClientOptions;
      if (options == null) return S7Consts.errCliInvalidParams;
      this.readPipelineDepth = options.readPipelineDepth;
      securityMode ??= options.securityMode;
      if (securityMode !== S7CommPlusSecurityMode.Tls && securityMode !== S7CommPlusSecurityMode.LegacyChallenge
        && securityMode !== S7CommPlusSecurityMode.Plaintext && securityMode !== S7CommPlusSecurityMode.Auto) return S7Consts.errCliInvalidParams;
      const transportOptions: TransportOptions = first instanceof S7CommPlusClientOptions ? {
        address: options.address, port: options.port, localTsap: options.localTsap,
        remoteTsap: options.remoteTsapBytes, connectTimeout: options.connectTimeoutMilliseconds,
      } : first;
      if (first instanceof S7CommPlusClientOptions) signal = second as AbortSignal | undefined;
      switch (securityMode) {
        case S7CommPlusSecurityMode.Tls:
        case S7CommPlusSecurityMode.Plaintext:
        case S7CommPlusSecurityMode.LegacyChallenge:
          return this.connectAndSetNegotiatedMode(transportOptions, options, securityMode, signal, beforeAttempt);
        case S7CommPlusSecurityMode.Auto: {
          const tlsResult = await this.connectAndSetNegotiatedMode(transportOptions, options, S7CommPlusSecurityMode.Tls, signal, beforeAttempt, true);
          if (tlsResult === 0) return 0;
          signal?.throwIfAborted(); this.transport.validateOperation?.();
          this.logConnectionMessage(options, 'information', `TLS connect to PLC ${transportOptions.address}:${transportOptions.port} failed with ${tlsResult}; trying legacy challenge authentication.`);
          await this.tryDisconnect(options.disconnectTimeoutMilliseconds);
          return this.connectAndSetNegotiatedMode(transportOptions, options, S7CommPlusSecurityMode.LegacyChallenge, signal, beforeAttempt);
        }
        default: return S7Consts.errCliInvalidParams;
      }
    }));
  }
  private async connectAndSetNegotiatedMode(transportOptions: TransportOptions, options: S7CommPlusClientOptions,
    securityMode: S7CommPlusSecurityMode, signal?: AbortSignal, beforeAttempt?: () => void, auto = false): Promise<number> {
    const oldTimeout = this.requestTimeoutOverride;
    options.negotiatedSecurityMode = null;
    this.requestTimeoutOverride = transportOptions.connectTimeout;
    const before = beforeAttempt ? () => {
      try { beforeAttempt(); }
      catch (error) { this.recordConnectionCallbackFailure(error); throw error; }
    } : undefined;
    try {
      let result: number;
      try {
        if (securityMode === S7CommPlusSecurityMode.Tls) {
          before?.();
          if (transportOptions.connectTimeout > 0) this.setRequestTimeout(transportOptions.connectTimeout);
          await this.initializeTlsServerSession(transportOptions, signal, options.password, options.username, options, auto);
          result = 0;
        } else if (securityMode === S7CommPlusSecurityMode.Plaintext) {
          before?.();
          result = await this.connectPlaintext(transportOptions, options, signal);
        } else result = await this.connectLegacyChallenge(transportOptions, options, signal, before);
      } catch (error) {
        signal?.throwIfAborted(); this.transport.validateOperation?.();
        if (securityMode === S7CommPlusSecurityMode.LegacyChallenge) throw error;
        result = this.connectionStatus(error);
      }
      if (result === 0) {
        signal?.throwIfAborted(); this.transport.validateOperation?.();
        this.setRequestTimeout(options.requestTimeoutMilliseconds);
        this.negotiatedSecurityMode = options.negotiatedSecurityMode ?? securityMode;
        options.negotiatedSecurityMode = this.negotiatedSecurityMode;
      }
      return result;
    } finally { this.requestTimeoutOverride = oldTimeout; }
  }
  private connectionStatus(error: unknown): number {
    if (this.isConnectionCallbackFailure(error)) throw error;
    if (error instanceof S7CommPlusException) return error.errorCode;
    if (error instanceof S7CommPlusError && error.code !== undefined) return Number(error.code);
    const code = (error as NodeJS.ErrnoException | null)?.code;
    if (code === 'ETIMEDOUT') return S7Consts.errTCPConnectionTimeout;
    if (['ECONNRESET', 'EPIPE', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH'].includes(code ?? '')) return this.recordTransportError(error, false);
    throw error;
  }
  private isConnectionCallbackFailure(error: unknown): boolean {
    return ((typeof error === 'object' && error !== null) || typeof error === 'function')
      && this.connectionCallbackFailures.getStore()?.has(error as object) === true;
  }
  private recordConnectionCallbackFailure(error: unknown): void {
    if ((typeof error === 'object' && error !== null) || typeof error === 'function') this.connectionCallbackFailures.getStore()?.add(error as object);
  }
  private logConnectionMessage(options: S7CommPlusClientOptions, level: string, message: string): void {
    try { options.logger?.log(level, message); }
    catch (error) { this.recordConnectionCallbackFailure(error); throw error; }
  }
  clearSessionSecrets(): void {
    this.stopLegacySessionKeyRefresh();
    this.clearSessionSecretData();
  }
  private clearSessionSecretData(): void {
    this.legacyChallengeService?.clearPendingRenewal();
    this.omsSecret?.fill(0); this.omsSecret = undefined; this.serverSessionVersion = undefined;
    this.legacyAuthentication?.sessionKey.fill(0); this.legacyAuthentication = undefined;
  }
  get legacyDigestActive(): boolean { return this.legacyAuthentication !== undefined || this.transport.legacyDigestActive === true; }
  get legacyChallenge(): S7CommPlusProtocolLegacyChallenge {
    return this.legacyChallengeService ??= new S7CommPlusProtocolLegacyChallenge(this, key => this.installLegacySessionKey(key));
  }
  private installLegacySessionKey(key: Uint8Array): void {
    this.wireTransport!.setLegacySessionKey(key);
    this.legacyAuthentication?.sessionKey.fill(0);
    if (this.legacyAuthentication) this.legacyAuthentication.sessionKey = Buffer.from(key);
  }
  renewLegacySessionKey(): Promise<number> {
    const authentication = this.legacyAuthentication;
    return authentication ? this.legacyChallenge.renewLegacySessionKey(authentication.keyFamily, authentication.publicKey)
      : Promise.resolve(S7Consts.errTCPNotConnected);
  }
  startLegacySessionKeyRefresh(options: S7CommPlusClientOptions, keyFamily = this.legacyAuthentication?.keyFamily,
    publicKey = this.legacyAuthentication?.publicKey): void {
    this.stopLegacySessionKeyRefresh();
    if (!options.legacySessionKeyRefreshEnabled) {
      this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus session-key refresh is disabled for PLC ${options.address}:${options.port}.`); return;
    }
    if (keyFamily === undefined || !publicKey) return;
    this.legacySessionKeyFamily = keyFamily;
    this.legacySessionPublicKey = Buffer.from(publicKey);
    this.legacySessionKeyRefreshIntervalMilliseconds = options.legacySessionKeyRefreshIntervalMilliseconds;
    this.legacySessionKeyRefreshLogger = options.logger;
    this.legacySessionKeyRefreshEndpoint = `${options.address}:${options.port}`;
    const generation = this.legacySessionKeyRefreshGeneration = (this.legacySessionKeyRefreshGeneration + 1) | 0;
    this.scheduleLegacySessionKeyRefresh(generation);
    this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus session-key refresh scheduled for PLC ${this.legacySessionKeyRefreshEndpoint} in ${formatTimeSpanMilliseconds(options.legacySessionKeyRefreshInterval)}.`);
  }
  stopLegacySessionKeyRefresh(): void {
    this.legacySessionKeyRefreshGeneration = (this.legacySessionKeyRefreshGeneration + 1) | 0;
    clearTimeout(this.legacySessionKeyRefreshTimer); this.legacySessionKeyRefreshTimer = undefined;
    this.legacySessionPublicKey = undefined;
    this.legacySessionKeyRefreshLogger = undefined; this.legacySessionKeyRefreshEndpoint = undefined;
    this.legacySessionKeyRefreshIntervalMilliseconds = 0;
  }
  private scheduleLegacySessionKeyRefresh(generation: number): void {
    clearTimeout(this.legacySessionKeyRefreshTimer);
    this.legacySessionKeyRefreshTimer = setTimeout(() => { void this.refreshLegacySessionKey(generation); }, this.legacySessionKeyRefreshIntervalMilliseconds);
    this.legacySessionKeyRefreshTimer.unref();
  }
  private async refreshLegacySessionKey(state: unknown): Promise<void> {
    try { await this.refreshLegacySessionKeyCore(state); }
    catch (error) {
      if (typeof state !== 'number' || !Number.isInteger(state) || state !== (state | 0) || state !== this.legacySessionKeyRefreshGeneration) return;
      this.lastErrorDetail = `Legacy session-key refresh failed: ${(error as Error).name}: ${(error as Error).message}`;
      this.publishReceiveError(S7Consts.errS7CommPlusLegacyAuthentication);
      this.closeTransport();
    }
  }
  private async refreshLegacySessionKeyCore(state: unknown): Promise<void> {
    if (typeof state !== 'number' || !Number.isInteger(state) || state !== (state | 0) || state !== this.legacySessionKeyRefreshGeneration) return;
    const generation = state, logger = this.legacySessionKeyRefreshLogger, endpoint = this.legacySessionKeyRefreshEndpoint;
    let result: number | undefined;
    try {
      const renew = async () => {
        if (generation !== this.legacySessionKeyRefreshGeneration || !this.wireTransport?.isConnected || !this.legacyDigestActive
          || !this.legacySessionPublicKey) return;
        result = await this.legacyChallenge.renewLegacySessionKey(this.legacySessionKeyFamily, this.legacySessionPublicKey);
      };
      if (this.transport.runSessionOperation) await this.transport.runSessionOperation('RefreshLegacySessionKey', renew);
      else await renew();
    } catch (error) {
      if (generation !== this.legacySessionKeyRefreshGeneration) return;
      logger?.log('error', `Legacy S7CommPlus session-key refresh failed for PLC ${endpoint}.`, error as Error);
      result = S7Consts.errS7CommPlusLegacyAuthentication;
    }
    if (generation !== this.legacySessionKeyRefreshGeneration || result === undefined) return;
    if (result !== 0) {
      logger?.log('error', `Legacy S7CommPlus session-key refresh failed for PLC ${endpoint} with error ${result}; closing the stale session.`);
      this.closeTransport();
      return;
    }
    logger?.log('information', `Legacy S7CommPlus session key refreshed for PLC ${endpoint}.`);
    if (generation === this.legacySessionKeyRefreshGeneration) this.scheduleLegacySessionKeyRefresh(generation);
  }
  async connectLegacyChallenge(transportOptions: TransportOptions, options: S7CommPlusClientOptions,
    signal?: AbortSignal, beforeAttempt?: () => void): Promise<number> {
    return this.connectionCallbackFailures.run(this.connectionCallbackFailures.getStore() ?? new WeakSet(), async () => {
      this.legacyChallenge.legacyPublicKeyFallbackFingerprints = null;
      this.legacyChallenge.legacyAttemptedPublicKeyFingerprint = null;
      const result = await this.connectLegacyChallengeWithPublicKeyFallback(transportOptions, options, options.legacySessionRole, signal, beforeAttempt);
      const fingerprint = this.legacyChallenge.legacyAttemptedPublicKeyFingerprint as string | null;
      if (result === 0 && !options.legacyPublicKeyResolver && isNullOrWhiteSpace(options.legacyPublicKeyId) && !isNullOrWhiteSpace(fingerprint))
        options.legacyPublicKeyFingerprintOverride = fingerprint;
      return result;
    });
  }
  private async connectLegacyChallengeWithPublicKeyFallback(transportOptions: TransportOptions, options: S7CommPlusClientOptions,
    role: LegacyServerSessionRole, signal?: AbortSignal, beforeAttempt?: () => void): Promise<number> {
    if (!isNullOrWhiteSpace(options.legacyPublicKeyFingerprintOverride) && isNullOrWhiteSpace(options.legacyPublicKeyId) && !options.legacyPublicKeyResolver
      && this.legacyChallenge.legacyPublicKeyFallbackFingerprints === null) {
      const cachedFingerprint = options.legacyPublicKeyFingerprintOverride;
      const cachedResult = await this.connectLegacyChallengeCore(transportOptions, options, role, signal, beforeAttempt);
      if (cachedResult !== S7Consts.errS7CommPlusLegacyAuthentication) return cachedResult;
      this.logConnectionMessage(options, 'debug', `Cached legacy S7CommPlus public key ${cachedFingerprint} was rejected by PLC ${options.address}:${options.port}; rediscovering a compatible key.`);
      options.legacyPublicKeyFingerprintOverride = null; this.legacyChallenge.legacyPublicKeyFallbackFingerprints = null;
    }
    let candidateIndex = 0;
    while (true) {
      signal?.throwIfAborted(); this.transport.validateOperation?.();
      let attemptOptions = options;
      const fingerprints = this.legacyChallenge.legacyPublicKeyFallbackFingerprints;
      if (fingerprints !== null) {
        attemptOptions = options.clone(); attemptOptions.legacyPublicKeyFingerprintOverride = fingerprints[candidateIndex];
      }
      const result = await this.connectLegacyChallengeCore(transportOptions, attemptOptions, role, signal, beforeAttempt);
      if (result === 0) return result;
      const fallback = this.legacyChallenge.legacyPublicKeyFallbackFingerprints;
      if (result !== S7Consts.errS7CommPlusLegacyAuthentication || fallback === null || ++candidateIndex >= fallback.length) return result;
      this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus public key ${fallback[candidateIndex - 1]} was rejected by PLC ${options.address}:${options.port}; retrying candidate ${candidateIndex + 1} of ${fallback.length} on a fresh connection.`);
      await delay(250, undefined, { signal });
    }
  }
  private async connectLegacyChallengeCore(transportOptions: TransportOptions, options: S7CommPlusClientOptions,
    role: LegacyServerSessionRole, signal?: AbortSignal, beforeAttempt?: () => void): Promise<number> {
    return this.requestTimeoutScope.run({ value: this.requestTimeoutOverride }, async () => {
      signal?.throwIfAborted(); this.transport.validateOperation?.(); beforeAttempt?.();
      this.resetRequestCounters(); this.resetReceiveDispatcher(); this.clearSessionIds(); this.clearSessionSecrets(); this.resetCommunicationResources();
      this.legacyChallenge.legacyAttemptedPublicKeyFingerprint = null;
      const previousTimeoutOverride = this.requestTimeoutOverride;
      const initialTimeout = options.connectTimeoutMilliseconds > 0
        ? Math.min(options.requestTimeoutMilliseconds, Math.max(1000, options.connectTimeoutMilliseconds - 1000)) : this.readTimeout;
      this.configuredRequestTimeout = initialTimeout;
      this.requestTimeoutOverride = initialTimeout;
      const transport = this.createTransport({ ...transportOptions, connectTimeout: options.requestTimeoutMilliseconds });
      let pendingAuthentication: LegacyAuthenticationData | undefined;
      const elapsed = Date.now();
      const failed = (result: number): number => {
        signal?.throwIfAborted(); this.transport.validateOperation?.(); this.disconnectProtocolTransport(); return result;
      };
      try {
        let result: number;
        try { await transport.connect(); result = 0; }
        catch (error) {
          signal?.throwIfAborted(); this.transport.validateOperation?.();
          // Node sockets throw transport errors; the C# adapter returns their codes.
          try { return this.connectionStatus(error); }
          catch (unexpected) {
            this.closeTransport(2000, S7Consts.errTCPNotConnected, unexpected as Error);
            this.resetNotifications(); throw unexpected;
          }
        }
        signal?.throwIfAborted();
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus COTP connection established to PLC ${options.address}:${options.port}.`);
        result = await this.sendLegacyCreateObjectRequest(role);
        if (result !== 0) return failed(result);
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus CreateObject request sent to PLC ${options.address}:${options.port}.`);
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus CreateObject response received from PLC ${options.address}:${options.port}.`);
        try { await transport.sendEmptyDtData(); result = 0; }
        catch (error) { signal?.throwIfAborted(); this.transport.validateOperation?.(); result = this.connectionStatus(error); }
        if (result !== 0) return failed(result);
        const createObjectPdu = this.receivedPdu.buffer;
        const created = CreateObjectResponse.deserializeFromPdu(this.receivedPdu);
        if (created === null || created.objectIds === null || created.objectIds.length === 0)
          return failed(S7Consts.errIsoInvalidPDU6);
        this.setSessionIds(created.objectIds![0], created.objectIds![1] ?? 0);
        const challenge = LegacyChallengeHandshake.tryParse(createObjectPdu, created);
        if (!challenge) return failed(S7Consts.errS7CommPlusLegacyAuthentication);
        const family = EPublicKeyFamily[challenge.keyFamily] ?? challenge.keyFamily;
        const frame = LegacyAuthenticationFrameKind[challenge.authenticationFrameKind] ?? challenge.authenticationFrameKind;
        const omsFamily = LegacyOmsPublicKeyFamily[challenge.omsKeyFamily] ?? challenge.omsKeyFamily;
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus CSI challenge received from PLC ${options.address}:${options.port}: session ${challenge.sessionId.toString(16).toUpperCase().padStart(8, '0')}, Harpo family ${family}, OMS family ${omsFamily}, fingerprint ${challenge.fingerprint ?? ''}, auth frame ${frame}.`);
        const data = this.legacyChallenge.tryCreateLegacyAuthentication(challenge, options); pendingAuthentication = data ?? undefined;
        if (!data) return failed(S7Consts.errS7CommPlusLegacyAuthentication);
        const version = S7CommPlusProtocolSession.tryGetServerSession(created);
        const automaticKeyAttempt = !options.legacyPublicKeyResolver && isNullOrWhiteSpace(options.legacyPublicKeyId)
          && (this.legacyChallenge.legacyPublicKeyFallbackFingerprints !== null || !isNullOrWhiteSpace(options.legacyPublicKeyFingerprintOverride));
        const authenticationReadTimeout = this.requestTimeoutOverride;
        let authenticationResult: number;
        try {
          if (automaticKeyAttempt) {
            this.requestTimeoutOverride = Math.min(this.readTimeout, 1000);
            transport.setTransportTimeouts(this.readTimeout, this.readTimeout);
          }
          authenticationResult = await this.sendLegacyAuthenticationRequest(challenge.sessionId, challenge.authenticationFrameKind,
            data.keyFamily, data.keyBlob, data.sessionKey, data.publicKey, version, role);
        } finally { this.requestTimeoutOverride = authenticationReadTimeout; }
        if (authenticationResult !== 0) {
          return failed(automaticKeyAttempt ? S7Consts.errS7CommPlusLegacyAuthentication : authenticationResult);
        }
        if (automaticKeyAttempt) transport.setTransportTimeouts(options.requestTimeoutMilliseconds, options.requestTimeoutMilliseconds);
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus authentication request sent to PLC ${options.address}:${options.port}.`);
        let authenticationResponse: SetMultiVariablesResponse | null;
        try { authenticationResponse = SetMultiVariablesResponse.deserializeFromPdu(this.receivedPdu); }
        catch (error) {
          if (error instanceof ProtocolError && error.message.startsWith('Truncated ')) {
            const decoded = new Error(error.message, { cause: error }); decoded.name = 'InvalidDataException'; throw decoded;
          }
          throw error;
        }
        if (!authenticationResponse || authenticationResponse.returnValue !== 0n) return failed(S7Consts.errS7CommPlusLegacyAuthentication);
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus challenge authentication accepted by PLC ${options.address}:${options.port}.`);
        this.legacyAuthentication = data; pendingAuthentication = undefined; transport.setLegacySessionKey(data.sessionKey);
        this.resetRequestCounters(2, 0xffffffff, 0);
        this.logConnectionMessage(options, 'debug', `Legacy S7CommPlus connection to PLC ${options.address}:${options.port} is using conservative default communication limits.`);
        this.configuredRequestTimeout = options.requestTimeoutMilliseconds;
        this.requestTimeoutOverride = options.requestTimeoutMilliseconds;
        this.serverSessionVersion = version ?? undefined;
        if (options.password || options.username) {
          if (this.serverSessionVersion) {
            const result = await this.legitimate(this.serverSessionVersion, options.password, options.username);
            if (result !== 0) return failed(result);
          } else if (options.password) return failed(S7Consts.errCliFirmwareNotSupported);
        }
        signal?.throwIfAborted();
        this.startLegacySessionKeyRefresh(options, data.keyFamily, data.publicKey);
        this.logConnectionMessage(options, 'information', `Legacy S7CommPlus challenge connection to PLC ${options.address}:${options.port} established in ${Date.now() - elapsed} ms.`);
        return 0;
      } finally { pendingAuthentication?.sessionKey.fill(0); this.requestTimeoutOverride = previousTimeoutOverride; }
    });
  }
  private sendLegacyCreateObjectRequest(role: LegacyServerSessionRole): Promise<number> {
    const request = new CreateObjectRequest(1, 0, false); request.setTiaServerSessionData(role);
    return this.sendFunctionAndWait(request);
  }
  private static tryGetServerSession(created: CreateObjectResponse): ValueStruct | null {
    try { const value = created.responseObject!.getAttribute(Ids.ServerSessionVersion); return value instanceof ValueStruct ? value : null; }
    catch { return null; }
  }
  private async sendLegacyAuthenticationRequest(sessionId: number, frameKind: LegacyAuthenticationFrameKind,
    keyFamily: EPublicKeyFamily, keyBlob: Uint8Array, sessionKey: Uint8Array, publicKey: Uint8Array,
    serverSessionVersion: ValueStruct | null, role: LegacyServerSessionRole): Promise<number> {
    const publicKeyId = Buffer.alloc(8), sessionKeyId = Buffer.alloc(8);
    KeyExtensions.deriveKeyId(publicKey, publicKeyId); KeyExtensions.deriveKeyId(sessionKey, sessionKeyId);
    const request = LegacyChallengeHandshake.createAuthenticationRequest(keyFamily, sessionId, publicKeyId, sessionKeyId,
      keyBlob, serverSessionVersion, role, frameKind);
    if (request === null) return S7Consts.errS7CommPlusLegacyAuthentication;
    const writer = new Writer(); request.serialize(writer); const bytes = writer.build();
    return this.sendRawS7plusPduAndWait(bytes, bytes.length, request.protocolVersion, this.readTimeout);
  }
  private async sendRawS7plusPduAndWait(bytes: Uint8Array, bytesToSend: number, version: number, timeout: number): Promise<number> {
    this.transport.validateOperation?.();
    const wire = this.wireTransport!, channel = this.receivedPdus;
    try { await wire.send(Buffer.from(bytes.subarray(0, bytesToSend)), version, false); }
    catch (error) {
      this.transport.validateOperation?.();
      if (this.wireTransport !== wire) throw error;
      return this.recordTransportError(error, false);
    }
    this.transport.validateOperation?.();
    if (this.wireTransport !== wire) throw new Error('Connection replaced during legacy authentication');
    const received = await channel.readAsync(timeout);
    this.transport.validateOperation?.();
    if (this.wireTransport !== wire) throw new Error('Connection replaced during legacy authentication');
    this.lastError = received.errorCode;
    if (received.pdu) this.receivedPdu = received.pdu;
    return received.errorCode;
  }
  private async probeInitSsl(address: string): Promise<boolean> {
    const request = new InitSslRequest(1, 0, 0);
    const result = await this.sendFunctionAndWait(request);
    if (result !== 0) throw S7CommPlusErrorClassifier.createException('Connect', address, result, this.lastErrorDetail);
    const pdu = this.receivedPdu.buffer;
    return pdu.length >= 11 && pdu[0] === 1 && pdu.readUInt16BE(4) === Functioncode.Error2;
  }
  private async connectPlaintext(transportOptions: TransportOptions, options: S7CommPlusClientOptions, signal?: AbortSignal): Promise<number> {
    if (options.connectTimeoutMilliseconds > 0) this.requestTimeoutOverride = Math.min(
      options.requestTimeoutMilliseconds, Math.max(1000, options.connectTimeoutMilliseconds - 1000));
    this.configuredRequestTimeout = this.requestTimeoutOverride;
    this.resetRequestCounters(); this.resetReceiveDispatcher(); this.clearSessionIds(); this.clearSessionSecrets();
    this.resetCommunicationResources();
    const wire = this.createTransport({ ...transportOptions, connectTimeout: options.requestTimeoutMilliseconds });
    const started = Date.now();
    let connected = false;
    try {
      await wire.connect(); signal?.throwIfAborted();
      this.logConnectionMessage(options, 'debug', `Plaintext S7CommPlus COTP connection established to PLC ${options.address}:${options.port}.`);
      await this.probeInitSsl(options.address);
      signal?.throwIfAborted();
      const result = await connectAfterPlaintextProbe(this, wire, options, false, signal);
      if (result !== 0) return result;
      this.logPlaintextConnection(options, started);
      connected = true;
      return 0;
    } finally {
      if (!connected && this.wireTransport === wire) this.closeTransport();
    }
  }
  private logPlaintextConnection(options: S7CommPlusClientOptions, started: number): void {
    this.logConnectionMessage(options, 'information', `Plaintext S7CommPlus connection to PLC ${options.address}:${options.port} established in ${Date.now() - started} ms.`);
  }
  async initializeTlsServerSession(options: TransportOptions, signal?: AbortSignal, password = '', username = '',
    clientOptions?: S7CommPlusClientOptions, auto = false): Promise<void> {
    this.resetRequestCounters(); this.resetReceiveDispatcher(); this.clearSessionIds(); this.clearSessionSecrets();
    this.resetCommunicationResources();
    const started = Date.now();
    const transport = this.createTransport(clientOptions ? { ...options, clientOptions } : options);
    let extractingMetadata = false;
    try {
      await transport.connect(); signal?.throwIfAborted();
      const exchange = async (request: IS7pRequest): Promise<void> => {
        const result = await this.sendFunctionAndWait(request);
        if (result !== 0) throw S7CommPlusErrorClassifier.createException('Connect', options.address, result, this.lastErrorDetail);
      };
      const rejected = await this.probeInitSsl(options.address);
      signal?.throwIfAborted();
      if (rejected && auto && clientOptions) {
        const status = await connectAfterPlaintextProbe(this, transport, clientOptions, true, signal);
        if (status !== 0) throw S7CommPlusErrorClassifier.createException('Connect', options.address, status, this.lastErrorDetail);
        this.logPlaintextConnection(clientOptions, started);
        clientOptions.negotiatedSecurityMode = S7CommPlusSecurityMode.Plaintext;
        return;
      }
      if (rejected || InitSslResponse.deserializeFromPdu(this.receivedPdu) === null)
        throw S7CommPlusErrorClassifier.createException('Connect', options.address, S7Consts.errInitSslResponse);
      await transport.activateTls(); signal?.throwIfAborted();
      const createRequest = new CreateObjectRequest(1, 0, false); createRequest.setNullServerSessionData();
      await exchange(createRequest);
      const created = CreateObjectResponse.deserializeFromPdu(this.receivedPdu);
      if (created === null) throw S7CommPlusErrorClassifier.createException('Connect', options.address, S7Consts.errIsoInvalidPDU6);
      extractingMetadata = true;
      const ids = created.objectIds!;
      // List indexing in C# assigns the first ID before a missing second ID throws.
      if (ids.length === 0) throw new RangeError('Session ID index is outside the response list');
      this.activeSessionId = ids[0];
      if (ids.length < 2) throw new RangeError('Session ID index is outside the response list');
      this.activeSessionId2 = ids[1];
      if (!created.responseObject!.attributes.has(Ids.ServerSessionVersion)) {
        const error = new Error(`The given key '${Ids.ServerSessionVersion}' was not present in the dictionary.`);
        error.name = 'KeyNotFoundException'; throw error;
      }
      const session = created.responseObject!.getAttribute(Ids.ServerSessionVersion);
      if (!(session instanceof ValueStruct)) throw new TypeError('Server-session version cannot be cast to ValueStruct');
      this.serverSessionVersion = session;
      const setupRequest = new SetMultiVariablesRequest(2); setupRequest.setSessionSetupData(this.sessionId, session);
      extractingMetadata = false;
      await exchange(setupRequest);
      if (SetMultiVariablesResponse.deserializeFromPdu(this.receivedPdu) === null)
        throw S7CommPlusErrorClassifier.createException('Connect', options.address, S7Consts.errIsoInvalidPDU7);
      const result = await this.communicationResources.readMax(this);
      if (result !== 0) throw S7CommPlusErrorClassifier.createException('Connect', options.address, result, this.lastErrorDetail);
      const legitimationResult = await this.legitimate(session, password, username);
      if (legitimationResult !== 0) throw S7CommPlusErrorClassifier.createException('Legitimate', options.address, legitimationResult, this.lastErrorDetail);
      signal?.throwIfAborted();
    } catch (error) {
      // C# disconnects on returned driver errors; unexpected metadata exceptions
      // escape with the partial session state still owned by the caller.
      if (!extractingMetadata || error instanceof S7CommPlusException || error instanceof S7CommPlusError || signal?.aborted) {
        this.closeTransport(2000, S7Consts.errTCPNotConnected, error as Error);
        this.resetNotifications();
      }
      throw error;
    }
  }
  private async sendRequestClass(request: IS7pRequest, timeout?: number): Promise<NativeProtocolResponse> {
    const response = await this.request(request.functionCode, () => Buffer.alloc(0), {
      version: request.protocolVersion, integrity: request.withIntegrityId, protocolRequest: request, timeout,
    });
    if (response.returnValue !== 0n) throw new S7CommPlusError(`PLC returned 0x${response.returnValue.toString(16)}`,
      `function ${request.functionCode}`, this.transport.endpoint ?? '', response.returnValue);
    return response;
  }
  legitimate(password: string, username?: string): Promise<number>;
  legitimate(serverSession: ValueStruct, password: string, username?: string, allowOldFirmware?: boolean): Promise<number>;
  async legitimate(serverSessionOrPassword: ValueStruct | string, passwordOrUsername = '', username = '', allowOldFirmware = false): Promise<number> {
    const explicitSession = serverSessionOrPassword instanceof ValueStruct;
    if (!explicitSession && this.sessionId === 0) return S7Consts.errTCPNotConnected;
    const serverSession = explicitSession ? serverSessionOrPassword : this.serverSessionVersion;
    if (!serverSession) return S7Consts.errCliFirmwareNotSupported;
    const password = explicitSession ? passwordOrUsername : serverSessionOrPassword ?? '';
    username = explicitSession ? username : passwordOrUsername ?? '';
    const version = serverSession.getStructElement(Ids.LID_SessionVersionSystemPAOMString);
    if (version === null) {
      const error = new TypeError('Object reference not set to an instance of an object.');
      error.name = 'NullReferenceException'; throw error;
    }
    if (!(version instanceof ValueWString)) {
      const error = new TypeError(`Unable to cast object of type 'S7CommPlusDriver.${version.constructor.name}' to type 'S7CommPlusDriver.ValueWString'.`);
      error.name = 'InvalidCastException'; throw error;
    }
    const { result, legacy } = S7CommPlusProtocolSession.parseLegitimationFirmware(version.getValue(), allowOldFirmware);
    if (result !== 0) return result;

    const request = new GetVarSubstreamedRequest(2);
    request.inObjectId = this.sessionId; request.sessionId = this.sessionId; request.address = Ids.EffectiveProtectionLevel;
    const sent = await this.sendFunctionAndWait(request);
    if (sent !== 0) return this.failLegitimation(sent);
    const response = GetVarSubstreamedResponse.deserializeFromPdu(this.receivedPdu);
    if (!response) return this.failLegitimation(S7Consts.errIsoInvalidPDU);
    if (!(response.value instanceof ValueUDInt)) {
      const error = new TypeError('Object reference not set to an instance of an object.');
      error.name = 'NullReferenceException'; throw error;
    }
    const accessLevel = response.value.getValue();
    if (accessLevel > AccessLevel.FullAccess && password !== '')
      return legacy ? this.legitimateLegacy(password) : this.legitimateNew(password, username);
    return 0;
  }
  private async legitimateNew(password: string, username = ''): Promise<number> {
    const challengeRequest = new GetVarSubstreamedRequest(2);
    challengeRequest.inObjectId = this.sessionId; challengeRequest.sessionId = this.sessionId; challengeRequest.address = Ids.ServerSessionRequest;
    const sent = await this.sendFunctionAndWait(challengeRequest);
    if (sent !== 0) return this.failLegitimation(sent);
    const response = GetVarSubstreamedResponse.deserializeFromPdu(this.receivedPdu);
    if (!response) return this.failLegitimation(S7Consts.errIsoInvalidPDU);
    if (!(response.value instanceof ValueUSIntArray)) {
      const error = new TypeError('Object reference not set to an instance of an object.');
      error.name = 'NullReferenceException'; throw error;
    }
    const challenge = requireClrReference(response.value.getValue());

    if (!this.omsSecret || this.omsSecret.length !== 32) {
      this.omsSecret?.fill(0); this.omsSecret = this.wireTransport!.exporter();
    }
    const key = LegitimationCrypto.sha256(this.omsSecret);
    this.omsSecret.fill(0); this.omsSecret = key;
    if (challenge.length < 16) {
      // ArraySegment<byte>(challenge, 0, 16) throws after C# rolls omsSecret.
      const error = new RangeError('Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.');
      error.name = 'ArgumentException';
      throw error;
    }
    const iv = Buffer.from(challenge.slice(0, 16));
    const challengeResponse = LegitimationCrypto.encryptAesCbc(S7CommPlusProtocolSession.buildLegitimationPayload(password, username), key, iv);
    const request = new SetVariableRequest(2);
    request.inObjectId = this.sessionId; request.sessionId = this.sessionId; request.address = Ids.Legitimate;
    request.value = new ValueBlob(0, challengeResponse);
    return this.sendLegitimationResponse(request);
  }
  private async legitimateLegacy(password: string): Promise<number> {
    const challengeRequest = new GetVarSubstreamedRequest(2);
    challengeRequest.inObjectId = this.sessionId; challengeRequest.sessionId = this.sessionId; challengeRequest.address = Ids.ServerSessionRequest;
    const sent = await this.sendFunctionAndWait(challengeRequest);
    if (sent !== 0) return this.failLegitimation(sent);
    const response = GetVarSubstreamedResponse.deserializeFromPdu(this.receivedPdu);
    if (!response) return this.failLegitimation(S7Consts.errIsoInvalidPDU);
    if (!(response.value instanceof ValueUSIntArray)) {
      const error = new TypeError('Object reference not set to an instance of an object.');
      error.name = 'NullReferenceException'; throw error;
    }
    const challenge = requireClrReference(response.value.getValue());
    const challengeResponse = createHash('sha1').update(password, 'utf8').digest();
    if (challengeResponse.length !== challenge.length) return this.failLegitimation(S7Consts.errIsoInvalidPDU);
    for (let i = 0; i < challengeResponse.length; i++) challengeResponse[i] ^= challenge[i];
    const request = new SetVariableRequest(2);
    request.inObjectId = this.sessionId; request.sessionId = this.sessionId; request.address = Ids.ServerSessionResponse;
    request.value = new ValueUSIntArray([...challengeResponse]);
    return this.sendLegitimationResponse(request);
  }
  private async sendLegitimationResponse(request: SetVariableRequest): Promise<number> {
    const sent = await this.sendFunctionAndWait(request);
    if (sent !== 0) return this.failLegitimation(sent);
    const response = SetVariableResponse.deserializeFromPdu(this.receivedPdu);
    if (!response) return this.failLegitimation(S7Consts.errIsoInvalidPDU);
    if (BigInt.asIntN(16, response.returnValue) < 0n) return this.failLegitimation(S7Consts.errCliAccessDenied);
    return 0;
  }
  private async failLegitimation(result: number): Promise<number> {
    this.disconnectProtocolTransport(); return result;
  }
  static buildLegitimationPayload(password: string, username = ''): Buffer {
    const payload = new ValueStruct(Ids.LID_LegitimationPayloadStruct);
    if (username !== '') {
      payload.addStructElement(Ids.LID_LegitimationPayloadType, new ValueUDInt(LegitimationType.New));
      payload.addStructElement(Ids.LID_LegitimationPayloadUsername, new ValueBlob(0, Buffer.from(username, 'utf8')));
      payload.addStructElement(Ids.LID_LegitimationPayloadPassword, new ValueBlob(0, Buffer.from(password, 'utf8')));
    } else {
      const hashedPassword = createHash('sha1').update(password, 'utf8').digest();
      payload.addStructElement(Ids.LID_LegitimationPayloadType, new ValueUDInt(LegitimationType.Legacy));
      payload.addStructElement(Ids.LID_LegitimationPayloadUsername, new ValueBlob(0, Buffer.from(username, 'utf8')));
      payload.addStructElement(Ids.LID_LegitimationPayloadPassword, new ValueBlob(0, hashedPassword));
    }
    const writer = new Writer(); payload.serialize(writer); return writer.build();
  }
  static parseLegitimationFirmware(sessionVersionPaomString: string | null, allowOldFirmware = false): { result: number; legacy: boolean } {
    const input = requireClrArgument(sessionVersionPaomString, 'input');
    const invalid = { result: S7Consts.errCliFirmwareNotSupported, legacy: false };
    // Match .NET's Unicode digit/whitespace classes, dot excluding only LF,
    // and the optional final LF accepted by its end-of-line anchor.
    const match = DriverRegex.sessionVersion().exec(input);
    if (!match) return invalid;
    const deviceVersion = match[1], firmwareVersion = match[2];
    const parts = firmwareVersion.split('.'), major = Number(parts[0]), minor = Number(parts[1]);
    if (parts.length < 2 || !Number.isInteger(major) || !Number.isInteger(minor) || minor > 0x7fffffff) return invalid;
    const firmwareVersionNumber = (major * 100 + minor) | 0;
    // C# StartsWith uses linguistic comparison, which also equates some
    // Unicode decimal digits with their ASCII counterparts.
    const collation = new Intl.Collator();
    const startsWith = (digit: string) => collation.compare(deviceVersion[0], digit) === 0;
    let legacyLegitimation = false;
    if (startsWith('5')) {
      if (firmwareVersionNumber < 209 && !allowOldFirmware) return invalid;
      if (firmwareVersionNumber < 301) legacyLegitimation = true;
    } else if (input.includes('50-0XB0') && startsWith('2')) {
      legacyLegitimation = false;
    } else if (startsWith('2')) {
      if (firmwareVersionNumber < 403 && !allowOldFirmware) return invalid;
      if (firmwareVersionNumber < 407) legacyLegitimation = true;
    } else if (startsWith('6')) {
      if (firmwareVersionNumber < 2109 && !allowOldFirmware) return invalid;
      legacyLegitimation = true;
    } else return { result: S7Consts.errCliDeviceNotSupported, legacy: false };
    return { result: 0, legacy: legacyLegitimation };
  }
  readonly supportsBulkRead = true;
  readPipelineDepth = 1;
  async getCachedCommunicationResources(): Promise<{ result: number; resources: S7CommPlusCommunicationResourceSnapshot }> {
    return { result: 0, resources: this.communicationResources ?? new S7CommPlusCommunicationResourceSnapshot() };
  }
  resetCommunicationResources(): void { this.communicationResources = new S7CommPlusCommunicationResourceSnapshot(); }
  getSingleFramePayloadLimit(protocolVersion: number): number {
    const digestLength = this.legacyDigestActive && protocolVersion === 3 ? LegacyOmsConstants.packetDigestFieldLength : 0;
    const negotiatedTpduSize = this.wireTransport?.tpduSize ?? 0;
    // TPKT + COTP + TLS record header/GCM overhead + S7Plus header/trailer.
    return (negotiatedTpduSize > 0 ? negotiatedTpduSize : S7CommPlusProtocolConstants.defaultIsoTpduSize)
      - S7CommPlusProtocolConstants.tpktHeaderLength - S7CommPlusProtocolConstants.cotpHeaderLength
      - S7CommPlusProtocolConstants.tlsRecordHeaderLength - S7CommPlusProtocolConstants.tlsAesGcmRecordOverhead
      - digestLength - S7CommPlusProtocolConstants.s7CommPlusHeaderLength - S7CommPlusProtocolConstants.s7CommPlusTrailerLength;
  }
  static getSerializedRequestLengthForBatching(request: IS7pRequest): number {
    if (request instanceof GetMultiVariablesRequest) return request.getSerializedLength(0xffffffff);
    const { sessionId, sequenceNumber, integrityId } = request;
    try {
      request.sessionId = 0xffffffff; request.sequenceNumber = 0xffff; request.integrityId = 0xffffffff;
      const writer = new PayloadLengthWriter(); request.serialize(writer); return writer.length;
    } finally { request.sessionId = sessionId; request.sequenceNumber = sequenceNumber; request.integrityId = integrityId; }
  }
  static exceedsSingleFramePayload(request: IS7pRequest, maxPayloadSize: number): boolean {
    return maxPayloadSize <= 0 || this.getSerializedRequestLengthForBatching(request) > maxPayloadSize;
  }
  private static appendItemsWithinPayloadLimit(maxCandidates: number, limit: number, request: IS7pRequest,
    add: (offset: number) => void, remove: () => void): void {
    if (maxCandidates <= 0) return;
    // Keep an oversized first item. Double the probe size until a batch overflows,
    // then bisect that interval to locate the exact last item that fits.
    let count = 0;
    const resize = (target: number) => {
      while (count < target) add(count++);
      while (count > target) { remove(); count--; }
    };
    resize(1);
    while (count < maxCandidates) {
      let low = count, high = Math.min(maxCandidates, count * 2);
      resize(high);
      if (!this.exceedsSingleFramePayload(request, limit)) continue;
      while (low + 1 < high) {
        const mid = Math.floor((low + high) / 2);
        resize(mid);
        if (this.exceedsSingleFramePayload(request, limit)) high = mid;
        else low = mid;
      }
      resize(low);
      return;
    }
  }
  static createWriteRequestBatch(addresses: readonly ItemAddress[], values: readonly PValue[], startIndex: number,
    maxItems: number, maxPayloadSize: number, usePlaintextFraming = false): SetMultiVariablesRequest {
    const request = new SetMultiVariablesRequest(2);
    request.withIntegrityId = !usePlaintextFraming;
    request.omitSymbolCrc = usePlaintextFraming;
    this.appendItemsWithinPayloadLimit(Math.min(maxItems, addresses.length - startIndex), maxPayloadSize, request,
      i => { request.addressListVar.push(addresses[startIndex + i]); request.valueList.push(values[startIndex + i]); },
      () => { request.addressListVar.pop(); request.valueList.pop(); });
    return request;
  }
  static createReadRequestBatch(addresses: readonly ItemAddress[], startIndex: number, maxItems: number,
    usePlaintextFraming = false): GetMultiVariablesRequest {
    const request = new GetMultiVariablesRequest(2);
    request.withIntegrityId = !usePlaintextFraming;
    request.omitSymbolCrc = usePlaintextFraming;
    // Reads can span TPDUs. Reserve space for the legacy digest and VLQ growth.
    const limit = 0xffff - LegacyOmsConstants.packetDigestFieldLength - 4;
    const count = Math.min(maxItems, addresses.length - startIndex);
    const add = (i: number) => request.addressList.push(addresses[startIndex + i]);
    for (let i = 0; i < count; i++) add(i);
    if (count > 1 && this.exceedsSingleFramePayload(request, limit)) {
      request.addressList.length = 0;
      this.appendItemsWithinPayloadLimit(count, limit, request, add, () => request.addressList.pop());
    }
    return request;
  }
  async readValues(addresses: readonly ItemAddress[]): Promise<{ result: number; values: (PValue | null)[]; errors: bigint[] }> {
    const values: (PValue | null)[] = addresses.map(() => null), errors = addresses.map(() => 0xffffffffffffffffn);
    if (addresses.length === 0) return { result: 0, values, errors };
    const maxTagsPerRequest = Math.max(1, this.communicationResources.tagsPerReadRequestMax);
    const plaintext = this.isPlaintextSession;
    const create = (start: number) => S7CommPlusProtocolSession.createReadRequestBatch(addresses, start, maxTagsPerRequest, plaintext);
    if (this.readPipelineDepth > 1 && addresses.length > maxTagsPerRequest) {
      let result: number | undefined;
      try {
        result = await S7CommPlusReadPipeline.execute(this.readPipelineDepth, create,
          request => this.sendPipelinedReadRequest(request), (request, response) => this.checkResponse(request, response),
          values, errors);
        return { result, values, errors };
      } finally {
        // A failed window may still have outstanding responses on the wire.
        if (result !== 0) await this.disconnectTransport();
      }
    }
    let chunkStartIndex = 0;
    do {
      const request = create(chunkStartIndex);
      const result = await this.sendFunctionAndWait(request);
      if (result !== 0) return { result, values, errors };
      const response = GetMultiVariablesReadResponse.readHeader(this.receivedPdu);
      if (!response) return { result: S7Consts.errIsoInvalidPDU4, values, errors };
      response.withIntegrityId = request.withIntegrityId;
      const count = request.itemCount;
      const decoded = response.readItems(this.receivedPdu, values, errors, chunkStartIndex, count);
      if (decoded !== 0) return { result: decoded, values, errors };
      const checked = this.checkResponse(request, response);
      if (checked !== 0) return { result: checked, values, errors };
      chunkStartIndex += count;
    } while (chunkStartIndex < addresses.length);
    return { result: this.lastError, values, errors };
  }
  async writeValues(addresses: readonly ItemAddress[], values: readonly PValue[]): Promise<{ result: number; errors: bigint[] }> {
    this.lastErrorDetail = '';
    if (addresses.length !== values.length) return { result: S7Consts.errCliInvalidParams, errors: [] };
    const errors = addresses.map(() => 0n);
    if (addresses.length === 0) return { result: 0, errors };
    const maxTagsPerRequest = Math.max(1, this.communicationResources.tagsPerWriteRequestMax);
    const maxPayloadSize = this.getSingleFramePayloadLimit(2);
    let chunkStartIndex = 0;
    do {
      const request = S7CommPlusProtocolSession.createWriteRequestBatch(addresses, values, chunkStartIndex, maxTagsPerRequest, maxPayloadSize, this.isPlaintextSession);
      const result = await this.sendFunctionAndWait(request);
      if (result !== 0) return { result, errors };
      let response: SetMultiVariablesResponse | null;
      try { response = SetMultiVariablesResponse.deserializeFromPdu(this.receivedPdu); }
      catch (error) {
        if (!(error instanceof Error) || error.name !== 'InvalidDataException') throw error;
        this.lastErrorDetail = 'Invalid SetMultiVariables response: ' + error.message;
        return { result: S7Consts.errIsoInvalidPDU, errors };
      }
      const checked = this.checkResponse(request, response);
      if (checked !== 0) return { result: checked, errors };
      if (!response!.tryApplyWriteErrors(errors, chunkStartIndex, request.valueList.length)) {
        this.lastErrorDetail = `SetMultiVariables failed or returned invalid item errors (return value 0x${response!.returnValue.toString(16).toUpperCase().padStart(16, '0')}).`;
        return { result: S7Consts.errCliFunctionRefused, errors };
      }
      chunkStartIndex += request.valueList.length;
    } while (chunkStartIndex < addresses.length);
    return { result: this.lastError, errors };
  }
  async getCommunicationResources(): Promise<{ result: number; resources: S7CommPlusCommunicationResourceSnapshot }> {
    const resources = this.communicationResources ?? new S7CommPlusCommunicationResourceSnapshot();
    if (!this.isConnected) return { result: S7Consts.errTCPNotConnected, resources };
    const result = await resources.readMax(this);
    if (result !== 0) return { result, resources };
    return { result: await resources.readFree(this), resources };
  }
  createTransport(options: TransportOptions): IsoTransport {
    this.transport.validateOperation?.();
    this.negotiatedSecurityMode = S7CommPlusSecurityMode.Tls;
    this.stopLegacySessionKeyRefresh(); this.disposeClient();
    const wire = new IsoTransport(options); this.wireTransport = wire;
    wire.on('pdu', pdu => this.onDataReceived(pdu));
    wire.on('protocol-error', code => this.publishReceiveError(code));
    wire.on('failure', error => {
      let code: number;
      const detail = this.lastErrorDetail;
      try { code = this.recordTransportError(error, true); }
      catch { code = S7Consts.errTCPDataReceive; }
      this.lastErrorDetail = detail;
      this.publishReceiveError(code);
    });
    return wire;
  }
  private disposeClient(): number {
    this.legacyChallengeService?.clearPendingRenewal();
    const wire = this.wireTransport; this.wireTransport = undefined;
    wire?.removeAllListeners('failure'); wire?.removeAllListeners('pdu'); wire?.removeAllListeners('protocol-error'); wire?.close();
    return 0;
  }
  closeTransport(timeoutMilliseconds = 2000, errorCode: number = S7Consts.errTCPNotConnected,
    error: Error = new Error('Connection closed')): number {
    this.stopLegacySessionKeyRefresh();
    const oldTimeout = this.requestTimeoutOverride;
    if (timeoutMilliseconds > 0) this.requestTimeoutOverride = timeoutMilliseconds;
    try { return this.disposeClient(); }
    catch (cause) {
      this.lastErrorDetail = cause instanceof Error ? cause.message : String(cause);
      return S7Consts.errTCPDataReceive;
    } finally {
      this.requestTimeoutOverride = oldTimeout;
      this.resetClosedSession(errorCode, error);
    }
  }
  private resetClosedSession(errorCode: number = S7Consts.errTCPNotConnected, error: Error = new Error('Connection closed')): void {
    this.rejectExpectedResponse(error);
    this.resetNotifications(errorCode); this.receivedPdus = new S7CommPlusReceiveChannel();
    this.receivedPdu = new Reader(Buffer.alloc(0));
    this.clearSessionIds(); this.resetRequestCounters(); this.clearSessionSecretData(); this.resetServices();
  }
  onDataReceived(pdu: Buffer): void {
    // The transport verified this PDU with the old key. Switch synchronously
    // before dispatch, since another packet may arrive before the waiter runs.
    if (this.legacyDigestActive && pdu[0] === 3 && this.legacyChallengeService?.hasPendingRenewal) {
      const reader = new Reader(pdu);
      const peek = S7CommPlusProtocolSession.tryPeekS7PlusPdu(reader);
      if (peek?.opcode === Opcode.Response)
        this.legacyChallengeService.applyLegacySessionKeyRenewal(reader, peek.functionCode, peek.sequenceNumber);
    }
    const notification = this.dispatchReceivedPdu(pdu);
    if (notification) this.transport.notificationReceived?.(Buffer.from(pdu), notification);
  }
  get protocolSession(): IS7CommPlusProtocolSession { return this.protocolSessionAdapter ??= new ProtocolSessionAdapter(this); }
  get isPlaintextSession(): boolean { return this.negotiatedSecurityMode === S7CommPlusSecurityMode.Plaintext; }
  invalidateSymbolMetadata(): void { this.protocolBrowser?.invalidateSymbolMetadata(); }
  getAlarmClasses() { return this.alarmBrowser.getAlarmClasses(); }
  get metadata(): S7CommPlusMetadataService { return this.metadataService ??= new S7CommPlusMetadataService(this.protocolSession); }
  get browser(): S7CommPlusProtocolBrowser { return this.protocolBrowser ??= new S7CommPlusProtocolBrowser(this.protocolSession, this); }
  get requests(): S7CommPlusProtocolRequests { return this.protocolRequests ??= new S7CommPlusProtocolRequests(this.protocolSession); }
  getVariable(objectId: number, address: number) { return this.requests.getVariable(objectId, address); }
  getVarSubstreamed(objectId: number, address: number) { return this.requests.getVarSubstreamed(objectId, address); }
  explore(relationId: number, attributes: Iterable<number> | null, exploreChildsRecursive = 1, exploreParents = 0) {
    return this.requests.explore(relationId, attributes, exploreChildsRecursive, exploreParents);
  }
  browse(expandPrimitiveArrayElements = true) { return this.browser.browse(expandPrimitiveArrayElements); }
  browseVariables(expandPrimitiveArrayElements = false) { return this.browse(expandPrimitiveArrayElements); }
  getTypeInfoByRelId(relationId: number) { return this.browser.getTypeInfoByRelId(relationId); }
  getTypeInformation(exploreId: number) { return this.browser.getTypeInformation(exploreId); }
  getListOfDatablocks() { return this.browser.getListOfDatablocks(); }
  getPlcTagBySymbol(symbol: string) { return this.browser.getPlcTagBySymbol(symbol); }
  async getOnlineCapabilities(): Promise<{ result: number; capabilities: Buffer | null }> {
    const { result, value } = await this.requests.getVariable(50, 4196);
    if (result !== 0) return { result, capabilities: null };
    if (value instanceof ValueBlob) {
      const blobValue = value.getValue();
      return { result: 0, capabilities: blobValue === null ? emptyByteArray : Buffer.from(blobValue) };
    }
    if (value instanceof ValueByteArray) return { result: 0, capabilities: Buffer.from(requireClrReference(value.getValue())) };
    return { result: S7Consts.errIsoInvalidPDU, capabilities: null };
  }
  setCpuOperatingState(operatingStateRequest: number): Promise<number> {
    return this.setPlcOperatingState(operatingStateRequest);
  }
  setPlcOperatingState(operatingStateRequest: number): Promise<number> {
    return (this.protocolControl ??= new S7CommPlusProtocolControl(this.protocolSession)).setPlcOperatingState(operatingStateRequest);
  }
  get textLists(): S7CommPlusTextListService { return this.textListService ??= new S7CommPlusTextListService(this.protocolSession, this.metadata); }
  get alarmBrowser(): S7CommPlusAlarmBrowseService { return this.alarmBrowseService ??= new S7CommPlusAlarmBrowseService(this.protocolSession); }
  get tagSubscriptions(): S7CommPlusTagSubscriptionService { return this.tagSubscriptionService ??= new S7CommPlusTagSubscriptionService(this.protocolSession); }
  get alarmSubscriptions(): S7CommPlusAlarmSubscriptionService { return this.alarmSubscriptionService ??= new S7CommPlusAlarmSubscriptionService(this.protocolSession); }
  get tisWatchSubscriptions(): S7CommPlusTisWatchSubscriptionService { return this.tisWatchSubscriptionService ??= new S7CommPlusTisWatchSubscriptionService(this.protocolSession); }
  get tisTraceSubscriptions(): S7CommPlusTisTraceSubscriptionService { return this.tisTraceSubscriptionService ??= new S7CommPlusTisTraceSubscriptionService(this.protocolSession); }
  resetServices(): void {
    this.protocolBrowser?.reset();
    this.tagSubscriptionService?.reset(); this.alarmSubscriptionService?.reset();
    this.tisWatchSubscriptionService?.reset(); this.tisTraceSubscriptionService?.reset();
  }
  getCpuInfo() { return this.metadata.getCpuInfo(); }
  getCpuState() { return this.metadata.getCpuState(); }
  getCpuCycleTime() { return this.metadata.getCpuCycleTime(); }
  getCpuMemoryUsage() { return this.metadata.getCpuMemoryUsage(); }
  getCpuCultureInfo() { return this.metadata.getCpuCultureInfo(); }
  browseBlocks() { return this.metadata.browseBlocks(); }
  browseBlocksWithChangeStamps(stamps: Map<number, string>) { return this.metadata.browseBlocks(stamps); }
  static serializeBlockTypeInformation(information: import('../core/p-object.js').PObject | null) {
    return blockBatch.serializeBlockTypeInformation(information);
  }
  getBlockContent(relationId: number) { return blockBatch.getBlockContent(this, relationId); }
  getBlockContents(relationIds: readonly number[], sourceOnly: boolean, callMetadataOnly: boolean) {
    return blockBatch.getBlockContents(this, relationIds, sourceOnly, callMetadataOnly);
  }
  getPlcStructureHash() { return this.metadata.getPlcStructureHash(); }
  getPlcStructureXml() { return this.metadata.getPlcStructureXml(); }
  getSymbolComments(relationId: number) { return this.metadata.getSymbolComments(relationId); }
  async getCommentsXml(relationId: number, output = { xmlLineComment: '', xmlDbComment: '' }): Promise<{ result: number; xmlLineComment: string; xmlDbComment: string }> {
    output.xmlLineComment = ''; output.xmlDbComment = '';
    const request = new ExploreRequest(2);
    request.exploreId = relationId; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(Ids.ASObjectES_Comment, Ids.DataInterface_LineComments);
    let result = await this.sendFunctionAndWait(request);
    if (result !== 0) return { result, ...output };
    const response = ExploreResponse.deserializeFromPdu(this.receivedPdu, request.withIntegrityId);
    result = this.checkResponse(request, response);
    if (result !== 0) return { result, ...output };
    for (const object of response!.objects!) for (const [id, attribute] of object.attributes) {
      switch (id) {
        case Ids.ASObjectES_Comment:
          if (!(attribute instanceof ValueWStringSparseArray)) throw new TypeError('Expected ValueWStringSparseArray');
          output.xmlDbComment = attribute.toString(); break;
        case Ids.DataInterface_LineComments:
          if (!(attribute instanceof ValueBlobSparseArray)) throw new TypeError('Expected ValueBlobSparseArray');
          const decompressor = new BlobDecompressor();
          for (const [, entry] of requireClrReference(attribute.getValue())) { output.xmlLineComment = decompressor.decompress(entry.value, 4); break; }
          break;
      }
    }
    return { result: 0, ...output };
  }
  getTextLists(languageIds: Iterable<number> | null) { return this.textLists.getTextLists(languageIds == null ? null : [...languageIds]); }
  getActiveAlarms(languageId: number, resolver: ((name: string, value: bigint, languageId: number) => string | null) | null) {
    return this.alarmBrowser.getActiveAlarms(languageId, resolver);
  }
  async createTagSubscription(tags: PlcTag[], cycleTimeMilliseconds: number, initialCreditLimit: number) {
    this.lastErrorDetail = '';
    const result = await this.tagSubscriptions.create(tags, cycleTimeMilliseconds, initialCreditLimit);
    if (result.diagnostic) this.lastErrorDetail = result.diagnostic;
    return result;
  }
  waitForTagSubscriptionNotifications(objectId: number, timeout: number, creditLimitStep: number) {
    return this.tagSubscriptions.waitForNotifications(objectId, timeout, creditLimitStep);
  }
  deleteTagSubscription(objectId: number) { return this.tagSubscriptions.delete(objectId); }
  createAlarmSubscription(languageIds: number[] | null, initialCreditLimit: number) { return this.alarmSubscriptions.create(languageIds, initialCreditLimit, this.serverSessionVersion, this.legacyAuthentication?.keyFamily === EPublicKeyFamily.S71200); }
  waitForAlarmNotifications(objectId: number, timeout: number, creditLimitStep: number) { return this.alarmSubscriptions.waitForNotifications(objectId, timeout, creditLimitStep); }
  deleteAlarmSubscription(objectId: number) { return this.alarmSubscriptions.delete(objectId); }
  get lastAlarmSubscriptionDiagnostic(): string { return this.alarmSubscriptions.lastDiagnostic; }
  createTisWatchSubscription(request: S7CommPlusTisWatchRequest) { return this.tisWatchSubscriptions.create(request); }
  waitForTisWatchNotifications(objectId: number, timeout: number) { return this.tisWatchSubscriptions.waitForNotifications(objectId, timeout); }
  deleteTisWatchSubscription(objectId: number) { return this.tisWatchSubscriptions.delete(objectId); }
  get lastTisWatchDiagnostic(): string { return this.tisWatchSubscriptions.lastDiagnostic; }
  attachTisTraceSubscription(id: number, name: string | null) { return this.tisTraceSubscriptions.attach(id, name); }
  getInstalledTraces(includeResultData: boolean) { return this.tisTraceSubscriptions.getInstalledTraces(includeResultData); }
  getStoredTraceMeasurements(includeResultData: boolean) { return this.tisTraceSubscriptions.getStoredMeasurements(includeResultData); }
  setTisTraceJobEnabled(id: number, enabled: boolean) { return this.tisTraceSubscriptions.setEnabled(id, enabled); }
  deleteTisTraceJob(id: number) { return this.tisTraceSubscriptions.deleteJob(id); }
  deleteStoredTraceMeasurement(id: number) { return this.tisTraceSubscriptions.deleteStoredMeasurement(id); }
  createTisTraceSubscription(request: S7CommPlusTisTraceRequest) { return this.tisTraceSubscriptions.create(request); }
  waitForTisTraceNotifications(objectId: number, timeout: number) { return this.tisTraceSubscriptions.waitForNotifications(objectId, timeout); }
  deleteTisTraceSubscription(objectId: number) { return this.tisTraceSubscriptions.delete(objectId); }
  get lastTisTraceDiagnostic(): string { return this.tisTraceSubscriptions.lastDiagnostic; }
  get sessionId(): number { return this.activeSessionId ?? this.transport.sessionId ?? 0; }
  get sessionId2(): number { return this.activeSessionId2 ?? this.transport.sessionId2 ?? 0; }
  setSessionIds(sessionId: number, sessionId2: number): void { this.activeSessionId = sessionId; this.activeSessionId2 = sessionId2; }
  get requestTimeoutMilliseconds(): number { return this.readTimeout; }
  setRequestTimeout(timeoutMilliseconds: number): void {
    this.configuredRequestTimeout = timeoutMilliseconds;
    this.wireTransport?.setTransportTimeouts(timeoutMilliseconds, timeoutMilliseconds);
  }
  get readTimeout(): number {
    return this.requestTimeoutOverride ?? this.transport.operationTimeout ?? this.configuredRequestTimeout ?? this.transport.readTimeout;
  }
  get hasWaitingNotification(): boolean { return this.waiters.length !== 0; }
  get hasExpectedResponse(): boolean { return this.pendingResponses.size !== 0; }
  rejectExpectedResponse(error: Error): void {
    for (const pending of this.pendingResponses.values()) pending.reject(error);
    this.pendingResponses.clear();
  }
  waitForExpectedResponse(functionCode: number, sequenceNumber: number, timeout: number,
    send: () => void | Promise<void>, onFailure: (error: Error | number) => void,
    onSendFailure: (error: Error) => void = onFailure, pipelinedRead = false): Promise<Reader> {
    const active = this.pendingResponses.values().next().value;
    if (active && !(pipelinedRead && active.pipelinedRead)) throw new Error('Invalid session request state');
    if (this.pendingResponses.has(sequenceNumber))
      throw S7CommPlusErrorClassifier.createException('Read', this.transport.endpoint ?? '', S7Consts.errIsoInvalidPDU5);
    return new Promise((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const pending: PendingResponse = { functionCode, pipelinedRead, sending: true, onFailure,
        restartTimeout: () => {
          clearTimeout(timer);
          timer = setTimeout(() => onFailure(new Error(`PLC request timed out (function ${functionCode})`)), Math.max(1, timeout));
        },
        resolve: reader => { clearTimeout(timer); resolve(reader); }, reject: error => { clearTimeout(timer); reject(error); } };
      this.pendingResponses.set(sequenceNumber, pending);
      const beginReceive = () => {
        if (this.pendingResponses.get(sequenceNumber) !== pending) return;
        pending.sending = false;
        pending.restartTimeout();
        this.dispatchQueuedExpectedResponse();
      };
      try {
        const sent = send();
        if (sent && typeof sent.then === 'function') void sent.then(() => {
          try { beginReceive(); } catch (error) { onFailure(error as Error); }
        }, error => {
          if (this.pendingResponses.get(sequenceNumber) === pending) onSendFailure(error as Error);
        });
        else beginReceive();
      } catch (error) { onSendFailure(error as Error); }
    });
  }
  private dispatchQueuedExpectedResponse(): void {
    while (this.hasExpectedResponse) {
      const pending = this.pendingResponses.values().next().value!;
      if (this.sendInProgress()) return;
      const received = this.receivedPdus.tryRead();
      if (!received) return;
      if (received.errorCode === S7Consts.errCliJobTimeout || received.errorCode === S7Consts.errTCPReceiveTimeout) continue;
      if (received.errorCode !== 0) { pending.onFailure(received.errorCode); return; }
      if (received.pdu) this.dispatchReceivedPdu(received.pdu.buffer, true);
    }
  }
  private sendInProgress(): boolean {
    for (const pending of this.pendingResponses.values()) if (pending.sending) return true;
    return false;
  }
  dispatchReceivedPdu(pdu: Buffer, fromQueue = false): Notification | null {
    const reader = new Reader(pdu);
    if (pdu[0] === 0xfe) {
      const event = SystemEvent.deserializeFromPdu(reader)!;
      if (event.isFatalError()) {
        this.publishReceiveError(S7Consts.errIsoInvalidPDU3);
      }
      return null;
    }
    if (!fromQueue && this.sendInProgress()) {
      // Reentrant notification callbacks may run during a send. Deliver only an
      // actual notification to them and reserve all replies for the request.
      if (this.hasWaitingNotification && pdu[1] === Opcode.Notification) {
        try {
          const notification = Notification.deserializeFromPdu(reader)!;
          this.pushNotification(notification);
          return notification;
        } catch (error) { this.waiters[0]?.fail(error); return null; }
      }
      this.enqueueReceivedPdu(pdu); return null;
    }
    if (!this.hasExpectedResponse && this.tryReceiveRawPdu(pdu)) return null;
    const peek = S7CommPlusProtocolSession.tryPeekS7PlusPdu(reader);
    if (peek === null) {
      if (!this.hasExpectedResponse && !this.hasWaitingNotification) this.enqueueReceivedPdu(pdu);
      return null;
    }
    if (peek.opcode === Opcode.Notification) {
      // The unencrypted InitSsl probe only inspects response headers.
      if (this.pendingResponses.values().next().value?.functionCode === Functioncode.InitSsl) return null;
      if (!this.hasExpectedResponse && this.hasWaitingNotification) {
        this.enqueueReceivedPdu(pdu);
        return this.dispatchQueuedReceivedPdus();
      }
      if (!this.hasExpectedResponse) {
        this.enqueueReceivedPdu(pdu);
        // Decode failures belong to the caller's wait boundary. Preserve native
        // notification events for valid idle payloads without consuming the PDU.
        try { return Notification.deserializeFromPdu(reader)!; } catch { return null; }
      }
      let notification: Notification;
      try { notification = Notification.deserializeFromPdu(reader)!; }
      catch (error) {
        this.responseDecodeFailures.add(error as Error);
        this.rejectExpectedResponse(error as Error);
        return null;
      }
      this.pushNotification(notification, true);
      return fromQueue ? null : notification;
    }
    if (!this.hasExpectedResponse) {
      if (!this.hasWaitingNotification) this.enqueueReceivedPdu(pdu);
      return null;
    }
    const expected = this.pendingResponses.get(peek.sequenceNumber);
    // Error2 is a valid reply to the matching InitSsl probe only.
    if (!expected || (peek.functionCode !== expected.functionCode
      && !(expected.functionCode === Functioncode.InitSsl && peek.functionCode === Functioncode.Error2))) return null;
    reader.offset = Math.min(11, pdu.length);
    this.pendingResponses.delete(peek.sequenceNumber);
    expected.resolve(reader);
    // C# starts a new response wait after any accepted sequence completes.
    for (const pending of this.pendingResponses.values()) pending.restartTimeout();
    return null;
  }
  private static tryPeekS7PlusPdu(pdu: Reader): { opcode: number; functionCode: number; sequenceNumber: number } | null {
    const position = pdu.offset;
    try {
      pdu.offset = 0;
      if (pdu.buffer.length < 2) return null;
      if (pdu.u8() === 0xfe) return null;
      const opcode = pdu.u8(); let functionCode = 0, sequenceNumber = 0;
      if (opcode === Opcode.Response) {
        if (pdu.buffer.length < 10) return null;
        pdu.u16(); functionCode = pdu.u16(); pdu.u16(); sequenceNumber = pdu.u16();
      }
      return opcode === Opcode.Response || opcode === Opcode.Notification ? { opcode, functionCode, sequenceNumber } : null;
    } finally { pdu.offset = position; }
  }
  resetRequestCounters(sequenceNumber = 0, integrityId = 0, integrityIdSet = 0): void {
    this.sequenceNumber = sequenceNumber; this.integrityId = integrityId; this.integrityIdSet = integrityIdSet;
  }
  getNextSequenceNumber(): number {
    if (this.sequenceNumber === 65535) this.sequenceNumber = 1;
    else this.sequenceNumber++;
    return this.sequenceNumber;
  }
  getNextIntegrityId(functionCode: number): number {
    switch (functionCode) {
      case Functioncode.SetMultiVariables:
      case Functioncode.SetVariable:
      case Functioncode.SetVarSubStreamed:
      case Functioncode.DeleteObject:
      case Functioncode.CreateObject:
        if (this.integrityIdSet === 0xffffffff) this.integrityIdSet = 0;
        else this.integrityIdSet++;
        return this.integrityIdSet;
      default:
        if (this.integrityId === 0xffffffff) this.integrityId = 0;
        else this.integrityId++;
        return this.integrityId;
    }
  }
  prepareRequest(request: IS7pRequest, legacyDigestActive = false): void {
    if (legacyDigestActive && request.protocolVersion !== 1) request.protocolVersion = 3;
    request.sessionId = this.sessionId || Ids.ObjectNullServerSession;
    if (this.isPlaintextSession) {
      if (request instanceof ExploreRequest || request instanceof SetMultiVariablesRequest) request.withIntegrityId = false;
      else if (request instanceof GetVarSubstreamedRequest) request.useOldFirmwareV2IntegrityFraming = true;
    }
    request.sequenceNumber = this.getNextSequenceNumber();
    if (request.withIntegrityId) {
      request.integrityId = request instanceof GetVarSubstreamedRequest && request.useOldFirmwareV2IntegrityFraming
        ? 0 : this.getNextIntegrityId(request.functionCode);
    }
  }
  async request(functionCode: number, body: (integrity: number) => Buffer, options: NativeRequestOptions = {}): Promise<NativeProtocolResponse> {
    this.transport.validateOperation?.();
    const pipelinedRead = options.pipelinedRead === true && options.protocolRequest instanceof GetMultiVariablesRequest;
    if (!this.wireTransport || (this.hasExpectedResponse && !pipelinedRead)) throw new Error('Invalid session request state');
    const legacy = this.legacyDigestActive;
    const version = legacy && options.version !== 1 ? 3 : options.version ?? 2;
    let sequence: number, integrity: number, payload: Buffer;
    if (options.protocolRequest) {
      const request = options.protocolRequest; request.protocolVersion = version;
      this.prepareRequest(request, legacy);
      sequence = request.sequenceNumber; integrity = request.withIntegrityId ? request.integrityId : 0;
      const writer = new Writer(); request.serialize(writer); payload = writer.build();
    } else {
      sequence = this.getNextSequenceNumber(); integrity = options.integrity === false ? 0 : this.getNextIntegrityId(functionCode);
      payload = header(functionCode, sequence, this.sessionId || Ids.ObjectNullServerSession, options.flags).bytes(body(integrity)).build();
    }
    const reader = await this.waitForExpectedResponse(functionCode, sequence, options.timeout ?? this.readTimeout,
      () => {
        this.lastError = 0;
        this.wireTransport!.setTransportTimeouts(this.readTimeout, this.readTimeout);
        const sent = this.wireTransport!.send(payload, version, false, options.protocolRequest instanceof GetMultiVariablesRequest);
        const checkSent = () => {
          // SendS7plusPDUdata returns a receive error published during its send, before the wait starts.
          if (this.lastError !== 0) {
            const error = S7CommPlusErrorClassifier.createException(`function ${functionCode}`, this.transport.endpoint ?? '', this.lastError);
            this.receiveFailures.set(error, this.lastError); throw error;
          }
          this.lastError = 0;
        };
        if (sent && typeof sent.then === 'function') return sent.then(checkSent);
        checkSent();
      }, error => {
        const failure = typeof error === 'number'
          ? S7CommPlusErrorClassifier.createException(`function ${functionCode}`, this.transport.endpoint ?? '', error) : error;
        this.receiveFailures.set(failure, this.lastError); this.rejectExpectedResponse(failure);
      },
      error => { if (!this.receiveFailures.has(error)) this.sendFailures.set(error, this.lastError); this.rejectExpectedResponse(error); }, pipelinedRead);
    // ProbeInitSsl needs only the header, including for short Error2 replies.
    return { reader, sequence, integrity, returnValue: options.protocolRequest instanceof InitSslRequest ? 0n : reader.vlq(64) };
  }
  async sendFunction(request: IS7pRequest): Promise<number> {
    try {
      if (this.wireTransport) {
        this.transport.validateOperation?.(); this.prepareRequest(request, this.legacyDigestActive);
        const writer = new Writer(); request.serialize(writer);
        this.wireTransport.setTransportTimeouts(this.readTimeout, this.readTimeout);
        this.lastError = 0;
        try { await this.wireTransport.send(writer.build(), request.protocolVersion, false, request instanceof GetMultiVariablesRequest); }
        catch (error) { this.sendFailures.set(error as Error, this.lastError); throw error; }
        this.lastErrorDetail = ''; return this.lastError;
      } else if (this.transport.send) await this.transport.send(request);
      else throw new Error('Client is not connected');
      this.lastErrorDetail = ''; return this.lastError = 0;
    }
    catch (error) {
      const sendLastError = error instanceof Error ? this.sendFailures.get(error) : undefined;
      if (error instanceof Error) this.sendFailures.delete(error);
      const result = this.recordTransportError(error, false);
      if (sendLastError !== undefined) this.lastError = sendLastError;
      return result;
    }
  }
  async sendFunctionAndWait(request: IS7pRequest): Promise<number> {
    const { result, pdu } = await this.exchangeRequest(request, false);
    if (pdu) this.receivedPdu = pdu;
    return result;
  }
  private sendPipelinedReadRequest(request: IS7pRequest): Promise<{ result: number; pdu: Reader | null }> {
    return this.exchangeRequest(request, true);
  }
  private async exchangeRequest(request: IS7pRequest, pipelinedRead: boolean): Promise<{ result: number; pdu: Reader | null }> {
    try {
      let pdu: Reader;
      if (this.wireTransport) pdu = (await this.request(request.functionCode, () => Buffer.alloc(0), {
        version: request.protocolVersion, integrity: request.withIntegrityId, protocolRequest: request, pipelinedRead,
      })).reader;
      else if (this.transport.exchange) {
        if (pipelinedRead) this.prepareRequest(request, this.legacyDigestActive);
        pdu = await this.transport.exchange(request);
      }
      else throw new Error('Client is not connected');
      pdu.offset = 0; this.lastErrorDetail = '';
      if (!this.wireTransport) this.lastError = 0;
      return { result: 0, pdu };
    } catch (error) {
      if (error instanceof Error && this.responseDecodeFailures.has(error)) {
        this.responseDecodeFailures.delete(error); throw error;
      }
      const sendLastError = error instanceof Error ? this.sendFailures.get(error) : undefined;
      if (error instanceof Error) this.sendFailures.delete(error);
      const receiveLastError = error instanceof Error ? this.receiveFailures.get(error) : undefined;
      if (error instanceof Error) this.receiveFailures.delete(error);
      const result = this.recordTransportError(error, sendLastError === undefined);
      if (sendLastError !== undefined) this.lastError = sendLastError;
      else if (receiveLastError !== undefined) this.lastError = receiveLastError;
      return { result, pdu: null };
    }
  }
  private recordTransportError(error: unknown, receiving: boolean): number {
    this.lastErrorDetail = (error as Error | null)?.message ?? '';
    if (error instanceof S7CommPlusException) return this.lastError = error.errorCode;
    const code = (error as NodeJS.ErrnoException | null)?.code;
    const message = (error as Error | null)?.message;
    if (code === 'ECONNRESET' || code === 'EPIPE' || message === 'PLC transport closed' || message === 'TLS connection closed')
      return this.lastError = S7Consts.errTCPConnectionReset;
    if (code === 'ECONNREFUSED') return this.lastError = S7Consts.errTCPConnectionFailed;
    if (code === 'EHOSTUNREACH' || code === 'ENETUNREACH') return this.lastError = S7Consts.errTCPUnreachableHost;
    if (code === 'ETIMEDOUT') return this.lastError = receiving ? S7Consts.errTCPReceiveTimeout : S7Consts.errTCPSendTimeout;
    if (message === 'Client is not connected' || message === 'Connection closed') return this.lastError = S7Consts.errTCPNotConnected;
    if (message?.startsWith('PLC request timed out')) return this.lastError = S7Consts.errCliJobTimeout;
    if (message === 'Legacy packet digest mismatch') return this.lastError = S7Consts.errS7CommPlusDigestMismatch;
    if (message === 'Legacy request exceeds single-frame payload limit') return this.lastError = S7Consts.errS7CommPlusLegacyRequestTooLarge;
    if (error instanceof ProtocolError) return this.lastError = S7Consts.errIsoInvalidPDU;
    // Validation and other unexpected failures retain their diagnostics for the caller.
    throw error;
  }
  async receiveNextS7plusPdu(timeoutMilliseconds: number): Promise<{ result: number; pdu: Reader | null }> {
    const received = await this.receivedPdus.readAsync(timeoutMilliseconds);
    return { result: received.errorCode, pdu: received.errorCode === 0 ? received.pdu : null };
  }
  async waitForPdu(timeoutMilliseconds: number): Promise<void> {
    const { result, pdu } = await this.receiveNextS7plusPdu(timeoutMilliseconds);
    this.lastError = result; this.receivedPdu = pdu ?? new Reader(Buffer.alloc(0));
  }
  enqueueReceivedPdu(pdu: Uint8Array): void {
    this.receivedPdus.tryWrite(new ReceivedS7PlusPdu(new Reader(Buffer.from(pdu))));
  }
  tryDequeueReceivedPdu(): ReceivedS7PlusPdu | null { return this.receivedPdus.tryRead(); }
  tryReceiveRawPdu(pdu: Uint8Array): boolean {
    if (!this.receivedPdus.hasWaitingReader) return false;
    this.enqueueReceivedPdu(pdu); return true;
  }
  publishReceiveError(errorCode: number): void {
    this.lastError = errorCode;
    if (this.hasWaitingNotification && this.sendInProgress()) {
      if (errorCode !== S7Consts.errCliJobTimeout && errorCode !== S7Consts.errTCPReceiveTimeout)
        this.waiters[0]!.finish(errorCode, null);
      return;
    }
    this.receivedPdus.tryWrite(new ReceivedS7PlusPdu(null, errorCode));
    if (this.hasExpectedResponse) this.dispatchQueuedExpectedResponse();
    else this.dispatchQueuedReceivedPdus();
  }
  resetReceiveDispatcher(): void {
    this.resetNotifications(); this.receivedPdus = new S7CommPlusReceiveChannel(); this.lastError = 0; this.lastErrorDetail = '';
  }
  checkResponse(request: IS7pRequest, response: IS7pResponse | null): number {
    if (response === null) return S7Consts.errIsoInvalidPDU4;
    if (request.sequenceNumber !== response.sequenceNumber) return S7Consts.errIsoInvalidPDU5;
    return 0; // C# reports integrity differences diagnostically but does not reject them here.
  }
  async deleteObject(objectId: number): Promise<number> {
    this.lastErrorDetail = "";
    const wire = this.wireTransport;
    const request = new DeleteObjectRequest(2); request.deleteObjectId = objectId;
    const result = await this.sendFunctionAndWait(request);
    if (result !== 0) return result;
    this.transport.validateOperation?.();
    if (this.wireTransport !== wire) return S7Consts.errTCPNotConnected;
    // Deleting the session omits the response integrity ID and can return a
    // nonfatal PLC status. C# invalidates both IDs without checking that status.
    if (objectId === this.sessionId) {
      DeleteObjectResponse.deserializeFromPdu(this.receivedPdu, false);
      this.clearSessionIds();
      return result;
    }
    const response = DeleteObjectResponse.deserializeFromPdu(this.receivedPdu, true);
    const checked = this.checkResponse(request, response);
    if (checked !== 0) return checked;
    if (response!.returnValue === 0n) return 0;
    this.lastErrorDetail = `DeleteObject for object ${objectId} was rejected with return value 0x${response!.returnValue.toString(16).toUpperCase().padStart(16, '0')}.${response!.errorObject ? ' ' + response!.errorObject.toString() : ''}`;
    return -1;
  }
  async tryDisconnect(timeoutMilliseconds = 2000): Promise<number> {
    return this.requestTimeoutScope.run({ value: this.requestTimeoutOverride }, async () => {
      this.stopLegacySessionKeyRefresh();
      const wire = this.wireTransport;
      let result = 0;
      let detail: string | undefined;
      let ownsCleanup = false;
      const oldTimeout = this.requestTimeoutOverride;
      if (timeoutMilliseconds > 0) this.requestTimeoutOverride = timeoutMilliseconds;
      try {
        if (this.wireTransport?.isConnected && this.sessionId !== 0)
          result = await this.deleteObject(this.sessionId);
      } catch (error) {
        detail = error instanceof Error ? error.message : String(error);
        result = S7Consts.errTCPDataSend;
      } finally {
        // C# detaches the old session before awaiting its disconnect. Here the
        // wrapper is reused, so only the captured transport owns this cleanup.
        ownsCleanup = this.wireTransport === wire;
        try {
          if (ownsCleanup) {
            const disconnectResult = this.disposeClient();
            if (result === 0) result = disconnectResult;
          }
        }
        catch (error) {
          if (result === 0) {
            detail = error instanceof Error ? error.message : String(error);
            result = S7Consts.errTCPDataReceive;
          }
        } finally {
          this.requestTimeoutOverride = oldTimeout;
          if (ownsCleanup) {
            if (detail !== undefined) this.lastErrorDetail = detail;
            this.resetClosedSession();
          }
        }
      }
      if (ownsCleanup) this.lastError = result;
      return result;
    });
  }
  disconnect(timeoutMilliseconds = this.readTimeout): Promise<number> { return this.tryDisconnect(timeoutMilliseconds); }
  async disconnectTransport(): Promise<void> {
    try { this.transport.disconnect(); }
    finally { this.closeTransport(); this.clearSessionIds(); this.clearSessionSecrets(); this.resetServices(); this.resetNotifications(); }
  }
  disconnectProtocolTransport(): void {
    if (this.wireTransport) {
      // Intentional C# adapter disconnection is not an unsolicited receive fault.
      this.wireTransport.removeAllListeners('failure');
      this.wireTransport.close();
    }
    else this.transport.disconnect();
  }
  clearSessionIds(): void { this.setSessionIds(0, 0); this.transport.clearSessionIds?.(); }
  pushNotification(notification: Notification, expectedResponsePending = false): void {
    if (!expectedResponsePending) {
      const matching = this.waiters.find(waiter => waiter.id === 0 || S7CommPlusProtocolSession.notificationMatches(notification, waiter.id));
      if (matching) {
        // C# delivers a freshly dispatched wildcard notification directly. For a
        // targeted wait, only the other subscription ID receives a queued copy.
        if (matching.id !== 0) this.enqueueNotification(notification, matching.id);
        matching.finish(0, notification);
        this.dispatchQueuedNotifications();
        return;
      }
    }
    this.enqueueNotification(notification);
    this.dispatchQueuedNotifications();
  }
  private static notificationMatches(notification: Notification, subscriptionObjectId: number): boolean {
    return notification.subscriptionObjectId === subscriptionObjectId || notification.p2SubscriptionObjectId === subscriptionObjectId;
  }
  private enqueueNotification(notification: Notification, excludedSubscriptionObjectId = 0): void {
    for (const id of new Set([notification.subscriptionObjectId, notification.p2SubscriptionObjectId])) {
      if (id === 0 || id === excludedSubscriptionObjectId) continue;
      let queue = this.notificationQueues.get(id);
      if (!queue) { queue = []; this.notificationQueues.set(id, queue); }
      queue.push(notification);
    }
  }
  private dispatchQueuedNotifications(): void {
    for (const waiter of [...this.waiters]) {
      const next = this.tryDequeueNotification(waiter.id);
      if (next) waiter.finish(0, next);
    }
  }
  private dispatchQueuedReceivedPdus(): Notification | null {
    let dispatched: Notification | null = null;
    while (this.waiters.length !== 0 && !this.hasExpectedResponse) {
      const received = this.receivedPdus.tryRead();
      if (!received) return dispatched;
      if (received.errorCode === S7Consts.errCliJobTimeout || received.errorCode === S7Consts.errTCPReceiveTimeout) continue;
      if (received.errorCode !== 0) {
        this.waiters[0]?.finish(received.errorCode, null);
        continue;
      }
      const reader = received.pdu;
      if (!reader || reader.buffer.length < 2) continue;
      reader.offset = 0;
      const peek = S7CommPlusProtocolSession.tryPeekS7PlusPdu(reader);
      // C# discards unsolicited responses while dispatching for a notification.
      if (peek?.opcode !== Opcode.Notification) continue;
      let notification: Notification;
      try { notification = Notification.deserializeFromPdu(reader)!; }
      catch (error) { this.waiters[0]?.fail(error); continue; }
      this.pushNotification(notification);
      dispatched = notification;
    }
    return dispatched;
  }
  private tryDequeueNotification(id: number): Notification | null {
    if (id !== 0) return this.notificationQueues.get(id)?.shift() ?? null;
    for (const queue of this.notificationQueues.values()) if (queue.length) return queue.shift()!;
    return null;
  }
  resetNotifications(errorCode: number = S7Consts.errTCPNotConnected): void {
    this.receivedPdus.close(errorCode);
    this.notificationQueues.clear(); this.receivedPdu = new Reader(Buffer.alloc(0));
    for (const waiter of [...this.waiters]) waiter.finish(errorCode, null);
  }
  async waitForNotification(subscriptionObjectId: number, timeoutMilliseconds: number): Promise<{ result: number; notification: Notification | null }> {
    if (this.sessionId === 0) return { result: S7Consts.errTCPNotConnected, notification: null };
    const notification = this.tryDequeueNotification(subscriptionObjectId);
    if (notification) return { result: 0, notification };
    return new Promise((resolve, reject) => {
      const waiter = { id: subscriptionObjectId, finish: (result: number, notification: Notification | null) => {
        clearTimeout(timer); this.waiters = this.waiters.filter(item => item !== waiter); resolve({ result, notification });
      }, fail: (error: unknown) => {
        clearTimeout(timer); this.waiters = this.waiters.filter(item => item !== waiter); reject(error);
      } };
      const timer = setTimeout(() => waiter.finish(S7Consts.errCliJobTimeout, null), Math.max(1, timeoutMilliseconds));
      this.waiters.push(waiter);
      try { this.dispatchQueuedReceivedPdus(); }
      catch (error) {
        clearTimeout(timer); this.waiters = this.waiters.filter(item => item !== waiter); reject(error);
      }
    });
  }
}
// Compatibility export for the initial port's internal module consumers.
export { S7CommPlusProtocolSession as NativeProtocolSession };
import { LegacyOmsConstants, S7CommPlusProtocolConstants } from './protocol-constants.js';
