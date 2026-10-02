using System.Globalization;
using System.Reflection;
using S7CommPlusDriver;

internal static class CpuCultureServiceParity
{
    internal static IEnumerable<object> Generate()
    {
        var inputs = NumberCultureParity.Generate().Select(v => new[] { (int)v.GetType().GetProperty("id").GetValue(v), (int)v.GetType().GetProperty("id").GetValue(v) }).ToList();
        inputs.AddRange(new int[][] { null, Array.Empty<int>(), new[] { -1 }, new[] { 0 }, new[] { int.MinValue }, new[] { int.MaxValue },
            new[] { 65535 }, new[] { 1031, 1033, 1031, 65535, 127 }, new[] { 65535, 1033 }, new[] { 1033, 0 }, new[] { 0, 1033 },
            new[] { 1024, 2048, 4096 }, new[] { 1031, 0x10407, 0x1040e, 0x20804 } });
        for (var index = 0; index < inputs.Count; index++) {
            var input = inputs[index]; S7CommPlusCpuCultureInfo info = null; Exception failure = null;
            try { info = new S7CommPlusCpuCultureInfo(input); } catch (Exception error) { failure = error; }
            var other = info == null ? null : new S7CommPlusCpuCultureInfo(input);
            yield return new { kind = "cpuCultureModel", index, input, output = Summary(info),
                primaryRetained = info == null || info.PrimaryCulture == null || info.Cultures.Any(c => ReferenceEquals(c, info.PrimaryCulture)),
                repeatedPrimaryRetained = info == null || ReferenceEquals(info.PrimaryCulture, info.PrimaryCulture),
                crossModelRetained = info == null || info.Cultures.Zip(other.Cultures).All(pair => ReferenceEquals(pair.First, pair.Second)),
                errorType = failure?.GetType().Name, message = failure?.Message, parameter = (failure as ArgumentException)?.ParamName };
        }
        foreach (var mode in new[] { "array", "scalar", "empty", "duplicate", "unresolved", "zero", "wrongType", "missingAttribute", "missingObject",
            "classMatch", "deep", "firstMatch", "sendError", "checkError", "badOpcode", "badFunction", "returnValue" }) {
            var session = new TisTraceParity.Session(); byte[] response = null;
            var root = new PObject(Ids.NativeObjects_theTextContainer_Rid, Ids.TextContainer_Class_Rid, 0);
            PValue value = mode switch {
                "scalar" => new ValueUInt(1031), "empty" => new ValueUIntArray(Array.Empty<ushort>()),
                "duplicate" => new ValueUIntArray(new ushort[] { 1031, 1033, 1031, 65535, 127 }),
                "unresolved" => new ValueUIntArray(new ushort[] { 65535, 1033 }), "zero" => new ValueUIntArray(new ushort[] { 0, 1033 }),
                "wrongType" => new ValueDInt(1031), _ => new ValueUIntArray(new ushort[] { 1031, 1033 })
            };
            if (mode != "missingAttribute") root.AddAttribute(Ids.TextContainer_LCIDs_Aid, value);
            var objects = new List<PObject> { root };
            if (mode == "missingObject") objects = new();
            if (mode == "classMatch") { root = new PObject(17, Ids.TextContainer_Class_Rid, 0); root.AddAttribute(Ids.TextContainer_LCIDs_Aid, value); objects = new() { root }; }
            if (mode == "deep") { var parent = new PObject(1, 42, 0); var child = new PObject(2, 42, 0); child.AddObject(root); parent.AddObject(child); objects = new() { parent }; }
            if (mode == "firstMatch") { var first = new PObject(17, Ids.TextContainer_Class_Rid, 0); objects.Insert(0, first); }
            var requestHex = (string)null; var checkCalls = 0;
            session.OnRequest = request => {
                requestHex = session.Hex;
                if (mode == "sendError") return S7Consts.errTCPDataSend;
                using var body = new MemoryStream();
                S7p.EncodeByte(body, 2); S7p.EncodeByte(body, mode == "badOpcode" ? Opcode.Request : Opcode.Response); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, (ushort)(mode == "badFunction" ? ushort.MaxValue : Functioncode.Explore)); S7p.EncodeUInt16(body, 0);
                S7p.EncodeUInt16(body, 0); S7p.EncodeByte(body, 0x34); S7p.EncodeUInt64Vlq(body, mode == "returnValue" ? 1u : 0u);
                S7p.EncodeUInt32(body, Ids.NativeObjects_theTextContainer_Rid); S7p.EncodeUInt32Vlq(body, 0);
                foreach (var obj in objects) obj.Serialize(body); S7p.EncodeByte(body, 0);
                response = body.ToArray(); session.Reply = new MemoryStream(response); return 0;
            };
            session.CheckResult = mode == "checkError" ? S7Consts.errIsoInvalidPDU5 : mode is "badOpcode" or "badFunction" ? S7Consts.errIsoInvalidPDU4 : 0;
            session.OnCheckResponse = (request, reply) => { checkCalls++; return session.CheckResult.Value; };
            var service = new S7CommPlusMetadataService(session); S7CommPlusCpuCultureInfo output = null; int? result = null; Exception failure = null;
            try { result = service.GetCpuCultureInfo(out output); } catch (Exception error) { failure = error; }
            yield return new { kind = "cpuCultureWire", mode, requestHex, responseHex = response == null ? null : Convert.ToHexString(response).ToLowerInvariant(),
                sendResult = mode == "sendError" ? S7Consts.errTCPDataSend : 0, checkResult = session.CheckResult, checkCalls,
                result, output = Summary(output), errorType = failure?.GetType().Name, message = failure?.Message };
        }
    }

    internal static object Summary(S7CommPlusCpuCultureInfo info) => info == null ? null : new {
        languageIds = info.LanguageIds, cultures = info.Cultures.Select(c => new { lcid = c.LCID, name = c.Name }).ToArray(),
        unresolvedLanguageIds = info.UnresolvedLanguageIds, primaryLanguageId = info.PrimaryLanguageId,
        primaryCulture = info.PrimaryCulture == null ? null : new { lcid = info.PrimaryCulture.LCID, name = info.PrimaryCulture.Name }
    };
}
