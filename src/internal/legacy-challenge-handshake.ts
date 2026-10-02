// Port of Internal/LegacyChallengeHandshake.cs. LGPL-3.0-or-later.
import { Reader } from '../binary.js';
import { Datatype, ElementID, Ids, ProtocolVersion } from '../constants.js';
import { CreateObjectResponse } from '../core/create-object-response.js';
import { LegacyServerSessionRole } from '../core/create-object-request.js';
export { LegacyServerSessionRole } from '../core/create-object-request.js';
import { SetMultiVariablesRequest } from '../core/multi-variable-requests.js';
import { SetVariableRequest } from '../core/basic-requests.js';
import { ValueStruct } from '../core/struct-values.js';
import { ValueBlob } from '../core/blob-values.js';
import { ValueUDInt, ValueUIntArray, ValueULInt, ValueUSInt, ValueUSIntArray, ValueWString } from '../core/primitive-values.js';
import { EPublicKeyFamily, SiemensCsiKeyFlags } from './legacy-blob-metadata.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey, tryParseInvariantInt32 } from './string-compatibility.js';
import { encodeText } from './text-encoding.js';

export enum LegacyAuthenticationFrameKind { Auto, S71500HighSession, S71500LowSessionCompact, S71500V31Compact, PlcSimHighSession }
export enum LegacyOmsPublicKeyFamily { Cpu1500 = 0, Cpu1200 = 0x100, WinAc = 0x200, VPlc = 0x300, OpenSsl = 0x8000, Pms = 0x8200, NoSecurity = 0xff00 }

export class LegacyChallengeHandshake {
  private static readonly highSessionIdStart = 0x70000000;
  private constructor(readonly sessionId: number, readonly fingerprint: string, readonly challenge: Buffer,
    readonly keyFamily: EPublicKeyFamily, readonly omsKeyFamily: LegacyOmsPublicKeyFamily,
    readonly serverSessionVersion: string | null, readonly authenticationFrameKind: LegacyAuthenticationFrameKind) {}

  static tryParse(createObjectPdu: Uint8Array, response: CreateObjectResponse): LegacyChallengeHandshake | null {
    const fingerprint = this.tryGetFingerprint(response) ?? this.tryFindFingerprint(createObjectPdu);
    if (fingerprint === null) return null;
    const family = this.tryParseFamily(fingerprint);
    if (family === null) return null;
    const challenge = this.tryGetChallenge(response) ?? this.tryFindChallenge(createObjectPdu);
    if (challenge === null) return null;
    if (!response.objectIds!.length) throw new RangeError('Missing legacy session object ID');
    const sessionId = response.objectIds![0], version = this.tryGetServerSessionVersion(response);
    return new LegacyChallengeHandshake(sessionId, fingerprint, challenge, family.harpo, family.oms, version,
      this.selectAuthenticationFrameKind(createObjectPdu, version, family.harpo, sessionId));
  }

  static createAuthenticationRequest(keyFamily: EPublicKeyFamily, sessionId: number, publicKeyId: Uint8Array,
    sessionKeyId: Uint8Array, keyBlob: Uint8Array, serverSessionVersion: ValueStruct | null,
    serverSessionRole: LegacyServerSessionRole, frameKind = LegacyAuthenticationFrameKind.Auto): SetMultiVariablesRequest | null {
    if (!serverSessionVersion || publicKeyId.length !== 8 || sessionKeyId.length !== 8 || !keyBlob.length) return null;
    const resolved = this.resolveAuthenticationFrameKind(keyFamily, sessionId, frameKind);
    const request = new SetMultiVariablesRequest(ProtocolVersion.V2);
    request.sessionId = sessionId; request.sequenceNumber = 2; request.inObjectId = sessionId; request.withIntegrityId = false;
    request.addressList.push(Ids.SessionKey);
    request.valueList.push(this.createSecurityKey(keyFamily, publicKeyId, sessionKeyId, keyBlob));
    request.addressList.push(Ids.ServerSessionVersion); request.valueList.push(serverSessionVersion);
    if (resolved === LegacyAuthenticationFrameKind.S71500HighSession || resolved === LegacyAuthenticationFrameKind.PlcSimHighSession) {
      request.addressList.push(Ids.ServerSessionRoles); request.valueList.push(new ValueUIntArray([LegacyServerSessionRole.Hmi], 0x20));
    } else if (resolved === LegacyAuthenticationFrameKind.S71500V31Compact) {
      request.addressList.push(Ids.ServerSessionRole); request.valueList.push(new ValueUDInt(serverSessionRole));
    } else if (keyFamily === EPublicKeyFamily.PlcSim) {
      request.addressList.push(Ids.ServerSessionRole, Ids.LegacyAuthenticationCompatibilityFlag);
      request.valueList.push(new ValueUDInt(serverSessionRole), new ValueUDInt(1));
    }
    return request;
  }
  static createSessionKeyRenewalRequest(keyFamily: EPublicKeyFamily, sessionId: number, publicKeyId: Uint8Array,
    sessionKeyId: Uint8Array, keyBlob: Uint8Array): SetVariableRequest | null {
    if (publicKeyId.length !== 8 || sessionKeyId.length !== 8 || !keyBlob.length) return null;
    const request = new SetVariableRequest(ProtocolVersion.V2);
    request.inObjectId = sessionId; request.address = Ids.SessionKey;
    request.value = this.createSecurityKey(keyFamily, publicKeyId, sessionKeyId, keyBlob);
    return request;
  }
  private static createSecurityKey(keyFamily: EPublicKeyFamily, publicKeyId: Uint8Array, sessionKeyId: Uint8Array, keyBlob: Uint8Array): ValueStruct {
    const key = new ValueStruct(Ids.StructSecurityKey);
    key.addStructElement(Ids.SecurityKeyVersion, new ValueUDInt(0));
    key.addStructElement(Ids.SecurityKeySecurityLevel, new ValueUSInt(0));
    key.addStructElement(Ids.SecurityKeyPublicKeyId, this.createSecurityKeyId(publicKeyId, SiemensCsiKeyFlags.getCommPublicKeyFlags(keyFamily)));
    key.addStructElement(Ids.SecurityKeySymmetricKeyId, this.createSecurityKeyId(sessionKeyId, SiemensCsiKeyFlags.getSymmetricKeyFlags(keyFamily)));
    key.addStructElement(Ids.SecurityKeyEncryptedKey, new ValueBlob(0, Buffer.from(keyBlob)));
    return key;
  }
  private static createSecurityKeyId(keyId: Uint8Array, flags: number): ValueStruct {
    const key = new ValueStruct(Ids.SecurityKeyId);
    key.addStructElement(Ids.SecurityKeyIdValue, new ValueULInt(Buffer.from(keyId).readBigUInt64LE()));
    key.addStructElement(Ids.SecurityKeyIdFlags, new ValueUDInt(flags));
    key.addStructElement(Ids.SecurityKeyIdInternalFlags, new ValueUDInt(0));
    return key;
  }
  private static selectAuthenticationFrameKind(pdu: Uint8Array, version: string | null, family: EPublicKeyFamily, sessionId: number): LegacyAuthenticationFrameKind {
    if (family === EPublicKeyFamily.PlcSim && sessionId >= this.highSessionIdStart) return LegacyAuthenticationFrameKind.PlcSimHighSession;
    if (family !== EPublicKeyFamily.S71500) return LegacyAuthenticationFrameKind.Auto;
    if (sessionId < this.highSessionIdStart) return LegacyAuthenticationFrameKind.S71500LowSessionCompact;
    if (this.usesV31CompactAuthentication(version) || (!version && this.containsAscii(pdu, ';V3.'))) return LegacyAuthenticationFrameKind.S71500V31Compact;
    return LegacyAuthenticationFrameKind.S71500HighSession;
  }
  private static usesV31CompactAuthentication(version: string | null): boolean {
    if (!version) return false;
    const marker = ordinalIgnoreCaseKey(version).lastIndexOf(';V');
    if (marker < 0 || marker + 2 >= version.length) return false;
    const rest = version.slice(marker + 2), dot = rest.indexOf('.');
    if (dot <= 0) return false;
    const major = this.tryParseInteger(rest.slice(0, dot));
    return major !== null && major >= 3 && major < 10;
  }
  private static resolveAuthenticationFrameKind(family: EPublicKeyFamily, sessionId: number, frameKind: LegacyAuthenticationFrameKind): LegacyAuthenticationFrameKind {
    if (frameKind !== LegacyAuthenticationFrameKind.Auto) return frameKind;
    if (family === EPublicKeyFamily.S71500 && sessionId < this.highSessionIdStart) return LegacyAuthenticationFrameKind.S71500LowSessionCompact;
    if (family === EPublicKeyFamily.PlcSim && sessionId >= this.highSessionIdStart) return LegacyAuthenticationFrameKind.PlcSimHighSession;
    return family === EPublicKeyFamily.S71500 ? LegacyAuthenticationFrameKind.S71500HighSession : LegacyAuthenticationFrameKind.Auto;
  }
  private static tryGetFingerprint(response: CreateObjectResponse): string | null {
    const value = response?.responseObject?.attributes.get(Ids.ObjectVariableTypeName);
    return value instanceof ValueWString && value.getValue() ? value.getValue() : null;
  }
  private static tryGetChallenge(response: CreateObjectResponse): Buffer | null {
    const value = response?.responseObject?.attributes.get(Ids.ServerSessionChallenge);
    if (!(value instanceof ValueUSIntArray)) return null;
    const bytes = value.getValue();
    return bytes !== null && bytes.length === 20 ? Buffer.from(bytes) : null;
  }
  private static tryGetServerSessionVersion(response: CreateObjectResponse): string | null {
    const value = response?.responseObject?.attributes.get(Ids.ServerSessionVersion);
    if (!(value instanceof ValueStruct)) return null;
    const version = value.value.elements?.get(Ids.LID_SessionVersionSystemPAOMString);
    return version instanceof ValueWString && !isNullOrWhiteSpace(version.getValue()) ? version.getValue() : null;
  }
  private static tryFindChallenge(data: Uint8Array): Buffer | null {
    for (let i = 0; i < data.length - 6; i++) {
      if (data[i] !== ElementID.Attribute) continue;
      const stream = new Reader(Buffer.from(data.subarray(i + 1)));
      if (stream.count() !== Ids.ServerSessionChallenge) continue;
      const offset = i + 1 + stream.offset;
      if (offset + 23 > data.length || data[offset] !== 0x10 || data[offset + 1] !== Datatype.USInt || data[offset + 2] !== 20) continue;
      return Buffer.from(data.subarray(offset + 3, offset + 23));
    }
    return null;
  }
  private static tryFindFingerprint(data: Uint8Array): string | null {
    for (let i = 0; i <= data.length - 19; i++) {
      if (!this.isDigit(data[i]) || !this.isDigit(data[i + 1]) || data[i + 2] !== 58) continue;
      let length = 3;
      while (i + length < data.length && length < 24 && this.isHex(data[i + length])) length++;
      if (length >= 19) return Buffer.from(data.subarray(i, i + length)).toString('ascii');
    }
    return null;
  }
  private static tryParseFamily(fingerprint: string): { harpo: EPublicKeyFamily; oms: LegacyOmsPublicKeyFamily } | null {
    if (fingerprint.length < 2) return null;
    const family = this.tryParseInteger(fingerprint.slice(0, 2));
    if (family === null) return null;
    const oms = this.tryMapHarpoFamilyToOmsFamily(family);
    return oms === null ? null : { harpo: family, oms };
  }
  private static tryMapHarpoFamilyToOmsFamily(family: EPublicKeyFamily): LegacyOmsPublicKeyFamily | null {
    switch (family) {
      case EPublicKeyFamily.S71500: return LegacyOmsPublicKeyFamily.Cpu1500;
      case EPublicKeyFamily.S71200: return LegacyOmsPublicKeyFamily.Cpu1200;
      case EPublicKeyFamily.PlcSim: return LegacyOmsPublicKeyFamily.VPlc;
      default: return null;
    }
  }
  private static containsAscii(data: Uint8Array, value: string): boolean {
    return this.findSequence(data, encodeText(value, 'ascii')) >= 0;
  }
  private static findSequence(haystack: Uint8Array, needle: Uint8Array): number {
    for (let i = 0; i <= haystack.length - needle.length; i++) {
      let equal = true;
      for (let j = 0; j < needle.length; j++) if (haystack[i + j] !== needle[j]) { equal = false; break; }
      if (equal) return i;
    }
    return -1;
  }
  private static isDigit(value: number): boolean { return value >= 48 && value <= 57; }
  private static isHex(value: number): boolean {
    return this.isDigit(value) || (value >= 65 && value <= 70) || (value >= 97 && value <= 102);
  }
  private static tryParseInteger(value: string): number | null {
    // Int32.TryParse permits only ASCII numeric whitespace and ignores trailing
    // NULs after the final whitespace. String.trim() has a different grammar.
    return tryParseInvariantInt32(value);
  }
}
