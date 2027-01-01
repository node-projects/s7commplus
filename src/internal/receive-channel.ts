// Port of S7CommPlusProtocolSession's ReceivedS7PlusPdu and receive channel. LGPL-3.0-or-later.
import { Reader } from '../binary.js';
import { S7Consts } from '../net/errors.js';

export class ReceivedS7PlusPdu {
  constructor(readonly pdu: Reader | null, readonly errorCode = 0) {}
}

/** Async equivalent of S7CommPlusReceiveQueue<ReceivedS7PlusPdu>. */
export class S7CommPlusReceiveChannel {
  private queue: ReceivedS7PlusPdu[] = [];
  private waiters: ((received: ReceivedS7PlusPdu) => void)[] = [];
  private closed = false;
  get hasWaitingReader(): boolean { return this.waiters.length !== 0; }
  tryRead(): ReceivedS7PlusPdu | null { return this.queue.shift() ?? null; }
  tryWrite(received: ReceivedS7PlusPdu): boolean {
    if (this.closed) return false;
    const waiter = this.waiters.shift();
    if (waiter) waiter(received); else this.queue.push(received);
    return true;
  }
  async readAsync(timeout: number): Promise<ReceivedS7PlusPdu> {
    const queued = this.tryRead();
    if (queued) return queued;
    if (this.closed) return new ReceivedS7PlusPdu(null, S7Consts.errTCPNotConnected);
    return new Promise(resolve => {
      const finish = (received: ReceivedS7PlusPdu) => {
        clearTimeout(timer); this.waiters = this.waiters.filter(waiter => waiter !== finish); resolve(received);
      };
      const timer = setTimeout(() => finish(new ReceivedS7PlusPdu(null, S7Consts.errCliJobTimeout)), Math.max(1, timeout));
      this.waiters.push(finish);
    });
  }
  complete(errorCode: number = S7Consts.errTCPNotConnected): void {
    // Completion stops writers but leaves any final replies available to readers.
    this.closed = true;
    for (const finish of [...this.waiters]) finish(new ReceivedS7PlusPdu(null, errorCode));
  }
  close(errorCode: number = S7Consts.errTCPNotConnected): void {
    // A dispatcher reset explicitly discards the old session's pending replies.
    this.complete(errorCode);
    this.queue = [];
  }
}
