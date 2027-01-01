// Metadata-only fixtures model an open protocol session without a real socket.
export function mockConnectedSession(client) {
  client.currentState = 'connected';
  // Match FakeS7CommPlusSession's default metadata lookup during alarm creation.
  client.protocolSession.getAlarmClasses = async () => ({ result: 0, classes: [] });
  Object.defineProperty(client.protocolSession, 'isConnected', { get: () => true, configurable: true });
}
