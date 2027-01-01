// Port of shared lifecycle in S7CommPlusSubscriptions.cs. LGPL-3.0-or-later.
import { RuntimeCompatibility } from './compatibility/runtime-compatibility.js';
import { EventEmitter } from 'node:events';
import { S7CommPlusException } from './exceptions.js';
import { requireClrArgument } from './internal/clr-reference.js';
import { S7CommPlusProtocolConstants } from './internal/protocol-constants.js';

export enum S7CommPlusSubscriptionState { Created, Running, Stopping, Stopped, Faulted }

export class S7CommPlusSubscriptionOptions {
  cycleTimeMilliseconds = 1000;
  /** TimeSpan equivalent expressed in milliseconds. */
  notificationTimeout = 5000;
  initialCreditLimit = S7CommPlusProtocolConstants.defaultSubscriptionCreditLimit;
  creditLimitStep = S7CommPlusProtocolConstants.defaultSubscriptionCreditLimitStep;
  maxConsecutiveTimeoutsBeforeFault = 0;
  deleteOnStop = true;
  activateTisTraceOnCreate = true;
  get notificationTimeoutMilliseconds(): number {
    const value = Math.trunc(this.notificationTimeout);
    if (!Number.isFinite(value) || value < -2147483648 || value > 2147483647)
      throw Object.assign(new RangeError('Arithmetic operation resulted in an overflow.'), { name: 'OverflowException' });
    return value === 0 ? 0 : value;
  }
  validate(requireCycleTime: boolean): void {
    if (!Number.isInteger(this.cycleTimeMilliseconds) || this.cycleTimeMilliseconds < 0 || this.cycleTimeMilliseconds > 65535)
      throw Object.assign(new RangeError("Cycle time must fit UInt16. (Parameter 'CycleTimeMilliseconds')"), { name: 'ArgumentOutOfRangeException', paramName: 'CycleTimeMilliseconds' });
    if (requireCycleTime && this.cycleTimeMilliseconds === 0) throw Object.assign(new RangeError("Cycle time must be greater than zero. (Parameter 'CycleTimeMilliseconds')"), { name: 'ArgumentOutOfRangeException', paramName: 'CycleTimeMilliseconds' });
    if (!Number.isFinite(this.notificationTimeout) || this.notificationTimeout <= 0) throw Object.assign(new RangeError("Notification timeout must be greater than zero. (Parameter 'NotificationTimeout')"), { name: 'ArgumentOutOfRangeException', paramName: 'NotificationTimeout' });
    if (!Number.isInteger(this.initialCreditLimit) || this.initialCreditLimit === 0 || this.initialCreditLimit < -1 || this.initialCreditLimit > 255)
      throw Object.assign(new RangeError("Initial credit limit must be -1 or between 1 and 255. (Parameter 'InitialCreditLimit')"), { name: 'ArgumentOutOfRangeException', paramName: 'InitialCreditLimit' });
    if (!Number.isInteger(this.creditLimitStep) || this.creditLimitStep < 0 || this.creditLimitStep > 255)
      throw Object.assign(new RangeError("Credit limit step must be between 0 and 255. (Parameter 'CreditLimitStep')"), { name: 'ArgumentOutOfRangeException', paramName: 'CreditLimitStep' });
    if (!Number.isInteger(this.maxConsecutiveTimeoutsBeforeFault) || this.maxConsecutiveTimeoutsBeforeFault < 0 || this.maxConsecutiveTimeoutsBeforeFault > 2147483647)
      throw Object.assign(new RangeError("Timeout fault threshold must be zero or greater. (Parameter 'MaxConsecutiveTimeoutsBeforeFault')"), { name: 'ArgumentOutOfRangeException', paramName: 'MaxConsecutiveTimeoutsBeforeFault' });
  }
  clone(): S7CommPlusSubscriptionOptions { return Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this)); }
}

export class S7CommPlusSubscriptionStateChangedEventArgs {
  constructor(readonly oldState: S7CommPlusSubscriptionState, readonly newState: S7CommPlusSubscriptionState, readonly exception: Error | null) {}
}
export class S7CommPlusSubscriptionErrorEventArgs {
  constructor(readonly exception: S7CommPlusException) {
    requireClrArgument(exception, 'exception');
  }
}

export abstract class S7CommPlusSubscription extends EventEmitter {
  private readonly stopController = new AbortController();
  private completionTask: Promise<void> = Promise.resolve();
  private completionSettled = true;
  private stopRequested = false;
  private stopDisposed = false;
  private currentState = S7CommPlusSubscriptionState.Created;
  private fault: S7CommPlusException | null = null;
  constructor() {
    super();
    this.on('newListener', (event, listener) => {
      const fault = this.fault;
      if (event === 'communicationError' && fault !== null)
        // C# schedules an unobserved Task; a replay listener failure does not escape the caller.
        void Promise.resolve().then(() => listener.call(this, new S7CommPlusSubscriptionErrorEventArgs(fault))).catch(() => {});
    });
  }
  get state(): S7CommPlusSubscriptionState { return this.currentState; }
  get completion(): Promise<void> { return this.completionTask; }
  get faultException(): S7CommPlusException | null { return this.fault; }
  get isStopRequested(): boolean { return this.stopRequested || this.stopController.signal.aborted; }
  get stopToken(): AbortSignal {
    if (this.stopDisposed) throw Object.assign(new Error(`The CancellationTokenSource has been disposed.`), { name: 'ObjectDisposedException', objectName: '' });
    return this.stopController.signal;
  }
  async stopAsync(signal?: AbortSignal): Promise<void> {
    if (!this.stopRequested) {
      this.stopRequested = true;
      if (this.state === S7CommPlusSubscriptionState.Created || this.state === S7CommPlusSubscriptionState.Running)
        this.setState(S7CommPlusSubscriptionState.Stopping);
      this.stopController.abort();
    }
    try { await (this.completionSettled ? this.completionTask : RuntimeCompatibility.waitAsync(this.completionTask, signal)); }
    catch (error) { if (this.state !== S7CommPlusSubscriptionState.Faulted && this.fault === null) throw error; }
  }
  async disposeAsync(): Promise<void> { await this.stopAsync(); this.stopDisposed = true; }
  async [Symbol.asyncDispose](): Promise<void> { await this.disposeAsync(); }
  start(runAsync: (signal: AbortSignal) => Promise<void>): void {
    requireClrArgument(runAsync, 'runAsync');
    this.setState(S7CommPlusSubscriptionState.Running);
    this.completionSettled = false;
    this.completionTask = Promise.resolve().then(async () => {
      try {
        await runAsync(this.stopToken);
        if (this.state !== S7CommPlusSubscriptionState.Faulted) this.setState(S7CommPlusSubscriptionState.Stopped);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError' && this.isStopRequested) this.setState(S7CommPlusSubscriptionState.Stopped);
        else {
          if (error instanceof S7CommPlusException) this.markFaulted(error);
          throw error;
        }
      } finally { this.completionSettled = true; }
    });
    // Keep Completion rejectable without producing an unhandled rejection before StopAsync observes it.
    void this.completionTask.catch(() => {});
  }
  markFaulted(exception: S7CommPlusException | null): void {
    if (this.state === S7CommPlusSubscriptionState.Faulted && this.fault !== null) return;
    this.fault = exception;
    if (this.listenerCount('communicationError') > 0)
      this.emit('communicationError', new S7CommPlusSubscriptionErrorEventArgs(exception!));
    this.setState(S7CommPlusSubscriptionState.Faulted, exception);
  }
  private setState(newState: S7CommPlusSubscriptionState, exception: Error | null = null): void {
    const oldState = this.currentState;
    if (oldState === newState) return;
    this.currentState = newState;
    this.emit('stateChanged', new S7CommPlusSubscriptionStateChangedEventArgs(oldState, newState, exception));
  }
}

