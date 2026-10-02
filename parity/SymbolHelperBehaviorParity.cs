using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;
using S7CommPlusDriver.Internal;
using S7CommPlusDriver.Tests;
using System.Runtime.CompilerServices;

internal static class SymbolHelperBehaviorParity
{
    private delegate void Calculate(S7CommPlusProtocolSession session, ref string symbol, PVartypeListElement type, VarInfo info);
    private delegate string Parse(S7CommPlusProtocolSession session, ref string symbol);
    private class FlagsOnly : POffsetInfoType {
        public override bool HasRelation() => false;
        public override bool Is1Dim() => true;
        public override bool IsMDim() => false;
    }
    private class OneFlagsOff : POffsetInfoType, IOffsetInfoType_1Dim {
        public override bool HasRelation() => false;
        public override bool Is1Dim() => false;
        public override bool IsMDim() => false;
        public int GetArrayLowerBounds() => -2;
        public uint GetArrayElementCount() => 3;
    }
    private class MultiFlagsOff : POffsetInfoType, IOffsetInfoType_MDim {
        public override bool HasRelation() => false;
        public override bool Is1Dim() => false;
        public override bool IsMDim() => false;
        public int GetArrayLowerBounds() => -2;
        public uint GetArrayElementCount() => 6;
        public int[] GetMdimArrayLowerBounds() => new[] { -2, 5 };
        public uint[] GetMdimArrayElementCount() => new uint[] { 3, 2 };
    }
    private class Both : OneFlagsOff, IOffsetInfoType_MDim {
        public int[] GetMdimArrayLowerBounds() => new[] { -2, 5 };
        public uint[] GetMdimArrayElementCount() => new uint[] { 3, 2 };
    }
    private static object Fault(Exception error) {
        while (error is TargetInvocationException) error = error.InnerException;
        return new { type = error.GetType().Name, message = error.Message.Replace("\r\n", "\n"),
            parameter = (error as ArgumentException)?.ParamName, actual = (error as ArgumentOutOfRangeException)?.ActualValue };
    }
    private static object Call(Func<object> action) {
        try { return new { value = action(), error = (object)null }; }
        catch (Exception error) { return new { value = (object)null, error = Fault(error) }; }
    }
    private static MethodInfo Method(string name, params Type[] types) => typeof(S7CommPlusProtocolSession)
        .GetMethod(name, BindingFlags.Static | BindingFlags.NonPublic | BindingFlags.Public, null, types, null);
    private static object Private(string name, Type[] types, params object[] args) => Method(name, types).Invoke(null, args);
    private static PVartypeListElement TypeInfo(string shape, uint datatype) {
        if (shape == "null") return null;
        POffsetInfoType offset = shape switch {
            "nullOffset" => null, "std" => new POffsetInfoType_Std(), "flagsOnly" => new FlagsOnly(),
            "oneFlagsOff" => new OneFlagsOff(), "multiFlagsOff" => new MultiFlagsOff(), "both" => new Both(),
            "one" => new POffsetInfoType_Array1Dim { ArrayElementCount = 3, ArrayLowerBounds = -2 },
            "bigOne" => new POffsetInfoType_Array1Dim { ArrayElementCount = 0x80000000 },
            "structOne" => new POffsetInfoType_Struct1Dim { ArrayElementCount = 3, ArrayLowerBounds = -2 },
            "structMulti" => new POffsetInfoType_StructMDim { ArrayElementCount = 6, MdimArrayElementCount = new uint[] { 3, 2 } },
            "fb" => new POffsetInfoType_FbArray { ArrayElementCount = 6, MdimArrayElementCount = new uint[] { 3, 2 } },
            _ => new POffsetInfoType_ArrayMDim { ArrayElementCount = shape == "bigTotal" ? 0x80000000 : 6,
                MdimArrayElementCount = shape == "nullCounts" ? null : shape == "emptyCounts" ? Array.Empty<uint>()
                    : shape == "strideOverflow" ? new uint[] { 65536, 65536, 1 } : shape is "nullLower" or "shortLower" ? new uint[] { 3, 2 } : new uint[] { 3, 2, 0, 9 },
                MdimArrayLowerBounds = shape == "nullLower" ? null : shape == "shortLower" ? Array.Empty<int>() : new int[6] }
        };
        return new() { OffsetInfoType = offset, Softdatatype = datatype };
    }
    private static VarInfo Info(string shape, uint datatype) {
        if (shape == "null") return null;
        var info = new VarInfo { Name = shape == "nullName" ? null : shape == "blankName" ? "\u0085" : shape == "bomName" ? "\ufeff" : "DB.Values",
            AccessSequence = shape == "nullAccess" ? null : shape == "blankAccess" ? "\u0085" : shape == "invalidAccess" ? "8A0E0001.X" : "8A0E0001.2",
            Softdatatype = datatype, SymbolCrc = 123, ContainsIndexedArray = shape == "indexed", ArrayElementCount = 6,
            ArrayDimensions = new[] { new S7CommPlusArrayDimension(-2, 2), new S7CommPlusArrayDimension(5, 3) },
            SymbolCrcPath = shape == "nullPath" ? null : shape == "emptyPath" ? new() : new() { S7CommPlusSymbolCrc.PathSegment.Member("Values", datatype) } };
        if (shape == "zero") info.ArrayElementCount = 0;
        if (shape == "largeTotal") info.ArrayElementCount = 0x80000000;
        if (shape == "nullDimensions") info.ArrayDimensions = null;
        if (shape == "emptyDimensions") info.ArrayDimensions = Array.Empty<S7CommPlusArrayDimension>();
        if (shape == "nullDimension") info.ArrayDimensions = new S7CommPlusArrayDimension[] { null, new(0, 2) };
        if (shape == "strideOverflow") info.ArrayDimensions = new[] { new S7CommPlusArrayDimension(0, 1), new(0, 65536), new(0, 65536) };
        return info;
    }
    private static object Tag(PlcTag tag) => tag == null ? null : new {
        type = tag.GetType().Name, name = tag.Name,
        address = tag.Address.GetAccessString(), crc = tag.Address.SymbolCrc,
        elements = tag.AggregateElements.Select(element => new { name = element.Name, address = element.Address.GetAccessString(), crc = element.Address.SymbolCrc }).ToArray() };
    private static object State(VarInfo info) => info == null ? null : new { crc = info.SymbolCrc,
        path = info.SymbolCrcPath?.Select(segment => new { name = segment.MemberName, datatype = segment.Softdatatype,
            array = segment.IsArray, elementDatatype = segment.ElementSoftdatatype, lower = segment.LowerBound }).ToArray() };
    internal static IEnumerable<object> Generate() {
        var types = new[] { "null", "nullOffset", "std", "one", "multi", "structOne", "structMulti", "fb", "flagsOnly", "oneFlagsOff", "multiFlagsOff", "both", "nullCounts", "emptyCounts", "bigOne", "bigTotal", "strideOverflow" };
        var infos = new[] { "null", "basic", "nullName", "blankName", "bomName", "nullAccess", "blankAccess", "invalidAccess", "indexed", "nullPath", "emptyPath", "zero", "nullDimensions", "emptyDimensions", "nullDimension", "strideOverflow", "largeTotal" };
        var datatypes = new[] { Softdatatype.S7COMMP_SOFTDATATYPE_DINT, Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, Softdatatype.S7COMMP_SOFTDATATYPE_DTL, uint.MaxValue };
        foreach (var shape in types)
        foreach (var text in new[] { null, "", " ", "child" }) {
            var type = TypeInfo(shape, datatypes[0]);
            yield return new { kind = "symbolHelperPredicate", shape, text, result = Call(() => S7CommPlusProtocolSession.IsAggregatePrimitiveArray(type, text)) };
        }
        foreach (var shape in types)
        foreach (var datatype in datatypes.Take(2)) {
            var type = TypeInfo(shape, datatype);
            yield return new { kind = "symbolHelperIds", shape, datatype, result = Call(() => S7CommPlusProtocolSession.GetAggregateArrayElementAccessIds(type)) };
        }
        foreach (var shape in infos)
        foreach (var datatype in datatypes) {
            var info = Info(shape, datatype);
            yield return new { kind = "symbolHelperPublicTag", shape, datatype,
                result = Call(() => Tag(S7CommPlusProtocolSession.CreateResolvedPlcTag(info))), state = State(info) };
            info = Info(shape, datatype);
            yield return new { kind = "symbolHelperInfoIds", shape, datatype,
                result = Call(() => Private("GetAggregateArrayElementAccessIds", new[] { typeof(VarInfo) }, info)), state = State(info) };
        }
        foreach (var shape in new[] { "null", "basic", "nullName", "nullAccess", "indexed", "emptyPath" })
        foreach (var typeShape in new[] { "null", "nullOffset", "std", "one", "multi", "structOne", "structMulti", "nullCounts" })
        foreach (var aggregate in new[] { false, true }) {
            var info = Info(shape, datatypes[0]); var type = TypeInfo(typeShape, datatypes[0]);
            yield return new { kind = "symbolHelperPrivateTag", shape, typeShape, aggregate,
                result = Call(() => Tag((PlcTag)Private("CreateResolvedPlcTag", new[] { typeof(VarInfo), typeof(PVartypeListElement), typeof(bool) }, info, type, aggregate))), state = State(info) };
        }
        foreach (var shape in new[] { "null", "basic", "nullPath", "indexed" })
        foreach (var typeShape in types.Take(12))
        foreach (var level in new[] { null, "", "Member", "\ud83d\ude00" }) {
            var info = Info(shape, datatypes[0]); var type = TypeInfo(typeShape, datatypes[0]);
            yield return new { kind = "symbolHelperCrc", shape, typeShape, level,
                result = Call(() => Private("AddSymbolCrcSegment", new[] { typeof(VarInfo), typeof(string), typeof(PVartypeListElement) }, info, level, type)), state = State(info) };
        }
        foreach (var text in new[] { null, "", "\u0085", "\ufeff", "8A0E0001.2", "8A0E0001.X", "8A0E0001" })
        foreach (var id in new[] { 0u, uint.MaxValue })
        foreach (var relation in new[] { false, true })
            yield return new { kind = "symbolHelperAddress", text, id, relation,
                result = Call(() => { var address = S7CommPlusProtocolSession.CreateAggregateArrayElementAddress(text, id, relation); return new { address = address.GetAccessString(), crc = address.SymbolCrc }; }) };
        foreach (var shape in infos)
        foreach (var indices in new[] { null, "0", "-2,5", "-1,7", "2147483647,0", "bad" }) {
            var info = Info(shape, datatypes[0]);
            yield return new { kind = "symbolHelperIndexed", shape, indices,
                result = Call(() => { var resolved = S7CommPlusProtocolSession.TryCreateResolvedPrimitiveArrayElement(info, "DB.Values[index]", indices, out var tag); return new { resolved, tag = Tag(tag) }; }), state = State(info) };
        }
        foreach (var dimension in new[] { -1, 0, 1, 2 })
        foreach (var nullField in new[] { "none", "counts", "strides", "output" })
        foreach (var overflow in new[] { false, true }) {
            var counts = nullField == "counts" ? null : new uint[] { 2, 2 };
            var strides = nullField == "strides" ? null : new uint[] { 1, overflow ? uint.MaxValue : 2 };
            var output = nullField == "output" ? null : new List<uint>();
            yield return new { kind = "symbolHelperRecursive", dimension, nullField, overflow,
                result = Call(() => Private("AddAggregateArrayAccessIds", new[] { typeof(IReadOnlyList<uint>), typeof(IReadOnlyList<uint>), typeof(int), typeof(uint), typeof(ICollection<uint>) }, counts, strides, dimension, 1u, output)), output };
        }
        var session = (S7CommPlusProtocolSession)RuntimeHelpers.GetUninitializedObject(typeof(S7CommPlusProtocolSession));
        foreach (var multi in new[] { false, true }) {
            var calculate = typeof(S7CommPlusProtocolSession).GetMethod(multi ? "calcAccessSeqForMDimArray" : "calcAccessSeqFor1DimArray",
                BindingFlags.Instance | BindingFlags.NonPublic).CreateDelegate<Calculate>();
            foreach (var typeShape in new[] { "null", "nullOffset", "std", "one", "multi", "structOne", "structMulti", "nullCounts", "emptyCounts", "nullLower", "shortLower" })
            foreach (var symbol in new[] { null, "bad", multi ? "[0,0]" : "[0]" })
            foreach (var shape in new[] { "null", "basic", "nullAccess" }) {
                var info = Info(shape, datatypes[0]); var type = TypeInfo(typeShape, datatypes[0]); var remaining = symbol;
                var result = Call(() => { calculate(session, ref remaining, type, info); return null; });
                yield return new { kind = "symbolHelperLiveArray", multi, typeShape, symbol, shape, result, remaining,
                    access = info?.AccessSequence, indexed = info?.ContainsIndexedArray };
            }
        }
        foreach (var mode in new[] { "success", "missing", "argument", "nullArgument", "range", "decoder", "overflow", "nullReference", "unexpected", "typed" }) {
            var options = new S7CommPlusClientOptions { Address = "plc", Port = 12345, AutoReconnect = false };
            Exception injected = mode switch {
                "argument" => new ArgumentException("index failure", "symbol"), "nullArgument" => new ArgumentNullException("symbol"),
                "range" => new ArgumentOutOfRangeException("symbol", 5, "index failure"),
                "decoder" => new System.Text.DecoderFallbackException("decode failure"),
                "overflow" => new OverflowException(), "nullReference" => new NullReferenceException(),
                "unexpected" => new InvalidOperationException("lookup failure"),
                "typed" => new S7CommPlusConnectionException("GetTagBySymbol", "plc:12345", S7Consts.errTCPDataReceive, true, "typed failure"), _ => null };
            var fake = new FakeS7CommPlusSession();
            fake.GetTagHandler = _ => injected == null ? new PlcTagDInt("Resolved", new ItemAddress("8A0E0001.2"), datatypes[0]) : throw injected;
            var proxy = DispatchProxy.Create<IS7CommPlusSession, ClientSymbolExceptionParity.SessionProxy>();
            ((ClientSymbolExceptionParity.SessionProxy)proxy).Target = fake; ((ClientSymbolExceptionParity.SessionProxy)proxy).Missing = mode == "missing";
            var client = new S7CommPlusClient(options, () => proxy);
            var errors = 0; client.CommunicationError += (_, _) => errors++;
            Exception caught = null; object value = null;
            try { value = Tag(client.GetTagBySymbolAsync("Tag[2]").GetAwaiter().GetResult()); } catch (Exception error) { caught = error; }
            yield return new { kind = "symbolHelperClient", mode, symbol = "Tag[2]", result = new { value, error = caught == null ? null : Fault(caught) },
                details = caught is S7CommPlusException plc ? new { operation = plc.Operation, code = plc.ErrorCode, transient = plc.IsTransient,
                    cause = plc.InnerException == null ? null : Fault(plc.InnerException) } : null,
                original = ReferenceEquals(caught, injected) && injected != null, originalCause = ReferenceEquals(caught?.InnerException, injected) && injected != null,
                state = client.State.ToString(), errors };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        foreach (var symbol in new[] { null, "", " ", "\u0085", "\ufeff", "Tag" }) {
            var fake = new FakeS7CommPlusSession();
            fake.GetTagHandler = _ => new PlcTagDInt("Resolved", new ItemAddress("8A0E0001.2"), datatypes[0]);
            var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", Port = 12345 }, () => fake);
            yield return new { kind = "symbolHelperClientGuard", symbol, result = Call(() => Tag(client.GetTagBySymbolAsync(symbol).GetAwaiter().GetResult())) };
            client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        }
        var nodeType = typeof(Browser).GetNestedType("Node", BindingFlags.NonPublic);
        foreach (var typeShape in types) {
            var offset = TypeInfo(typeShape, datatypes[0])?.OffsetInfoType;
            yield return new { kind = "symbolHelperBrowserLower", typeShape, result = Call(() => Browser.GetArrayLowerBound(offset)) };
            foreach (var nodeShape in new[] { "null", "scalar", "primitive" })
            foreach (var operation in new[] { "count", "dimensions" }) {
                var node = nodeShape == "null" ? null : Activator.CreateInstance(nodeType, true);
                if (node != null) {
                    var field = nodeType.GetField("NodeType"); field.SetValue(node, Enum.Parse(field.FieldType, nodeShape == "primitive" ? "PrimitiveArray" : "Var"));
                    nodeType.GetField("Vte").SetValue(node, TypeInfo(typeShape, datatypes[0]));
                }
                yield return new { kind = "symbolHelperBrowserMetadata", typeShape, nodeShape, operation, result = Call(() => {
                    var method = typeof(Browser).GetMethod(operation == "count" ? "GetArrayElementCount" : "GetArrayDimensions", BindingFlags.Static | BindingFlags.NonPublic);
                    var value = method.Invoke(null, new[] { node });
                    if (operation == "count") return value;
                    return new { dimensions = ((IReadOnlyList<S7CommPlusArrayDimension>)value).Select(d => new { lower = d.LowerBound, count = d.ElementCount }).ToArray(),
                        fixedSize = ((System.Collections.IList)value).IsFixedSize };
                }) };
            }
        }
        var parse = typeof(S7CommPlusProtocolSession).GetMethod("parseSymbolLevel", BindingFlags.Instance | BindingFlags.NonPublic).CreateDelegate<Parse>();
        foreach (var symbol in new[] { null, "", ".", "[", "[0]", "Value", "Values[0].Next", "Value.\"Quoted\"", "\"a.b\".Next", "\"bad", "\"\"", "\"[0]\"[1]", "\u0085", "\ufeff", "\"\"." }) {
            var remaining = symbol;
            yield return new { kind = "symbolHelperParse", symbol, result = Call(() => parse(session, ref remaining)), remaining };
        }
        foreach (var shape in new[] { "null", "empty", "basic", "nullValue", "unsupported" }) {
            var variable = shape == "nullValue" ? null : Info("basic", shape == "unsupported" ? uint.MaxValue : datatypes[0]);
            Dictionary<string, VarInfo> catalog = shape == "null" ? null : shape == "empty" ? new() : new() { ["Scalar"] = variable };
            var resolve = typeof(S7CommPlusClient).GetMethod("ResolveTagsBySymbols", BindingFlags.Static | BindingFlags.NonPublic);
            foreach (var symbols in new string[][] { null, Array.Empty<string>(), new[] { (string)null }, new[] { "" }, new[] { "Scalar" }, new[] { "Scalar", "Scalar" },
                new[] { "Missing" }, new[] { "Scalar[-2,5]" }, new[] { "Scalar[-1,7]" }, new[] { "Scalar[bad]" }, new[] { "Missing[0]" } }) {
                yield return new { kind = "symbolHelperCatalogResolve", shape, symbols, result = Call(() => {
                    var tags = (IReadOnlyDictionary<string, PlcTag>)resolve.Invoke(null, new object[] { catalog, symbols });
                    return tags.Select(e => new { key = e.Key, tag = Tag(e.Value) }).ToArray();
                }) };
            }
            var aggregate = typeof(S7CommPlusClient).GetMethod("TryResolveAggregateArrayElement", BindingFlags.Static | BindingFlags.NonPublic);
            foreach (var symbol in new[] { null, "", "Scalar", "Scalar[-2,5]", "Scalar[bad]", "[0]", "Missing[0]", "Scalar[-1,7]" }) {
                yield return new { kind = "symbolHelperCatalogAggregate", shape, symbol, result = Call(() => {
                    var args = new object[] { catalog, symbol, null }; var resolved = (bool)aggregate.Invoke(null, args);
                    return new { resolved, tag = Tag((PlcTag)args[2]) };
                }) };
            }
        }
    }
}
