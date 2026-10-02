using S7CommPlusDriver;

internal static class BrowseDataParity
{
    internal static IEnumerable<object> Generate()
    {
        foreach (var populated in new[] { false, true })
        {
            var data = new S7CommPlusProtocolSession.BrowseData();
            var other = new S7CommPlusProtocolSession.BrowseData();
            var entry = new S7CommPlusProtocolSession.BrowseEntry();
            if (populated)
            {
                data.db_name = "DB測試";
                data.db_number = 65535;
                data.db_block_relid = 0x8a0effff;
                data.db_block_ti_relid = uint.MaxValue;
                entry.Name = "温度";
                entry.Softdatatype = 9;
                entry.LID = uint.MaxValue;
                entry.SymbolCrc = 0x80000000;
                entry.AccessSequence = "8A0EFFFF.FFFFFFFF";
                data.variables.Add(entry);
            }
            yield return new { kind = "browseData", populated,
                data = new { dbName = data.db_name, dbNumber = data.db_number,
                    dbBlockRelid = data.db_block_relid, dbBlockTiRelid = data.db_block_ti_relid,
                    variableCount = data.variables.Count },
                entry = new { name = entry.Name, softdatatype = entry.Softdatatype,
                    lid = entry.LID, symbolCrc = entry.SymbolCrc, accessSequence = entry.AccessSequence },
                independentVariables = !ReferenceEquals(data.variables, other.variables),
                retainsEntry = populated && ReferenceEquals(data.variables[0], entry) };
        }
    }
}
