using S7CommPlusDriver;

internal static class CpuIdentityWireParity
{
    internal static IEnumerable<object> Generate()
    {
        var scenarios = new List<(string Mode, int Argument)> { ("normal", 0), ("projectScalar", 0) };
        scenarios.AddRange(Enumerable.Range(0, 10).Select(n => ("versionsPrefix", n)));
        scenarios.AddRange(Enumerable.Range(0, 54).Select(n => ("identityPrefix", n)));
        scenarios.AddRange(Enumerable.Range(0, 3).Select(n => ("wrongType", n)));
        scenarios.AddRange(Enumerable.Range(0, 5).Select(n => ("projectPrefix", n)));
        scenarios.AddRange(Enumerable.Range(0, 256).Select(n => ("identityByte", n)));
        foreach (var mode in new[] { "sendError", "badOpcode", "badFunction", "returnValue" })
            scenarios.AddRange(Enumerable.Range(0, 4).Select(n => (mode, n)));
        foreach (var (mode, argument) in scenarios) {
            var identity = Enumerable.Repeat((byte)32, 53).ToArray();
            identity[8] = 255; identity[28] = 128; identity[46] = 99;
            new byte[] { 1, 2, 255, 0, 1, 2 }.CopyTo(identity, 47);
            if (mode == "identityByte") identity[8] = identity[28] = (byte)argument;
            PValue[] values = {
                new ValueBlob(0, identity), new ValueWString("CPU Grüße"),
                new ValueUSIntArray(new byte[] { 20, 1, 0, 123, 2, 3, 4, 5, 6 }),
                new ValueWStringArray(new[] { "v1", "v2", "Project 測試", "ignored" })
            };
            if (mode == "versionsPrefix") values[2] = new ValueUSIntArray(((ValueUSIntArray)values[2]).GetValue().Take(argument).ToArray());
            if (mode == "identityPrefix") values[0] = new ValueBlob(0, identity.Take(argument).ToArray());
            if (mode == "wrongType") values[argument] = new ValueDInt(17);
            if (mode == "projectScalar") values[3] = new ValueWString("scalar");
            if (mode == "projectPrefix") values[3] = new ValueWStringArray(new[] { "v1", "v2", "Project 測試", "ignored" }.Take(argument).ToArray());
            var session = new TisTraceParity.Session { CheckResult = 0 }; var replies = new List<object>(); var requests = new List<object>();
            var index = 0;
            session.OnRequest = request => {
                var streamed = (GetVarSubstreamedRequest)request;
                requests.Add(new { objectId = streamed.InObjectId, address = streamed.Address });
                var current = index++;
                if (mode == "sendError" && current == argument) {
                    replies.Add(new { result = S7Consts.errTCPDataReceive, hex = (string)null }); return S7Consts.errTCPDataReceive;
                }
                var response = TisPollParity.Response(true, values[current]).ToArray();
                if (current == argument) {
                    if (mode == "badOpcode") response[1] = Opcode.Request;
                    if (mode == "badFunction") response[4] = response[5] = 255;
                    if (mode == "returnValue") response[11] = 1;
                }
                session.Reply = new MemoryStream(response);
                replies.Add(new { result = 0, hex = Convert.ToHexString(response).ToLowerInvariant() }); return 0;
            };
            var service = new S7CommPlusMetadataService(session);
            S7CommPlusCpuInfo output = null; int? result = null; string errorType = null, message = null;
            try { result = service.GetCpuInfo(out output); }
            catch (Exception error) { errorType = error.GetType().Name; message = error.Message; }
            yield return new { kind = "cpuIdentityWire", mode, argument, result, errorType, message,
                requests, replies, calls = session.Calls.ToArray(),
                cpuInfo = output == null ? null : new {
                    plcName = output.PlcName, projectName = output.ProjectName, versionTia = output.VersionTia.ToString(),
                    version2 = output.Version2.ToString(), cpuMlfb = output.CpuMlfb, cpuSerial = output.CpuSerial, cpuFirmware = output.CpuFirmware.ToString()
                } };
        }
    }
}
