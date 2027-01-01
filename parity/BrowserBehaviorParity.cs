using System.Collections;
using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;

// Run the production tree/flattening algorithms, including their retained partial state.
internal static class BrowserBehaviorParity
{
    const BindingFlags Instance = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;
    static object Field(object value, string name) => value.GetType().GetField(name, Instance).GetValue(value);
    static object Fields(object value) => value == null ? null : value.GetType().GetFields(BindingFlags.Instance | BindingFlags.Public)
        .ToDictionary(f => char.ToLowerInvariant(f.Name[0]) + f.Name[1..], f => f.GetValue(value));
    static object Element(PVartypeListElement value) => value == null ? null : new {
        value.LID, value.Softdatatype, value.AttributeFlags, value.BitoffsetinfoFlags,
        offsetType = value.OffsetInfoType?.GetType().Name.Replace("_", ""), offset = Fields(value.OffsetInfoType)
    };
    static object Object(PObject value) => value == null ? null : new {
        value.RelationId, names = value.VarnameList == null ? null : new { value.VarnameList.Names },
        elements = value.VartypeList == null ? null : new { elements = value.VartypeList.Elements?.Select(Element).ToArray() },
        attributes = value.Attributes.Select(a => new { key = a.Key, type = a.Value?.GetType().Name,
            value = a.Value?.GetType().GetMethod("GetValue", BindingFlags.Public | BindingFlags.Instance)?.Invoke(a.Value, null) }).ToArray()
    };
    static object Node(object node) => node == null ? null : new {
        nodeType = (int)(eNodeType)Field(node, "NodeType"), name = Field(node, "Name"),
        accessId = Field(node, "AccessId"), softdatatype = Field(node, "Softdatatype"), relationId = Field(node, "RelationId"),
        vte = Element((PVartypeListElement)Field(node, "Vte")), arrayAdrOffsetOpt = Field(node, "ArrayAdrOffsetOpt"),
        arrayAdrOffsetNonOpt = Field(node, "ArrayAdrOffsetNonOpt"),
        childs = ((IEnumerable)Field(node, "Childs"))?.Cast<object>().Select(Node).ToArray()
    };
    internal static IList Roots(Browser browser) => (IList)Field(Field(browser, "m_Root"), "Nodes");
    internal static object Tree(Browser browser) => Roots(browser).Cast<object>().Select(Node).ToArray();
    internal static object Info(VarInfo value) => new {
        value.Name, value.AccessSequence, value.SymbolCrc, value.Softdatatype, value.OptAddress, value.OptBitoffset,
        value.NonOptAddress, value.NonOptBitoffset, value.HmiVisible, value.HmiAccessible, value.ArrayElementCount, value.MaxStringLength,
        ArrayDimensions = value.ArrayDimensions?.Select(d => new { d.LowerBound, d.ElementCount, d.UpperBound }).ToArray(),
        SymbolCrcPath = value.SymbolCrcPath?.Select(p => new { p.MemberName, p.Softdatatype, p.IsArray, p.ElementSoftdatatype, p.LowerBound }).ToArray(),
        value.ContainsIndexedArray
    };
    internal static object Error(Action action) {
        try { action(); return null; }
        catch (Exception e) {
            while (e is TargetInvocationException && e.InnerException != null) e = e.InnerException;
            return new { type = e.GetType().Name, message = e.Message, paramName = (e as ArgumentException)?.ParamName };
        }
    }
    internal static PVartypeListElement Element(uint datatype, POffsetInfoType offset) => new() {
        LID = 7, Softdatatype = datatype, OffsetInfoType = offset, AttributeFlags = 0xa83, BitoffsetinfoFlags = 0x59
    };
    internal static PObject Container(uint id, params PVartypeListElement[] elements) => new(id, 0, 0) {
        VartypeList = new() { Elements = elements.ToList() },
        VarnameList = new() { Names = elements.Select((_, i) => "Member" + i).ToList() }
    };
    static object Run(string name, List<PObject> objects, bool expand = false, bool root = true, int builds = 1) {
        var browser = new Browser(expand);
        browser.SetTypeInfoContainerObjects(objects);
        if (root) browser.AddBlockNode(eNodeType.Root, null, 0xffffffff, 1);
        var input = new { mode = "tree", expand, builds, roots = Tree(browser), objects = objects?.Select(Object).ToArray() };
        var before = browser.GetVarInfoList();
        var treeErrors = new List<object>();
        for (int i = 0; i < builds; i++) treeErrors.Add(Error(browser.BuildTree));
        var tree = Tree(browser);
        var flatError = Error(browser.BuildFlatList);
        var list = browser.GetVarInfoList();
        var flat = list?.Select(Info).ToArray();
        var repeatFlatError = Error(browser.BuildFlatList);
        return new { kind = "browserBehavior", input = name, recipe = input, expected = new {
            initiallyNull = before == null, retainedObjects = ReferenceEquals(objects, Field(browser, "m_objs")),
            treeErrors, tree, flatError, flat, repeatFlatError,
            replacedFlatList = !ReferenceEquals(list, browser.GetVarInfoList()),
            repeatFlat = browser.GetVarInfoList()?.Select(Info).ToArray()
        } };
    }
    static object Size(string name, PVartypeListElement element) {
        var browser = new Browser(); object result = null;
        var error = Error(() => result = typeof(Browser).GetMethod("GetSizeOfDatatype", Instance).Invoke(browser, new object[] { element }));
        return new { kind = "browserBehavior", input = name, recipe = new { mode = "size", element = Element(element) }, expected = new { result, error } };
    }
    internal static object MakeNode(eNodeType type, string name, PVartypeListElement element, params object[] children) {
        var node = Activator.CreateInstance(typeof(Browser).GetNestedType("Node", BindingFlags.NonPublic));
        node.GetType().GetField("NodeType").SetValue(node, type);
        node.GetType().GetField("Name").SetValue(node, name);
        node.GetType().GetField("AccessId").SetValue(node, uint.MaxValue);
        node.GetType().GetField("Vte").SetValue(node, element);
        node.GetType().GetField("Softdatatype").SetValue(node, element?.Softdatatype ?? Softdatatype.S7COMMP_SOFTDATATYPE_DINT);
        var childs = (IList)Field(node, "Childs"); foreach (var child in children) childs.Add(child);
        return node;
    }
    static object Flat(string name, object[] nodes) {
        var browser = new Browser(); foreach (var node in nodes) Roots(browser).Add(node);
        var input = Tree(browser);
        var error = Error(browser.BuildFlatList);
        return new { kind = "browserBehavior", input = name, recipe = new { mode = "flat", roots = input },
            expected = new { error, flat = browser.GetVarInfoList()?.Select(Info).ToArray() } };
    }
    static object Path(List<S7CommPlusSymbolCrc.PathSegment> path) => path?.Select(p => new {
        p.MemberName, p.Softdatatype, p.IsArray, p.ElementSoftdatatype, p.LowerBound
    }).ToArray();
    static List<S7CommPlusSymbolCrc.PathSegment> CrcPath(int shape) => shape switch {
        0 => null, 1 => new(), 2 => new() { default },
        3 => new() { S7CommPlusSymbolCrc.PathSegment.Member("Parent", Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT) },
        _ => new() { S7CommPlusSymbolCrc.PathSegment.Member("Parent", Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT),
            S7CommPlusSymbolCrc.PathSegment.Array("Array", Softdatatype.S7COMMP_SOFTDATATYPE_DINT, -2) }
    };
    static object Replace(int shape, object node) {
        var path = CrcPath(shape); List<S7CommPlusSymbolCrc.PathSegment> result = null;
        var input = new { mode = "replace", node = Node(node), path = Path(path) };
        var error = Error(() => result = (List<S7CommPlusSymbolCrc.PathSegment>)typeof(Browser).GetMethod("ReplaceLastCrcSegmentWithArray", BindingFlags.Static | BindingFlags.NonPublic)
            .Invoke(null, new object[] { node, path }));
        return new { kind = "browserBehavior", input = "replace-" + shape + "-" + (node == null ? "null" : Field(node, "NodeType")), recipe = input,
            expected = new { error, result = Path(result), originalPath = Path(path),
                detached = result != null && !ReferenceEquals(result, path),
                retainedEarlierValue = result != null && result.Count > 1 && result[0].Equals(path[0]) } };
    }
    static object DirectFlat(eNodeType type, int shape, bool initialized) {
        var browser = new Browser(); if (initialized) browser.BuildFlatList();
        var node = MakeNode(type, null, Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT,
            new POffsetInfoType_Array1Dim { ArrayElementCount = 2, ArrayLowerBounds = -7, OptimizedAddress = uint.MaxValue, NonoptimizedAddress = 8 }));
        var path = CrcPath(shape);
        var input = new { mode = "directFlat", node = Node(node), path = Path(path), initialized };
        var error = Error(() => typeof(Browser).GetMethod("AddFlatSubnodes", Instance).Invoke(browser,
            new object[] { node, null, null, uint.MaxValue, uint.MaxValue, path, false, false, true, 0u, 0u }));
        return new { kind = "browserBehavior", input = $"direct-flat-{type}-{shape}-{initialized}", recipe = input,
            expected = new { error, flat = browser.GetVarInfoList()?.Select(Info).ToArray(), originalPath = Path(path) } };
    }
    internal static IEnumerable<object> Generate() {
        yield return new { kind = "browserBehavior", input = "defaults", recipe = new { mode = "defaults" }, expected = new {
            info = Info(new VarInfo()), sharedEmptyDimensions = ReferenceEquals(new VarInfo().ArrayDimensions, new VarInfo().ArrayDimensions),
            initiallyNull = new Browser().GetVarInfoList() == null,
            rootDefaultNull = Field(Activator.CreateInstance(typeof(Browser).GetNestedType("VarRoot", BindingFlags.NonPublic)), "Nodes") == null,
            node = Node(Activator.CreateInstance(typeof(Browser).GetNestedType("Node", BindingFlags.NonPublic)))
        } };
        yield return Run("null-objects-no-root", null, root: false);
        yield return Run("null-objects", null);
        yield return Run("empty-objects", new());
        yield return Run("null-object", new() { null });
        yield return Run("no-vartypes", new() { new PObject(1, 0, 0) });
        var scalar = Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT, new POffsetInfoType_Std { OptimizedAddress = uint.MaxValue, NonoptimizedAddress = 8 });
        yield return Run("duplicates-repeated-build", new() { Container(1, scalar), Container(1) }, builds: 2);
        for (int flags = 0; flags < 8; flags++)
            yield return Run("flags-without-interface-" + flags, new() { Container(1, Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT,
                new BrowserOffsetFlags { One = (flags & 1) != 0, Multi = (flags & 2) != 0, Relation = (flags & 4) != 0 })) }, true);
        foreach (var variant in new[] { "names-null", "names-list-null", "names-short", "element-null", "elements-null", "offset-null" }) {
            var obj = Container(1, scalar, scalar);
            switch (variant) {
                case "names-null": obj.VarnameList = null; break;
                case "names-list-null": obj.VarnameList.Names = null; break;
                case "names-short": obj.VarnameList.Names.RemoveAt(1); break;
                case "element-null": obj.VartypeList.Elements[1] = null; break;
                case "elements-null": obj.VartypeList.Elements = null; break;
                case "offset-null": obj.VartypeList.Elements[1] = Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT, null); break;
            }
            yield return Run(variant, new() { obj });
        }
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_DINT, Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, Softdatatype.S7COMMP_SOFTDATATYPE_STRING, Softdatatype.S7COMMP_SOFTDATATYPE_WSTRING })
        foreach (var expand in new[] { false, true })
        foreach (var count in new uint[] { 0, 1, 5 })
        foreach (var offset in new POffsetInfoType[] {
            new POffsetInfoType_Array1Dim { ArrayElementCount = count, ArrayLowerBounds = int.MinValue, UnspecifiedOffsetinfo1 = ushort.MaxValue },
            new POffsetInfoType_Struct1Dim { ArrayElementCount = count, ArrayLowerBounds = int.MaxValue, RelationId = 2 },
            new POffsetInfoType_FbArray { ArrayElementCount = count, RelationId = 2 }
        }) {
            var related = Container(2, scalar); related.AddAttribute(Ids.TI_TComSize, new ValueUDInt(uint.MaxValue));
            yield return Run($"one-{datatype}-{expand}-{count}-{offset.GetType().Name}", new() { Container(1, Element(datatype, offset)), related }, expand);
        }
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_DINT, Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL })
        foreach (var expand in new[] { false, true })
        foreach (var count in new uint[] { 0, 1, 7 })
        foreach (var counts in new uint[][] { null, Array.Empty<uint>(), new uint[] { 2 }, new uint[] { 2, 2, 0, 0, 0 },
            new uint[] { 2, 2, 0, 0, 0, 0 }, new uint[] { 0, 2, 0, 0, 0, 0 }, new uint[] { 2, 0, 2, 0, 0, 0 },
            new uint[] { 0, 0, 0, 0, 0, 0 }, new uint[] { 2, 2, 0, 0, 0, 0, 3 } })
        foreach (var bounds in new int[][] { null, Array.Empty<int>(), new[] { -2 }, new[] { -2, 10, 3, 4, 5, 6, 7 } }) {
            var offset = new POffsetInfoType_ArrayMDim { ArrayElementCount = count, MdimArrayElementCount = counts,
                MdimArrayLowerBounds = bounds, ArrayLowerBounds = -20 };
            yield return Run($"multi-{datatype}-{expand}-{count}-{(counts == null ? "null" : string.Join(',', counts))}-{(bounds == null ? "null" : bounds.Length)}",
                new() { Container(1, Element(datatype, offset)) }, expand);
        }
        foreach (var size in new PValue[] { null, new ValueBool(true), new ValueRID(12), new ValueDInt(-1), new ValueUDInt(uint.MaxValue) })
        foreach (var expand in new[] { false, true }) {
            var related = Container(2, scalar); related.AddAttribute(Ids.TI_TComSize, size);
            yield return Run("struct-size-" + (size?.GetType().Name ?? "null") + "-" + expand,
                new() { Container(1, Element(Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, new POffsetInfoType_Struct1Dim { RelationId = 2, ArrayElementCount = 3 })), related }, expand);
        }
        foreach (var expand in new[] { false, true })
        foreach (var bounds in new int[][] { null, Array.Empty<int>(), new[] { -2 }, new[] { -2, 3, 0, 0, 0, 0 } }) {
            var offset = new POffsetInfoType_StructMDim { ArrayElementCount = 2, RelationId = 2,
                MdimArrayElementCount = new uint[] {2,1,0,0,0,0}, MdimArrayLowerBounds = bounds };
            var related = Container(2, scalar); related.AddAttribute(Ids.TI_TComSize, new ValueUDInt(12));
            yield return Run("struct-multi-bounds-" + expand + "-" + (bounds == null ? "null" : bounds.Length),
                new() { Container(1, Element(Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT, offset)), related }, expand);
        }
        foreach (var datatype in new[] { Softdatatype.S7COMMP_SOFTDATATYPE_STRING, Softdatatype.S7COMMP_SOFTDATATYPE_WSTRING, Softdatatype.S7COMMP_SOFTDATATYPE_DINT })
        foreach (var offset in new POffsetInfoType[] { null, new POffsetInfoType_Std(), new POffsetInfoType_String(),
            new POffsetInfoType_Array1Dim { UnspecifiedOffsetinfo1 = ushort.MaxValue }, new POffsetInfoType_ArrayMDim { UnspecifiedOffsetinfo1 = ushort.MaxValue },
            new POffsetInfoType_Struct1Dim(), new POffsetInfoType_StructMDim() })
            yield return Size($"size-{datatype}-{offset?.GetType().Name ?? "null"}", Element(datatype, offset));
        yield return Size("size-null-element", null);
        foreach (var type in Enum.GetValues<eNodeType>())
        foreach (var missing in new[] { "valid", "vte", "offset", "childs", "child", "name" }) {
            var element = Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT, missing == "offset" ? null : new POffsetInfoType_Std { OptimizedAddress = uint.MaxValue });
            var leaf = MakeNode(type, missing == "name" ? null : "Leaf", missing == "vte" ? null : element);
            if (missing == "childs") leaf.GetType().GetField("Childs").SetValue(leaf, null);
            if (missing == "child") ((IList)Field(leaf, "Childs")).Add(null);
            yield return Flat($"flat-{type}-{missing}", new[] { MakeNode(eNodeType.Root, "Root", null, leaf) });
        }
        yield return Flat("flat-partial-state", new[] { MakeNode(eNodeType.Root, "Root", null,
            MakeNode(eNodeType.Var, "Good", scalar), MakeNode(eNodeType.Var, "Bad", null)) });
        for (int shape = 0; shape < 5; shape++) {
            yield return Replace(shape, null);
            foreach (var type in Enum.GetValues<eNodeType>()) {
                yield return Replace(shape, MakeNode(type, "Node", scalar));
                foreach (var initialized in new[] { false, true }) yield return DirectFlat(type, shape, initialized);
            }
        }
    }
}

namespace S7CommPlusDriver {
    // Flags are virtual; CLR interface identity does not follow their results.
    public sealed class BrowserOffsetFlags : POffsetInfoType {
        public bool One, Multi, Relation;
        public override bool Is1Dim() => One;
        public override bool IsMDim() => Multi;
        public override bool HasRelation() => Relation;
    }
}
