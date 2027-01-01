// Port of S7CommPlusClientOptions.cs and S7CommPlusDefaults.cs. LGPL-3.0-or-later.
import { S7CommPlusSecurityMode, S7CommPlusTlsBackend, S7CommPlusSessionRole } from './security.js';
import { LegacyServerSessionRole } from './internal/protocol-constants.js';
import { encodeText } from './internal/text-encoding.js';

/** TimeSpan defaults are expressed in milliseconds. */
export const S7CommPlusDefaults = {
  isoTcpPort: 102, localTsap: 0x0600,
  remoteTsapHmi: 'SIMATIC-ROOT-HMI', remoteTsapEs: 'SIMATIC-ROOT-ES',
  connectTimeout: 5000, requestTimeout: 5000, disconnectTimeout: 2000, browseTimeout: 120000,
} as const;

export interface S7CommPlusLogger {
  log(level: string, message: string, error?: Error): void;
}
const nullLogger: S7CommPlusLogger = Object.freeze({ log() {} });
const trim = (value: string): string => value.replace(/^[\u0009-\u000d\u0085\p{Z}]+|[\u0009-\u000d\u0085\p{Z}]+$/gu, '');
const isWhiteSpace = (value: string | null): boolean => value === null || trim(value).length === 0;

/** Configuration for the C#-aligned session API, currently being ported. */
export class S7CommPlusClientOptions {
  address = '';
  port: number = S7CommPlusDefaults.isoTcpPort;
  localTsap: number = S7CommPlusDefaults.localTsap;
  sessionRole = S7CommPlusSessionRole.Hmi;
  private remoteTsapOverride: string | null = null;
  get remoteTsap(): string { return this.remoteTsapOverride ?? S7CommPlusClientOptions.getDefaultRemoteTsap(this.sessionRole); }
  set remoteTsap(value: string | null) { this.remoteTsapOverride = value; }
  static getDefaultRemoteTsap(role: S7CommPlusSessionRole): string { return role === S7CommPlusSessionRole.EngineeringSystem ? S7CommPlusDefaults.remoteTsapEs : S7CommPlusDefaults.remoteTsapHmi; }
  get legacySessionRole(): LegacyServerSessionRole { return this.sessionRole === S7CommPlusSessionRole.Hmi ? LegacyServerSessionRole.Hmi : LegacyServerSessionRole.EngineeringSystem; }
  password = '';
  username = '';
  connectTimeout: number = S7CommPlusDefaults.connectTimeout;
  requestTimeout: number = S7CommPlusDefaults.requestTimeout;
  disconnectTimeout: number = S7CommPlusDefaults.disconnectTimeout;
  browseTimeout: number = S7CommPlusDefaults.browseTimeout;
  autoReconnect = true;
  writeEnabled = false;
  /** Maximum number of read requests in flight on one connection. */
  readPipelineDepth = 1;
  legacySessionKeyRefreshEnabled = true;
  legacySessionKeyRefreshInterval = 25 * 60 * 1000;
  securityMode = S7CommPlusSecurityMode.Auto;
  /** Compatibility identifier only. Both C# values use Node's built-in TLS backend. */
  tlsBackend = S7CommPlusTlsBackend.BouncyCastle;
  private certificatePin: Buffer | null = null;
  get serverCertificateSha256Pin(): Buffer | null { return this.certificatePin === null ? null : Buffer.from(this.certificatePin); }
  set serverCertificateSha256Pin(value: Uint8Array | null) { this.certificatePin = value === null ? null : Buffer.from(value); }
  serverCertificateValidator: ((certificate: Buffer) => boolean) | null = null;
  /** @internal DER leaf certificate observed during a TLS connection. */
  observedServerCertificate: Buffer | null = null;
  negotiatedSecurityMode: S7CommPlusSecurityMode | null = null;
  legacyPublicKeyId: string | null = null;
  legacyPublicKeyFallbackEnabled = true;
  legacyPublicKeyResolver: ((fingerprint: string) => Uint8Array) | null = null;
  logger: S7CommPlusLogger | null = nullLogger;
  /** Internal candidate selected during legacy key discovery. */
  legacyPublicKeyFingerprintOverride: string | null = null;

  get connectTimeoutMilliseconds(): number { return S7CommPlusClientOptions.toPositiveMilliseconds(this.connectTimeout, 'connectTimeout'); }
  get requestTimeoutMilliseconds(): number { return S7CommPlusClientOptions.toPositiveMilliseconds(this.requestTimeout, 'requestTimeout'); }
  get disconnectTimeoutMilliseconds(): number { return S7CommPlusClientOptions.toPositiveMilliseconds(this.disconnectTimeout, 'disconnectTimeout'); }
  get browseTimeoutMilliseconds(): number { return S7CommPlusClientOptions.toPositiveMilliseconds(this.browseTimeout, 'browseTimeout'); }
  get legacySessionKeyRefreshIntervalMilliseconds(): number { return S7CommPlusClientOptions.toPositiveMilliseconds(this.legacySessionKeyRefreshInterval, 'legacySessionKeyRefreshInterval'); }
  get remoteTsapBytes(): Buffer { return encodeText(this.remoteTsap ?? '', 'ascii'); }
  clone(): S7CommPlusClientOptions { return Object.assign(new S7CommPlusClientOptions(), this); }
  getLegacyPublicKeyFingerprint(plcFingerprint: string | null): string | null {
    if (!isWhiteSpace(this.legacyPublicKeyFingerprintOverride)) return this.legacyPublicKeyFingerprintOverride;
    if (isWhiteSpace(this.legacyPublicKeyId) || plcFingerprint === null || plcFingerprint.length !== 2) return plcFingerprint;
    return `${plcFingerprint}:${trim(this.legacyPublicKeyId!)}`;
  }
  validate(): void {
    if (!Number.isInteger(this.readPipelineDepth) || this.readPipelineDepth < 1 || this.readPipelineDepth > 16)
      throw new RangeError('Read pipeline depth must be between 1 and 16.');
    if (isWhiteSpace(this.address)) throw new TypeError('PLC address is required.');
    if (!Number.isInteger(this.port) || this.port <= 0 || this.port > 65535) throw new RangeError('Port must be between 1 and 65535.');
    if (!Number.isInteger(this.localTsap) || this.localTsap < 0 || this.localTsap > 65535) throw new RangeError('Local TSAP must fit UInt16.');
    if (isWhiteSpace(this.remoteTsap)) throw new TypeError('Remote TSAP is required.');
    if (![0, 1].includes(this.sessionRole)) throw new RangeError('Session role is not supported.');
    for (const character of this.remoteTsap!) if (character.charCodeAt(0) > 0x7f) throw new TypeError('Remote TSAP must contain only ASCII characters.');
    if (this.remoteTsapBytes.length > 255) throw new RangeError('Remote TSAP must be 255 bytes or shorter.');
    if (![0, 1, 2, 3].includes(this.securityMode)) throw new RangeError('Security mode is not supported.');
    if (this.certificatePin !== null && this.certificatePin.length !== 32)
      throw new TypeError('Expected a 32-byte SHA-256 digest.');
    if ((this.certificatePin !== null || this.serverCertificateValidator !== null)
      && (this.securityMode !== S7CommPlusSecurityMode.Tls || this.tlsBackend !== S7CommPlusTlsBackend.BouncyCastle))
      throw new TypeError('Server certificate checks require explicit TLS with the BouncyCastle backend.');
    if (![0, 1].includes(this.tlsBackend)) throw new RangeError('TLS backend is not supported.');
    if (!isWhiteSpace(this.legacyPublicKeyId) && !S7CommPlusClientOptions.isLegacyPublicKeyId(trim(this.legacyPublicKeyId!)))
      throw new TypeError('Legacy public-key id must contain exactly 16 hexadecimal characters.');
    void this.connectTimeoutMilliseconds; void this.requestTimeoutMilliseconds;
    void this.disconnectTimeoutMilliseconds; void this.browseTimeoutMilliseconds;
    if (this.legacySessionKeyRefreshEnabled) void this.legacySessionKeyRefreshIntervalMilliseconds;
    this.logger ??= nullLogger;
  }
  private static isLegacyPublicKeyId(value: string): boolean { return /^[0-9a-fA-F]{16}$/.test(value); }
  private static toPositiveMilliseconds(value: number, name: string): number {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name}: Timeout must be greater than zero.`);
    if (value > 2147483647) throw new RangeError(`${name}: Timeout is too large.`);
    return Math.max(1, Math.trunc(value));
  }
}
