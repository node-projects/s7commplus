using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.ClientApi;

internal static class AggregateTagBehaviorParity
{
    private class DerivedDInt : PlcTagDInt { public DerivedDInt(string name) : base(name, new ItemAddress(), 123) {} }
    private class ReadOnlyTag : PlcTag {
        public int Value => 7;
        public ReadOnlyTag(string name) : base(name, new ItemAddress(), 123) {}
        public override void ProcessReadResult(object obj, ulong error) {}
        internal override PValue GetWriteValue() => new ValueDInt(Value);
    }
    private class GetterFaultTag : PlcTag {
        public int Value { get => throw new InvalidOperationException("Getter failed."); set {} }
        public GetterFaultTag(string name) : base(name, new ItemAddress(), 123) {}
        public override void ProcessReadResult(object obj, ulong error) {}
        internal override PValue GetWriteValue() => new ValueDInt(0);
    }
    private class MutationTag : PlcTag {
        private int stored;
        internal Action OnGet, OnSet;
        public int Value { get { var action = OnGet; OnGet = null; action?.Invoke(); return stored; }
            set { stored = value; var action = OnSet; OnSet = null; action?.Invoke(); } }
        public MutationTag(string name, int value) : base(name, new ItemAddress(), 123) { Value = value; }
        public override void ProcessReadResult(object obj, ulong error) {}
        internal override PValue GetWriteValue() => new ValueDInt(Value);
    }
    private static object Fault(Exception error) => error == null ? null : new {
        type = error.GetType().Name, message = error.Message, parameter = (error as ArgumentException)?.ParamName, inner = Fault(error.InnerException) };
    private static readonly string[] Names = typeof(PlcTag).Assembly.GetTypes().Where(t => t.BaseType == typeof(PlcTag) && t.IsPublic)
        .Select(t => t.Name.Substring(6)).OrderBy(n => n, StringComparer.Ordinal).ToArray();
    private static object ConvertValue(object value)
    {
        if (value is DateTime date) return date.Ticks.ToString();
        if (value is long l) return l.ToString(); if (value is ulong u) return u.ToString();
        if (value is char c) return c.ToString();
        // Serialize finite Single values as Double so JSON retains their mathematical value,
        // rather than the shorter Single decimal text which a JavaScript parser reads as Double.
        if (value is float f) return float.IsFinite(f) ? (object)(double)f : f.ToString(System.Globalization.CultureInfo.InvariantCulture);
        if (value is double d && !double.IsFinite(d)) return d.ToString(System.Globalization.CultureInfo.InvariantCulture);
        if (value is Array array) return array.Cast<object>().Select(ConvertValue).ToArray();
        return value;
    }
    private static object Seed(Type type, int index)
    {
        if (type.IsArray) { var values = Array.CreateInstance(type.GetElementType(), 2); for (var i = 0; i < 2; i++) values.SetValue(Seed(type.GetElementType(), index + i), i); return values; }
        if (type == typeof(DateTime)) return new DateTime(2001, 2, 3, 4, 5, index + 1).AddTicks(1234567);
        if (type == typeof(string)) return index == 0 ? "A" : "B";
        if (type == typeof(char)) return (char)('A' + index);
        if (type == typeof(bool)) return index % 2 == 0;
        return Convert.ChangeType(index + 1, type);
    }
    private static PlcTag Create(string type, string name, int index = 0)
    {
        if (type == "null") return null;
        if (type == "ReadOnlyTag") return new ReadOnlyTag(name);
        if (type == "GetterFaultTag") return new GetterFaultTag(name);
        PlcTag tag;
        if (type == "DerivedDInt") tag = new DerivedDInt(name);
        else {
            var runtime = typeof(PlcTag).Assembly.GetType("S7CommPlusDriver.ClientApi.PlcTag" + type);
            var constructor = runtime.GetConstructors().Single(); var parameters = constructor.GetParameters();
            var args = new object[parameters.Length]; args[0] = name; args[1] = new ItemAddress(); args[2] = 123u;
            for (var i = 3; i < args.Length; i++) args[i] = parameters[i].DefaultValue;
            tag = (PlcTag)constructor.Invoke(args);
        }
        var property = tag.GetType().GetProperty("Value"); if (property != null) property.SetValue(tag, Seed(property.PropertyType, index));
        if (tag is PlcTagDTL dtl) { dtl.ValueNanosecond = (uint)(10 + index); dtl.DTLInterfaceTimestamp = (ulong)(20 + index); }
        tag.Quality = 0x80; tag.LastReadError = 55; tag.LastWriteError = 77; return tag;
    }
    private static object State(PlcTag tag)
    {
        if (tag == null) return null;
        var property = tag.GetType().GetProperty("Value"); object value = null; Exception valueError = null;
        try { if (property != null) value = property.GetValue(tag); } catch (Exception error) { valueError = error; }
        return new { value = ConvertValue(value), valueError = Fault(valueError), quality = tag.Quality,
            lastReadError = tag.LastReadError.ToString(), lastWriteError = tag.LastWriteError.ToString(), aggregate = ConvertValue(tag.AggregateValue),
            mirrored = ReferenceEquals(tag.AggregateValue, value), ns = tag is PlcTagDTL d ? new uint[] { d.ValueNanosecond } : tag is PlcTagDTLArray a ? a.ValueNanosecond : null,
            timestamps = tag is PlcTagDTL ds ? new[] { ds.DTLInterfaceTimestamp.ToString() }
                : tag is PlcTagDTLArray da ? da.DTLInterfaceTimestamps.Select(v => v.ToString()).ToArray() : null };
    }
    private static object Execute(string operation, string parentType, string[] childTypes, string scenario = "normal", ulong code = 0)
    {
        var parent = Create(parentType, "Parent");
        // Seed a prior aggregate via the actual implementation to test failed-read retention.
        parent.SetAggregateElements(new[] { Create("DInt", "Old0"), Create("DInt", "Old1", 1) });
        try { parent.CompleteAggregateRead(0); } catch {}
        parent.Quality = 0x80; parent.LastReadError = 55; parent.LastWriteError = 77;
        var children = childTypes.Select((type, i) => Create(type, "Child" + i, i)).ToArray();
        if (scenario == "readSetterFailure") children[1] = new PlcTagWString("Child1", new ItemAddress(), 123, ushort.MaxValue) {
            Value = new string('A', 255), Quality = 0x80, LastReadError = 55, LastWriteError = 77 };
        if (scenario == "readDateFailure") ((PlcTagDTL)children[1]).Value = new DateTime(1970, 1, 1);
        var property = parent.GetType().GetProperty("Value");
        if (scenario == "nullValue") {
            if (parent is PlcTagStringArray) {
                parent = new PlcTagStringArray("Parent", new ItemAddress(), 123);
                parent.SetAggregateElements(new[] { Create("DInt", "Old0"), Create("DInt", "Old1", 1) }); parent.CompleteAggregateRead(0);
                parent.Quality = 0x80; parent.LastReadError = 55; parent.LastWriteError = 77;
            } else property.SetValue(parent, null);
        }
        if (scenario.StartsWith("length")) {
            var count = int.Parse(scenario.Substring(6)); var values = Array.CreateInstance(property.PropertyType.GetElementType(), count);
            for (var i = 0; i < count; i++) values.SetValue(Seed(property.PropertyType.GetElementType(), i), i);
            property.SetValue(parent, values);
        }
        if (scenario == "nullString") { ((PlcTagStringArray)parent).Value[0] = null; ((PlcTagStringArray)parent).Value[1] = "A"; }
        if (scenario == "writeDateFailure") ((PlcTagDTLArray)parent).Value = new[] { new DateTime(2001,2,3), DateTime.MinValue };
        if (scenario == "writeNsFailure") ((PlcTagDTLArray)parent).ValueNanosecond = new uint[] { 123, uint.MaxValue };
        if (scenario == "writeStampFailure") ((PlcTagDTLArray)parent).DTLInterfaceTimestamps = new ulong[] { 1 };
        if (scenario == "longString") {
            ((PlcTagStringArray)parent).Value = new[] { "A", new string('B', 254) };
            children[1] = new PlcTagString("Child1", new ItemAddress(), 123, 1) { Value = "B", Quality = 0x80, LastReadError = 55, LastWriteError = 77 };
        }
        if (scenario == "byteChar") ((PlcTagByteArray)parent).Value = new byte[] { 65, 255 };
        if (scenario == "stringLength") children[1] = new PlcTagString("Child1", new ItemAddress(), 123, 1) { Value = "B" };
        Exception failure = null;
        try {
            parent.SetAggregateElements(children);
            if (operation == "read") parent.CompleteAggregateRead(code);
            else if (operation == "write") parent.PrepareAggregateWrite();
            else if (operation == "setNull") parent.SetAggregateElements(null);
            else if (operation == "diagnostic") _ = parent.ToString();
        } catch (Exception error) { failure = error; }
        return new { kind = "aggregateTagBehavior", operation, parentType, childTypes, scenario, code = code.ToString(),
            error = Fault(failure), parent = State(parent), children = children.Select(State).ToArray(), sharesElements = ReferenceEquals(parent.AggregateElements, children) };
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var parent in Names) foreach (var child in Names) yield return Execute("read", parent, new[] { child, child });
        foreach (var first in Names) foreach (var second in Names) yield return Execute("read", "Pointer", new[] { first, second });
        foreach (var parent in Names.Where(n => Create(n, "Test").GetType().GetProperty("Value")?.PropertyType.IsArray == true))
        foreach (var child in Names) yield return Execute("write", parent, new[] { child, child });
        foreach (var operation in new[] { "read", "write" }) foreach (var parent in new[] { "DIntArray", "StringArray", "DTLArray", "DateAndTimeArray", "Pointer", "S5Time" })
        foreach (var childTypes in new[] { Array.Empty<string>(), new[] { "null", "DInt" }, new[] { "DInt", "null" }, new[] { "DInt", "DerivedDInt" },
            new[] { "DerivedDInt", "DInt" }, new[] { "ReadOnlyTag", "ReadOnlyTag" },
            new[] { "GetterFaultTag", "GetterFaultTag" }, new[] { "S5Time", "DInt" }, new[] { "DTL", "DateAndTime" } }) yield return Execute(operation, parent, childTypes);
        foreach (var code in new ulong[] { 123, ulong.MaxValue }) foreach (var parent in Names) yield return Execute("read", parent, new[] { "null", "DInt" }, code: code);
        foreach (var parent in new[] { "DIntArray", "StringArray", "Pointer" }) foreach (var scenario in new[] { "nullValue", "length0", "length1", "length3" })
            yield return Execute("write", parent, new[] { "DInt", "DInt" }, scenario);
        foreach (var target in Names) yield return Execute("write", "StringArray", new[] { target, target }, "nullString");
        yield return Execute("setNull", "DIntArray", new[] { "DInt", "DInt" });
        yield return Execute("read", "StringArray", new[] { "WString", "WString" }, "readSetterFailure");
        yield return Execute("read", "DateAndTimeArray", new[] { "DTL", "DTL" }, "readDateFailure");
        yield return Execute("write", "DTLArray", new[] { "DTL", "DTL" }, "writeDateFailure");
        yield return Execute("write", "DTLArray", new[] { "DTL", "DTL" }, "writeNsFailure");
        yield return Execute("write", "DTLArray", new[] { "DTL", "DTL" }, "writeStampFailure");
        yield return Execute("write", "StringArray", new[] { "String", "String" }, "longString");
        yield return Execute("write", "ByteArray", new[] { "Char", "WChar" }, "byteChar");
        foreach (var operation in new[] { "read", "write", "diagnostic" }) foreach (var children in new[] { new[] { "DateAndTime", "DateAndTime" }, new[] { "DTL", "DateAndTime" }, new[] { "DTL", "null" } })
            yield return Execute(operation, "DTLArray", children);
    }
    private static string FloatingBits(PlcTag tag)
    {
        var property = tag.GetType().GetProperty("Value"); if (property == null) return null;
        if (property.PropertyType == typeof(float)) return unchecked((uint)BitConverter.SingleToInt32Bits((float)property.GetValue(tag))).ToString("x8");
        if (property.PropertyType == typeof(double)) return unchecked((ulong)BitConverter.DoubleToInt64Bits((double)property.GetValue(tag))).ToString("x16");
        return null;
    }
    internal static IEnumerable<object> GenerateNumericBoundaries()
    {
        var inputs = new List<(string parent, string input, object value)>();
        foreach (var parent in new[] { "ByteArray", "WordArray", "IntArray", "SIntArray", "DIntArray", "UDIntArray" }) {
            var type = Create(parent, "Test").GetType().GetProperty("Value").PropertyType.GetElementType();
            var limits = type == typeof(byte) ? new long[] { 0, 0, byte.MaxValue } : type == typeof(ushort) ? new long[] { 0, 0, ushort.MaxValue }
                : type == typeof(short) ? new long[] { 0, short.MinValue, short.MaxValue } : type == typeof(sbyte) ? new long[] { 0, sbyte.MinValue, sbyte.MaxValue }
                : type == typeof(int) ? new long[] { 0, int.MinValue, int.MaxValue } : new long[] { 0, 0, uint.MaxValue };
            foreach (var input in limits) inputs.Add((parent, input.ToString(), Convert.ChangeType(input, type)));
        }
        var patterns = "00000000 80000000 00000001 007fffff 00800000 3fa00000 7f7fffff 7f800000 ff800000 7f800001 7fc00001 7fffffff ff800001 ffc12345".Split(' ');
        foreach (var input in patterns) inputs.Add(("RealArray", input, BitConverter.Int32BitsToSingle(unchecked((int)Convert.ToUInt32(input, 16)))));
        foreach (var (parentType, input, value) in inputs) foreach (var childType in Names) {
            var parent = Create(parentType, "Parent"); var children = new[] { Create(childType, "Child0"), Create(childType, "Child1", 1) };
            var property = parent.GetType().GetProperty("Value"); var values = Array.CreateInstance(property.PropertyType.GetElementType(), 2);
            values.SetValue(value, 0); values.SetValue(value, 1); property.SetValue(parent, values);
            parent.SetAggregateElements(children); Exception failure = null;
            try { parent.PrepareAggregateWrite(); } catch (Exception error) { failure = error; }
            yield return new { kind = "aggregateNumericBoundary", operation = "write", parentType, childType, input,
                error = Fault(failure), parent = State(parent), children = children.Select(State).ToArray(), bits = children.Select(FloatingBits).ToArray() };
        }
        foreach (var input in patterns) foreach (var childType in new[] { "Real", "LReal" }) {
            var parent = Create("RealArray", "Parent"); var children = new[] { Create(childType, "Child0"), Create(childType, "Child1", 1) };
            var value = BitConverter.Int32BitsToSingle(unchecked((int)Convert.ToUInt32(input, 16)));
            foreach (var child in children) child.GetType().GetProperty("Value").SetValue(child, value);
            parent.SetAggregateElements(children); Exception failure = null;
            try { parent.CompleteAggregateRead(0); } catch (Exception error) { failure = error; }
            var values = (Array)parent.AggregateValue;
            var aggregateBits = values.Cast<object>().Select(v => v is float f ? unchecked((uint)BitConverter.SingleToInt32Bits(f)).ToString("x8")
                : unchecked((ulong)BitConverter.DoubleToInt64Bits((double)v)).ToString("x16")).ToArray();
            yield return new { kind = "aggregateNumericBoundary", operation = "read", parentType = "RealArray", childType, input,
                error = Fault(failure), parent = State(parent), children = children.Select(State).ToArray(), bits = children.Select(FloatingBits).ToArray(), aggregateBits };
        }
    }
    internal static IEnumerable<object> GenerateCollectionMutations()
    {
        foreach (var operation in new[] { "read", "write" }) foreach (var position in new[] { 0, 1 })
        foreach (var mode in new[] { "none", "clear", "shrink", "grow", "replace", "mutateValues", "replaceParent", "throw" }) {
            var parent = (PlcTagDIntArray)Create("DIntArray", "Parent");
            parent.SetAggregateElements(new[] { Create("DInt", "Old0"), Create("DInt", "Old1", 1) }); parent.CompleteAggregateRead(0);
            parent.Quality = 0x80; parent.LastReadError = 55; parent.LastWriteError = 77; parent.Value = new[] { 101, 102 };
            var children = new List<PlcTag> { new MutationTag("Child0", 1), new MutationTag("Child1", 2) };
            Action action = () => {
                if (mode == "clear") children.Clear();
                else if (mode == "shrink") children.RemoveAt(children.Count - 1);
                else if (mode == "grow") children.Add(new MutationTag("Added", 9));
                else if (mode == "replace") children[1] = new MutationTag("Replacement", 9);
                else if (mode == "mutateValues") parent.Value[1] = 99;
                else if (mode == "replaceParent") parent.Value = new[] { 7, 8 };
                else if (mode == "throw") throw new InvalidOperationException("Mutation failed.");
            };
            if (operation == "read") ((MutationTag)children[position]).OnGet = action;
            else ((MutationTag)children[position]).OnSet = action;
            parent.SetAggregateElements(children); Exception failure = null;
            try { if (operation == "read") parent.CompleteAggregateRead(0); else parent.PrepareAggregateWrite(); } catch (Exception error) { failure = error; }
            yield return new { kind = "aggregateCollectionMutation", operation, position, mode, error = Fault(failure), parent = State(parent),
                children = children.Select(State).ToArray(), count = children.Count, sharesElements = ReferenceEquals(parent.AggregateElements, children) };
        }
    }
}
