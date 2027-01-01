// Port of S7CommPlusSecurityMode.cs and S7CommPlusTlsBackend.cs. LGPL-3.0-or-later.
export enum S7CommPlusSessionRole { Hmi = 0, EngineeringSystem = 1 }
export enum S7CommPlusSecurityMode { Tls = 0, LegacyChallenge = 1, Auto = 2, Plaintext = 3 }
/** C# configuration identifiers; both select the single built-in node:tls backend. */
export enum S7CommPlusTlsBackend { OpenSsl = 0, BouncyCastle = 1 }
