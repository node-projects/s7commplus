// Port of S7CommPlusClientEvents.cs. LGPL-3.0-or-later.
import { S7CommPlusException } from './exceptions.js';
import { requireClrArgument } from './internal/clr-reference.js';

export enum S7CommPlusConnectionState {
  Disconnected, Connecting, Connected, Reconnecting, Disconnecting, Faulted,
}

export class S7CommPlusConnectionStateChangedEventArgs {
  constructor(readonly oldState: S7CommPlusConnectionState, readonly newState: S7CommPlusConnectionState,
    readonly exception: Error | null = null) {}
}

export class S7CommPlusCommunicationErrorEventArgs {
  constructor(readonly exception: S7CommPlusException) {
    requireClrArgument(exception, 'exception');
  }
}
