// Native backend for Net/IS7TlsConnector.cs. LGPL-3.0-or-later.
import { Duplex } from 'node:stream';
import { connect, type TLSSocket, type ConnectionOptions } from 'node:tls';
import { S7Consts } from './errors.js';
import { S7CommPlusErrorClassifier } from '../internal/error-classifier.js';

export interface IS7TlsConnectorCallback {
  writeData(data: Uint8Array, dataLength: number): Promise<void> | void;
  onDataAvailable(): void;
  onSslError(sslError: number, sslState: string): void;
}
export interface IS7TlsConnector {
  write(data: Uint8Array, dataLength: number): Promise<void>;
  readCompleted(data: Uint8Array, dataLength: number): void;
  receive(buffer: Uint8Array, bufferSize: number): number;
  getOmsExporterSecret(): Buffer;
  dispose(): void;
}

/** Both C# backend identifiers map to this single Node TLS implementation. */
export class NodeTlsConnector implements IS7TlsConnector {
  private recordStream: Duplex | null = null;
  private secure: TLSSocket | null = null;
  private decryptedData: Buffer[] = [];
  private readerStopped = false;
  private sslErrorReported = false;
  private disposed = false;
  private handshake: Promise<void> | null = null;
  private finishHandshake?: (error?: Error) => void;
  private omsExporterSecret: Buffer | null = null;
  private pendingWrites = new Set<(error?: Error) => void>();
  writeTimeoutMilliseconds = 2000;
  constructor(private readonly dataSink: IS7TlsConnectorCallback, private readonly options: ConnectionOptions = {}, private readonly endpoint = '') {
    if (dataSink == null) throw new TypeError('dataSink is required');
  }
  get socket(): TLSSocket | null { return this.secure; }
  private throwIfDisposed(): void { if (this.disposed) throw new Error('NodeTlsConnector is disposed.'); }
  startHandshake(timeoutMilliseconds: number): Promise<void> {
    this.throwIfDisposed();
    if (this.handshake) return this.handshake;
    this.recordStream = new Duplex({ read() {}, write: (chunk, _encoding, callback) => {
      try { Promise.resolve(this.dataSink.writeData(chunk, chunk.length)).then(() => callback(), error => callback(error)); }
      catch (error) { callback(error as Error); }
    }});
    this.recordStream.on('error', error => this.reportSslError(error));
    this.secure = connect({ ...this.options, socket: this.recordStream, minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3',
      ciphers: 'TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256' });
    this.secure.on('data', bytes => {
      if (this.disposed || this.readerStopped) return;
      // Match the C# connector's 8192-byte plaintext reader buffer.
      for (let offset = 0; offset < bytes.length && !this.disposed; offset += 8192) {
        this.decryptedData.push(Buffer.from(bytes.subarray(offset, offset + 8192)));
        try { this.dataSink.onDataAvailable(); }
        catch (error) {
          // BouncyCastle's ReadDecryptedData catch exits its reader thread.
          this.readerStopped = true; this.reportSslError(error as Error); break;
        }
      }
    });
    this.secure.on('error', error => this.reportSslError(error));
    this.secure.on('close', () => {
      this.readerStopped = true;
      // A completed TLS reader stops quietly on close_notify. Pending writes
      // own their close failures; S7Client owns errors from the TCP reader.
      if (!this.disposed && this.finishHandshake) this.reportSslError(new Error('TLS connection closed'));
    });
    this.handshake = new Promise<void>((resolve, reject) => {
      let complete = false;
      const finish = (error?: Error) => {
        if (complete) return; complete = true;
        clearTimeout(timer); this.secure?.off('secureConnect', onConnect); this.finishHandshake = undefined;
        if (error) reject(error); else resolve();
      };
      const onConnect = () => {
        try { this.omsExporterSecret = this.secure!.exportKeyingMaterial(32, 'EXPERIMENTAL_OMS', Buffer.alloc(0)); finish(); }
        catch (error) { finish(error as Error); }
      };
      const timer = timeoutMilliseconds > 0 ? setTimeout(() => {
        const error = new Error('TLS handshake timed out'); finish(error); this.reportSslError(error);
      }, timeoutMilliseconds) : undefined;
      this.finishHandshake = finish; this.secure!.once('secureConnect', onConnect);
    });
    return this.handshake;
  }
  private reportSslError(error: Error): void {
    if (this.disposed || this.sslErrorReported) return;
    // The stream and TLSSocket can emit the same terminal error. C# reports
    // it once from ReadDecryptedData's catch before that reader exits.
    this.sslErrorReported = true; this.readerStopped = true;
    this.finishHandshake?.(error);
    try { this.dataSink.onSslError(-1, error.message); } catch { /* A TLS callback must not escape the event loop. */ }
  }
  write(data: Uint8Array, dataLength: number): Promise<void> {
    this.throwIfDisposed();
    if (!this.secure) throw new Error('TLS handshake has not started.');
    if (!Number.isInteger(dataLength) || dataLength < 0 || dataLength > data.length) throw new RangeError('Invalid TLS write length');
    const socket = this.secure;
    return new Promise<void>((resolve, reject) => {
      let complete = false;
      const finish = (error?: Error) => {
        if (complete) return; complete = true;
        clearTimeout(timer); this.pendingWrites.delete(finish);
        socket.off('error', onError); socket.off('close', onClose);
        if (error) reject(error); else resolve();
      };
      const onError = (error: Error) => finish(error), onClose = () => finish(new Error('TLS connection closed'));
      const timer = this.writeTimeoutMilliseconds > 0 ? setTimeout(() => finish(S7CommPlusErrorClassifier.createException(
        'Send', this.endpoint, S7Consts.errTCPSendTimeout, 'Socket transmission timed out.')), this.writeTimeoutMilliseconds) : undefined;
      this.pendingWrites.add(finish); socket.once('error', onError); socket.once('close', onClose);
      try { socket.write(data.subarray(0, dataLength), error => finish(error ?? undefined)); }
      catch (error) { finish(error as Error); }
    });
  }
  readCompleted(data: Uint8Array, dataLength: number): void {
    if (this.disposed) return;
    if (!this.recordStream) throw new Error('TLS handshake has not started.');
    if (!Number.isInteger(dataLength) || dataLength < 0 || dataLength > data.length) throw new RangeError('Invalid TLS input length');
    this.recordStream.push(Buffer.from(data.subarray(0, dataLength)));
  }
  receive(buffer: Uint8Array, bufferSize: number): number {
    this.throwIfDisposed();
    const data = this.decryptedData.shift();
    if (!data) return 0;
    const bytesToCopy = Math.min(bufferSize, data.length);
    if (bytesToCopy < 0 || bytesToCopy > buffer.length) throw new RangeError('Invalid TLS receive size');
    buffer.set(data.subarray(0, bytesToCopy));
    return bytesToCopy;
  }
  getOmsExporterSecret(): Buffer {
    this.throwIfDisposed();
    if (this.omsExporterSecret === null) throw new Error('OMS exporter secret is unavailable before the TLS handshake completes.');
    return Buffer.from(this.omsExporterSecret);
  }
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const error = new Error('NodeTlsConnector is disposed.');
    this.finishHandshake?.(error);
    for (const finish of [...this.pendingWrites]) finish(error);
    this.omsExporterSecret?.fill(0); this.omsExporterSecret = null;
    this.decryptedData = []; this.secure?.destroy(); this.recordStream?.destroy();
  }
}
