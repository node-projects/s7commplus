// Metadata-only fixtures model an open protocol session without a real socket.
export function mockConnectedSession(client) {
  client.currentState = 'connected';
  Object.defineProperty(client.protocolSession, 'isConnected', { get: () => true, configurable: true });
}
