import { Datatype, Ids, Opcode } from './constants.js';
import { Reader, Writer, ProtocolError } from './binary.js';
import { encodeValue, value, type PValue } from './values.js';
import { ItemAddress } from './address.js';
import { timingSafeEqual } from 'node:crypto';
import { HarpoPacketDigest } from './internal/legacy-crypto.js';
import { PObject, type PObjectData } from './core/p-object.js';
import { S7p } from './core/s7p.js';
import { LegacyOmsConstants, S7CommPlusProtocolConstants } from './internal/protocol-constants.js';
import { S7Consts } from './net/errors.js';
export { PObject } from './core/p-object.js';

export function encodeObject(o: PObjectData, w = new Writer()): Writer {
  PObject.serializeData(o, w);
  return w;
}
export function decodeObject(r: Reader, depth = 0): PObject {
  return PObject.deserialize(r, depth);
}
export function qualifier(w: Writer): Writer {
  S7p.encodeObjectQualifier(w); return w;
}
export function header(fn: number, sequence: number, session: number, flags: number = S7CommPlusProtocolConstants.requestWithResponseTransportFlags): Writer {
  return new Writer().u8(Opcode.Request).u16(0).u16(fn).u16(0).u16(sequence).u32(session).u8(flags);
}
export function readBody(addresses: readonly ItemAddress[], integrity: number): Buffer {
  const w = new Writer().u32(0).vlq(addresses.length).vlq(addresses.reduce((sum, a) => sum + a.fieldCount, 0));
  for (const address of addresses) address.encode(w);
  return qualifier(w).vlq(integrity).u32(0).build();
}
export function writeBody(addresses: readonly ItemAddress[] | readonly number[], values: readonly PValue[], integrity?: number, objectId = 0): Buffer {
  if (addresses.length !== values.length) throw new RangeError('Address/value count mismatch');
  const w = new Writer().u32(objectId).vlq(values.length);
  if (objectId) { w.vlq(addresses.length); for (const id of addresses) w.vlq(id as number); }
  else { w.vlq((addresses as ItemAddress[]).reduce((sum, a) => sum + a.fieldCount, 0)); for (const a of addresses as ItemAddress[]) a.encode(w); }
  values.forEach((item, i) => { w.vlq(i + 1); encodeValue(item, w); });
  qualifier(w.u8(0));
  if (integrity !== undefined) w.vlq(integrity);
  return w.u32(0).build();
}
/** Stream decoder: TLS records and TCP chunks are not S7CommPlus PDU boundaries. */
export class FrameDecoder {
  private buffer = Buffer.alloc(0);
  private parts: Buffer[] = [];
  private size = 0;
  private version?: number;
  private legacySessionKey?: Buffer;
  constructor(private readonly maxSize = 16 * 1024 * 1024, private readonly publishReceiveError?: (code: number) => void) {}
  private publishProtocolError(code: number, message: string, bytesToDiscard = this.buffer.length): void {
    if (!this.publishReceiveError) throw new ProtocolError(message);
    this.buffer = this.buffer.subarray(bytesToDiscard); this.parts = []; this.size = 0; this.version = undefined;
    this.publishReceiveError(code);
  }
  setLegacySessionKey(key?: Uint8Array): void {
    if (key && key.length < 24) throw new RangeError('Legacy session key must be at least 24 bytes');
    const copy = key ? Buffer.from(key) : undefined;
    this.legacySessionKey?.fill(0); this.legacySessionKey = copy;
  }
  private packetException(name: string, message: string): never {
    const error = new RangeError(message); error.name = name; throw error;
  }
  /** C# OnDataReceived framing for a complete plaintext receive callback. */
  pushPacket(packet: Buffer): Buffer[] {
    if (this.version === undefined) { this.parts = []; this.size = 0; }
    if (packet.length === 0) this.packetException('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
    if (packet[0] !== S7CommPlusProtocolConstants.frameMarker) {
      this.publishProtocolError(S7Consts.errIsoInvalidPDU1, 'Invalid S7CommPlus frame header'); return [];
    }
    if (packet.length < 2) this.packetException('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
    const version = packet[1];
    if (![1, 2, 3, 0xfe].includes(version)) {
      this.publishProtocolError(S7Consts.errIsoInvalidPDU2, 'Invalid S7CommPlus frame header'); return [];
    }
    if (packet.length < 4) this.packetException('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
    const length = packet.readUInt16BE(2);
    if (length === 0) return [];
    const countMessage = "Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection. (Parameter 'count')";
    if (version === 0xfe) {
      if (length > packet.length - 4) this.packetException('ArgumentOutOfRangeException', countMessage);
      const pendingVersion = this.version;
      this.parts = []; this.size = 0; this.version = undefined;
      if (pendingVersion !== undefined) {
        const error = new TypeError('Object reference not set to an instance of an object.'); error.name = 'NullReferenceException'; throw error;
      }
      return [Buffer.concat([Buffer.from([version]), packet.subarray(4, 4 + length)])];
    }
    let body: Buffer;
    if (version === 3 && this.legacySessionKey) {
      if (length < LegacyOmsConstants.packetDigestFieldLength) {
        this.publishProtocolError(S7Consts.errS7CommPlusDigestMismatch, 'Legacy packet digest field is truncated'); return [];
      }
      const bodyLength = length - LegacyOmsConstants.packetDigestFieldLength, bodyOffset = 4 + LegacyOmsConstants.packetDigestFieldLength;
      if (this.size > 0 && bodyLength > packet.length - bodyOffset) {
        this.packetException('ArgumentException', "Source array was not long enough. Check the source index, length, and the array's lower bounds. (Parameter 'sourceArray')");
      }
      if (this.size === 0) {
        if (packet.length < 5) this.packetException('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
        if (packet[4] !== LegacyOmsConstants.packetDigestLength) {
          this.publishProtocolError(S7Consts.errS7CommPlusDigestMismatch, 'Legacy packet digest mismatch'); return [];
        }
        if (bodyOffset > packet.length || bodyLength > packet.length - bodyOffset) this.packetException('ArgumentOutOfRangeException', 'Specified argument was out of the range of valid values.');
        const expected = Buffer.alloc(LegacyOmsConstants.packetDigestLength);
        HarpoPacketDigest.calculateDigest(expected, packet.subarray(bodyOffset, bodyOffset + bodyLength), this.legacySessionKey);
        if (!timingSafeEqual(expected, packet.subarray(5, bodyOffset))) {
          this.publishProtocolError(S7Consts.errS7CommPlusDigestMismatch, 'Legacy packet digest mismatch'); return [];
        }
      }
      body = packet.subarray(bodyOffset, bodyOffset + bodyLength);
    } else {
      if (length > packet.length - 4) this.packetException('ArgumentOutOfRangeException', countMessage);
      body = packet.subarray(4, 4 + length);
    }
    const initialVersion = this.version ?? version;
    this.parts.push(Buffer.from(body)); this.size += body.length;
    if (packet.length - 8 !== length) { this.version = initialVersion; return []; }
    const pdu = Buffer.concat([Buffer.from([initialVersion]), ...this.parts]);
    this.parts = []; this.size = 0; this.version = undefined; return [pdu];
  }
  push(chunk: Buffer): Buffer[] {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    const result: Buffer[] = [];
    while (this.buffer.length >= 4) {
      if (this.buffer[0] !== S7CommPlusProtocolConstants.frameMarker || ![1, 2, 3, 0xfe].includes(this.buffer[1])) {
        const code = this.buffer[0] !== S7CommPlusProtocolConstants.frameMarker ? S7Consts.errIsoInvalidPDU1 : S7Consts.errIsoInvalidPDU2;
        // C# discards this receive callback's packet and clears fragment mode,
        // publishing a protocol error without terminating the socket reader.
        this.publishProtocolError(code, 'Invalid S7CommPlus frame header'); return result;
      }
      const version = this.buffer[1], length = this.buffer.readUInt16BE(2);
      if (version === 0xfe) {
        if (length > this.maxSize) throw new ProtocolError('PDU size limit exceeded');
        if (this.buffer.length < length + 4) break;
        if (length > 0 && this.version !== undefined) {
          // C# appends this event to the pending stream, retaining its ordinary
          // protocol version. SystemEvent.DeserializeFromPdu then returns null;
          // IsFatalError throws into the receive loop after clearing fragment mode.
          this.buffer = this.buffer.subarray(4 + length);
          this.parts = []; this.size = 0; this.version = undefined;
          const error = new TypeError('Object reference not set to an instance of an object.');
          error.name = 'NullReferenceException'; throw error;
        }
        if (length > 0) result.push(Buffer.concat([Buffer.from([version]), this.buffer.subarray(4, 4 + length)]));
        this.buffer = this.buffer.subarray(4 + length);
        continue;
      }
      if (this.buffer.length < length + 4) break;
      if (length === 0) {
        if (!this.parts.length) {
          if (!this.publishReceiveError) throw new ProtocolError('Unexpected S7CommPlus trailer');
          this.buffer = this.buffer.subarray(4); continue;
        }
        result.push(Buffer.concat([Buffer.from([this.version!]), ...this.parts]));
        this.parts = []; this.size = 0; this.version = undefined;
      } else {
        let body = this.buffer.subarray(4, 4 + length);
        if (version === 3 && this.legacySessionKey) {
          if (body.length < LegacyOmsConstants.packetDigestFieldLength) {
            this.publishProtocolError(S7Consts.errS7CommPlusDigestMismatch, 'Legacy packet digest field is truncated', 4 + length); return result;
          }
          // C# / Siemens OMS verifies only the first protected fragment of a logical PDU.
          // Continuations still carry a 33-byte field, but do not restart MAC verification.
          if (this.size === 0) {
            const expected = Buffer.alloc(LegacyOmsConstants.packetDigestLength);
            HarpoPacketDigest.calculateDigest(expected, body.subarray(LegacyOmsConstants.packetDigestFieldLength), this.legacySessionKey);
            if (body[0] !== LegacyOmsConstants.packetDigestLength || !timingSafeEqual(expected, body.subarray(1, LegacyOmsConstants.packetDigestFieldLength))) {
              this.publishProtocolError(S7Consts.errS7CommPlusDigestMismatch, 'Legacy packet digest mismatch', 4 + length); return result;
            }
          }
          body = body.subarray(LegacyOmsConstants.packetDigestFieldLength);
        }
        this.size += body.length;
        if (this.size > this.maxSize) throw new ProtocolError('PDU size limit exceeded');
        this.parts.push(Buffer.from(body)); this.version ??= version;
      }
      this.buffer = this.buffer.subarray(4 + length);
    }
    return result;
  }
}
export function frames(payload: Buffer, version: number, maxPayload = S7CommPlusProtocolConstants.defaultIsoTpduSize
  - S7CommPlusProtocolConstants.tpktHeaderLength - S7CommPlusProtocolConstants.cotpHeaderLength
  - S7CommPlusProtocolConstants.tlsRecordHeaderLength - S7CommPlusProtocolConstants.tlsAesGcmRecordOverhead
  - S7CommPlusProtocolConstants.s7CommPlusHeaderLength - S7CommPlusProtocolConstants.s7CommPlusTrailerLength,
  legacySessionKey?: Uint8Array): Buffer[] {
  if (version === 0xfe) {
    if (payload.length === 0 || payload.length > 65535) throw new RangeError('Invalid system event size');
    return [new Writer().u8(S7CommPlusProtocolConstants.frameMarker).u8(version).u16(payload.length).bytes(payload).build()];
  }
  if (!Number.isInteger(maxPayload) || maxPayload < 1 || maxPayload > 65535) throw new RangeError('Invalid fragment size');
  const protectedFrame = version === 3 && legacySessionKey !== undefined;
  if (protectedFrame) {
    if (payload.length > 65535 - LegacyOmsConstants.packetDigestFieldLength) throw new ProtocolError('Legacy request exceeds single-frame payload limit');
    const digest = Buffer.alloc(LegacyOmsConstants.packetDigestLength);
    HarpoPacketDigest.calculateDigest(digest, payload, legacySessionKey!);
    return [new Writer().u8(S7CommPlusProtocolConstants.frameMarker).u8(version)
      .u16(payload.length + LegacyOmsConstants.packetDigestFieldLength).u8(LegacyOmsConstants.packetDigestLength)
      .bytes(digest).bytes(payload).u8(S7CommPlusProtocolConstants.frameMarker).u8(version).u16(0).build()];
  }
  const result: Buffer[] = [];
  for (let offset = 0; offset < payload.length; offset += maxPayload) {
    const part = payload.subarray(offset, offset + maxPayload);
    const w = new Writer().u8(S7CommPlusProtocolConstants.frameMarker).u8(version).u16(part.length + (protectedFrame ? LegacyOmsConstants.packetDigestFieldLength : 0));
    if (protectedFrame) {
      const digest = Buffer.alloc(LegacyOmsConstants.packetDigestLength); HarpoPacketDigest.calculateDigest(digest, payload.subarray(0, offset + part.length), legacySessionKey!);
      w.u8(LegacyOmsConstants.packetDigestLength).bytes(digest);
    }
    w.bytes(part);
    if (offset + part.length === payload.length) w.u8(S7CommPlusProtocolConstants.frameMarker).u8(version).u16(0);
    result.push(w.build());
  }
  return result;
}
