using System.Text.Json;
using S7CommPlusDriver;

// Diagnostics must not change with the CI runner's installed language.
System.Globalization.CultureInfo.CurrentCulture = System.Globalization.CultureInfo.InvariantCulture;

if (args.Length == 2 && args[0] == "--ordinal-case") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(OrdinalCaseParity.Generate()));
    return;
}
if (args.Length == 2 && args[0] == "--api") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(PublicApiParity.Generate()));
    return;
}
if (args.Length == 2 && args[0] == "--implementation-batch") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(ImplementationBatchParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}

if (args.Length == 2 && args[0] == "--upstream-trace") {
 File.WriteAllText(args[1], JsonSerializer.Serialize(UpstreamTraceLifecycleParity.Generate(), new JsonSerializerOptions{WriteIndented=true})); return;
}
if (args.Length == 2 && args[0] == "--upstream-fixtures") {
 File.WriteAllText(args[1], JsonSerializer.Serialize(TisTraceNotificationParity.Generate().Concat(TisCreateParity.Generate()).Concat(TisServiceFailureParity.Generate()).Concat(TisPollParity.Generate()).Concat(TisDeleteParity.Generate()).Concat(SubscriptionClientBehaviorParity.Generate()).Concat(SubscriptionCoordinationParity.Generate()).Concat(SubscriptionActiveCancellationParity.Generate()).Concat(SubscriptionCreationFailureParity.Generate()).Concat(SubscriptionQueueCancellationParity.Generate()).Concat(SubscriptionTimeoutSequenceParity.Generate()).Concat(SubscriptionThrownFailureParity.Generate()), new JsonSerializerOptions{WriteIndented=true})); return;
}
// Focused execution keeps numeric algorithm iteration independent of the full corpus.
if (args.Length == 2 && args[0] == "--block-interface") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(BlockInterfaceReaderParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--browser-traversal") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(BrowserTraversalParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--browser-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(BrowserBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--floating-point-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(FloatingPointBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--tis-model-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(TisModelBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--tis-service-failures") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(TisServiceFailureParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--shared-subscriptions") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(SharedSubscriptionBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--subscription-client-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(SubscriptionClientBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--subscription-coordination") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(SubscriptionCoordinationParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--client-lifecycle-callbacks") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(ClientLifecycleCallbackParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--client-retry-policy") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(ClientRetryPolicyParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--session-connect-options") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(SessionConnectOptionsParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}

if (args.Length == 2 && args[0] == "--legacy-connection-core") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(LegacyConnectionCoreParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
// Always execute the current C# serializers, rather than maintaining copied golden bytes.
if (args.Length == 2 && args[0] == "--browse-catalog-client") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(BrowseCatalogClientParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--browse-acquisition") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(BrowseAcquisitionParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--accessor-catalog-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(AccessorCatalogBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--symbol-helper-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(SymbolHelperBehaviorParity.Generate().Concat(LiveArrayAddressParity.Generate()).Concat(BrowserParity.Generate()), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--cpu-helper-behavior") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(CpuHelperBehaviorParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
if (args.Length == 2 && args[0] == "--client-cpu-concurrency") {
    File.WriteAllText(args[1], JsonSerializer.Serialize(ClientCpuConcurrencyParity.Generate(), new JsonSerializerOptions { WriteIndented = true }));
    return;
}
var vectors = new List<object>();
vectors.AddRange(ImplementationBatchParity.Generate());
vectors.AddRange(BrowserTraversalParity.Generate());
vectors.AddRange(BlockInterfaceReaderParity.Generate());
vectors.AddRange(BrowserBehaviorParity.Generate());
vectors.AddRange(ClientCpuConcurrencyParity.Generate());
vectors.AddRange(CpuHelperBehaviorParity.Generate());
vectors.AddRange(SymbolHelperBehaviorParity.Generate());
vectors.AddRange(AccessorCatalogBehaviorParity.Generate());
vectors.AddRange(BrowseAcquisitionParity.Generate());
vectors.AddRange(PublicApiParity.Generate());
vectors.Add(new { kind = "softdatatypeNames", entries = Softdatatype.Types.Select(entry => new { key = entry.Key, name = entry.Value }).ToArray() });
string Encode(Action<Stream> encode)
{
    using var stream = new MemoryStream();
    encode(stream);
    return Convert.ToHexString(stream.ToArray()).ToLowerInvariant();
}
void Scalar(string kind, string input, Action<Stream> encode) =>
    vectors.Add(new { kind, input, hex = Encode(encode) });
foreach (var n in new uint[] { 0, 1, 63, 64, 127, 128, 16383, 16384, uint.MaxValue })
    Scalar("u32", n.ToString(), s => S7p.EncodeUInt32Vlq(s, n));
foreach (var n in new int[] { int.MinValue, -16384, -8192, -128, -65, -64, -1, 0, 63, 64, 127, 128, int.MaxValue })
    Scalar("i32", n.ToString(), s => S7p.EncodeInt32Vlq(s, n));
foreach (var n in new ulong[] { 0, 127, 128, 0x007fffffffffffff, 0x0080000000000000, 0x00ffffffffffffff, 0x0100000000000000, ulong.MaxValue })
    Scalar("u64", n.ToString(), s => S7p.EncodeUInt64Vlq(s, n));
foreach (var n in new long[] { long.MinValue, -36028797018963969, -36028797018963968, -36028797018963967, -128, -64, -1, 0, 63, 64, 36028797018963967, 36028797018963968, long.MaxValue })
    Scalar("i64", n.ToString(), s => S7p.EncodeInt64Vlq(s, n));
var random = new Random(72102);
for (var i = 0; i < 500; i++)
{
    var bytes = new byte[8]; random.NextBytes(bytes);
    var unsigned = BitConverter.ToUInt64(bytes); var signed = BitConverter.ToInt64(bytes);
    Scalar("u64", unsigned.ToString(), s => S7p.EncodeUInt64Vlq(s, unsigned));
    Scalar("i64", signed.ToString(), s => S7p.EncodeInt64Vlq(s, signed));
}
void Value(string name, PValue value)
{
    // Blob-array serialization includes element headers that its inbound decoder
    // does not read. Export constructor data rather than assuming a round trip.
    var blobElements = value is ValueBlobArray blobs ? blobs.GetValue().Select(blob => new {
        rootId = blob.BlobRootId, dataHex = Convert.ToHexString(blob.GetValue()).ToLowerInvariant(),
        flags = Convert.ToByte(Encode(s => blob.Serialize(s)).Substring(0, 2), 16)
    }).ToArray() : null;
    vectors.Add(new { kind = "value", input = name, hex = Encode(s => value.Serialize(s)), blobElements });
}
Value("Null", new ValueNull());
Value("Bool", new ValueBool(true));
Value("USInt", new ValueUSInt(255));
Value("UInt", new ValueUInt(65535));
Value("UDInt", new ValueUDInt(uint.MaxValue));
Value("ULInt", new ValueULInt(ulong.MaxValue));
Value("SInt", new ValueSInt(-128));
Value("Int", new ValueInt(short.MinValue));
Value("DInt", new ValueDInt(int.MinValue));
Value("LInt", new ValueLInt(long.MinValue));
Value("Byte", new ValueByte(255));
Value("Word", new ValueWord(65535));
Value("DWord", new ValueDWord(uint.MaxValue));
Value("LWord", new ValueLWord(ulong.MaxValue));
Value("Real", new ValueReal(1.25f));
Value("LReal", new ValueLReal(-123.5));
Value("Timestamp", new ValueTimestamp(ulong.MaxValue));
Value("Timespan", new ValueTimespan(long.MinValue));
Value("RID", new ValueRID(uint.MaxValue));
Value("AID", new ValueAID(uint.MaxValue));
Value("WString", new ValueWString("Grüße 世界 😀"));
Value("Blob", new ValueBlob(0, new byte[] { 0, 128, 255 }));
Value("Variant", new ValueVariant(0x12345678));
Value("S7String", new ValueS7String(254));
Value("UDIntArray", new ValueUDIntArray(new uint[] { 0, 128, uint.MaxValue }));
Value("BoolArray", new ValueBoolArray(new bool[] { true, false, true }));
Value("ByteArray", new ValueByteArray(new byte[] { 0, 128, 255 }));
Value("WStringArray", new ValueWStringArray(new string[] { "", "世界" }));
Value("WStringSparse", new ValueWStringSparseArray(new Dictionary<uint, string> { { 1, "Grüße 世界 😀" }, { 7, "" } }));
Value("UIntArray", new ValueUIntArray(new ushort[] { 0, 65535 }));
Value("ULIntArray", new ValueULIntArray(new ulong[] { 0, ulong.MaxValue }));
Value("LIntArray", new ValueLIntArray(new long[] { long.MinValue, long.MaxValue }));
Value("IntArray", new ValueIntArray(new short[] { short.MinValue, short.MaxValue }));
Value("SIntArray", new ValueSIntArray(new sbyte[] { sbyte.MinValue, sbyte.MaxValue }));
Value("RealArray", new ValueRealArray(new float[] { 0, -1.25f }));
Value("LRealArray", new ValueLRealArray(new double[] { 0, -1.25 }));
Value("BlobArray", new ValueBlobArray(new[] { new ValueBlob(0, new byte[] { 1, 2, 3 }), new ValueBlob(1, Array.Empty<byte>()) }));
Value("BlobSparse", new ValueBlobSparseArray(new Dictionary<uint, ValueBlobSparseArray.BlobEntry> {
    { 1, new ValueBlobSparseArray.BlobEntry { blobRootId = 14, value = new byte[] { 1, 2, 3 } } },
    { 5, new ValueBlobSparseArray.BlobEntry { blobRootId = 0, value = Array.Empty<byte>() } }
}));
Value("DIntSparse", new ValueDIntSparseArray(new Dictionary<uint, int> { { 1, -1 }, { 999, int.MinValue } }));
var structure = new ValueStruct(314);
structure.AddStructElement(315, new ValueUDInt(42));
structure.AddStructElement(319, new ValueWString("1;6ES7 510-1DJ01-0AB0;V2.9"));
Value("Struct", structure);
var packed = new ValueStruct(0x02000001) { PackedStructInterfaceTimestamp = 123456789UL };
packed.AddStructElement(0x02000001, new ValueByteArray(new byte[] { 1, 2, 3 }));
Value("PackedStruct", packed);
foreach (var text in new[] { "8A0E0001.1", "8A0EFFFF.FFFFFFFF.80.7F.0", "50.1", "51.2", "52.FF" })
{
    var address = new ItemAddress(text);
    vectors.Add(new { kind = "address", input = text, hex = Encode(s => address.Serialize(s)) });
}
var addresses = new List<ItemAddress> { new ItemAddress("8A0E0001.1"), new ItemAddress("52.FF") };
var read = new GetMultiVariablesRequest(2) { SessionId = 0x12345678, SequenceNumber = 7, IntegrityId = 3, AddressList = addresses };
vectors.Add(new { kind = "read", input = "", hex = Encode(s => read.Serialize(s)) });
var write = new SetMultiVariablesRequest(2) { SessionId = 0x12345678, SequenceNumber = 7, IntegrityId = 3, AddressListVar = addresses, ValueList = new List<PValue> { new ValueDInt(-42), new ValueBool(true) } };
vectors.Add(new { kind = "write", input = "", hex = Encode(s => write.Serialize(s)) });
vectors.AddRange(MetadataParity.Generate());
vectors.AddRange(SymbolCrcParity.Generate());
vectors.AddRange(BrowserParity.Generate());
vectors.AddRange(PrimitiveValueParity.Generate());
vectors.AddRange(DescriptorValueParity.Generate());
vectors.AddRange(TimeValueParity.Generate());
vectors.AddRange(BlobValueParity.Generate());
vectors.AddRange(StructValueParity.Generate());
vectors.AddRange(StructCollectionParity.Generate());
vectors.AddRange(StructCollectionParity.GeneratePayloads());
vectors.AddRange(StructCollectionParity.GenerateArrays());
vectors.AddRange(NativeEncoderParity.Generate());
vectors.AddRange(BasicRequestParity.Generate());
vectors.AddRange(MultiRequestParity.Generate());
vectors.AddRange(MultiResponseParity.Generate());
vectors.AddRange(GetVariableResponseParity.Generate());
vectors.AddRange(ExploreRequestParity.Generate());
vectors.AddRange(ExploreResponseParity.Generate());
vectors.AddRange(CreateObjectRequestParity.Generate());
vectors.AddRange(CreateObjectResponseParity.Generate());
vectors.AddRange(SessionResponseParity.Generate());
vectors.AddRange(SystemEventParity.Generate());
vectors.AddRange(EmptySystemEventParity.Generate());
vectors.AddRange(MixedFragmentParity.Generate());
vectors.AddRange(PacketBoundaryParity.Generate());
vectors.AddRange(SystemEventDispatchParity.Generate());
vectors.AddRange(SystemEventDispatchParity.GeneratePublic());
vectors.AddRange(NotificationParity.Generate());
vectors.AddRange(ItemAddressParity.Generate());
vectors.AddRange(SubscriptionParity.Generate());
vectors.AddRange(SharedSubscriptionBehaviorParity.Generate());
vectors.AddRange(SubscriptionClientBehaviorParity.Generate());
vectors.AddRange(SubscriptionCoordinationParity.Generate());
vectors.AddRange(ClientLifecycleCallbackParity.Generate());
vectors.AddRange(ClientRetryPolicyParity.Generate());
vectors.AddRange(SessionConnectOptionsParity.Generate());
vectors.AddRange(PlcTagParity.Generate());
vectors.AddRange(PlcTagArrayParity.Generate());
vectors.AddRange(SpecialPlcTagParity.Generate());
vectors.AddRange(AddressTagBehaviorParity.Generate());
vectors.AddRange(AddressTagBehaviorParity.GenerateReads());
vectors.AddRange(WStringTagParity.Generate());
vectors.AddRange(WideStringBehaviorParity.Generate());
vectors.AddRange(WideStringBehaviorParity.GenerateReads());
vectors.AddRange(WideStringBehaviorParity.GenerateBlockCopies());
vectors.AddRange(TimeTagParity.Generate());
vectors.AddRange(S5TimeTagParity.Generate());
vectors.AddRange(TimeTagBehaviorParity.Generate());
vectors.AddRange(TimeTagBehaviorParity.GenerateReads());
vectors.AddRange(TimeTagBehaviorParity.GenerateS5Words());
vectors.AddRange(DateTagParity.Generate());
vectors.AddRange(DateAndTimeTagParity.Generate());
vectors.AddRange(DateTagBehaviorParity.GenerateSetters());
vectors.AddRange(DateTagBehaviorParity.GenerateDateReads());
vectors.AddRange(DateTagBehaviorParity.GenerateDateTimeReads());
vectors.AddRange(DateTagBehaviorParity.GenerateDateConstructors());
vectors.AddRange(DateTagBehaviorParity.GenerateAllDateWords());
vectors.AddRange(DtlTagParity.Generate());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateScalarSetters());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateScalarReads());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateArrayAssignments());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateDateArrayReads());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateDtlArrayReads());
vectors.AddRange(DtlDateArrayBehaviorParity.GenerateCompanionWrites());
vectors.AddRange(DateAndTimeArrayParity.Generate());
vectors.AddRange(DtlArrayParity.Generate());
vectors.AddRange(AggregateTagBehaviorParity.Generate());
vectors.AddRange(AggregateTagBehaviorParity.GenerateNumericBoundaries());
vectors.AddRange(AggregateTagBehaviorParity.GenerateCollectionMutations());
vectors.AddRange(EncodingParity.Generate());
vectors.AddRange(CodePageEncodingParity.Generate());
vectors.AddRange(EncodingAliasParity.Generate());
vectors.AddRange(EncodingAliasParity.GenerateNameLookup());
vectors.AddRange(StringTagParity.GenerateEncodingLookup());
vectors.AddRange(Utf7EncodingParity.Generate());
vectors.AddRange(DbcsEncodingParity.Generate());
vectors.AddRange(Gb18030EncodingParity.Generate());
vectors.AddRange(HzEncodingParity.Generate());
vectors.AddRange(Iso2022KrParity.Generate());
vectors.AddRange(Iso2022JpParity.Generate());
vectors.AddRange(IsciiEncodingParity.Generate());
vectors.AddRange(StringTagParity.Generate());
vectors.AddRange(StringTagBehaviorParity.Generate());
vectors.AddRange(StringTagBehaviorParity.GenerateReads());
// Code-page fixture setup above registers the provider. Native codecs are
// bundled, matching Framework availability and modern .NET with that provider.
vectors.AddRange(CharTagBehaviorParity.Generate());
vectors.AddRange(CharTagBehaviorParity.GenerateReads());
vectors.AddRange(CharTagBehaviorParity.GenerateEncodingChanges());
vectors.AddRange(TagFactoryParity.Generate());
vectors.AddRange(ClientOptionsParity.Generate());
vectors.AddRange(PublicConstantsParity.Generate());
vectors.AddRange(ProtocolRequestsParity.Generate());
vectors.AddRange(ErrorClassifierParity.Generate());
vectors.AddRange(TagSubscriptionParity.Generate());
vectors.AddRange(AlarmHmiInfoParity.Generate());
vectors.AddRange(AlarmAssociatedValueParity.Generate());
vectors.AddRange(AlarmStateChangeParity.Generate());
vectors.AddRange(AlarmPlaceholderParity.Generate());
vectors.AddRange(AlarmFloatFormatParity.Generate());
vectors.AddRange(AlarmSubstitutionParity.Generate());
vectors.AddRange(NumberCultureParity.Generate());
vectors.AddRange(AlarmTextsParity.Generate());
vectors.AddRange(AlarmParity.Generate());
vectors.AddRange(ConfiguredAlarmInfoParity.Generate());
vectors.AddRange(AlarmTextTableParity.Generate());
vectors.AddRange(TextListParity.Generate());
vectors.AddRange(CpuMetadataParity.Generate());
vectors.AddRange(CpuIdentityWireParity.Generate());
vectors.AddRange(CpuReadWireParity.Generate());
vectors.AddRange(CpuCultureServiceParity.Generate());
vectors.AddRange(CapabilitiesParity.Generate());
vectors.AddRange(ResourceWireParity.Generate());
vectors.AddRange(LargeArrayParity.Generate());
vectors.AddRange(MetadataHelperParity.Generate());
vectors.AddRange(ClientCpuMetadataParity.Generate());
vectors.AddRange(BlobDecompressorParity.Generate());
vectors.AddRange(PlcStructureParity.Generate());
vectors.AddRange(SymbolResolutionParity.Generate());
vectors.AddRange(SymbolResolutionBoundaryParity.Generate());
vectors.AddRange(SymbolCatalogBoundaryParity.Generate());
vectors.AddRange(CollectionDecodeParity.Generate());
vectors.AddRange(ScalarDecodeParity.Generate());
vectors.AddRange(FloatValueParity.Generate());
vectors.AddRange(FloatingPointBehaviorParity.Generate());
vectors.AddRange(NullCollectionParity.Generate());
vectors.AddRange(NullCollectionParity.GenerateTags());
vectors.AddRange(NullCollectionParity.GenerateBlobs());
vectors.AddRange(BlobEntryParity.Generate());
vectors.AddRange(BlobEntryParity.GenerateDecode());
vectors.AddRange(BlobEntryParity.GenerateConsumers());
vectors.AddRange(BlobEntryDictionaryParity.GenerateCopies());
vectors.AddRange(BlobEntryDictionaryParity.GenerateEnumerators());
vectors.AddRange(BlobEntryDictionaryParity.GenerateForEach());
vectors.AddRange(SparseDictionaryBehaviorParity.Generate());
vectors.AddRange(NullableStringParity.Generate());
vectors.AddRange(NullableStringParity.GenerateConsumers());
vectors.AddRange(NullableStringParity.GenerateRecords());
vectors.AddRange(BlobDecodeParity.Generate());
vectors.AddRange(StructDecodeParity.Generate());
vectors.AddRange(MetadataDecodeParity.Generate());
vectors.AddRange(MetadataInitializationParity.Generate());
vectors.AddRange(ProtocolResponseDecodeParity.Generate());
vectors.AddRange(ResponseStateParity.Generate());
vectors.AddRange(EventDecodeParity.Generate());
vectors.AddRange(SocketTransportParity.Generate());
vectors.AddRange(TlsConnectorParity.Generate());
vectors.AddRange(TlsPacketBoundaryParity.Generate());
vectors.AddRange(S7pObjectParity.Generate());
vectors.AddRange(S7pVlqParity.Generate());
vectors.AddRange(S7pFixedParity.Generate());
vectors.AddRange(OrdinalCaseParity.Generate());
vectors.AddRange(BrowseDataParity.Generate());
vectors.AddRange(LiveSymbolParity.Generate());
vectors.AddRange(LiveArrayAddressParity.Generate());
vectors.AddRange(ObjectCollectionParity.Generate());
vectors.AddRange(ModelDictionaryBehaviorParity.Generate());
vectors.AddRange(ModelDictionaryDecodeParity.Generate());
vectors.AddRange(PlcStructureDateParity.Generate());
vectors.AddRange(BlockInterfaceParity.Generate());
vectors.AddRange(CommentBoundaryParity.Generate());
vectors.AddRange(SymbolCommentParity.Generate());
vectors.AddRange(TisTraceParity.Generate());
vectors.AddRange(UpstreamTraceLifecycleParity.Generate());
vectors.AddRange(TisWatchParity.Generate());
vectors.AddRange(TisModelBehaviorParity.Generate());
vectors.AddRange(TisServiceFailureParity.Generate());
vectors.AddRange(TisWatchNotificationParity.Generate());
vectors.AddRange(TisDeleteParity.Generate());
vectors.AddRange(TisPollParity.Generate());
vectors.AddRange(TisCreateParity.Generate());
vectors.AddRange(TisTraceNotificationParity.Generate());
vectors.AddRange(AccessorCatalogParity.Generate());
vectors.AddRange(AccessorCatalogBoundaryParity.Generate());
vectors.AddRange(LegacyCryptoParity.Generate());
vectors.AddRange(LegacyPublicKeyParity.Generate());
vectors.AddRange(LegacyAuthenticationSelectionParity.Generate());
vectors.AddRange(LegacyHandshakeParity.Generate());
vectors.AddRange(LegacyHandshakeParity.GenerateBoundaries());
vectors.AddRange(LegacyFramingParity.Generate());
vectors.AddRange(ReceiveChannelParity.Generate());
vectors.AddRange(RequestCountersParity.Generate());
vectors.AddRange(RequestBatchingParity.Generate());
vectors.AddRange(LegitimationParity.Generate());
vectors.AddRange(LegitimationChallengeParity.Generate());
vectors.AddRange(LegitimationChallengeParity.GenerateCleanup());
vectors.AddRange(ProtocolSendFailureParity.Generate());
vectors.AddRange(ProtocolSendFailureParity.GenerateCombined());
vectors.AddRange(ProtocolSendFailureParity.GenerateSystemEvents());
vectors.AddRange(NotificationSendErrorParity.Generate());
vectors.AddRange(NotificationSendErrorParity.GenerateData());
vectors.AddRange(NotificationMalformedParity.Generate());
vectors.AddRange(NotificationDecodeDispatchParity.Generate());
vectors.AddRange(NotificationParity.GeneratePrefixes());
vectors.AddRange(NotificationParity.GenerateReusedPrefixes());
vectors.AddRange(DeepObjectParity.Generate());
vectors.AddRange(DeepStructParity.Generate());
vectors.AddRange(ValueHeaderParity.Generate());
vectors.AddRange(NotificationHeaderDispatchParity.Generate());
vectors.AddRange(ReceiveWaitErrorParity.Generate());
vectors.AddRange(ReceiveFaultParity.Generate());
vectors.AddRange(ReceiveFaultParity.GenerateSystemEvents());
vectors.AddRange(ReceiveFaultParity.GenerateInterleavedSystemEvents());
vectors.AddRange(ReceiveFaultParity.GenerateHeaders());
vectors.AddRange(ReceiveFaultParity.GenerateDigestFailures());
vectors.AddRange(LegitimationChallengeParity.GenerateMalformed());
vectors.AddRange(LegacyRefreshParity.Generate());
vectors.AddRange(LegacyRefreshFailureParity.Generate());
vectors.AddRange(ResponseValidationParity.Generate());
vectors.AddRange(RequestTimeoutParity.Generate());
vectors.AddRange(SessionContractParity.Generate());
vectors.AddRange(UtilsParity.Generate());
vectors.AddRange(IsoPacketParity.Generate());
vectors.AddRange(ClientContractParity.Generate());
vectors.AddRange(ClientBatchParity.Generate());
vectors.AddRange(DbMembersParity.Generate());
vectors.AddRange(ClientTagBatchParity.Generate());
vectors.AddRange(ClientFailureParity.Generate());
vectors.AddRange(ClientLateConnectParity.Generate());
vectors.AddRange(SymbolCatalogFailureParity.Generate());
vectors.AddRange(BrowseCatalogClientParity.Generate());
vectors.AddRange(ClientSymbolExceptionParity.Generate());
vectors.AddRange(ClientDisposedParity.Generate());
vectors.AddRange(ClientTimeoutScopeParity.Generate());
vectors.AddRange(RawSessionConnectParity.Generate());
vectors.AddRange(TlsInitializationResponseParity.Generate());
vectors.AddRange(LegacyInitializationResponseParity.Generate());
vectors.AddRange(LegacyConnectionBudgetParity.Generate());
vectors.AddRange(LegacyConnectionCoreParity.Generate());
vectors.AddRange(ClientReturnedErrorParity.Generate());
vectors.AddRange(WriteDisabledParity.Generate());
vectors.AddRange(ClientTimeoutParity.Generate());
vectors.AddRange(ClientDisconnectParity.Generate());
vectors.AddRange(ClientLateDisconnectParity.Generate());
vectors.AddRange(ClientActiveCancellationParity.Generate());
vectors.AddRange(ClientCancellationRetryParity.Generate());
vectors.AddRange(SubscriptionThrownFailureParity.Generate());
vectors.AddRange(SubscriptionTimeoutSequenceParity.Generate());
vectors.AddRange(SubscriptionCreationFailureParity.Generate());
vectors.AddRange(AlarmPreparationFailureParity.Generate());
vectors.AddRange(AlarmPhaseTimeoutParity.Generate());
vectors.AddRange(SubscriptionQueueCancellationParity.Generate());
vectors.AddRange(SubscriptionActiveCancellationParity.Generate());
vectors.AddRange(SubscriptionWaitParity.Generate());
vectors.AddRange(SubscriptionWatchFailureParity.Generate());
vectors.AddRange(AlarmCreationFailureParity.Generate());
vectors.AddRange(SubscriptionDeleteParity.Generate());
vectors.AddRange(LegacySeedParity.Generate());
vectors.AddRange(ProtocolConstantsParity.Generate());
vectors.AddRange(RuntimeCompatibilityParity.Generate());
vectors.AddRange(CommentsXmlParity.Generate());
vectors.Add(DriverClassContractParity.Generate());
vectors.AddRange(BlockContentRecordParity.Generate());
vectors.AddRange(XmlNameParity.Generate());
vectors.AddRange(XmlDtdParity.Generate());
vectors.AddRange(XmlEntityBudgetParity.Generate());
File.WriteAllText(args[0], JsonSerializer.Serialize(vectors, new JsonSerializerOptions { WriteIndented = true }));
