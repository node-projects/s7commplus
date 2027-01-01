# Run with Windows PowerShell (powershell.exe), which uses .NET Framework.
# This compares the installed Framework tables with the current C# oracle.
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop') { throw 'Run this check with powershell.exe, not pwsh.' }
. (Join-Path $PSScriptRoot 'framework-encoding-aliases.ps1')
$oraclePath = Join-Path $PSScriptRoot '../test/parity-vectors.json'
# Avoid materializing every unrelated protocol fixture as a PowerShell object.
$vectors = node (Join-Path $PSScriptRoot 'framework-vectors.mjs') $oraclePath | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'Unable to select Framework encoding vectors.' }
$tables = @($vectors | Where-Object { $_.kind -eq 'codePageTable' })
$units = New-Object char[] 65536
for ($index = 0; $index -lt $units.Length; $index++) { $units[$index] = [char]$index }
$allBytes = New-Object byte[] 256
for ($index = 0; $index -lt $allBytes.Length; $index++) { $allBytes[$index] = $index }
$sha = [System.Security.Cryptography.SHA256]::Create()
try {
    $encodings = @([System.Text.Encoding]::GetEncodings() | ForEach-Object { $_.GetEncoding() } | Where-Object { $_.IsSingleByte })
    if ($encodings.Count -ne $tables.Count) { throw 'Framework single-byte encoding inventory differs from the oracle.' }
    foreach ($encoding in $encodings) {
        $table = @($tables | Where-Object { $_.codePage -eq $encoding.CodePage })
        if ($table.Count -ne 1) { throw "Missing/duplicate code page $($encoding.CodePage)" }
        $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($table[0].encodeBase64)))
        $actualHash = [Convert]::ToBase64String($sha.ComputeHash($encoding.GetBytes($units)))
        if ($actualHash -ne $expectedHash) { throw "Encoder differs for code page $($encoding.CodePage)" }
        $actualDecode = @($encoding.GetString($allBytes).ToCharArray() | ForEach-Object { [int]$_ }) -join ','
        $expectedDecode = $table[0].decodeUnits -join ','
        if ($actualDecode -ne $expectedDecode) { throw "Decoder differs for code page $($encoding.CodePage)" }
    }
    $aliases = @($vectors | Where-Object { $_.kind -eq 'encodingAlias' })
    $frameworkAliases = @(Get-FrameworkEncodingAliases)
    $coverage = (Get-Content -LiteralPath (Join-Path $PSScriptRoot '../parity.json') -Raw | ConvertFrom-Json).encodingCoverage
    if (-not $coverage) { throw 'Missing reviewed encoding coverage inventory.' }
    $unportedAliases = @($frameworkAliases | Where-Object { $_.name -notin $aliases.name })
    foreach ($alias in $unportedAliases) {
        if ($alias.codePage -notin $coverage.pendingCodePages) { throw "Untracked Framework encoding gap: $($alias.name):$($alias.codePage)" }
    }
    $dbcsTables = @($vectors | Where-Object { $_.kind -eq 'dbcsEncodingTable' })
    $dbcsPages = @($dbcsTables | ForEach-Object { $_.codePage })
    $portedFrameworkAliases = @($frameworkAliases | Where-Object { $_.singleByte -or $_.codePage -in @(1200, 1201, 12000, 12001, 65000, 65001, 54936, 52936, 50225, 50220, 50221, 50222) -or $_.codePage -in $dbcsPages -or ($_.codePage -ge 57002 -and $_.codePage -le 57011) })
    foreach ($frameworkAlias in $portedFrameworkAliases) {
        $match = @($aliases | Where-Object { $_.name -eq $frameworkAlias.name -and $_.codePage -eq $frameworkAlias.codePage })
        if ($match.Count -ne 1) { throw "Missing Framework encoding alias: $($frameworkAlias.name)" }
    }
    $aliasInput = -join ([char[]]@(71, 114, 252, 223, 101, 32, 55357, 56832))
    $sharedAliases = 0
    $modernOnlyAliases = @()
    foreach ($alias in $aliases) {
        try { $encoding = [System.Text.Encoding]::GetEncoding($alias.name) }
        catch {
            if ($_.Exception.InnerException -is [System.ArgumentException]) {
                $modernOnlyAliases += $alias.name
                continue
            }
            throw
        }
        if ($encoding.CodePage -ne $alias.codePage) { throw "Framework alias differs: $($alias.name)" }
        $bytes = $encoding.GetBytes($aliasInput)
        $hex = ($bytes | ForEach-Object { $_.ToString('x2') }) -join ''
        if ($hex -ne $alias.hex) { throw "Framework alias encoder differs: $($alias.name)" }
        $units = @($encoding.GetString($bytes).ToCharArray() | ForEach-Object { [int]$_ }) -join ','
        if ($units -ne ($alias.units -join ',')) { throw "Framework alias decoder differs: $($alias.name)" }
        $sharedAliases++
    }
    Write-Output "Verified $($encodings.Count) .NET Framework single-byte encodings and $sharedAliases shared aliases against the C# oracle."
    Write-Output "Framework name inventory: $($frameworkAliases.Count) names; $($portedFrameworkAliases.Count) target implemented pages."
    if ($coverage.frameworkAliasCount -ne $frameworkAliases.Count -or $coverage.nativeAliasCount -ne $aliases.Count -or $coverage.sharedFrameworkAliasCount -ne $sharedAliases) {
        throw 'Reviewed encoding alias counts differ from the current oracle/Framework inventory.'
    }
    Write-Output "Tracked remaining Framework names: $($unportedAliases.Count); all target explicitly pending code pages."
    if ($modernOnlyAliases.Count) { Write-Output "Aliases supported by modern C# only: $($modernOnlyAliases -join ', ')" }
    foreach ($table in $dbcsTables) {
        $actualHashes = [FrameworkEncodingAliasInventory]::DbcsHashes($table.codePage)
        $index = 0
        foreach ($field in @('encodeBase64', 'finalPairsBase64', 'finalLengthsBase64')) {
            $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($table.$field)))
            if ($actualHashes[$index] -ne $expectedHash) { throw "Framework DBCS table differs: $($table.codePage):$field" }
            $index++
        }
    }
    Write-Output "Verified $($dbcsTables.Count) Framework DBCS encoders and all one/two-byte pair decodes."
    $gb18030 = @($vectors | Where-Object { $_.kind -eq 'gb18030Table' })
    if ($gb18030.Count -ne 1) { throw 'Missing GB18030 oracle.' }
    $gbHashes = [FrameworkEncodingAliasInventory]::Gb18030Hashes()
    $index = 0
    foreach ($field in @('encodeBase64', 'pairsBase64', 'lengthsBase64')) {
        $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($gb18030[0].$field)))
        if ($gbHashes[$index] -ne $expectedHash) { throw "Framework GB18030 table differs: $field" }
        $index++
    }
    if ($gbHashes[3] -ne $gb18030[0].fourDecodeHash -or $gbHashes[4] -ne $gb18030[0].supplementaryEncodeHash) { throw 'Framework GB18030 four-byte/supplementary mappings differ.' }
    Write-Output 'Verified Framework GB18030 BMP/pair tables, every supplementary encoder and all four-byte sequences.'
    $hzTables = @($vectors | Where-Object { $_.kind -eq 'hzEncodingTable' })
    $hzPairs = @($vectors | Where-Object { $_.kind -eq 'hzPairTable' })
    if ($hzTables.Count -ne 1 -or $hzPairs.Count -ne 2) { throw 'Missing HZ oracle.' }
    $hzHashes = [FrameworkEncodingAliasInventory]::StatefulHashes(52936)
    if ($hzHashes[0] -ne $hzTables[0].encodeHash) { throw 'Framework HZ encoder differs.' }
    $index = 1
    foreach ($prefix in @('', '~{')) {
        $pairTable = @($hzPairs | Where-Object { $_.prefix -ceq $prefix })
        if ($pairTable.Count -ne 1) { throw 'Missing/duplicate HZ mode table.' }
        foreach ($field in @('pairsBase64', 'lengthsBase64')) {
            $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($pairTable[0].$field)))
            if ($hzHashes[$index] -ne $expectedHash) { throw "Framework HZ decoder differs: $prefix : $field" }
            $index++
        }
    }
    Write-Output 'Verified all Framework HZ UTF-16 encoders and all byte pairs in ASCII/Chinese modes.'
    $krTables = @($vectors | Where-Object { $_.kind -eq 'iso2022KrTable' })
    $krPairs = @($vectors | Where-Object { $_.kind -eq 'iso2022KrPairTable' })
    if ($krTables.Count -ne 1 -or $krPairs.Count -ne 2) { throw 'Missing ISO-2022-KR oracle.' }
    $krHashes = [FrameworkEncodingAliasInventory]::StatefulHashes(50225)
    if ($krHashes[0] -ne $krTables[0].encodeHash) { throw 'Framework ISO-2022-KR encoder differs.' }
    $index = 1
    foreach ($prefix in @('', '0e')) {
        $pairTable = @($krPairs | Where-Object { $_.prefix -ceq $prefix })
        if ($pairTable.Count -ne 1) { throw 'Missing/duplicate ISO-2022-KR mode table.' }
        foreach ($field in @('pairsBase64', 'lengthsBase64')) {
            $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($pairTable[0].$field)))
            if ($krHashes[$index] -ne $expectedHash) { throw "Framework ISO-2022-KR decoder differs: $prefix : $field" }
            $index++
        }
    }
    Write-Output 'Verified all Framework ISO-2022-KR UTF-16 encoders and byte pairs in ASCII/Korean modes.'
    $jpTables = @($vectors | Where-Object { $_.kind -eq 'iso2022JpTable' })
    $jpPairs = @($vectors | Where-Object { $_.kind -eq 'iso2022JpPairTable' })
    if ($jpTables.Count -ne 3 -or $jpPairs.Count -ne 9) { throw 'Missing ISO-2022-JP oracle.' }
    foreach ($jpTable in $jpTables) {
        $jpHashes = [FrameworkEncodingAliasInventory]::StatefulHashes($jpTable.codePage)
        if ($jpHashes[0] -ne $jpTable.encodeHash) { throw "Framework Japanese encoder differs: $($jpTable.codePage)" }
        $index = 1
        foreach ($prefix in @('', '1b2442', '1b2849')) {
            $pairTable = @($jpPairs | Where-Object { $_.codePage -eq $jpTable.codePage -and $_.prefix -ceq $prefix })
            if ($pairTable.Count -ne 1) { throw 'Missing/duplicate ISO-2022-JP mode table.' }
            foreach ($field in @('pairsBase64', 'lengthsBase64')) {
                $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($pairTable[0].$field)))
                if ($jpHashes[$index] -ne $expectedHash) { throw "Framework Japanese decoder differs: $($jpTable.codePage):$prefix : $field" }
                $index++
            }
        }
    }
    Write-Output 'Verified all three Framework Japanese encoders and all byte pairs in ASCII/JIS/kana modes.'
    $isciiProfiles = @($vectors | Where-Object { $_.kind -eq 'isciiProfile' })
    if ($isciiProfiles.Count -ne 10) { throw 'Missing ISCII profiles.' }
    foreach ($profile in $isciiProfiles) {
        $isciiHashes = [FrameworkEncodingAliasInventory]::IsciiHashes($profile.codePage)
        if ($isciiHashes[0] -ne $profile.encodeHash) { throw "Framework ISCII encoder differs: $($profile.codePage)" }
        $index = 1
        foreach ($field in @('pairsBase64', 'lengthsBase64')) {
            $expectedHash = [Convert]::ToBase64String($sha.ComputeHash([Convert]::FromBase64String($profile.$field)))
            if ($isciiHashes[$index] -ne $expectedHash) { throw "Framework ISCII decoder differs: $($profile.codePage):$field" }
            $index++
        }
    }
    Write-Output 'Verified all ten Framework ISCII encoders and every byte-pair decoder.'
    $utf7 = [System.Text.Encoding]::GetEncoding(65000)
    $utf7Tables = @($vectors | Where-Object { $_.kind -eq 'utf7EncodeTable' })
    if ($utf7Tables.Count -ne 1 -or $utf7Tables[0].entries.Count -ne 65536) { throw 'Missing UTF-7 encoder table.' }
    for ($unit = 0; $unit -lt 65536; $unit++) {
        $actual = [Convert]::ToBase64String($utf7.GetBytes([char[]]@([char]$unit)))
        if ($actual -ne $utf7Tables[0].entries[$unit]) { throw "UTF-7 encoder differs for UTF-16 unit $unit" }
    }
    $utf7DecodeCases = @($vectors | Where-Object { $_.kind -eq 'utf7Decoding' })
    foreach ($case in $utf7DecodeCases) {
        $bytes = New-Object byte[] ($case.hex.Length / 2)
        for ($index = 0; $index -lt $bytes.Length; $index++) { $bytes[$index] = [Convert]::ToByte($case.hex.Substring($index * 2, 2), 16) }
        $decodedUnits = @($utf7.GetString($bytes).ToCharArray() | ForEach-Object { [int]$_ }) -join ','
        if ($decodedUnits -ne ($case.units -join ',')) { throw "UTF-7 decoder differs for $($case.hex)" }
    }
    Write-Output "Verified 65,536 Framework UTF-7 encoder mappings and $($utf7DecodeCases.Count) decoder cases."
} finally { $sha.Dispose() }
