// Port of Net/MsgSocket.cs (Snap7/Sharp7). LGPL-3.0-or-later.
import { Socket } from 'node:net';
import { S7Consts } from './errors.js';

/** Exact-size socket I/O; C# blocking operations become native Node promises. */
export class MsgSocket {
  private tcpSocket: Socket | null = null;
  private connectedValue = false;
  private chunks: Buffer[] = [];
  private chunkOffset = 0;
  private ended = false;
  private socketError: Error | null = null;
  private waiters = new Set<() => void>();
  readTimeout = 2000;
  writeTimeout = 2000;
  connectTimeout = 1000;
  lastError = 0;

  get connected(): boolean { return this.tcpSocket !== null && this.connectedValue; }
  close(): void {
    const socket = this.tcpSocket;
    this.tcpSocket = null; this.connectedValue = false;
    this.chunks = []; this.chunkOffset = 0;
    socket?.destroy();
    this.wakeReaders();
  }
  private wakeReaders(): void { for (const wake of [...this.waiters]) wake(); }
  private createSocket(): Socket {
    const socket = new Socket();
    this.tcpSocket = socket; this.connectedValue = false;
    this.chunks = []; this.chunkOffset = 0; this.ended = false; this.socketError = null;
    socket.setNoDelay(true);
    socket.on('data', bytes => {
      if (this.tcpSocket === socket) { this.chunks.push(bytes); socket.pause(); this.wakeReaders(); }
    });
    socket.on('end', () => { if (this.tcpSocket === socket) { this.ended = true; this.wakeReaders(); } });
    socket.on('error', error => { if (this.tcpSocket === socket) { this.socketError = error; this.wakeReaders(); } });
    socket.on('close', () => { if (this.tcpSocket === socket) { this.ended = true; this.wakeReaders(); } });
    return socket;
  }
  async connect(host: string, port: number): Promise<number> {
    let result = 0;
    this.lastError = 0;
    if (!this.connected) {
      try {
        const socket = this.createSocket();
        await new Promise<void>((resolve, reject) => {
          let complete = false;
          const finish = (error?: Error) => {
            if (complete) return; complete = true;
            clearTimeout(timer); socket.off('connect', onConnect); socket.off('error', onError); socket.off('close', onClose);
            if (error) reject(error); else resolve();
          };
          const onConnect = () => finish(), onError = (error: Error) => finish(error);
          const onClose = () => finish(new Error('Socket closed while connecting'));
          const timer = this.connectTimeout > 0 ? setTimeout(() => { finish(new Error('Socket connection timed out')); socket.destroy(); }, this.connectTimeout) : undefined;
          socket.once('connect', onConnect); socket.once('error', onError); socket.once('close', onClose);
          try { socket.connect({ host, port, family: 4 }); } catch (error) { finish(error as Error); }
        });
        if (this.tcpSocket !== socket) throw new Error('Socket replaced while connecting');
        this.connectedValue = true;
      } catch { result = S7Consts.errTCPConnectionFailed; }
    }
    return this.lastError = result;
  }
  private async waitForData(socket: Socket): Promise<boolean> {
    return new Promise(resolve => {
      let complete = false;
      const finish = (available: boolean) => { if (complete) return; complete = true; clearTimeout(timer); this.waiters.delete(wake); resolve(available); };
      const wake = () => finish(true);
      const timer = this.readTimeout > 0 ? setTimeout(() => finish(false), this.readTimeout) : undefined;
      this.waiters.add(wake);
      if (this.tcpSocket !== socket || this.chunks.length > 0 || this.ended || this.socketError) wake();
      else socket.resume();
    });
  }
  async receive(buffer: Uint8Array, start: number, size: number): Promise<number> {
    let bytesReadTotal = 0;
    // A read can outlive an async write. Return this operation's result rather
    // than an unrelated operation's latest public LastError value.
    let result = 0;
    this.lastError = 0;
    if (!this.connected) return this.lastError = S7Consts.errTCPNotConnected;
    const socket = this.tcpSocket!;
    while (result === 0 && bytesReadTotal < size) {
      try {
        if (!Number.isInteger(start) || !Number.isInteger(size) || start < 0 || size < 0 || start + size > buffer.length)
          throw new RangeError('Invalid receive buffer range');
        if (this.tcpSocket !== socket || this.socketError) throw new Error('Socket receive failed');
        if (this.chunks.length > 0) {
          const chunk = this.chunks[0], bytesRead = Math.min(size - bytesReadTotal, chunk.length - this.chunkOffset);
          buffer.set(chunk.subarray(this.chunkOffset, this.chunkOffset + bytesRead), start + bytesReadTotal);
          bytesReadTotal += bytesRead; this.chunkOffset += bytesRead;
          if (this.chunkOffset === chunk.length) { this.chunks.shift(); this.chunkOffset = 0; }
        } else if (this.ended) {
          result = S7Consts.errTCPConnectionReset; this.close();
        } else if (!await this.waitForData(socket)) result = S7Consts.errTCPReceiveTimeout;
      } catch { result = S7Consts.errTCPDataReceive; }
      if (result !== 0 && result !== S7Consts.errTCPReceiveTimeout) this.close();
    }
    return this.lastError = result;
  }
  async send(buffer: Uint8Array, size: number): Promise<number> {
    let result = 0;
    this.lastError = 0;
    if (!this.connected) return this.lastError = S7Consts.errTCPNotConnected;
    const socket = this.tcpSocket!;
    try {
      if (!Number.isInteger(size) || size < 0 || size > buffer.length) throw new RangeError('Invalid send size');
      await new Promise<void>((resolve, reject) => {
        let complete = false;
        const finish = (error?: Error) => {
          if (complete) return; complete = true;
          clearTimeout(timer); socket.off('error', onError); socket.off('close', onClose);
          if (error) reject(error); else resolve();
        };
        const onError = (error: Error) => finish(error), onClose = () => finish(new Error('Socket closed while sending'));
        const timer = this.writeTimeout > 0 ? setTimeout(() => {
          result = S7Consts.errTCPSendTimeout; finish(new Error('Socket send timed out')); this.close();
        }, this.writeTimeout) : undefined;
        socket.once('error', onError); socket.once('close', onClose);
        try { socket.write(buffer.subarray(0, size), error => finish(error ?? undefined)); } catch (error) { finish(error as Error); }
      });
    } catch {
      if (result === 0) result = S7Consts.errTCPDataSend;
      this.close();
    }
    return this.lastError = result;
  }
}
