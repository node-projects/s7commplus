// Generated from Internal protocol/legacy constants. LGPL-3.0-or-later.
export class S7CommPlusProtocolConstants {
  private constructor() {}
  static readonly frameMarker = 114;
  static readonly defaultIsoTpduSize = 1024;
  static readonly tpktHeaderLength = 4;
  static readonly cotpHeaderLength = 3;
  static readonly s7CommPlusHeaderLength = 4;
  static readonly s7CommPlusTrailerLength = 4;
  static readonly tlsRecordHeaderLength = 5;
  static readonly tlsAesGcmRecordOverhead = 17;
  static readonly maxCotpParameterLength = 255;
  static readonly requestWithResponseTransportFlags = 52;
  static readonly createObjectTransportFlags = 54;
  static readonly fireAndForgetTransportFlags = 116;
  static readonly valueArrayFlag = 16;
  static readonly valueAddressArrayFlag = 32;
  static readonly getVarSubstreamedRequestUnknown1 = 1;
  static readonly subscriptionRelationIdStart = 2147467265;
  static readonly defaultSubscriptionCreditLimit = 10;
  static readonly defaultSubscriptionCreditLimitStep = 5;
  static readonly subscriptionTicksUnlimited = 65535;
  static readonly subscriptionDefaultAttribute1055 = 1055;
  static readonly subscriptionListCreateFlag = 2147483648;
  static readonly subscriptionItemAddressHeaderFlag = 2147745792;
  static readonly alarmSubscriptionReferenceListHeader = 2147549184;
  static readonly alarmDomainAll = 65535;
  static readonly alarmSubscriptionTriggerAndTransmitMode = 3;
  static readonly alarmSubscriptionName = "S7pDriver_Alarming";
  static readonly systemLimitPlcSubscriptions = 0;
  static readonly systemLimitPlcAttributes = 1;
  static readonly systemLimitSubscriptionMemory = 2;
  static readonly systemLimitTagsPerReadRequest = 1000;
  static readonly systemLimitTagsPerWriteRequest = 1001;
}

export enum SubscriptionFunctionClass {
  Variables = 0,
  Tis = 1,
  Alarms = 2,
}

export enum SubscriptionRouteMode {
  Alarm = 2,
  Tis = 1,
  CyclicAndChangedValues = 20,
}

export class LegacyOmsConstants {
  private constructor() {}
  static readonly engineeringTsap = "SIMATIC-ROOT-ES";
  static readonly hmiTsap = "SIMATIC-ROOT-HMI";
  static readonly highSessionIdStart = 1879048192;
  static readonly challengeLength = 20;
  static readonly packetDigestLength = 32;
  static readonly packetDigestFieldLength = 33;
  static readonly serverSessionRole = 299;
  static readonly serverSessionChallenge = 303;
  static readonly sessionServerChallenge = 303;
  static readonly serverSessionResponse = 304;
  static readonly serverSessionRoles = 305;
  static readonly serverSessionClientVersion = 306;
  static readonly clientSessionPassword = 309;
  static readonly clientSessionLegitimated = 310;
  static readonly clientSessionCommunicationFormat = 311;
  static readonly lidSessionVersionStruct = 314;
  static readonly lidSessionVersionSystemOms = 315;
  static readonly lidSessionVersionProjectOms = 316;
  static readonly lidSessionVersionSystemPaom = 317;
  static readonly lidSessionVersionProjectPaom = 318;
  static readonly lidSessionVersionSystemPaomString = 319;
  static readonly lidSessionVersionProjectPaomString = 320;
  static readonly lidSessionVersionProjectFormat = 321;
  static readonly structSecurityKey = 1800;
  static readonly securityKeyVersion = 1801;
  static readonly securityKeySecurityLevel = 1802;
  static readonly securityKeyPublicKeyId = 1803;
  static readonly securityKeySymmetricKeyId = 1804;
  static readonly securityKeyEncryptedKey = 1805;
  static readonly encryptionData = 1811;
  static readonly structMac = 1820;
  static readonly macAlgorithm = 1821;
  static readonly macEncryptedKey = 1822;
  static readonly macData = 1823;
  static readonly securityKeyId = 1825;
  static readonly securityKeyIdValue = 1826;
  static readonly securityKeyIdFlags = 1827;
  static readonly securityKeyIdInternalFlags = 1828;
  static readonly serverSessionSessionKey = 1830;
  static readonly sessionKey = 1830;
  static readonly effectiveProtectionLevel = 1842;
  static readonly currentPlcSecurityLevel = 1842;
  static readonly activeProtectionLevel = 1843;
  static readonly expectedLegitimationLevel = 1844;
  static readonly collaborationToken = 1845;
  static readonly legitimate = 1846;
  static readonly legacySessionSecretResponse = 1846;
  static readonly legacyAuthenticationCompatibilityFlag = 1902;
}

export enum LegacyOmsSecurityType {
  None = 0,
  Csi = 2,
  Tls = 4,
}

export enum LegacyServerSessionRole {
  EngineeringSystem = 1,
  Hmi = 2,
}

export enum LegacyOmsPublicKeyType {
  CpuPublicKey = 2,
  FamilyPublicKey = 4,
  CommPublicKey = 16,
}

export enum LegacyOmsPublicKeyFamily {
  Cpu1500 = 0,
  Cpu1200 = 256,
  WinAc = 512,
  VPlc = 768,
  OpenSsl = 32768,
  Pms = 33280,
  NoSecurity = 65280,
}

