// Generated from Net/S7Consts.cs and S7Client.ErrorText. LGPL-3.0-or-later.
export const S7Consts = {
  "errTCPSocketCreation": 1,
  "errTCPConnectionTimeout": 2,
  "errTCPConnectionFailed": 3,
  "errTCPReceiveTimeout": 4,
  "errTCPDataReceive": 5,
  "errTCPSendTimeout": 6,
  "errTCPDataSend": 7,
  "errTCPConnectionReset": 8,
  "errTCPNotConnected": 9,
  "errTCPUnreachableHost": 10065,
  "errIsoConnect": 65536,
  "errIsoInvalidPDU": 196608,
  "errIsoInvalidPDU1": 196609,
  "errIsoInvalidPDU2": 196610,
  "errIsoInvalidPDU3": 196611,
  "errIsoInvalidPDU4": 196612,
  "errIsoInvalidPDU5": 196613,
  "errIsoInvalidPDU6": 196614,
  "errIsoInvalidPDU7": 196615,
  "errIsoInvalidPDU8": 196616,
  "errIsoInvalidPDU9": 196617,
  "errIsoInvalidPDU10": 196624,
  "errIsoInvalidPDU11": 196625,
  "errIsoInvalidPDU12": 196626,
  "errIsoInvalidDataSize": 262144,
  "errCliNegotiatingPDU": 1048576,
  "errCliInvalidParams": 2097152,
  "errCliJobPending": 3145728,
  "errCliTooManyItems": 4194304,
  "errCliInvalidWordLen": 5242880,
  "errCliPartialDataWritten": 6291456,
  "errCliSizeOverPDU": 7340032,
  "errCliInvalidPlcAnswer": 8388608,
  "errCliAddressOutOfRange": 9437184,
  "errCliInvalidTransportSize": 10485760,
  "errCliWriteDataSizeMismatch": 11534336,
  "errCliItemNotAvailable": 12582912,
  "errCliInvalidValue": 13631488,
  "errCliCannotStartPLC": 14680064,
  "errCliAlreadyRun": 15728640,
  "errCliCannotStopPLC": 16777216,
  "errCliCannotCopyRamToRom": 17825792,
  "errCliCannotCompress": 18874368,
  "errCliAlreadyStop": 19922944,
  "errCliFunNotAvailable": 20971520,
  "errCliUploadSequenceFailed": 22020096,
  "errCliInvalidDataSizeRecvd": 23068672,
  "errCliInvalidBlockType": 24117248,
  "errCliInvalidBlockNumber": 25165824,
  "errCliInvalidBlockSize": 26214400,
  "errCliNeedPassword": 30408704,
  "errCliInvalidPassword": 31457280,
  "errCliAccessDenied": 31522816,
  "errCliNoPasswordToSetOrClear": 32505856,
  "errCliJobTimeout": 33554432,
  "errCliPartialDataRead": 34603008,
  "errCliBufferTooSmall": 35651584,
  "errCliFunctionRefused": 36700160,
  "errCliDestroying": 37748736,
  "errCliInvalidParamNumber": 38797312,
  "errCliCannotChangeParam": 39845888,
  "errCliFunctionNotImplemented": 40894464,
  "errCliFirmwareNotSupported": 41943040,
  "errCliDeviceNotSupported": 42991616,
  "errOpenSSL": 51380224,
  "errInitSslResponse": 51380225,
  "errS7CommPlusLegacyAuthentication": 51380226,
  "errS7CommPlusDigestMismatch": 51380227,
  "errS7CommPlusLegacyRequestTooLarge": 51380228,
  "errS7CommPlusMetadataUnavailable": 51380229,
  "errTlsServerCertificateRejected": 51380230,
  "p_u16_LocalPort": 1,
  "p_u16_RemotePort": 2,
  "p_i32_PingTimeout": 3,
  "p_i32_SendTimeout": 4,
  "p_i32_RecvTimeout": 5,
  "p_i32_WorkInterval": 6,
  "p_u16_SrcRef": 7,
  "p_u16_DstRef": 8,
  "p_u16_SrcTSap": 9,
  "p_i32_PDURequest": 10,
  "p_i32_MaxClients": 11,
  "p_i32_BSendTimeout": 12,
  "p_i32_BRecvTimeout": 13,
  "p_u32_RecoveryTime": 14,
  "p_u32_KeepAliveTime": 15
} as const;

export function errorText(error: number): string {
  switch (error) {
    case 0: return "OK";
    case S7Consts.errTCPSocketCreation: return "SYS : Error creating the Socket";
    case S7Consts.errTCPConnectionTimeout: return "TCP : Connection Timeout";
    case S7Consts.errTCPConnectionFailed: return "TCP : Connection Error";
    case S7Consts.errTCPReceiveTimeout: return "TCP : Data receive Timeout";
    case S7Consts.errTCPDataReceive: return "TCP : Error receiving Data";
    case S7Consts.errTCPSendTimeout: return "TCP : Data send Timeout";
    case S7Consts.errTCPDataSend: return "TCP : Error sending Data";
    case S7Consts.errTCPConnectionReset: return "TCP : Connection reset by the Peer";
    case S7Consts.errTCPNotConnected: return "CLI : Client not connected";
    case S7Consts.errTCPUnreachableHost: return "TCP : Unreachable host";
    case S7Consts.errIsoConnect: return "ISO : Connection Error";
    case S7Consts.errIsoInvalidPDU: return "ISO : Invalid PDU received";
    case S7Consts.errIsoInvalidDataSize: return "ISO : Invalid Buffer passed to Send/Receive";
    case S7Consts.errCliNegotiatingPDU: return "CLI : Error in PDU negotiation";
    case S7Consts.errCliInvalidParams: return "CLI : invalid param(s) supplied";
    case S7Consts.errCliJobPending: return "CLI : Job pending";
    case S7Consts.errCliTooManyItems: return "CLI : too may items (>20) in multi read/write";
    case S7Consts.errCliInvalidWordLen: return "CLI : invalid WordLength";
    case S7Consts.errCliPartialDataWritten: return "CLI : Partial data written";
    case S7Consts.errCliSizeOverPDU: return "CPU : total data exceeds the PDU size";
    case S7Consts.errCliInvalidPlcAnswer: return "CLI : invalid CPU answer";
    case S7Consts.errCliAddressOutOfRange: return "CPU : Address out of range";
    case S7Consts.errCliInvalidTransportSize: return "CPU : Invalid Transport size";
    case S7Consts.errCliWriteDataSizeMismatch: return "CPU : Data size mismatch";
    case S7Consts.errCliItemNotAvailable: return "CPU : Item not available";
    case S7Consts.errCliInvalidValue: return "CPU : Invalid value supplied";
    case S7Consts.errCliCannotStartPLC: return "CPU : Cannot start PLC";
    case S7Consts.errCliAlreadyRun: return "CPU : PLC already RUN";
    case S7Consts.errCliCannotStopPLC: return "CPU : Cannot stop PLC";
    case S7Consts.errCliCannotCopyRamToRom: return "CPU : Cannot copy RAM to ROM";
    case S7Consts.errCliCannotCompress: return "CPU : Cannot compress";
    case S7Consts.errCliAlreadyStop: return "CPU : PLC already STOP";
    case S7Consts.errCliFunNotAvailable: return "CPU : Function not available";
    case S7Consts.errCliUploadSequenceFailed: return "CPU : Upload sequence failed";
    case S7Consts.errCliInvalidDataSizeRecvd: return "CLI : Invalid data size received";
    case S7Consts.errCliInvalidBlockType: return "CLI : Invalid block type";
    case S7Consts.errCliInvalidBlockNumber: return "CLI : Invalid block number";
    case S7Consts.errCliInvalidBlockSize: return "CLI : Invalid block size";
    case S7Consts.errCliNeedPassword: return "CPU : Function not authorized for current protection level";
    case S7Consts.errCliInvalidPassword: return "CPU : Invalid password";
    case S7Consts.errCliAccessDenied: return "CPU : Access denied";
    case S7Consts.errS7CommPlusMetadataUnavailable: return "S7COMMP : Requested metadata was not returned by the CPU. Check CPU access protection, configured username/password and permissions, and availability of the metadata in the downloaded project";
    case S7Consts.errCliNoPasswordToSetOrClear: return "CPU : No password to set or clear";
    case S7Consts.errCliJobTimeout: return "CLI : Job Timeout";
    case S7Consts.errCliFunctionRefused: return "CLI : function refused by CPU (Unknown error)";
    case S7Consts.errCliPartialDataRead: return "CLI : Partial data read";
    case S7Consts.errCliBufferTooSmall: return "CLI : The buffer supplied is too small to accomplish the operation";
    case S7Consts.errCliDestroying: return "CLI : Cannot perform (destroying)";
    case S7Consts.errCliInvalidParamNumber: return "CLI : Invalid Param Number";
    case S7Consts.errCliCannotChangeParam: return "CLI : Cannot change this param now";
    case S7Consts.errCliFunctionNotImplemented: return "CLI : Function not implemented";
    case S7Consts.errCliFirmwareNotSupported: return "CLI : Firmware not supported";
    case S7Consts.errCliDeviceNotSupported: return "CLI : Device type not supported";
    case S7Consts.errTlsServerCertificateRejected: return "TLS : Server certificate rejected";
    case S7Consts.errOpenSSL: return "OPENSSL : OpenSSL error";
    case S7Consts.errInitSslResponse: return "S7COMMP : Init SSL response error";
    case S7Consts.errS7CommPlusLegacyAuthentication: return "S7COMMP : Legacy challenge authentication failed";
    case S7Consts.errS7CommPlusDigestMismatch: return "S7COMMP : Legacy packet digest mismatch";
    case S7Consts.errS7CommPlusLegacyRequestTooLarge: return "S7COMMP : Legacy request exceeds single-frame limit";
    default: return 'CLI : Unknown error (0x' + (error >>> 0).toString(16) + ')';
  }
}
