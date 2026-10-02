// Generated from Core/SiemensOmsEnums.cs and Core/Ids.cs. LGPL-3.0-or-later.
export enum SiemensOmsAsRole {
  NoRole = 0,
  Hmi = 1,
  TisModifying = 2,
  TisMonitoring = 3,
  EngineeringSystem = 4
}
export enum SiemensOmsProtocolType {
  NoProtocol = 0,
  ClassicSps7 = 1,
  S7PlusTransport = 2
}
export enum SiemensOmsProtectionLevel {
  NotConfigured = 0,
  NoProtection = 1,
  WriteProtection = 2,
  ReadWriteProtection = 3,
  CompleteProtection = 4,
  FailsafeProtection = 5
}
export enum SiemensOmsAlarmMessageType {
  Invalid = 0,
  Alarm = 1,
  Notify = 2,
  InfoReport = 3,
  EventAcknowledgement = 4
}
export enum SiemensOmsAlarmJobState {
  Waiting = 0,
  Processing = 1,
  Distributing = 2
}
export enum SiemensOmsAlarmEnableDisableResult {
  Ok = 0,
  InvalidRid = 32769,
  InvalidAlid = 32770
}
export enum AlarmMessageType {
  Invalid = 0,
  Alarm = 1,
  Notify = 2,
  InfoReport = 3,
  EventAck = 4
}
export enum AlarmEnableDisableResult {
  Ok = 0,
  InvalidRid = 32769,
  InvalidAlid = 32770
}
export class SiemensOmsEnumNames {
  static alarmMessageTypeName(value: number): string {
    return SiemensOmsAlarmMessageType[value] ?? `Unknown(${value})`;
  }
}
