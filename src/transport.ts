import type { ConnectionOptions } from 'node:tls';
import type { S7CommPlusClientOptions } from './client-options.js';
import { EventEmitter } from 'node:events';
import { FrameDecoder, frames } from './protocol.js';
import { S7Client } from './net/s7-client.js';
import { S7CommPlusTlsBackend } from './security.js';
import { S7CommPlusErrorClassifier } from './internal/error-classifier.js';
import { S7CommPlusProtocolConstants } from './internal/protocol-constants.js';

export interface TransportOptions {
  clientOptions?: S7CommPlusClientOptions;
  address: string; port: number; localTsap: number; remoteTsap: Buffer;
  connectTimeout: number; tls?: Pick<ConnectionOptions, 'ca' | 'cert' | 'key' | 'servername' | 'rejectUnauthorized'>;
}

/** Protocol framing adapter; S7Client owns ISO packets, sockets and TLS. */
export class IsoTransport extends EventEmitter {
  private readonly client = new S7Client();
  private readonly decoder = new FrameDecoder(undefined, code => this.emit('protocol-error', code));
  private closed = false;
  private closeError?: Error;
  private legacySessionKey?: Buffer;
  private sendQueue: Promise<void> = Promise.resolve();
  tpduSize: number = S7CommPlusProtocolConstants.defaultIsoTpduSize;
  get receiveTimeoutMilliseconds(): number { return this.client.recvTimeout; }
  get sendTimeoutMilliseconds(): number { return this.client.sendTimeout; }
  setTransportTimeouts(receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): void {
    this.client.setTransportTimeouts(receiveTimeoutMilliseconds, sendTimeoutMilliseconds);
  }
  get isConnected(): boolean { return !this.closed && this.client.connected; }
  constructor(private readonly options: TransportOptions) {
    super();
    this.client.plcPort = options.port;
    this.client.connTimeout = this.client.recvTimeout = this.client.sendTimeout = options.connectTimeout;
    this.client.setConnectionParams(options.address, options.localTsap, options.remoteTsap);
    this.client.onDataReceived = (data, length) => this.decode(data.subarray(0, length));
    this.client.onReceiveError = code => this.finishClose(this.createError('Receive', code), false);
  }
  private createError(operation: string, code: number): Error {
    return S7CommPlusErrorClassifier.createException(operation, this.options.address, code, this.client.lastErrorDetail);
  }
  private fail(error: Error): void { this.close(error); }
  private decode(chunk: Buffer): void {
    const pdus = this.decoder.pushPacket(chunk);
    for (const pdu of pdus) this.emit('pdu', pdu);
  }
  async connect(): Promise<void> {
    if (this.closed) throw new Error('Transport closed');
    const result = await this.client.connect();
    if (result !== 0) { const error = this.createError('Connect', result); this.fail(error); throw error; }
    if (this.closed) throw new Error('Transport closed');
    this.tpduSize = this.client.pduSizeNegotiated;
  }
  private enqueueSend(operation: () => Promise<void>, reportFailure = true): Promise<void> {
    if (this.closed) throw new Error('Transport closed');
    // C# sends synchronously. Keep command/frame ordering with async I/O.
    const pending = this.sendQueue.then(async () => {
      if (this.closed) throw this.closeError ?? new Error('Transport closed');
      await operation();
      const error = this.client.lastError();
      if (error !== 0) throw this.createError('Send', error);
    });
    this.sendQueue = pending.catch(error => { if (reportFailure) this.fail(error); });
    return pending;
  }
  sendEmptyDtData(): Promise<void> {
    return this.enqueueSend(async () => { const result = await this.client.sendEmptyDtData(); if (result !== 0) throw this.createError('Send', result); });
  }
  setLegacySessionKey(key?: Uint8Array): void {
    if (key && key.length < 24) throw new RangeError('Legacy session key must be at least 24 bytes');
    const copy = key ? Buffer.from(key) : undefined;
    this.decoder.setLegacySessionKey(copy);
    this.legacySessionKey?.fill(0); this.legacySessionKey = copy;
  }
  async activateTls(): Promise<void> {
    if (this.closed) throw new Error('Transport closed');
    await this.sendQueue;
    if (this.closed) throw new Error('Transport closed');
    const result = await this.client.sslActivate(this.options.clientOptions?.tlsBackend ?? S7CommPlusTlsBackend.OpenSsl,
      this.options.tls, this.options.clientOptions);
    if (result !== 0) { const error = this.createError('TLS', result); this.fail(error); throw error; }
    if (this.closed) throw new Error('Transport closed');
  }
  exporter(): Buffer {
    const secret = this.client.getOmsExporterSecret();
    if (!secret) throw new Error('TLS not active');
    return secret;
  }
  send(payload: Buffer, version: number, reportFailure = true, allowTransportFragmentation = false): Promise<void> {
    if (this.closed) throw new Error('Transport closed');
    const maxPayload = this.tpduSize - S7CommPlusProtocolConstants.tpktHeaderLength - S7CommPlusProtocolConstants.cotpHeaderLength
      - S7CommPlusProtocolConstants.tlsRecordHeaderLength - S7CommPlusProtocolConstants.tlsAesGcmRecordOverhead
      - S7CommPlusProtocolConstants.s7CommPlusHeaderLength - S7CommPlusProtocolConstants.s7CommPlusTrailerLength;
    // Multi-variable reads can span transport packets under a single S7 header.
    // frames() enforces the lower digest-inclusive limit on protected legacy frames.
    const packets = frames(payload, version, allowTransportFragmentation ? 0xffff : maxPayload, this.legacySessionKey);
    return this.enqueueSend(async () => {
      for (const frame of packets) {
        await this.client.send(frame);
        const error = this.client.lastError();
        if (error !== 0) throw this.createError('Send', error);
      }
    }, reportFailure);
  }
  close(error = new Error('Transport closed')): void {
    this.finishClose(error, true);
  }
  private finishClose(error: Error, disconnectClient: boolean): void {
    if (this.closed) return;
    this.closed = true; this.closeError = error; this.setLegacySessionKey();
    // Disconnect detaches/closes the socket before awaiting its reader.
    if (disconnectClient) void this.client.disconnect().catch(() => {});
    this.emit('failure', error);
  }
}
