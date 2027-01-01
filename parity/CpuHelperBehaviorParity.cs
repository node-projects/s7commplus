using System.Globalization;
using System.Reflection;
using S7CommPlusDriver;

// Invoke the production private methods via typed delegates so ref/out values are
// observable even when Convert throws; MethodInfo.Invoke does not copy them back.
internal static class CpuHelperBehaviorParity
{
    private delegate bool Getter<T>(PValue input, out T output);
    private delegate bool ElementGetter(PValue input, int id, out PValue output);
    private delegate int Read<T>(int address, out T output);
    private static int shadowCalls;
    private sealed class ShadowUSInt : ValueUSInt {
        internal ShadowUSInt() : base(8) { }
        public new byte GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowUInt : ValueUInt {
        internal ShadowUInt() : base(8) { }
        public new ushort GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowUDInt : ValueUDInt {
        internal ShadowUDInt() : base(8) { }
        public new uint GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowULInt : ValueULInt {
        internal ShadowULInt() : base(8) { }
        public new ulong GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowSInt : ValueSInt {
        internal ShadowSInt() : base(-8) { }
        public new sbyte GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowInt : ValueInt {
        internal ShadowInt() : base(-8) { }
        public new short GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowDInt : ValueDInt {
        internal ShadowDInt() : base(-8) { }
        public new int GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowLInt : ValueLInt {
        internal ShadowLInt() : base(9007199254740993) { }
        public new long GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowByte : ValueByte {
        internal ShadowByte() : base(8) { }
        public new byte GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowWord : ValueWord {
        internal ShadowWord() : base(8) { }
        public new ushort GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowDWord : ValueDWord {
        internal ShadowDWord() : base(8) { }
        public new uint GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowLWord : ValueLWord {
        internal ShadowLWord() : base(9007199254740993) { }
        public new ulong GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowReal : ValueReal {
        internal ShadowReal() : base(1.1f) { }
        public new float GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowLReal : ValueLReal {
        internal ShadowLReal() : base(2.5) { }
        public new double GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowTimespan : ValueTimespan {
        internal ShadowTimespan() : base(1500000) { }
        public new long GetValue() { shadowCalls++; throw new InvalidOperationException("shadow getter"); }
    }
    private sealed class ShadowStruct : ValueStruct {
        internal ShadowStruct() : base(1) { }
        public new PValue GetStructElement(uint id) { shadowCalls++; throw new InvalidOperationException("shadow lookup"); }
    }
    private sealed class ShadowNames : ValueWStringArray {
        internal ShadowNames(string[] input) : base(input) { }
        public new string[] GetValue() { shadowCalls++; throw new InvalidOperationException("shadow names"); }
    }
    private static MethodInfo Method(string name, bool instance = false) => typeof(S7CommPlusMetadataService)
        .GetMethod(name, BindingFlags.NonPublic | (instance ? BindingFlags.Instance : BindingFlags.Static));
    private static string Number(object value) => Convert.ToString(value, CultureInfo.InvariantCulture);
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName };
    private static object Run<T>(string method, string type, string mode, PValue input, T initial) {
        shadowCalls = 0; var output = initial; bool? success = null; Exception failure = null;
        try { success = Method(method).CreateDelegate<Getter<T>>()(input, out output); }
        catch (Exception error) { failure = error; }
        return new { kind = "cpuHelperBehavior", method, type, mode, success, output = Number(output), shadowCalls, error = Fault(failure) };
    }
    private sealed class ShadowCultureArray : ValueUIntArray {
        internal ShadowCultureArray() : base(new ushort[] { 1031, 1033 }) { }
        public new ushort[] GetValue() { shadowCalls++; throw new InvalidOperationException("shadow cultures"); }
    }
    private sealed class ShadowCultureId : ValueUInt {
        internal ShadowCultureId() : base(1031) { }
        public new ushort GetValue() { shadowCalls++; throw new InvalidOperationException("shadow culture"); }
    }
    private static IEnumerable<object> CultureDecoding() {
        foreach (var mode in new[] { "nullObjects", "nullObject", "nullAttributes", "nullArray", "shadowArray", "shadowScalar", "nullValue", "empty", "missing" }) {
            shadowCalls = 0; var session = new TisTraceParity.Session(); var replies = new List<object>();
            session.OnRequest = request => {
                using var body = new MemoryStream();
                S7p.EncodeByte(body, 2); S7p.EncodeByte(body, Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, Functioncode.Explore); S7p.EncodeUInt16(body, 0); S7p.EncodeUInt16(body, 0);
                S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, 0);
                S7p.EncodeUInt32(body, Ids.NativeObjects_theTextContainer_Rid); S7p.EncodeUInt32Vlq(body, 0); S7p.EncodeByte(body, 0);
                var bytes = body.ToArray(); session.Reply = new MemoryStream(bytes);
                replies.Add(new { result = 0, hex = Convert.ToHexString(bytes).ToLowerInvariant() }); return 0;
            };
            int checkCalls = 0;
            session.OnCheckResponse = (request, response) => {
                checkCalls++; var root = new PObject(Ids.NativeObjects_theTextContainer_Rid, Ids.TextContainer_Class_Rid, 0);
                PValue value = mode switch {
                    "nullArray" => new ValueUIntArray(null), "shadowArray" => new ShadowCultureArray(),
                    "shadowScalar" => new ShadowCultureId(), "nullValue" => null, "empty" => new ValueUIntArray(Array.Empty<ushort>()),
                    _ => new ValueUIntArray(new ushort[] { 1031, 1033 })
                };
                if (mode != "missing") root.AddAttribute(Ids.TextContainer_LCIDs_Aid, value);
                if (mode == "nullAttributes") root.Attributes = null;
                ((ExploreResponse)response).Objects = mode == "nullObjects" ? null : mode == "nullObject" ? new List<PObject> { null } : new List<PObject> { root };
                return 0;
            };
            var service = new S7CommPlusMetadataService(session); int? result = null; S7CommPlusCpuCultureInfo output = null; Exception failure = null;
            try { result = service.GetCpuCultureInfo(out output); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "cpuCultureHelperBehavior", mode, result, output = CpuCultureServiceParity.Summary(output),
                shadowCalls, checkCalls, error = Fault(failure), replies, calls = session.Calls };
        }
    }

    private delegate void MemoryReader(ICollection<S7CommPlusCpuMemoryArea> areas, ref int firstError,
        string key, string name, int totalAddress, int usedAddress);
    private sealed class RejectAreas : List<S7CommPlusCpuMemoryArea>, ICollection<S7CommPlusCpuMemoryArea> {
        void ICollection<S7CommPlusCpuMemoryArea>.Add(S7CommPlusCpuMemoryArea area) => throw new InvalidOperationException("area add failed");
    }
    private sealed class ShadowObject : PObject {
        internal ShadowObject() : base(1, 10, 0) { }
        public new List<PObject> GetObjects() { shadowCalls++; throw new InvalidOperationException("shadow children"); }
    }
    private static IEnumerable<object> MemoryAndTraversal() {
        foreach (var mode in new[] { "normal", "nonpositive", "negativeUsed", "sendErrorTotal", "sendErrorUsed",
            "bothErrors", "unsupportedTotal", "unsupportedUsed", "nanTotal", "nanUsed" })
        foreach (var initialError in new[] { 0, 41 })
        foreach (var collection in new[] { "seeded", "null", "reject" }) {
            var session = new TisTraceParity.Session { CheckResult = 0 }; var replies = new List<object>(); var index = 0;
            session.OnRequest = request => {
                int slot = index++;
                bool failed = mode == "bothErrors" || mode == "sendErrorTotal" && slot == 0 || mode == "sendErrorUsed" && slot == 1;
                int code = failed ? 17 + slot : 0;
                if (failed) { replies.Add(new { result = code, hex = (string)null }); return code; }
                PValue input = mode == "unsupportedTotal" && slot == 0 || mode == "unsupportedUsed" && slot == 1 ? new ValueBool(true)
                    : mode == "nanTotal" && slot == 0 || mode == "nanUsed" && slot == 1 ? new ValueLReal(double.NaN)
                    : new ValueDInt(slot == 0 ? mode == "nonpositive" ? 0 : 100 : mode == "negativeUsed" ? -75 : 75);
                var bytes = TisPollParity.Response(true, input).ToArray(); session.Reply = new MemoryStream(bytes);
                replies.Add(new { result = 0, hex = Convert.ToHexString(bytes).ToLowerInvariant() }); return 0;
            };
            ICollection<S7CommPlusCpuMemoryArea> areas = collection == "null" ? null : collection == "reject" ? new RejectAreas() : new List<S7CommPlusCpuMemoryArea>();
            if (areas != null) ((List<S7CommPlusCpuMemoryArea>)areas).Add(new S7CommPlusCpuMemoryArea("seed", "Seed", 10, 5));
            // RejectAreas must be seeded through its concrete List implementation.
            var service = new S7CommPlusMetadataService(session); var firstError = initialError; Exception failure = null;
            try { Method("ReadMemoryArea", true).CreateDelegate<MemoryReader>(service)(areas, ref firstError, null, null, -1, 65536); }
            catch (Exception error) { failure = error; }
            yield return new { kind = "cpuMemoryHelperBehavior", mode, initialError, collection, firstError,
                areas = areas?.Select(area => new { key = area.Key, name = area.Name, total = area.TotalBytes.ToString(), used = area.UsedBytes.ToString() }),
                error = Fault(failure), replies, calls = session.Calls };
        }
        foreach (var mode in new[] { "nullBoth", "emptyNullPredicate", "nullPredicate", "nullObjectFound", "nullObjectMissing", "shadowChild", "root", "child", "absent" }) {
            shadowCalls = 0;
            PObject parent = mode == "shadowChild" ? new ShadowObject() : new PObject(1, 10, 0);
            parent.AddObject(new PObject(2, 20, 0));
            PObject[] objects = mode == "nullBoth" ? null : mode == "emptyNullPredicate" ? Array.Empty<PObject>()
                : mode.StartsWith("nullObject") ? new PObject[] { null, parent } : new[] { parent };
            var visited = new List<uint?>();
            Func<PObject, bool> predicate = mode is "nullBoth" or "emptyNullPredicate" or "nullPredicate" ? null : obj => {
                visited.Add(obj?.RelationId);
                return mode == "nullObjectFound" || obj?.RelationId == (mode == "root" ? 1 : mode is "child" or "shadowChild" ? 2 : 999);
            };
            PObject output = null; Exception failure = null;
            try { output = (PObject)Method("FindObject").Invoke(null, new object[] { objects, predicate }); }
            catch (TargetInvocationException error) { failure = error.InnerException; }
            yield return new { kind = "cpuTraversalHelperBehavior", mode, visited, found = output?.RelationId, shadowCalls, error = Fault(failure) };
        }
    }

    internal static IEnumerable<object> Generate() {
        foreach (var vector in CultureDecoding()) yield return vector;
        foreach (var vector in MemoryAndTraversal()) yield return vector;
        foreach (var method in new[] { "TryGetDouble", "TryGetMilliseconds", "TryGetInt32", "TryGetInt64" }) {
            var inputs = new (string type, string mode, PValue value)[] {
                ("USInt", "base", new ValueUSInt(8)), ("USInt", "shadow", new ShadowUSInt()),
                ("UInt", "base", new ValueUInt(8)), ("UInt", "shadow", new ShadowUInt()),
                ("UDInt", "base", new ValueUDInt(8)), ("UDInt", "shadow", new ShadowUDInt()),
                ("ULInt", "base", new ValueULInt(8)), ("ULInt", "shadow", new ShadowULInt()),
                ("SInt", "base", new ValueSInt(-8)), ("SInt", "shadow", new ShadowSInt()),
                ("Int", "base", new ValueInt(-8)), ("Int", "shadow", new ShadowInt()),
                ("DInt", "base", new ValueDInt(-8)), ("DInt", "shadow", new ShadowDInt()),
                ("LInt", "base", new ValueLInt(9007199254740993)), ("LInt", "shadow", new ShadowLInt()),
                ("Byte", "base", new ValueByte(8)), ("Byte", "shadow", new ShadowByte()),
                ("Word", "base", new ValueWord(8)), ("Word", "shadow", new ShadowWord()),
                ("DWord", "base", new ValueDWord(8)), ("DWord", "shadow", new ShadowDWord()),
                ("LWord", "base", new ValueLWord(9007199254740993)), ("LWord", "shadow", new ShadowLWord()),
                ("Real", "base", new ValueReal(1.1f)), ("Real", "shadow", new ShadowReal()),
                ("LReal", "base", new ValueLReal(2.5)), ("LReal", "shadow", new ShadowLReal()),
                ("Timespan", "base", new ValueTimespan(1500000)), ("Timespan", "shadow", new ShadowTimespan()),
                ("null", "unsupported", null), ("Bool", "unsupported", new ValueBool(true)),
                ("WString", "unsupported", new ValueWString("8")), ("Struct", "unsupported", new ValueStruct(1)),
                ("DIntArray", "unsupported", new ValueDIntArray(new[] { 8 })),
                ("LReal", "nan", new ValueLReal(double.NaN)), ("LReal", "infinity", new ValueLReal(double.PositiveInfinity)),
                ("LReal", "negativeInfinity", new ValueLReal(double.NegativeInfinity)),
                ("LReal", "above32", new ValueLReal(2147483648.0)), ("LReal", "above64", new ValueLReal(9223372036854775808.0)),
                ("LReal", "negativeZero", new ValueLReal(-0.0))
            };
            foreach (var input in inputs)
                yield return method == "TryGetInt32" ? Run(method, input.type, input.mode, input.value, 77)
                    : method == "TryGetInt64" ? Run(method, input.type, input.mode, input.value, 77L)
                    : Run(method, input.type, input.mode, input.value, 77.0);
        }
        foreach (var mode in new[] { "null", "scalar", "missing", "present", "presentNull", "unsigned", "shadow", "shadowMissing" }) {
            shadowCalls = 0; int id = mode == "unsigned" ? -1 : 12;
            ValueStruct structure = mode.StartsWith("shadow") ? new ShadowStruct() : new ValueStruct(1);
            PValue provided = mode == "presentNull" ? null : new ValueDInt(8);
            if (mode is not ("missing" or "shadowMissing")) structure.AddStructElement(unchecked((uint)id), provided);
            PValue input = mode == "null" ? null : mode == "scalar" ? new ValueDInt(8) : structure;
            var output = (PValue)new ValueBool(true);
            var success = Method("TryGetStructElement").CreateDelegate<ElementGetter>()(input, id, out output);
            yield return new { kind = "cpuStructHelperBehavior", mode, id, success, isNull = output == null,
                retainedElement = output == null || ReferenceEquals(output, provided), shadowCalls };
        }
        foreach (var mode in new[] { "null", "empty", "short", "nullName", "full" })
        foreach (var shadow in new[] { false, true }) {
            string[] input = mode == "null" ? null : mode == "empty" ? Array.Empty<string>()
                : mode == "short" ? new[] { "1", "2" } : new[] { "1", "2", mode == "nullName" ? null : "Project", "ignored" };
            shadowCalls = 0;
            var output = S7CommPlusMetadataService.GetOptionalCpuProjectName(shadow ? new ShadowNames(input) : new ValueWStringArray(input));
            yield return new { kind = "cpuProjectHelperBehavior", mode, shadow, input, output, shadowCalls };
        }
        foreach (var method in new[] { "ReadRequiredCycleTime", "ReadOptionalMemorySize" })
        foreach (var mode in new[] { "sendError", "unsupported", "normal", "negative", "nan", "above64" })
        foreach (var address in new[] { -1, 65536, 65543 }) {
            var session = new TisTraceParity.Session { CheckResult = 0 }; var replies = new List<object>();
            PValue value = mode == "unsupported" ? new ValueBool(true) : mode == "nan" ? new ValueLReal(double.NaN)
                : mode == "above64" ? new ValueLReal(9223372036854775808.0) : new ValueDInt(mode == "negative" ? -1500 : 1500);
            session.OnRequest = request => {
                if (mode == "sendError") { replies.Add(new { result = 17, hex = (string)null }); return 17; }
                var bytes = TisPollParity.Response(true, value).ToArray(); session.Reply = new MemoryStream(bytes);
                replies.Add(new { result = 0, hex = Convert.ToHexString(bytes).ToLowerInvariant() }); return 0;
            };
            var service = new S7CommPlusMetadataService(session); int? result = null; string output; Exception failure = null;
            if (method == "ReadRequiredCycleTime") {
                double milliseconds = 77;
                try { result = Method(method, true).CreateDelegate<Read<double>>(service)(address, out milliseconds); }
                catch (Exception error) { failure = error; }
                output = Number(milliseconds);
            } else {
                long memory = 77;
                try { result = Method(method, true).CreateDelegate<Read<long>>(service)(address, out memory); }
                catch (Exception error) { failure = error; }
                output = Number(memory);
            }
            yield return new { kind = "cpuReadHelperBehavior", method, mode, address, result, output, error = Fault(failure), replies, calls = session.Calls };
        }
    }
}

