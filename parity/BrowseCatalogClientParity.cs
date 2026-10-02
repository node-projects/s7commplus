using System.Reflection;
using S7CommPlusDriver;
using S7CommPlusDriver.Tests;
using S7CommPlusDriver.ClientApi;

internal static class BrowseCatalogClientParity
{
    const BindingFlags Flags = BindingFlags.Instance | BindingFlags.NonPublic;
    static object Fault(Exception error) => error == null ? null : error is OperationCanceledException
        ? new { type = "cancellation", message = "<cancelled>", paramName = (string)null, operation = (string)null, code = (int?)null }
        : new { type = error.GetType().Name, message = error.Message.Replace("\r\n", "\n"), paramName = (error as ArgumentException)?.ParamName,
            operation = (error as S7CommPlusException)?.Operation, code = (error as S7CommPlusException)?.ErrorCode };
    static object Catalog(S7CommPlusTagAccessorCatalog catalog) => new { hash = catalog.ProgramStructureHash,
        requested = catalog.RequestedSymbolCount, resolved = catalog.ResolvedSymbolCount, missing = catalog.MissingSymbols.ToArray() };
    internal static IEnumerable<object> Generate()
    {
        var hashes = new[] { null, "", " ", "\u0085", "\ufeff", " hash ", "hash" };
        var symbols = new string[][] { null, [], [null], ["\u0085"], ["\ufeff", "Missing", "\ufeff"], ["Missing", "Missing"] };
        foreach (var nullVariables in new[] { false, true })
        foreach (var hash in hashes)
        foreach (var names in symbols) {
            object result = null; Exception fault = null;
            try { result = Catalog(S7CommPlusClient.CreateTagAccessorCatalog(nullVariables ? null : [], names, hash)); }
            catch (Exception error) { fault = error; }
            yield return new { kind = "browseCatalogGuard", operation = "static", nullVariables, hash, names,
                disposed = false, cancelled = false, expand = (bool?)null, result, sync = fault != null, fault = Fault(fault),
                connects = 0, browses = 0, budgets = Array.Empty<int>(), state = "Disconnected", cached = false };
        }
        foreach (var disposed in new[] { false, true })
        foreach (var cancelled in new[] { false, true }) {
            foreach (bool? expand in new bool?[] { null, false, true }) yield return Guard("browse", false, "hash", [], disposed, cancelled, expand);
            foreach (var hash in hashes)
            foreach (var names in symbols) yield return Guard("catalog", false, hash, names, disposed, cancelled, null);
            foreach (var names in symbols) yield return Guard("tags", false, "hash", names, disposed, cancelled, null);
        }
        foreach (var mode in new[] { "null", "empty", "populated", "duplicates" })
        foreach (var scoped in new[] { false, true }) yield return Workflow(mode, scoped).GetAwaiter().GetResult();
        foreach (var lower in new[] { int.MinValue, -1, 0, 1, int.MaxValue })
        foreach (var count in new uint[] { 0, 1, 2, uint.MaxValue - 1, uint.MaxValue }) {
            Exception fault = null; S7CommPlusArrayDimension dimension = null;
            try { dimension = new S7CommPlusArrayDimension(lower, count); } catch (Exception error) { fault = error; }
            yield return new { kind = "browseArrayDimension", lower, count, fault = Fault(fault),
                value = dimension == null ? null : new { lowerBound = dimension.LowerBound, elementCount = dimension.ElementCount,
                    upperBound = dimension.UpperBound, lowerReadOnly = typeof(S7CommPlusArrayDimension).GetProperty("LowerBound").SetMethod == null,
                    countReadOnly = typeof(S7CommPlusArrayDimension).GetProperty("ElementCount").SetMethod == null } };
        }
    }
    static object Guard(string operation, bool nullVariables, string hash, string[] names, bool disposed, bool cancelled, bool? expand)
    {
        var session = new FakeS7CommPlusSession(); var budgets = new List<int>();
        session.BrowseVariablesHandler = () => { budgets.Add(session.RequestTimeoutMilliseconds); return (0, null); };
        var options = new S7CommPlusClientOptions { Address = "plc", AutoReconnect = false,
            RequestTimeout = TimeSpan.FromMilliseconds(321), BrowseTimeout = TimeSpan.FromMilliseconds(654) };
        var client = new S7CommPlusClient(options, () => session);
        if (disposed) client.DisposeAsync().AsTask().GetAwaiter().GetResult();
        using var cancellation = new CancellationTokenSource(); if (cancelled) cancellation.Cancel();
        object result = null; Exception fault = null; bool sync = false; Func<object> complete = null;
        try {
            if (operation == "browse") {
                var task = client.BrowseAsync(expand.HasValue ? new S7CommPlusBrowseOptions { ExpandPrimitiveArrayElements = expand.Value } : null, cancellation.Token);
                complete = () => new { count = task.GetAwaiter().GetResult().Count, expanded = session.LastBrowseExpandedPrimitiveArrayElements };
            } else if (operation == "catalog") {
                var task = client.CreateTagAccessorCatalogAsync(names, hash, cancellation.Token);
                complete = () => Catalog(task.GetAwaiter().GetResult());
            } else {
                var task = client.GetTagsBySymbolsAsync(names, cancellation.Token); complete = () => new { count = task.GetAwaiter().GetResult().Count };
            }
        } catch (Exception error) { fault = error; sync = true; }
        if (complete != null) try { result = complete(); } catch (Exception error) { fault = error; }
        var output = new { kind = "browseCatalogGuard", operation, nullVariables, hash, names, disposed, cancelled, expand,
            result, sync, fault = Fault(fault), connects = session.ConnectCount, browses = session.BrowseVariablesCount,
            budgets = budgets.ToArray(), state = client.State.ToString(), cached = typeof(S7CommPlusClient).GetField("_symbolCatalog", Flags).GetValue(client) != null };
        client.DisposeAsync().AsTask().GetAwaiter().GetResult(); return output;
    }
    static object Tags(IReadOnlyDictionary<string, PlcTag> tags) => tags.Select(entry => new {
        symbol = entry.Key, name = entry.Value.Name, access = entry.Value.Address.GetAccessString(), datatype = entry.Value.Datatype }).ToArray();
    static async Task<object> Workflow(string mode, bool scoped)
    {
        var vars = mode == "null" ? null : new List<VarInfo>();
        if (mode is "populated" or "duplicates") {
            vars.Add(new VarInfo { Name = "DB.Value", AccessSequence = "8A0E0001.2", Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT });
            if (mode == "duplicates") vars.Add(new VarInfo { Name = "DB.Value", AccessSequence = "8A0E0009.2", Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT });
        }
        var session = new FakeS7CommPlusSession(); var budgets = new List<int>();
        session.BrowseVariablesHandler = () => { budgets.Add(session.RequestTimeoutMilliseconds); return (0, vars); };
        var client = new S7CommPlusClient(new S7CommPlusClientOptions { Address = "plc", AutoReconnect = false,
            RequestTimeout = TimeSpan.FromMilliseconds(321), BrowseTimeout = TimeSpan.FromMilliseconds(654) }, () => session);
        var results = new List<object>();
        async Task Action(CancellationToken token) {
            results.Add(new { stage = "first", tags = Tags(await client.GetTagsBySymbolsAsync(["DB.Value", "Missing"], token)) });
            if (vars != null && vars.Count > 0) { vars[0].Name = "DB.Renamed"; vars[0].AccessSequence = "8A0E0002.2";
                vars.Add(new VarInfo { Name = "DB.New", AccessSequence = "8A0E0003.2", Softdatatype = Softdatatype.S7COMMP_SOFTDATATYPE_DINT }); }
            var requested = new[] { "DB.Value", "DB.Renamed", "DB.New", "Missing" };
            results.Add(new { stage = "mutated", tags = Tags(await client.GetTagsBySymbolsAsync(requested, token)) });
            var oneShot = await client.CreateTagAccessorCatalogAsync(requested, " hash ", token);
            results.Add(new { stage = "oneShot", catalog = Catalog(oneShot), tags = Tags(oneShot.CreateTags(requested)) });
            results.Add(new { stage = "afterOneShot", tags = Tags(await client.GetTagsBySymbolsAsync(requested, token)) });
            await client.DisconnectAsync(token); await client.ConnectAsync(token);
            results.Add(new { stage = "reconnected", tags = Tags(await client.GetTagsBySymbolsAsync(requested, token)) });
            await client.InvalidateSymbolCatalogAsync(token);
            results.Add(new { stage = "invalidated", tags = Tags(await client.GetTagsBySymbolsAsync(requested, token)) });
        }
        if (scoped) await client.ExecuteWithTimeoutAsync(TimeSpan.FromMilliseconds(987), Action);
        else await Action(CancellationToken.None);
        var output = new { kind = "browseCatalogWorkflow", mode, scoped, results, budgets,
            connects = session.ConnectCount, browses = session.BrowseVariablesCount, restoredTimeout = session.RequestTimeoutMilliseconds,
            state = client.State.ToString() };
        await client.DisposeAsync(); return output;
    }
}
