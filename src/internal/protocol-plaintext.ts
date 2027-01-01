// Port of S7CommPlusProtocolSession.Plaintext.cs. LGPL-3.0-or-later.
import { ProtocolError, type Reader } from '../binary.js';
import type { S7CommPlusClientOptions } from '../client-options.js';
import { ElementID, Ids, ProtocolVersion } from '../constants.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { CreateObjectResponse } from '../core/create-object-response.js';
import { SetMultiVariablesRequest } from '../core/multi-variable-requests.js';
import { SetMultiVariablesResponse } from '../core/multi-variable-responses.js';
import { ValueWString } from '../core/primitive-values.js';
import { ValueStruct } from '../core/struct-values.js';
import { S7Consts } from '../net/errors.js';
import type { IsoTransport } from '../transport.js';
import type { S7CommPlusProtocolSession } from './native-protocol-session.js';

/** Automatic negotiation is limited to the exact S7-1200 firmware identified by the V2.2 capture. */
export function matchesOldFirmwarePlaintextSession(response: CreateObjectResponse, pdu: Reader): boolean {
  const server = response.responseObject, ids = response.objectIds;
  if (response.protocolVersion !== ProtocolVersion.V1 || response.returnValue !== 0x11n
    || ids?.length !== 2 || !ids[0] || !ids[1] || server?.classId !== Ids.ClassServerSession
    || server.objects.size !== 0 || server.attributes.has(Ids.ServerSessionChallenge)) return false;
  if (server.attributes.has(Ids.ObjectVariableTypeName)) {
    const fingerprint = server.attributes.get(Ids.ObjectVariableTypeName);
    if (!(fingerprint instanceof ValueWString) || fingerprint.getValue()) return false;
  }
  const version = server.attributes.get(Ids.ServerSessionVersion);
  if (!(version instanceof ValueStruct)) return false;
  const identity = version.value.elements?.get(Ids.LID_SessionVersionSystemPAOMString);
  if (!(identity instanceof ValueWString)) return false;

  // The V1 decoder reads one fill byte beyond the terminating marker.
  if (pdu.remaining !== 3 || pdu.offset < 2 || pdu.buffer[pdu.offset - 2] !== ElementID.TerminatingObject
    || pdu.buffer.readUInt32BE(pdu.offset - 1) !== 0) return false;
  const fields = identity.getValue()?.split(';');
  return fields?.length === 3 && fields[0] === '1' && fields[1].trim() === '6ES7 212-1BD30-0XB0'
    && fields[2].trim() === 'V2.2';
}

export async function connectAfterPlaintextProbe(session: S7CommPlusProtocolSession, transport: IsoTransport,
  options: S7CommPlusClientOptions, requireKnownFirmware: boolean, signal?: AbortSignal): Promise<number> {
  const request = new CreateObjectRequest(ProtocolVersion.V1, 0, false);
  request.setTiaServerSessionData(options.legacySessionRole);
  const result = await session.sendFunctionAndWait(request);
  if (result !== 0) return result;
  signal?.throwIfAborted();
  await transport.sendEmptyDtData();
  signal?.throwIfAborted();
  let created: CreateObjectResponse | null;
  try { created = CreateObjectResponse.deserializeFromPdu(session.receivedPdu); }
  catch (error) {
    if (error instanceof ProtocolError) return S7Consts.errIsoInvalidPDU6;
    throw error;
  }
  if (!created?.objectIds?.length) return S7Consts.errIsoInvalidPDU6;
  const version = created.responseObject?.attributes.get(Ids.ServerSessionVersion);
  if ((created.returnValue & 0x4000000000000000n) !== 0n || version == null) {
    options.logger?.log('warning', `Plaintext S7CommPlus CreateObject was rejected by PLC ${options.address}:${options.port} with return value 0x${created.returnValue.toString(16).toUpperCase()}. Another PG/ES session may already be open.`);
    return S7Consts.errIsoInvalidPDU6;
  }
  if (requireKnownFirmware && !matchesOldFirmwarePlaintextSession(created, session.receivedPdu))
    return S7Consts.errCliFirmwareNotSupported;
  session.setSessionIds(created.objectIds[0], created.objectIds[1] ?? 0);
  if (!(version instanceof ValueStruct)) return S7Consts.errCliFirmwareNotSupported;
  session.serverSessionVersion = version;
  return completePlaintextSession(session, options, version, signal);
}

async function completePlaintextSession(session: S7CommPlusProtocolSession, options: S7CommPlusClientOptions,
  version: ValueStruct, signal?: AbortSignal): Promise<number> {
  const setup = new SetMultiVariablesRequest(ProtocolVersion.V2);
  setup.setSessionSetupData(session.sessionId, version);
  const result = await session.sendFunctionAndWait(setup);
  if (result !== 0) return result;
  signal?.throwIfAborted();
  const response = SetMultiVariablesResponse.deserializeFromPdu(session.receivedPdu);
  if (!response) return S7Consts.errIsoInvalidPDU7;
  if (response.returnValue !== 0n || response.errorValues.size) return S7Consts.errCliFunctionRefused;
  // Probing SystemLimits can disconnect older PLCs. Keep the conservative defaults.
  options.logger?.log('debug', `Plaintext S7CommPlus connection to PLC ${options.address}:${options.port} is using default communication limits.`);
  return options.password || options.username ? session.legitimate(version, options.password, options.username, true) : 0;
}
