// Port of Net/S7Client.cs. LGPL-3.0-or-later.
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ConnectionOptions } from 'node:tls';
import type { S7CommPlusClientOptions } from '../client-options.js';
import { S7CommPlusTlsBackend } from '../security.js';
import { S7CommPlusProtocolConstants } from '../internal/protocol-constants.js';
import { S7Consts, errorText } from './errors.js';
import { SocketS7Transport, type IS7Transport } from './s7-transport.js';
import { NodeTlsConnector, TlsCertificateRejection, type IS7TlsConnectorCallback } from './tls-connector.js';

/** Native equivalent of S7Client._OnDataReceived. */
export type S7ClientOnDataReceived = (pdu: Buffer, length: number) => void;

/** Native ISO client. Blocking C# I/O and thread joins become awaited operations. */
export class S7Client implements IS7TlsConnectorCallback {
  static writeSslKeyToFile = false;
  static writeSslKeyPath: string | null = null;
  static errorText = errorText;
  lastErrorCode = 0;
  lastErrorDetail = '';
  onDataReceived?: S7ClientOnDataReceived;
  onReceiveError?: (error: number) => void;
  plcPort = 102;
  recvTimeout = 2000;
  sendTimeout = 2000;
  connTimeout = 2000;
  private requestedPdu = 480;
  private negotiatedPdu = 0;
  private timeMilliseconds = 0;
  private ipAddress: string | null = null;
  private localTsapHi = 0;
  private localTsapLo = 0;
  private remoteTsap: Buffer | null = null;
  private lastPduType = 0;
  private pdu = Buffer.alloc(2048);
  private socket: IS7Transport | null = null;
  private sslActive = false;
  private sslConnector: NodeTlsConnector | null = null;
  private receiveTask: Promise<void> | null = null;
  private stopReceive = false;
  private inReceiveCallback = false;
  private readonly dateTimeStarted = new Date();
  private readonly isoCr = Buffer.from([3, 0, 0, 0x24, 0x1f, 0xe0, 0, 0, 0, 1, 0, 0xc0, 1, 10, 0xc1, 2, 1, 0, 0xc2, 16]);
  private readonly tpktIso = Buffer.from([3, 0, 0, 0x1f, 2, 0xf0, 0x80]);

  constructor(private readonly transportFactory: () => IS7Transport = () => new SocketS7Transport()) {
    if (transportFactory == null) throw new TypeError('transportFactory is required');
    this.createSocket();
  }
  private createSocket(): void { try { this.socket = this.transportFactory(); } catch {} }
  private async tcpConnect(): Promise<number> {
    if (this.lastErrorCode === 0) {
      try { this.lastErrorCode = await this.socket!.connect(this.ipAddress!, this.plcPort, this.connTimeout, this.recvTimeout, this.sendTimeout); }
      catch { this.lastErrorCode = S7Consts.errTCPConnectionFailed; }
    }
    return this.lastErrorCode;
  }
  private async recvPacket(buffer: Buffer, start: number, size: number): Promise<number> {
    const socket = this.socket;
    return socket?.connected ? socket.receive(buffer, start, size) : S7Consts.errTCPNotConnected;
  }
  private async sendPacket(buffer: Buffer, length?: number): Promise<void> {
    if (length === undefined && !this.connected) { this.lastErrorCode = S7Consts.errTCPNotConnected; return; }
    const socket = this.socket;
    this.lastErrorCode = socket ? await socket.send(buffer, length ?? buffer.length) : S7Consts.errTCPNotConnected;
  }
  async send(buffer: Uint8Array): Promise<void> {
    this.lastErrorCode = 0;
    if (this.sslActive) await this.sslConnector!.write(buffer, buffer.length);
    else await this.sendIsoPacket(Buffer.from(buffer));
  }
  async sendEmptyDtData(): Promise<number> {
    await this.sendPacket(Buffer.from([3, 0, 0, 7, 2, 0xf0, 0]));
    return this.lastErrorCode;
  }
  private async sendIsoPacket(buffer: Buffer): Promise<number> {
    this.lastErrorCode = 0;
    if (buffer == null) return this.lastErrorCode = S7Consts.errIsoInvalidPDU;
    const maximumPayload = (this.pduSizeNegotiated > 0 ? this.pduSizeNegotiated : 1024) - this.tpktIso.length;
    if (maximumPayload <= 0) return this.lastErrorCode = S7Consts.errIsoInvalidPDU;
    let offset = 0;
    do {
      const size = Math.min(buffer.length - offset, maximumPayload), packet = Buffer.alloc(this.tpktIso.length + size);
      this.tpktIso.copy(packet); this.setWordAt(packet, 2, packet.length);
      packet[6] = offset + size >= buffer.length ? 0x80 : 0;
      buffer.copy(packet, this.tpktIso.length, offset, offset + size);
      await this.sendPacket(packet, packet.length);
      if (this.lastErrorCode !== 0) break;
      offset += size;
    } while (offset < buffer.length);
    return this.lastErrorCode;
  }
  private getWordAt(buffer: Buffer, position: number): number { return (buffer[position] << 8) | buffer[position + 1]; }
  private setWordAt(buffer: Buffer, position: number, value: number): void { buffer[position] = value >> 8; buffer[position + 1] = value & 255; }
  private async recvIsoPacket(): Promise<{ length: number; receiveError: number }> {
    // Keep receive errors local so a concurrent send retains its own status.
    for (let skipped = 0; ; skipped++) {
      let receiveError = await this.recvPacket(this.pdu, 0, 4);
      if (receiveError) return { length: 0, receiveError };
      const size = this.getWordAt(this.pdu, 2);
      if (size < 7 || size > this.pdu.length) return { length: 0, receiveError: S7Consts.errIsoInvalidPDU };
      receiveError = await this.recvPacket(this.pdu, 4, 3);
      if (size === 7 && skipped >= 16) return { length: 0, receiveError: S7Consts.errIsoInvalidPDU };
      if (receiveError) return { length: 0, receiveError };
      if (size === 7) continue;
      this.lastPduType = this.pdu[5];
      receiveError = await this.recvPacket(this.pdu, 7, size - 7);
      return { length: receiveError === 0 ? size : 0, receiveError };
    }
  }
  private async isoConnect(): Promise<number> {
    const remote = this.remoteTsap!;
    const isocon = Buffer.alloc(this.isoCr.length + remote.length);
    this.isoCr[16] = this.localTsapHi; this.isoCr[17] = this.localTsapLo;
    this.isoCr[3] = 20 + remote.length; this.isoCr[4] = 15 + remote.length; this.isoCr[19] = remote.length;
    this.isoCr.copy(isocon); remote.copy(isocon, 20);
    await this.sendPacket(isocon);
    if (this.lastErrorCode === 0) {
      const { length: size, receiveError } = await this.recvIsoPacket();
      this.lastErrorCode = receiveError;
      if (this.lastErrorCode === 0) {
        if (size < 7 || this.lastPduType !== 0xd0) this.lastErrorCode = S7Consts.errIsoConnect;
        else this.negotiatedPdu = this.getNegotiatedTpduSize(size);
      }
    }
    return this.lastErrorCode;
  }
  private getNegotiatedTpduSize(packetSize: number): number {
    const cotpEnd = Math.min(packetSize, 5 + this.pdu[4]);
    let position = 11;
    while (position + 2 <= cotpEnd) {
      const parameterCode = this.pdu[position++], parameterLength = this.pdu[position++];
      if (position + parameterLength > cotpEnd) break;
      if (parameterCode === 0xc0 && parameterLength === 1) {
        const exponent = this.pdu[position];
        if (exponent >= 7 && exponent < 31) return Math.min(1 << exponent, S7CommPlusProtocolConstants.defaultIsoTpduSize);
      }
      position += parameterLength;
    }
    return S7CommPlusProtocolConstants.defaultIsoTpduSize;
  }
  getOmsExporterSecret(): Buffer | null { return this.sslConnector?.getOmsExporterSecret() ?? null; }
  setConnectionParams(address: string, localTsap: number, remoteTsap: Uint8Array): number {
    this.ipAddress = address; this.localTsapHi = (localTsap & 0xffff) >> 8; this.localTsapLo = localTsap & 255;
    this.remoteTsap = Buffer.from(remoteTsap); return 0;
  }
  async connect(): Promise<number> {
    if (this.receiveTask) return this.connected && !this.stopReceive ? 0 : S7Consts.errCliDestroying;
    this.lastErrorCode = 0; this.negotiatedPdu = 0; this.timeMilliseconds = 0;
    const started = performance.now();
    if (!this.connected) {
      this.socket?.close(); this.createSocket(); await this.tcpConnect();
      if (this.lastErrorCode === 0) { await this.isoConnect(); if (this.lastErrorCode === 0) this.startThread(); }
    }
    if (this.lastErrorCode !== 0) { const error = this.lastErrorCode; await this.disconnect(); this.lastErrorCode = error; }
    else this.timeMilliseconds = Math.floor(performance.now() - started);
    return this.lastErrorCode;
  }
  private startThread(): void {
    this.stopReceive = false;
    this.receiveTask = Promise.resolve().then(() => this.runThread()).finally(() => { this.receiveTask = null; });
  }
  private async receiveLoop(): Promise<void> {
    while (!this.stopReceive) {
      const { length, receiveError } = await this.recvIsoPacket();
      if (this.stopReceive) break;
      if (length > 0) {
        const buffer = Buffer.from(this.pdu.subarray(7, length));
        this.inReceiveCallback = true;
        try { if (this.sslActive) this.sslConnector!.readCompleted(buffer, buffer.length); else this.onDataReceived?.(buffer, buffer.length); }
        finally { this.inReceiveCallback = false; }
      } else if (receiveError !== 0 && receiveError !== S7Consts.errTCPReceiveTimeout) {
        if (receiveError === S7Consts.errTCPConnectionReset && this.sslActive)
          await this.sslConnector?.completeInput?.(this.recvTimeout > 0 ? Math.min(this.recvTimeout, 2000) : 2000);
        if (!this.stopReceive) this.notifyReceiveError(receiveError);
        break;
      }
    }
  }
  private async runThread(): Promise<void> {
    try { await this.receiveLoop(); }
    catch (error) {
      if (!this.stopReceive) { this.lastErrorDetail = `Receive failed: ${this.describeError(error)}`; this.notifyReceiveError(S7Consts.errTCPDataReceive); }
    } finally {
      this.stopReceive = true;
      const socket = this.socket; this.socket = null;
      try { socket?.close(); } catch (error) { this.lastErrorDetail += ` Transport cleanup failed: ${this.describeError(error)}`; }
      this.tryDeactivateSsl();
    }
  }
  private describeError(error: unknown): string { return error instanceof Error ? `${error.name}: ${error.message}` : `Error: ${String(error)}`; }
  private notifyReceiveError(error: number): void {
    const wasInCallback = this.inReceiveCallback; this.inReceiveCallback = true;
    try { this.onReceiveError?.(error); }
    catch (failure) { this.lastErrorDetail += ` Receive error callback failed: ${this.describeError(failure)}`; }
    finally { this.inReceiveCallback = wasInCallback; }
  }
  async disconnect(timeoutMilliseconds = 2000): Promise<number> {
    this.stopReceive = true;
    let result = 0;
    const socket = this.socket; this.socket = null;
    try { result = socket?.close() ?? 0; }
    catch (error) { result = S7Consts.errTCPDataReceive; this.lastErrorDetail = `Transport cleanup failed: ${this.describeError(error)}`; }
    if (this.inReceiveCallback) return this.lastErrorCode = result;
    const task = this.receiveTask;
    if (task) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const stopped = await Promise.race([task.then(() => true), new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), Math.max(1, timeoutMilliseconds)); })]);
        if (!stopped) return this.lastErrorCode = S7Consts.errCliDestroying;
      } finally { clearTimeout(timer); }
    }
    const tlsResult = this.tryDeactivateSsl();
    return this.lastErrorCode = result || tlsResult;
  }
  async dispose(timeoutMilliseconds = 2000): Promise<void> { await this.disconnect(timeoutMilliseconds); }
  async sslActivate(_backend = S7CommPlusTlsBackend.OpenSsl, options: ConnectionOptions = {}, clientOptions?: S7CommPlusClientOptions): Promise<number> {
    this.lastErrorDetail = '';
    try {
      const connector = new NodeTlsConnector(this, options, this.ipAddress ?? '', clientOptions);
      this.sslConnector = connector; this.sslActive = true; connector.writeTimeoutMilliseconds = this.sendTimeout;
      const handshake = connector.startHandshake(this.connTimeout);
      if (S7Client.writeSslKeyToFile) connector.socket?.on('keylog', line => this.sslCtxKeylogCallback(line.toString().trimEnd()));
      await handshake; return 0;
    } catch (error) {
      const rejected = error instanceof TlsCertificateRejection;
      this.lastErrorDetail = rejected ? error.message : `TLS backend ${_backend} could not initialize. ${this.describeError(error)}`;
      this.sslDeactivate(); return rejected ? S7Consts.errTlsServerCertificateRejected : S7Consts.errOpenSSL;
    }
  }
  sslDeactivate(): void { this.sslActive = false; const connector = this.sslConnector; this.sslConnector = null; connector?.dispose(); }
  private tryDeactivateSsl(): number {
    try { this.sslDeactivate(); return 0; }
    catch (error) { this.lastErrorDetail = `TLS cleanup failed: ${this.describeError(error)}`; return this.lastErrorCode = S7Consts.errOpenSSL; }
  }
  sslCtxKeylogCallback(line: string): void {
    try {
      const date = this.dateTimeStarted, pad = (value: number) => String(value).padStart(2, '0');
      let filename = `key_${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}.log`;
      if (S7Client.writeSslKeyPath !== null) filename = join(S7Client.writeSslKeyPath, filename);
      appendFileSync(filename, line + '\n');
    } catch (error) { this.lastErrorDetail = `TLS key logging failed: ${this.describeError(error)}`; }
  }
  async writeData(data: Uint8Array, dataLength: number): Promise<void> {
    await this.writeEncryptedData(data, 0, dataLength);
  }
  async writeEncryptedData(data: Uint8Array, offset: number, count: number): Promise<void> {
    if (data == null || !Number.isInteger(offset) || offset < 0 ||
      !Number.isInteger(count) || count < 0 || offset > data.length - count) {
      this.lastErrorCode = S7Consts.errIsoInvalidPDU;
      return;
    }
    // Only the final COTP fragment of a TLS record carries the EOT flag.
    await this.sendIsoPacket(Buffer.from(data.buffer, data.byteOffset + offset, count));
  }
  onDataAvailable(): void {
    const buffer = Buffer.alloc(8192), bytesRead = this.sslConnector!.receive(buffer, buffer.length);
    this.onPlaintextData(buffer, bytesRead);
  }
  onPlaintextData(buffer: Buffer, bytesRead: number): void {
    if (bytesRead <= 0) return;
    if (buffer == null || bytesRead > buffer.length) throw new RangeError('Invalid plaintext length');
    this.onDataReceived?.(Buffer.from(buffer.subarray(0, bytesRead)), bytesRead);
  }
  onSslError(sslError: number, sslState: string): void {
    this.lastErrorCode = S7Consts.errOpenSSL;
    this.lastErrorDetail = !sslState || /^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]*$/.test(sslState)
      ? `OpenSSL reported SSL error ${sslError}.` : `OpenSSL reported SSL error ${sslError}: ${sslState}`;
    this.notifyReceiveError(this.lastErrorCode);
  }
  getParam(paramNumber: number, value: { value: number }): number {
    switch (paramNumber) {
      case S7Consts.p_u16_RemotePort: value.value = this.plcPort; break;
      case S7Consts.p_i32_PingTimeout: value.value = this.connTimeout; break;
      case S7Consts.p_i32_SendTimeout: value.value = this.sendTimeout; break;
      case S7Consts.p_i32_RecvTimeout: value.value = this.recvTimeout; break;
      case S7Consts.p_i32_PDURequest: value.value = this.pduSizeRequested; break;
      default: return S7Consts.errCliInvalidParamNumber;
    }
    return 0;
  }
  setParam(paramNumber: number, value: { value: number }): number {
    switch (paramNumber) {
      case S7Consts.p_u16_RemotePort: this.plcPort = value.value; break;
      case S7Consts.p_i32_PingTimeout: this.connTimeout = value.value; break;
      case S7Consts.p_i32_SendTimeout: this.sendTimeout = value.value; break;
      case S7Consts.p_i32_RecvTimeout: this.recvTimeout = value.value; break;
      case S7Consts.p_i32_PDURequest: this.pduSizeRequested = value.value; break;
      default: return S7Consts.errCliInvalidParamNumber;
    }
    return 0;
  }
  setTransportTimeouts(receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): void {
    this.recvTimeout = receiveTimeoutMilliseconds; this.sendTimeout = sendTimeoutMilliseconds;
    this.socket?.setTimeouts(receiveTimeoutMilliseconds, sendTimeoutMilliseconds);
    if (this.sslConnector) this.sslConnector.writeTimeoutMilliseconds = sendTimeoutMilliseconds;
  }
  lastError(): number { return this.lastErrorCode; }
  requestedPduLength(): number { return this.requestedPdu; }
  negotiatedPduLength(): number { return this.negotiatedPdu; }
  execTime(): number { return this.timeMilliseconds; }
  get executionTime(): number { return this.timeMilliseconds; }
  get pduSizeNegotiated(): number { return this.negotiatedPdu; }
  get pduSizeRequested(): number { return this.requestedPdu; }
  set pduSizeRequested(value: number) { this.requestedPdu = Math.min(960, Math.max(240, value)); }
  get connected(): boolean { return this.socket?.connected === true; }
}
