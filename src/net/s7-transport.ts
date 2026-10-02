// Port of Net/IS7Transport.cs and SocketS7Transport.cs. LGPL-3.0-or-later.
import { MsgSocket } from './msg-socket.js';
import { S7Consts } from './errors.js';

export interface IS7Transport {
  readonly connected: boolean;
  connect(address: string, port: number, connectTimeoutMilliseconds: number, receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): Promise<number>;
  setTimeouts(receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): void;
  send(buffer: Uint8Array, size?: number): Promise<number>;
  receive(buffer: Uint8Array, start: number, size: number): Promise<number>;
  close(): number;
  dispose(): void;
}

export class SocketS7Transport implements IS7Transport {
  private socket: MsgSocket | null = null;
  get connected(): boolean { return this.socket?.connected === true; }
  async connect(address: string, port: number, connectTimeoutMilliseconds: number, receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): Promise<number> {
    this.socket = new MsgSocket();
    this.socket.connectTimeout = connectTimeoutMilliseconds;
    this.socket.readTimeout = receiveTimeoutMilliseconds;
    this.socket.writeTimeout = sendTimeoutMilliseconds;
    return this.socket.connect(address, port);
  }
  setTimeouts(receiveTimeoutMilliseconds: number, sendTimeoutMilliseconds: number): void {
    if (this.socket === null) return;
    this.socket.readTimeout = receiveTimeoutMilliseconds; this.socket.writeTimeout = sendTimeoutMilliseconds;
  }
  async send(buffer: Uint8Array, size = buffer.length): Promise<number> { return this.socket?.send(buffer, size) ?? S7Consts.errTCPNotConnected; }
  async receive(buffer: Uint8Array, start: number, size: number): Promise<number> { return this.socket?.receive(buffer, start, size) ?? S7Consts.errTCPNotConnected; }
  close(): number { this.socket?.close(); this.socket = null; return 0; }
  dispose(): void { this.close(); }
}
