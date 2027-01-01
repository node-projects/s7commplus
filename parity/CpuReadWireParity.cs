using S7CommPlusDriver;

internal static class CpuReadWireParity
{
    internal static IEnumerable<object> Generate()
    {
        var values = new (string Name, PValue Value)[] {
            ("USInt", new ValueUSInt(8)), ("UInt", new ValueUInt(8)), ("UDInt", new ValueUDInt(8)),
            ("ULInt", new ValueULInt(8)), ("SInt", new ValueSInt(8)), ("Int", new ValueInt(8)),
            ("DInt", new ValueDInt(8)), ("LInt", new ValueLInt(8)), ("Byte", new ValueByte(8)),
            ("Word", new ValueWord(8)), ("DWord", new ValueDWord(8)), ("LWord", new ValueLWord(8)),
            ("Real", new ValueReal(8)), ("LReal", new ValueLReal(8)), ("Timespan", new ValueTimespan(8000000)),
            ("DIntMin", new ValueDInt(int.MinValue)), ("DIntMax", new ValueDInt(int.MaxValue)),
            ("UDIntMax", new ValueUDInt(uint.MaxValue)), ("DWordMax", new ValueDWord(uint.MaxValue)),
            ("LIntMin", new ValueLInt(long.MinValue)), ("LIntMax", new ValueLInt(long.MaxValue)),
            ("ULIntMax", new ValueULInt(ulong.MaxValue)), ("LWordMax", new ValueLWord(ulong.MaxValue)),
            ("LIntPrecision", new ValueLInt(9007199254740993)),
            ("RealNaN", new ValueReal(float.NaN)), ("RealInfinity", new ValueReal(float.PositiveInfinity)),
            ("RealNegativeInfinity", new ValueReal(float.NegativeInfinity)), ("RealFraction", new ValueReal(1.1f)),
            ("LRealNaN", new ValueLReal(double.NaN)), ("LRealInfinity", new ValueLReal(double.PositiveInfinity)),
            ("LRealNegativeInfinity", new ValueLReal(double.NegativeInfinity)),
            ("NegativeZero", new ValueLReal(-0.0)), ("Zero", new ValueDInt(0)),
            ("NegativeHalf", new ValueLReal(-1.5)), ("NegativeEvenHalf", new ValueLReal(-2.5)),
            ("Half", new ValueLReal(1.5)), ("EvenHalf", new ValueLReal(2.5)),
            ("Int32Above", new ValueLReal(2147483648)), ("Int32Below", new ValueLReal(-2147483649)),
            ("Int32RoundHigh", new ValueLReal(2147483646.5)), ("Int32RoundLow", new ValueLReal(-2147483647.5)),
            ("Int64Above", new ValueLReal(9223372036854775808.0)),
            ("Int64Below", new ValueLReal(-9223372036854777856.0)),
            ("Int64NearHigh", new ValueLReal(9223372036854774784.0)),
            ("TimespanMin", new ValueTimespan(long.MinValue)), ("TimespanMax", new ValueTimespan(long.MaxValue)),
            ("TimespanNegative", new ValueTimespan(-1500000)),
            ("Bool", new ValueBool(true)), ("Text", new ValueWString("8")),
            ("Array", new ValueDIntArray(new[] { 8 })), ("Struct", new ValueStruct(1))
        };
        foreach (var method in new[] { "state", "cycle", "memory" }) {
            var slots = method == "state" ? 3 : method == "cycle" ? 5 : 10;
            yield return Run(method, "normal", -1, null, null);
            for (var slot = 0; slot < slots; slot++) {
                foreach (var (name, value) in values) yield return Run(method, "value", slot, name, value);
                foreach (var mode in new[] { "sendError", "badOpcode", "badFunction", "returnValue" })
                    yield return Run(method, mode, slot, null, null);
            }
            yield return Run(method, "allErrors", -1, null, null);
        }
        for (var raw = -1; raw <= 45; raw++)
            foreach (var slot in new[] { 0, 1 }) yield return Run("state", "value", slot, "state" + raw, new ValueDInt(raw));
        for (var raw = -1; raw <= 5; raw++) yield return Run("state", "value", 2, "switch" + raw, new ValueDInt(raw));
        foreach (var mode in new[] { "nonpositive", "zeroThenErrors", "allUnsupported", "partial" })
            yield return Run("memory", mode, -1, null, null);
        yield return Run("state", "displayScalar", -1, null, null);
        yield return Run("state", "displayMissing", -1, null, null);
    }

    private static object Run(string method, string mode, int slot, string valueName, PValue replacement)
    {
        var display = new ValueStruct(1); display.AddStructElement(Ids.AS_DIS_OperatingState, new ValueDInt(8));
        ushort[] addresses = method == "state" ? new[] { (ushort)Ids.HWObject_DIS, (ushort)Ids.CPUCommon_OperatingState, (ushort)Ids.CPUCommon_StateSwitch2 }
            : method == "cycle" ? new[] { (ushort)Ids.CPUexecUnit_ConfiguredMinScanCycle, (ushort)Ids.CPUexecUnit_ConfiguredMaxScanCycle,
                (ushort)Ids.CPUexecUnit_ShortestScanCycle, (ushort)Ids.CPUexecUnit_CurrentScanCycle, (ushort)Ids.CPUexecUnit_LongestScanCycle }
            : new[] { (ushort)Ids.CPUCommon_LoadMemoryTotal, (ushort)Ids.CPUCommon_LoadMemoryUsed,
                (ushort)Ids.CPUCommon_WorkMemoryTotal, (ushort)Ids.CPUCommon_WorkMemoryUsed,
                (ushort)Ids.CPUCommon_WorkMemoryCodeTotal, (ushort)Ids.CPUCommon_WorkMemoryCodeUsed,
                (ushort)Ids.CPUCommon_WorkMemoryDataTotal, (ushort)Ids.CPUCommon_WorkMemoryDataUsed,
                (ushort)Ids.CPUCommon_RetainMemoryTotal, (ushort)Ids.CPUCommon_RetainMemoryUsed };
        PValue[] values = method == "state" ? new PValue[] { display, new ValueDInt(3), new ValueDInt(2) }
            : method == "cycle" ? new PValue[] { new ValueDInt(1000), new ValueLReal(10), new ValueDInt(1200), new ValueReal(1.5f), new ValueTimespan(2000000) }
            : Enumerable.Range(0, 10).Select(i => (PValue)new ValueDInt(i % 2 == 0 ? 100 : 75)).ToArray();
        if (method == "state" && (slot == 1 || mode == "displayMissing")) values[0] = new ValueStruct(1);
        if (mode == "displayScalar") values[0] = new ValueDInt(8);
        if (mode == "value") {
            if (method == "state" && slot == 0) { display = new ValueStruct(1); display.AddStructElement(Ids.AS_DIS_OperatingState, replacement); values[0] = display; }
            else values[slot] = replacement;
        }
        if (mode == "nonpositive" || mode == "zeroThenErrors")
            for (var i = 0; i < 10; i += 2) values[i] = new ValueDInt(i % 4 == 0 ? 0 : -1);
        if (mode == "allUnsupported") values = Enumerable.Range(0, 10).Select(_ => (PValue)new ValueBool(true)).ToArray();
        if (mode == "partial") { values[0] = new ValueDInt(0); values[2] = new ValueDInt(-1); values[5] = new ValueDInt(-5); values[7] = new ValueDInt(150); }
        var session = new TisTraceParity.Session { CheckResult = 0 }; var replies = new List<object>(); var requests = new List<object>();
        session.OnRequest = request => {
            var streamed = (GetVarSubstreamedRequest)request; var current = Array.IndexOf(addresses, streamed.Address);
            if (current < 0) throw new InvalidOperationException("Unexpected CPU address");
            requests.Add(new { objectId = streamed.InObjectId, address = streamed.Address });
            if (mode == "allErrors" || mode == "sendError" && current == slot || mode == "zeroThenErrors" && current >= 2) {
                var error = 100 + current; replies.Add(new { result = error, hex = (string)null }); return error;
            }
            var response = TisPollParity.Response(true, values[current]).ToArray();
            if (current == slot) {
                if (mode == "badOpcode") response[1] = Opcode.Request;
                if (mode == "badFunction") response[4] = response[5] = 255;
                if (mode == "returnValue") response[11] = 1;
            }
            session.Reply = new MemoryStream(response); replies.Add(new { result = 0, hex = Convert.ToHexString(response).ToLowerInvariant() }); return 0;
        };
        var service = new S7CommPlusMetadataService(session); int? result = null; object output = null; string errorType = null, message = null;
        try {
            if (method == "state") {
                result = service.GetCpuState(out var state);
                if (state != null) output = new { rawOperatingState = state.RawOperatingState, operatingState = (int)state.OperatingState,
                    rawStateSwitch = state.RawStateSwitch, stateSwitch = state.StateSwitch, isRun = state.IsRun, isStop = state.IsStop };
            } else if (method == "cycle") {
                result = service.GetCpuCycleTime(out var cycle);
                if (cycle != null) output = new { configuredMinimumMilliseconds = Number(cycle.ConfiguredMinimumMilliseconds),
                    configuredMaximumMilliseconds = Number(cycle.ConfiguredMaximumMilliseconds), shortestMilliseconds = Number(cycle.ShortestMilliseconds),
                    currentMilliseconds = Number(cycle.CurrentMilliseconds), longestMilliseconds = Number(cycle.LongestMilliseconds) };
            } else {
                result = service.GetCpuMemoryUsage(out var memory);
                if (memory != null) output = new { areas = memory.Areas.Select(area => new { key = area.Key, name = area.Name,
                    totalBytes = area.TotalBytes.ToString(), usedBytes = area.UsedBytes.ToString(), freeBytes = area.FreeBytes.ToString(),
                    usedPercent = Number(area.UsedPercent), freePercent = Number(area.FreePercent) }).ToArray() };
            }
        } catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
        return new { kind = "cpuReadWire", method, mode, slot, valueName, result, output, errorType, message, requests, replies, calls = session.Calls.ToArray() };
    }

    private static object Number(double? value) => value == null ? null : double.IsNaN(value.Value) ? "NaN"
        : double.IsPositiveInfinity(value.Value) ? "Infinity" : double.IsNegativeInfinity(value.Value) ? "-Infinity" : (object)value.Value;
}
