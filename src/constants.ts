// Generated from the C# source by npm run generate. Do not edit.
export const Datatype = {
  "Null": 0,
  "Bool": 1,
  "USInt": 2,
  "UInt": 3,
  "UDInt": 4,
  "ULInt": 5,
  "SInt": 6,
  "Int": 7,
  "DInt": 8,
  "LInt": 9,
  "Byte": 10,
  "Word": 11,
  "DWord": 12,
  "LWord": 13,
  "Real": 14,
  "LReal": 15,
  "Timestamp": 16,
  "Timespan": 17,
  "RID": 18,
  "AID": 19,
  "Blob": 20,
  "WString": 21,
  "Variant": 22,
  "Struct": 23,
  "S7String": 25
} as const;
export const Functioncode = {
  "Error": 1201,
  "Explore": 1211,
  "CreateObject": 1226,
  "DeleteObject": 1236,
  "SetVariable": 1266,
  "GetVariable": 1276,
  "AddLink": 1286,
  "RemoveLink": 1306,
  "GetLink": 1316,
  "SetMultiVariables": 1346,
  "GetMultiVariables": 1356,
  "BeginSequence": 1366,
  "EndSequence": 1376,
  "Invoke": 1387,
  "SetVarSubStreamed": 1404,
  "GetVarSubStreamed": 1414,
  "GetVariablesAddress": 1424,
  "Abort": 1434,
  "Error2": 1449,
  "InitSsl": 1459
} as const;
export const Ids = {
  "None": 0,
  "NativeObjects_theASRoot_Rid": 1,
  "NativeObjects_theHardwareConfiguration_Rid": 2,
  "NativeObjects_thePLCProgram_Rid": 3,
  "PlcProgram": 3,
  "NativeObjects_theTisSubsystem_Rid": 7,
  "NativeObjects_theAlarmSubsystem_Rid": 8,
  "AlarmSubSystem": 8,
  "NativeObjects_theCPU_Rid": 48,
  "NativeObjects_theCPUProxy_Rid": 49,
  "NativeObjects_theCPUCommon_Rid": 50,
  "NativeObjects_theCPUexecUnit_Rid": 52,
  "NativeObjects_theTextContainer_Rid": 114,
  "NativeObjects_theMeasurementContainer_Rid": 116,
  "NativeObjects_theIArea_Rid": 80,
  "NativeObjects_theQArea_Rid": 81,
  "NativeObjects_theMArea_Rid": 82,
  "NativeObjects_theS7Counters_Rid": 83,
  "NativeObjects_theS7Timers_Rid": 84,
  "NativeObjects_thePKIContainer_Rid": 115,
  "NativeObjects_theAdaptedPKIStore_Rid": 145,
  "ObjectRoot": 201,
  "GetNewRIDOnServer": 211,
  "ObjectVariableTypeParentObject": 229,
  "ObjectVariableTypeName": 233,
  "ClassSubscriptions": 255,
  "ClassServerSessionContainer": 284,
  "ObjectServerSessionContainer": 285,
  "ClassServerSession": 287,
  "ObjectNullServerSession": 288,
  "ServerSessionClientConnectionId": 289,
  "ServerSessionUser": 296,
  "ServerSessionApplication": 297,
  "ServerSessionHost": 298,
  "ServerSessionRole": 299,
  "ServerSessionClientRID": 300,
  "ServerSessionComment": 301,
  "ServerSessionRequest": 303,
  "ServerSessionChallenge": 303,
  "SessionServerChallenge": 303,
  "ServerSessionResponse": 304,
  "ServerSessionRoles": 305,
  "ServerSessionVersion": 306,
  "ServerSessionProgressOms": 307,
  "ServerSessionProgressBl": 308,
  "ClientSessionLegitimated": 310,
  "LID_SessionVersionStruct": 314,
  "LID_SessionVersionSystemOMS": 315,
  "LID_SessionVersionProjectOMS": 316,
  "LID_SessionVersionSystemPAOM": 317,
  "LID_SessionVersionProjectPAOM": 318,
  "LID_SessionVersionSystemPAOMString": 319,
  "LID_SessionVersionProjectPAOMString": 320,
  "LID_SessionVersionProjectFormat": 321,
  "ClassTypeInfo": 511,
  "ClassOMSTypeInfoContainer": 534,
  "ObjectOMSTypeInfoContainer": 537,
  "TextLibraryClassRID": 606,
  "TextLibraryOffsetArea": 608,
  "TextLibraryStringArea": 609,
  "TextContainer_Class_Rid": 4672,
  "MeasurementContainer_Class_Rid": 4718,
  "TextContainer_LCIDs_Aid": 2717,
  "ClassSubscription": 1001,
  "SubscriptionMissedSendings": 1002,
  "SubscriptionSubsystemError": 1003,
  "SubscriptionReferenceTriggerAndTransmitMode": 1005,
  "SubscriptionReferenceMode": 1005,
  "SystemLimits": 1037,
  "SubscriptionRouteMode": 1040,
  "SubscriptionActive": 1041,
  "Legitimate": 1846,
  "LegacySessionSecretResponse": 1846,
  "StructSecurityKey": 1800,
  "SecurityKeyVersion": 1801,
  "SecurityKeySecurityLevel": 1802,
  "SecurityKeyPublicKeyID": 1803,
  "SecurityKeyPublicKeyId": 1803,
  "SecurityKeySymmetricKeyID": 1804,
  "SecurityKeySymmetricKeyId": 1804,
  "SecurityKeyEncryptedKey": 1805,
  "EncryptionData": 1811,
  "StructMAC": 1820,
  "MACAlgorithm": 1821,
  "MACEncryptedKey": 1822,
  "MACData": 1823,
  "SecurityKeyID": 1825,
  "SecurityKeyId": 1825,
  "SecurityKeyIdValue": 1826,
  "SecurityKeyIdFlags": 1827,
  "SecurityKeyIdInternalFlags": 1828,
  "ServerSessionSessionKey": 1830,
  "SessionKey": 1830,
  "LegacyAuthenticationCompatibilityFlag": 1902,
  "SubscriptionReferenceList": 1048,
  "SubscriptionCycleTime": 1049,
  "SubscriptionDelayTime": 1050,
  "SubscriptionDisabled": 1051,
  "SubscriptionCount": 1052,
  "SubscriptionCreditLimit": 1053,
  "SubscriptionTicks": 1054,
  "FreeItems": 1081,
  "SubscriptionFunctionClassId": 1082,
  "Filter": 1246,
  "FilterOperation": 1247,
  "AddressCount": 1249,
  "Address": 1250,
  "FilterValue": 1251,
  "ObjectQualifier": 1256,
  "ParentRID": 1257,
  "CompositionAID": 1258,
  "KeyQualifier": 1259,
  "TI_TComSize": 1502,
  "EffectiveProtectionLevel": 1842,
  "CurrentPlcSecurityLevel": 1842,
  "ActiveProtectionLevel": 1843,
  "ExpectedLegitimationLevel": 1844,
  "CollaborationToken": 1845,
  "CPUexecUnit_operatingStateReq": 2167,
  "CPUexecUnit_ConfiguredMaxScanCycle": 2171,
  "CPUexecUnit_ConfiguredMinScanCycle": 2172,
  "CPUexecUnit_LongestScanCycle": 2173,
  "CPUexecUnit_ShortestScanCycle": 2174,
  "CPUexecUnit_CurrentScanCycle": 2175,
  "HWObject_DIS": 2237,
  "CPUCommon_WorkMemoryTotal": 2343,
  "CPUCommon_WorkMemoryUsed": 2344,
  "CPUCommon_RetainMemoryTotal": 2416,
  "CPUCommon_RetainMemoryUsed": 2417,
  "CPUCommon_LoadMemoryTotal": 2418,
  "CPUCommon_LoadMemoryUsed": 2419,
  "AS_DIS_OperatingState": 3486,
  "CPUCommon_OperatingState": 3451,
  "CPUCommon_StateSwitch": 3701,
  "CPUCommon_WorkMemoryCodeTotal": 4554,
  "CPUCommon_WorkMemoryDataTotal": 4555,
  "CPUCommon_WorkMemoryCodeUsed": 4556,
  "CPUCommon_WorkMemoryDataUsed": 4557,
  "CPUCommon_StateSwitch2": 4570,
  "ASRoot_ItsFolders": 2468,
  "PLCProgram_Class_Rid": 2520,
  "Block_BlockNumber": 2521,
  "Block_AutoNumbering": 2522,
  "Block_BlockLanguage": 2523,
  "Block_KnowhowProtected": 2524,
  "Block_Unlinked": 2527,
  "Block_LowLatency": 2528,
  "Block_RuntimeModified": 2529,
  "Block_Dirty": 2531,
  "Block_CRC": 2532,
  "Block_Binding": 3151,
  "Block_OptimizeInfo": 2537,
  "Block_TOblockSetNumber": 3619,
  "Block_TypeInfo": 4578,
  "Block_FunctionalSignature": 7589,
  "Block_AdditionalMAC": 7831,
  "Block_FailsafeBlockInfo": 7843,
  "Block_FailsafeIFRHash": 7955,
  "ASObjectES_IdentES": 2449,
  "Block_BodyDescription": 2533,
  "DataInterface_InterfaceDescription": 2544,
  "DataInterface_LineComments": 2546,
  "DB_ValueInitial": 2548,
  "DB_ValueActual": 2550,
  "DB_InitialChanged": 2551,
  "DB_Class_Rid": 2574,
  "TechnologyObjectDB_Class_Rid": 4600,
  "FB_Class_Rid": 2578,
  "FC_Class_Rid": 2579,
  "FunctionalObject_Code": 2580,
  "FunctionalObject_ParameterModified": 2581,
  "FunctionalObject_extRefData": 2582,
  "FunctionalObject_intRefData": 2583,
  "FunctionalObject_NetworkComments": 2584,
  "FunctionalObject_NetworkTitles": 2585,
  "FunctionalObject_CalleeList": 2586,
  "FunctionalObject_InterfaceSignature": 2587,
  "FunctionalObject_DisplayInfo": 2588,
  "FunctionalObject_DebugInfo": 2589,
  "FunctionalObject_LocalErrorhandling": 2590,
  "FunctionalObject_LongConstants": 2591,
  "FunctionalObject_Class_Rid": 2592,
  "OB_StartInfoType": 2607,
  "OB_Class_Rid": 2610,
  "AlarmSubscriptionRef_AlarmDomain": 2659,
  "AlarmSubSystem_AlarmDomain": 2659,
  "AlarmSubscriptionRef_itsAlarmSubsystem": 2660,
  "AlarmSubsystem_itsAlarmSubscriptionRef": 2661,
  "AlarmSubscriptionRef_Class_Rid": 2662,
  "AlarmSubScrClass_Identifier": 2662,
  "AlarmSubsystem_SmallDAICount": 2663,
  "AlarmSubsystem_BigDAISize": 2664,
  "AlarmSubsystem_itsDAI": 2665,
  "DAI_itsAlarmSubsystem": 2666,
  "AlarmSubsystem_itsUpdateRelevantDAI": 2667,
  "AlarmSubSystem_Update_DAI": 2667,
  "DAI_itsUpdateRelevantView": 2668,
  "AlarmSubsystem_Class_Rid": 2669,
  "DAI_CPUAlarmID": 2670,
  "DynamicAlarmInstance_DAI_AlarmId": 2670,
  "DAI_AllStatesInfo": 2671,
  "DynamicAlarmInstance_DAI_AllStateInformation": 2671,
  "DAI_AlarmDomain": 2672,
  "DynamicAlarmInstance_DAI_AlarmDomain": 2672,
  "DAI_Coming": 2673,
  "DynamicAlarmInstance_DAI_Coming": 2673,
  "DAI_Going": 2677,
  "DynamicAlarmInstance_DAI_Going": 2677,
  "DAI_Class_Rid": 2681,
  "DynamicAlarmInstance_DAI_ClassId": 2681,
  "AbstractTisJob_TisJobEnabledConf": 2687,
  "AbstractTisJob_TisJobEnabledActual": 2688,
  "AbstractTisJob_ContinuingJob": 2689,
  "AbstractTisJob_CreationTimestamp": 2690,
  "AbstractTisJob_ModifyingJob": 2691,
  "AbstractTisJob_NotificationCredit": 2692,
  "AbstractTisJob_Request": 2693,
  "AbstractTisJob_Trigger": 2694,
  "AbstractTisJob_Result": 2695,
  "AbstractTisJob_itsAssumingSubscriptionRef": 2696,
  "TisSubscriptionRef_itsAssumingJob": 2697,
  "AbstractTisJob_itsTisSubsystem": 2698,
  "AbstractTisJob_Class_Rid": 2700,
  "TisWatchJob_Class_Rid": 2709,
  "TisContinuingJob_Class_Rid": 2708,
  "TisSubscriptionRef_IncrementNotificationCredit": 2711,
  "TisSubscriptionRef_Class_Rid": 2712,
  "DAI_AlarmTexts_Rid": 2715,
  "DynamicAlarmInstance_DAI_Alarmtext": 2715,
  "STAI_itsSDiagCont": 3095,
  "STAI_Class_Rid": 3096,
  "STAI_itsDB": 3110,
  "STAI_AlarmDomain": 3402,
  "STAI_AlarmEnabled": 3403,
  "STAI_ALID": 3404,
  "AS_CGS_Class_Rid": 3473,
  "AS_CGS_AllStatesInfo": 3474,
  "AS_CGS_Timestamp": 3475,
  "AS_CGS_AssociatedValues": 3476,
  "AbstractTisJob_ModifyingJobChangeCounterCopy": 3626,
  "AlarmSubsystem_itsEnDisJob": 3644,
  "AlarmSubsystem_itsAckJob": 3645,
  "AS_CGS_AckTimestamp": 3646,
  "ControllerArea_ValueInitial": 3735,
  "ControllerArea_ValueActual": 3736,
  "ControllerArea_RuntimeModified": 3737,
  "UDT_Class_Rid": 3932,
  "DAI_MessageType": 4079,
  "DynamicAlarmInstance_DAI_Messagetype": 4079,
  "AlarmSubsystem_itsDisabledSTAI": 4123,
  "ConstantsGlobal_Symbolics": 4275,
  "ASObjectES_Comment": 4288,
  "AlarmSubsystem_itsUpdateRequestToAllJob": 4569,
  "AbstractTisJob_LargeBufferMemorySize": 7647,
  "TisTraceJob_ClientData": 7648,
  "TisTraceJob_Class_Rid": 8138,
  "TisTraceJob_Interpretation": 8140,
  "TisTraceJob_LargeBuffer": 8142,
  "TisMeasurement_Class_Rid": 8143,
  "TisMeasurementContainer_itsMeasurement": 8144,
  "TisMeasurement_ActivationTime": 8145,
  "TisMeasurement_Host": 8146,
  "TisMeasurement_Interpretation": 8147,
  "TisMeasurement_LargeBuffer": 8148,
  "TisMeasurement_LargeBufferMemorySize": 8149,
  "TisMeasurement_SequenceNumber": 8150,
  "TisMeasurement_Request": 8151,
  "TisMeasurement_Result": 8152,
  "TisMeasurement_SavingTime": 8153,
  "TisMeasurement_Trigger": 8154,
  "TisMeasurement_TriggerAndAddresses": 8155,
  "TisMeasurement_User": 8156,
  "AlarmSubscriptionRef_AlarmDomain2": 7731,
  "AlarmSubscr_AlarmDomain2": 7731,
  "DAI_HmiInfo": 7813,
  "DynamicAlarmInstance_DAI_HMIInformation": 7813,
  "STAI_MessageType": 7770,
  "STAI_HmiInfo": 7771,
  "STAI_InitFbState": 7772,
  "Block_AlarmDescription": 7853,
  "MultipleSTAI_Class_Rid": 7854,
  "MultipleSTAI_itsSDiagCont": 7855,
  "MultipleSTAI_itsDB": 7856,
  "MultipleSTAI_STAIs": 7859,
  "MultipleSTAI_STAIsSyntaxID": 7904,
  "DAI_SequenceCounter": 7917,
  "DynamicAlarmInstance_DAI_SequenceCounter": 7917,
  "AlarmSubscriptionRef_SendAlarmTexts_Rid": 8173,
  "AlarmSubscr_SendAlarmTextIdentifier": 8173,
  "AlarmSubscriptionRef_Reserved_Rid": 8181,
  "AlarmSubscriptionRef_AlarmTextLanguages_Rid": 8181,
  "AlarmSubscr_AlarmTextLangIdentifier": 8181,
  "AlarmSubsystem_Reserved": 8182,
  "ReturnValue": 40305,
  "LID_LegitimationPayloadStruct": 40400,
  "LID_LegitimationPayloadType": 40401,
  "LID_LegitimationPayloadUsername": 40402,
  "LID_LegitimationPayloadPassword": 40403,
  "ReleaseMngmtRoot_Rid": 2303328256,
  "Constants": 2316369920,
  "TI_BOOL": 33554433,
  "TI_BYTE": 33554434,
  "TI_CHAR": 33554435,
  "TI_WORD": 33554436,
  "TI_INT": 33554437,
  "TI_DWORD": 33554438,
  "TI_DINT": 33554439,
  "TI_REAL": 33554440,
  "TI_STRING": 33554451,
  "TI_LREAL": 33554480,
  "TI_USINT": 33554484,
  "TI_UINT": 33554485,
  "TI_UDINT": 33554486,
  "TI_SINT": 33554487,
  "TI_WCHAR": 33554493,
  "TI_WSTRING": 33554494,
  "TI_STRING_START": 34209792,
  "TI_STRING_END": 34275327,
  "TI_WSTRING_START": 34275328,
  "TI_WSTRING_END": 34340863
} as const;
export const ElementID = {
  "StartOfObject": 161,
  "TerminatingObject": 162,
  "Attribute": 163,
  "Relation": 164,
  "StartOfTagDescription": 167,
  "TerminatingTagDescription": 168,
  "VartypeList": 171,
  "VarnameList": 172
} as const;
export const Opcode = {
  "Request": 49,
  "Response": 50,
  "Notification": 51,
  "Response2": 2
} as const;
export const ProtocolVersion = {
  "V1": 1,
  "V2": 2,
  "V3": 3,
  "SystemEvent": 254
} as const;
export const Softdatatype = {
  "S7COMMP_SOFTDATATYPE_VOID": 0,
  "S7COMMP_SOFTDATATYPE_BOOL": 1,
  "S7COMMP_SOFTDATATYPE_BYTE": 2,
  "S7COMMP_SOFTDATATYPE_CHAR": 3,
  "S7COMMP_SOFTDATATYPE_WORD": 4,
  "S7COMMP_SOFTDATATYPE_INT": 5,
  "S7COMMP_SOFTDATATYPE_DWORD": 6,
  "S7COMMP_SOFTDATATYPE_DINT": 7,
  "S7COMMP_SOFTDATATYPE_REAL": 8,
  "S7COMMP_SOFTDATATYPE_DATE": 9,
  "S7COMMP_SOFTDATATYPE_TIMEOFDAY": 10,
  "S7COMMP_SOFTDATATYPE_TIME": 11,
  "S7COMMP_SOFTDATATYPE_S5TIME": 12,
  "S7COMMP_SOFTDATATYPE_S5COUNT": 13,
  "S7COMMP_SOFTDATATYPE_DATEANDTIME": 14,
  "S7COMMP_SOFTDATATYPE_INTERNETTIME": 15,
  "S7COMMP_SOFTDATATYPE_ARRAY": 16,
  "S7COMMP_SOFTDATATYPE_STRUCT": 17,
  "S7COMMP_SOFTDATATYPE_ENDSTRUCT": 18,
  "S7COMMP_SOFTDATATYPE_STRING": 19,
  "S7COMMP_SOFTDATATYPE_POINTER": 20,
  "S7COMMP_SOFTDATATYPE_MULTIFB": 21,
  "S7COMMP_SOFTDATATYPE_ANY": 22,
  "S7COMMP_SOFTDATATYPE_BLOCKFB": 23,
  "S7COMMP_SOFTDATATYPE_BLOCKFC": 24,
  "S7COMMP_SOFTDATATYPE_BLOCKDB": 25,
  "S7COMMP_SOFTDATATYPE_BLOCKSDB": 26,
  "S7COMMP_SOFTDATATYPE_MULTISFB": 27,
  "S7COMMP_SOFTDATATYPE_COUNTER": 28,
  "S7COMMP_SOFTDATATYPE_TIMER": 29,
  "S7COMMP_SOFTDATATYPE_IECCOUNTER": 30,
  "S7COMMP_SOFTDATATYPE_IECTIMER": 31,
  "S7COMMP_SOFTDATATYPE_BLOCKSFB": 32,
  "S7COMMP_SOFTDATATYPE_BLOCKSFC": 33,
  "S7COMMP_SOFTDATATYPE_BLOCKCB": 34,
  "S7COMMP_SOFTDATATYPE_BLOCKSCB": 35,
  "S7COMMP_SOFTDATATYPE_BLOCKOB": 36,
  "S7COMMP_SOFTDATATYPE_BLOCKUDT": 37,
  "S7COMMP_SOFTDATATYPE_OFFSET": 38,
  "S7COMMP_SOFTDATATYPE_BLOCKSDT": 39,
  "S7COMMP_SOFTDATATYPE_BBOOL": 40,
  "S7COMMP_SOFTDATATYPE_BLOCKEXT": 41,
  "S7COMMP_SOFTDATATYPE_LREAL": 48,
  "S7COMMP_SOFTDATATYPE_ULINT": 49,
  "S7COMMP_SOFTDATATYPE_LINT": 50,
  "S7COMMP_SOFTDATATYPE_LWORD": 51,
  "S7COMMP_SOFTDATATYPE_USINT": 52,
  "S7COMMP_SOFTDATATYPE_UINT": 53,
  "S7COMMP_SOFTDATATYPE_UDINT": 54,
  "S7COMMP_SOFTDATATYPE_SINT": 55,
  "S7COMMP_SOFTDATATYPE_BCD8": 56,
  "S7COMMP_SOFTDATATYPE_BCD16": 57,
  "S7COMMP_SOFTDATATYPE_BCD32": 58,
  "S7COMMP_SOFTDATATYPE_BCD64": 59,
  "S7COMMP_SOFTDATATYPE_AREF": 60,
  "S7COMMP_SOFTDATATYPE_WCHAR": 61,
  "S7COMMP_SOFTDATATYPE_WSTRING": 62,
  "S7COMMP_SOFTDATATYPE_VARIANT": 63,
  "S7COMMP_SOFTDATATYPE_LTIME": 64,
  "S7COMMP_SOFTDATATYPE_LTOD": 65,
  "S7COMMP_SOFTDATATYPE_LDT": 66,
  "S7COMMP_SOFTDATATYPE_DTL": 67,
  "S7COMMP_SOFTDATATYPE_IECLTIMER": 68,
  "S7COMMP_SOFTDATATYPE_IECSCOUNTER": 69,
  "S7COMMP_SOFTDATATYPE_IECDCOUNTER": 70,
  "S7COMMP_SOFTDATATYPE_IECLCOUNTER": 71,
  "S7COMMP_SOFTDATATYPE_IECUCOUNTER": 72,
  "S7COMMP_SOFTDATATYPE_IECUSCOUNTER": 73,
  "S7COMMP_SOFTDATATYPE_IECUDCOUNTER": 74,
  "S7COMMP_SOFTDATATYPE_IECULCOUNTER": 75,
  "S7COMMP_SOFTDATATYPE_REMOTE": 96,
  "S7COMMP_SOFTDATATYPE_ERRORSTRUCT": 97,
  "S7COMMP_SOFTDATATYPE_NREF": 98,
  "S7COMMP_SOFTDATATYPE_VREF": 99,
  "S7COMMP_SOFTDATATYPE_FBTREF": 100,
  "S7COMMP_SOFTDATATYPE_CREF": 101,
  "S7COMMP_SOFTDATATYPE_VAREF": 102,
  "S7COMMP_SOFTDATATYPE_AOMIDENT": 128,
  "S7COMMP_SOFTDATATYPE_EVENTANY": 129,
  "S7COMMP_SOFTDATATYPE_EVENTATT": 130,
  "S7COMMP_SOFTDATATYPE_FOLDER": 131,
  "S7COMMP_SOFTDATATYPE_AOMAID": 132,
  "S7COMMP_SOFTDATATYPE_AOMLINK": 133,
  "S7COMMP_SOFTDATATYPE_EVENTHWINT": 134,
  "S7COMMP_SOFTDATATYPE_HWANY": 144,
  "S7COMMP_SOFTDATATYPE_HWIOSYSTEM": 145,
  "S7COMMP_SOFTDATATYPE_HWDPMASTER": 146,
  "S7COMMP_SOFTDATATYPE_HWDEVICE": 147,
  "S7COMMP_SOFTDATATYPE_HWDPSLAVE": 148,
  "S7COMMP_SOFTDATATYPE_HWIO": 149,
  "S7COMMP_SOFTDATATYPE_HWMODULE": 150,
  "S7COMMP_SOFTDATATYPE_HWSUBMODULE": 151,
  "S7COMMP_SOFTDATATYPE_HWHSC": 152,
  "S7COMMP_SOFTDATATYPE_HWPWM": 153,
  "S7COMMP_SOFTDATATYPE_HWPTO": 154,
  "S7COMMP_SOFTDATATYPE_HWINTERFACE": 155,
  "S7COMMP_SOFTDATATYPE_HWIEPORT": 156,
  "S7COMMP_SOFTDATATYPE_OBANY": 160,
  "S7COMMP_SOFTDATATYPE_OBDELAY": 161,
  "S7COMMP_SOFTDATATYPE_OBTOD": 162,
  "S7COMMP_SOFTDATATYPE_OBCYCLIC": 163,
  "S7COMMP_SOFTDATATYPE_OBATT": 164,
  "S7COMMP_SOFTDATATYPE_CONNANY": 168,
  "S7COMMP_SOFTDATATYPE_CONNPRG": 169,
  "S7COMMP_SOFTDATATYPE_CONNOUC": 170,
  "S7COMMP_SOFTDATATYPE_CONNRID": 171,
  "S7COMMP_SOFTDATATYPE_HWNR": 172,
  "S7COMMP_SOFTDATATYPE_PORT": 173,
  "S7COMMP_SOFTDATATYPE_RTM": 174,
  "S7COMMP_SOFTDATATYPE_PIP": 175,
  "S7COMMP_SOFTDATATYPE_CALARM": 176,
  "S7COMMP_SOFTDATATYPE_CALARMS": 177,
  "S7COMMP_SOFTDATATYPE_CALARM8": 178,
  "S7COMMP_SOFTDATATYPE_CALARM8P": 179,
  "S7COMMP_SOFTDATATYPE_CALARMT": 180,
  "S7COMMP_SOFTDATATYPE_CARSEND": 181,
  "S7COMMP_SOFTDATATYPE_CNOTIFY": 182,
  "S7COMMP_SOFTDATATYPE_CNOTIFY8P": 183,
  "S7COMMP_SOFTDATATYPE_OBPCYCLE": 192,
  "S7COMMP_SOFTDATATYPE_OBHWINT": 193,
  "S7COMMP_SOFTDATATYPE_OBCOMM": 194,
  "S7COMMP_SOFTDATATYPE_OBDIAG": 195,
  "S7COMMP_SOFTDATATYPE_OBTIMEERROR": 196,
  "S7COMMP_SOFTDATATYPE_OBSTARTUP": 197,
  "S7COMMP_SOFTDATATYPE_OPCUALOCTXTENCM": 200,
  "S7COMMP_SOFTDATATYPE_OPCUASTRACTLEN": 201,
  "S7COMMP_SOFTDATATYPE_DBANY": 208,
  "S7COMMP_SOFTDATATYPE_DBWWW": 209,
  "S7COMMP_SOFTDATATYPE_DBDYN": 210,
  "S7COMMP_SOFTDATATYPE_PARA": 253,
  "S7COMMP_SOFTDATATYPE_LABEL": 254,
  "S7COMMP_SOFTDATATYPE_UDEFINED": 255,
  "S7COMMP_SOFTDATATYPE_NOTCHOSEN": 256,
  hasAlignedArrayRows(softdatatype: number): boolean {
    return softdatatype === this.S7COMMP_SOFTDATATYPE_BOOL || softdatatype === this.S7COMMP_SOFTDATATYPE_BBOOL;
  },
  types: new Map<number, string>([
  [
    0,
    "Void"
  ],
  [
    1,
    "Bool"
  ],
  [
    2,
    "Byte"
  ],
  [
    3,
    "Char"
  ],
  [
    4,
    "Word"
  ],
  [
    5,
    "Int"
  ],
  [
    6,
    "DWord"
  ],
  [
    7,
    "DInt"
  ],
  [
    8,
    "Real"
  ],
  [
    9,
    "Date"
  ],
  [
    10,
    "Time_Of_Day"
  ],
  [
    11,
    "Time"
  ],
  [
    12,
    "S5Time"
  ],
  [
    13,
    "S5Count"
  ],
  [
    14,
    "Date_And_Time"
  ],
  [
    15,
    "Internet_Time"
  ],
  [
    16,
    "Array"
  ],
  [
    17,
    "Struct"
  ],
  [
    18,
    "Endstruct"
  ],
  [
    19,
    "String"
  ],
  [
    20,
    "Pointer"
  ],
  [
    21,
    "Multi_FB"
  ],
  [
    22,
    "Any"
  ],
  [
    23,
    "Block_FB"
  ],
  [
    24,
    "Block_FC"
  ],
  [
    25,
    "Block_DB"
  ],
  [
    26,
    "Block_SDB"
  ],
  [
    27,
    "Multi_SFB"
  ],
  [
    28,
    "Counter"
  ],
  [
    29,
    "Timer"
  ],
  [
    30,
    "IEC_COUNTER"
  ],
  [
    31,
    "IEC_TIMER"
  ],
  [
    32,
    "Block_SFB"
  ],
  [
    33,
    "Block_SFC"
  ],
  [
    34,
    "Block_CB"
  ],
  [
    35,
    "Block_SCB"
  ],
  [
    36,
    "Block_OB"
  ],
  [
    37,
    "Block_UDT"
  ],
  [
    38,
    "Offset"
  ],
  [
    39,
    "Block_SDT"
  ],
  [
    40,
    "BBOOL"
  ],
  [
    41,
    "BLOCK_EXT"
  ],
  [
    48,
    "LReal"
  ],
  [
    49,
    "ULInt"
  ],
  [
    50,
    "LInt"
  ],
  [
    51,
    "LWord"
  ],
  [
    52,
    "USInt"
  ],
  [
    53,
    "UInt"
  ],
  [
    54,
    "UDInt"
  ],
  [
    55,
    "SInt"
  ],
  [
    56,
    "Bcd8"
  ],
  [
    57,
    "Bcd16"
  ],
  [
    58,
    "Bcd32"
  ],
  [
    59,
    "Bcd64"
  ],
  [
    60,
    "ARef"
  ],
  [
    61,
    "WChar"
  ],
  [
    62,
    "WString"
  ],
  [
    63,
    "Variant"
  ],
  [
    64,
    "LTime"
  ],
  [
    65,
    "LTOD"
  ],
  [
    66,
    "LDT"
  ],
  [
    67,
    "DTL"
  ],
  [
    68,
    "IEC_LTIMER"
  ],
  [
    69,
    "IEC_SCOUNTER"
  ],
  [
    70,
    "IEC_DCOUNTER"
  ],
  [
    71,
    "IEC_LCOUNTER"
  ],
  [
    72,
    "IEC_UCOUNTER"
  ],
  [
    73,
    "IEC_USCOUNTER"
  ],
  [
    74,
    "IEC_UDCOUNTER"
  ],
  [
    75,
    "IEC_ULCOUNTER"
  ],
  [
    96,
    "REMOTE"
  ],
  [
    97,
    "Error_Struct"
  ],
  [
    98,
    "NREF"
  ],
  [
    99,
    "VREF"
  ],
  [
    100,
    "FBTREF"
  ],
  [
    101,
    "CREF"
  ],
  [
    102,
    "VAREF"
  ],
  [
    128,
    "AOM_IDENT"
  ],
  [
    129,
    "EVENT_ANY"
  ],
  [
    130,
    "EVENT_ATT"
  ],
  [
    131,
    "FOLDER"
  ],
  [
    132,
    "AOM_AID"
  ],
  [
    133,
    "AOM_LINK"
  ],
  [
    134,
    "EVENT_HWINT"
  ],
  [
    144,
    "HW_ANY"
  ],
  [
    145,
    "HW_IOSYSTEM"
  ],
  [
    146,
    "HW_DPMASTER"
  ],
  [
    147,
    "HW_DEVICE"
  ],
  [
    148,
    "HW_DPSLAVE"
  ],
  [
    149,
    "HW_IO"
  ],
  [
    150,
    "HW_MODULE"
  ],
  [
    151,
    "HW_SUBMODULE"
  ],
  [
    152,
    "HW_HSC"
  ],
  [
    153,
    "HW_PWM"
  ],
  [
    154,
    "HW_PTO"
  ],
  [
    155,
    "HW_INTERFACE"
  ],
  [
    156,
    "HW_IEPORT"
  ],
  [
    160,
    "OB_ANY"
  ],
  [
    161,
    "OB_DELAY"
  ],
  [
    162,
    "OB_TOD"
  ],
  [
    163,
    "OB_CYCLIC"
  ],
  [
    164,
    "OB_ATT"
  ],
  [
    168,
    "CONN_ANY"
  ],
  [
    169,
    "CONN_PRG"
  ],
  [
    170,
    "CONN_OUC"
  ],
  [
    171,
    "CONN_R_ID"
  ],
  [
    172,
    "HW_NR"
  ],
  [
    173,
    "PORT"
  ],
  [
    174,
    "RTM"
  ],
  [
    175,
    "PIP"
  ],
  [
    176,
    "C_ALARM"
  ],
  [
    177,
    "C_ALARM_S"
  ],
  [
    178,
    "C_ALARM_8"
  ],
  [
    179,
    "C_ALARM_8P"
  ],
  [
    180,
    "C_ALARM_T"
  ],
  [
    181,
    "C_AR_SEND"
  ],
  [
    182,
    "C_NOTIFY"
  ],
  [
    183,
    "C_NOTIFY_8P"
  ],
  [
    192,
    "OB_PCYCLE"
  ],
  [
    193,
    "OB_HWINT"
  ],
  [
    194,
    "OB_COMM"
  ],
  [
    195,
    "OB_DIAG"
  ],
  [
    196,
    "OB_TIMEERROR"
  ],
  [
    197,
    "OB_STARTUP"
  ],
  [
    200,
    "OPC_UA_LocalizedTextEncodingMask"
  ],
  [
    201,
    "OPC_UA_ByteStringActualLength"
  ],
  [
    208,
    "DB_ANY"
  ],
  [
    209,
    "DB_WWW"
  ],
  [
    210,
    "DB_DYN"
  ],
  [
    253,
    "Para"
  ],
  [
    254,
    "Label"
  ],
  [
    255,
    "Undefined"
  ],
  [
    256,
    "NotChosen"
  ]
])
} as const;
export const AccessLevel = {
  "FullAccess": 1,
  "ReadAccess": 2,
  "HMIAccess": 3,
  "NoAccess": 4
} as const;
export const LegitimationType = {
  "Legacy": 1,
  "New": 2
} as const;
