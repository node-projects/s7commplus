using System.Collections;
using System.Reflection;
using System.Runtime.CompilerServices;
using S7CommPlusDriver;
using static BrowserBehaviorParity;

internal static class BrowserTraversalParity
{
    delegate void Calculate(S7CommPlusProtocolSession session, ref string symbol, PVartypeListElement type, VarInfo info);
    const BindingFlags Fields = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;
    static object Get(object value, string field) => value.GetType().GetField(field, Fields).GetValue(value);
    static void Set(object value, string field, object replacement) => value.GetType().GetField(field, Fields).SetValue(value, replacement);
    static IList EmptyLike(IList list) => (IList)Activator.CreateInstance(list.GetType());
    static PVartypeListElement Scalar() => Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT, new POffsetInfoType_Std { OptimizedAddress = 4, NonoptimizedAddress = 8 });

    static object Mutation(string phase, string kind, string target, string mutation, string hook, bool expand) {
        var trace = new List<string>();
        var browser = new Browser(expand);
        var originalRoots = Roots(browser);
        var rootHolder = Get(browser, "m_Root");
        var element = Element(kind == "oneStruct" ? Softdatatype.S7COMMP_SOFTDATATYPE_STRUCT : Softdatatype.S7COMMP_SOFTDATATYPE_DINT, null);
        var rootObject = Container(1, element, Scalar());
        var objects = new List<PObject> { rootObject, Container(2, Scalar()) };
        objects[1].AddAttribute(Ids.TI_TComSize, new ValueUDInt(12));
        var originalElements = rootObject.VartypeList.Elements;
        var originalNames = rootObject.VarnameList.Names;
        object rootNode;
        if (phase == "tree") {
            browser.AddBlockNode(eNodeType.Root, "Root", 0x8a0e0001, 1);
            rootNode = originalRoots[0];
        } else {
            rootNode = MakeNode(eNodeType.Root, "Root", null,
                MakeNode(eNodeType.PrimitiveArray, "Array", element), MakeNode(eNodeType.Var, "Other", Scalar()));
            originalRoots.Add(rootNode);
        }
        var originalChildren = (IList)Get(rootNode, "Childs");
        bool armed = true, fired = false;
        void OnCall(string name) {
            trace.Add(name);
            if (!armed || name != hook) return;
            armed = false; fired = true;
            if (mutation == "throw") throw new InvalidOperationException("Traversal hook failed.");
            IList list = target switch { "objects" => objects, "elements" => originalElements,
                "names" => originalNames, "roots" => originalRoots, _ => originalChildren };
            object added = target switch {
                "objects" => Container(3, Scalar()), "elements" => Scalar(), "names" => "Added",
                _ => MakeNode(eNodeType.Root, "Added", null)
            };
            switch (mutation) {
                case "append": list.Add(added); if (target == "elements") originalNames.Add("Added"); break;
                case "remove": list.RemoveAt(0); break;
                case "clear": list.Clear(); break;
                case "replace": list[0] = added; break;
                case "replaceSame": list[0] = list[0]; break;
                case "replaceList":
                    var replacement = EmptyLike(list);
                    switch (target) {
                        case "objects": browser.SetTypeInfoContainerObjects((List<PObject>)replacement); break;
                        case "elements": rootObject.VartypeList.Elements = (List<PVartypeListElement>)replacement; break;
                        case "names": rootObject.VarnameList.Names = (List<string>)replacement; break;
                        case "roots": Set(rootHolder, "Nodes", replacement); break;
                        default: Set(rootNode, "Childs", replacement); break;
                    }
                    break;
            }
        }
        element.OffsetInfoType = new BrowserTraversalOffset(kind, OnCall);
        browser.SetTypeInfoContainerObjects(objects);
        object treeError = phase == "tree" ? Error(browser.BuildTree) : null;
        var tree = Tree(browser);
        object flatError = Error(browser.BuildFlatList);
        return new { kind = "browserTraversal", input = $"{phase}-{kind}-{target}-{mutation}-{hook}-{expand}",
            recipe = new { phase, kind, target, mutation, hook, expand }, expected = new {
                treeError, tree, flatError, flat = browser.GetVarInfoList()?.Select(Info).ToArray(), trace, fired,
                objectsRetained = ReferenceEquals(objects, Get(browser, "m_objs")),
                elementsRetained = ReferenceEquals(originalElements, rootObject.VartypeList.Elements),
                namesRetained = ReferenceEquals(originalNames, rootObject.VarnameList.Names),
                rootsRetained = ReferenceEquals(originalRoots, Roots(browser)),
                childrenRetained = ReferenceEquals(originalChildren, Get(rootNode, "Childs")),
                objects = ((List<PObject>)Get(browser, "m_objs")).Select(o => o.RelationId).ToArray(),
                elementCount = rootObject.VartypeList.Elements.Count, names = rootObject.VarnameList.Names.ToArray()
            } };
    }
    static object Inheritance(string type, bool expand) {
        var trace = new List<string>(); Action<string> log = trace.Add;
        POffsetInfoType offset = type switch {
            "hiddenOne" => new BrowserHiddenArray1Dim(log), "remappedOne" => new BrowserRemappedArray1Dim(log),
            "hiddenMulti" => new BrowserHiddenArrayMDim(log), "remappedMulti" => new BrowserRemappedArrayMDim(log),
            "hiddenRelation" => new BrowserHiddenStruct(log), "remappedRelation" => new BrowserRemappedStruct(log),
            _ => new BrowserVirtualTraversal(log)
        };
        if (offset is POffsetInfoType_Array1Dim one) { one.ArrayElementCount = 2; one.ArrayLowerBounds = -2; }
        if (offset is POffsetInfoType_ArrayMDim multi) { multi.ArrayElementCount = 2; multi.MdimArrayElementCount = new uint[] { 2,1,0,0,0,0 };
            multi.MdimArrayLowerBounds = new[] {-2,3,0,0,0,0}; }
        if (offset is POffsetInfoType_Struct relation) relation.RelationId = 2;
        var item = Element(Softdatatype.S7COMMP_SOFTDATATYPE_DINT, offset);
        uint[] accessIds = null;
        var accessIdError = Error(() => accessIds = S7CommPlusProtocolSession.GetAggregateArrayElementAccessIds(item).ToArray());
        var symbol = type.Contains("Multi") ? "[3,-2]" : "[-2]";
        var info = new VarInfo { AccessSequence = "8A0E0001.2" };
        var session = (S7CommPlusProtocolSession)RuntimeHelpers.GetUninitializedObject(typeof(S7CommPlusProtocolSession));
        var calculate = typeof(S7CommPlusProtocolSession).GetMethod(type.Contains("Multi") ? "calcAccessSeqForMDimArray" : "calcAccessSeqFor1DimArray",
            BindingFlags.Instance | BindingFlags.NonPublic).CreateDelegate<Calculate>();
        var calculateError = Error(() => calculate(session, ref symbol, item, info));
        var browser = new Browser(expand);
        browser.SetTypeInfoContainerObjects(new() { Container(1, item),
            Container(2, Scalar()), Container(3, Element(Softdatatype.S7COMMP_SOFTDATATYPE_BOOL, new POffsetInfoType_Std())) });
        browser.AddBlockNode(eNodeType.Root, "Root", 0x8a0e0001, 1);
        var treeError = Error(browser.BuildTree); var tree = Tree(browser); var flatError = Error(browser.BuildFlatList);
        return new { kind = "browserTraversalInheritance", input = type + "-" + expand, recipe = new { type, expand },
            expected = new { accessIds, accessIdError, calculateError, symbol, accessSequence = info.AccessSequence,
                indexed = info.ContainsIndexedArray, treeError, tree, flatError, flat = browser.GetVarInfoList()?.Select(Info).ToArray(), trace } };
    }
    internal static IEnumerable<object> Generate() {
        foreach (var kind in new[] { "one", "multi", "relation", "oneStruct" }) {
            var hooks = kind switch {
                "multi" => new[] { "is1Dim", "isMDim", "getArrayElementCount", "getArrayLowerBounds", "getMdimArrayElementCount", "getMdimArrayLowerBounds", "hasRelation" },
                "relation" => new[] { "is1Dim", "isMDim", "hasRelation", "getRelationId" },
                "oneStruct" => new[] { "is1Dim", "getArrayElementCount", "getArrayLowerBounds", "hasRelation", "getRelationId" },
                _ => new[] { "is1Dim", "getArrayElementCount", "getArrayLowerBounds", "hasRelation" }
            };
            foreach (var hook in hooks)
            foreach (var target in new[] { "objects", "elements", "names", "roots" })
            foreach (var mutation in new[] { "append", "remove", "clear", "replace", "replaceSame", "replaceList", "throw" })
            foreach (var expand in new[] { false, true }) yield return Mutation("tree", kind, target, mutation, hook, expand);
        }
        foreach (var hook in new[] { "getArrayLowerBounds", "getArrayElementCount" })
        foreach (var target in new[] { "children", "roots", "elements" })
        foreach (var mutation in new[] { "append", "remove", "clear", "replace", "replaceSame", "replaceList", "throw" })
            yield return Mutation("flat", "one", target, mutation, hook, false);
        foreach (var type in new[] { "hiddenOne", "remappedOne", "hiddenMulti", "remappedMulti", "hiddenRelation", "remappedRelation", "virtual" })
        foreach (var expand in new[] { false, true }) yield return Inheritance(type, expand);
    }
}

namespace S7CommPlusDriver {
    public class BrowserTraversalOffset : POffsetInfoType, IOffsetInfoType_1Dim, IOffsetInfoType_MDim, IOffsetInfoType_Relation {
        readonly string kind; readonly Action<string> log;
        public BrowserTraversalOffset(string kind, Action<string> log) { this.kind = kind; this.log = log; }
        protected void Log(string name) => log(name);
        public override bool Is1Dim() { Log("is1Dim"); return kind is "one" or "oneStruct"; }
        public override bool IsMDim() { Log("isMDim"); return kind == "multi"; }
        public override bool HasRelation() { Log("hasRelation"); return kind is "relation" or "oneStruct"; }
        public virtual uint GetArrayElementCount() { Log("getArrayElementCount"); return 2; }
        public virtual int GetArrayLowerBounds() { Log("getArrayLowerBounds"); return -2; }
        public virtual uint[] GetMdimArrayElementCount() { Log("getMdimArrayElementCount"); return new uint[] {2,1,0,0,0,0}; }
        public virtual int[] GetMdimArrayLowerBounds() { Log("getMdimArrayLowerBounds"); return new[] {-2,3,0,0,0,0}; }
        public virtual uint GetRelationId() { Log("getRelationId"); return 2; }
    }
    public sealed class BrowserVirtualTraversal : BrowserTraversalOffset {
        public BrowserVirtualTraversal(Action<string> log) : base("one", log) {}
        public override uint GetArrayElementCount() { Log("overrideCount"); return 1; }
    }
    public class BrowserHiddenArray1Dim : POffsetInfoType_Array1Dim {
        protected readonly Action<string> log;
        public BrowserHiddenArray1Dim(Action<string> log) { this.log = log; }
        public new uint GetArrayElementCount() { log("hiddenCount"); return 1; }
        public new int GetArrayLowerBounds() { log("hiddenLower"); return -100; }
    }
    public sealed class BrowserRemappedArray1Dim : BrowserHiddenArray1Dim, IOffsetInfoType_1Dim {
        public BrowserRemappedArray1Dim(Action<string> log) : base(log) {}
    }
    public class BrowserHiddenArrayMDim : POffsetInfoType_ArrayMDim {
        protected readonly Action<string> log;
        public BrowserHiddenArrayMDim(Action<string> log) { this.log = log; }
        public new uint GetArrayElementCount() { log("hiddenCount"); return 1; }
        public new int GetArrayLowerBounds() { log("hiddenLower"); return -100; }
        public new uint[] GetMdimArrayElementCount() { log("hiddenCounts"); return new uint[] {1,0,0,0,0,0}; }
        public new int[] GetMdimArrayLowerBounds() { log("hiddenBounds"); return new[] {-100,0,0,0,0,0}; }
    }
    public sealed class BrowserRemappedArrayMDim : BrowserHiddenArrayMDim, IOffsetInfoType_MDim {
        public BrowserRemappedArrayMDim(Action<string> log) : base(log) {}
    }
    public class BrowserHiddenStruct : POffsetInfoType_Struct {
        protected readonly Action<string> log;
        public BrowserHiddenStruct(Action<string> log) { this.log = log; }
        public new uint GetRelationId() { log("hiddenRelation"); return 3; }
    }
    public sealed class BrowserRemappedStruct : BrowserHiddenStruct, IOffsetInfoType_Relation {
        public BrowserRemappedStruct(Action<string> log) : base(log) {}
    }
}
