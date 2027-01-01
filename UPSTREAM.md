# C# source provenance

The native driver targets [dotnetprojects/S7CommPlusDriver 6.18.0](https://github.com/dotnetprojects/S7CommPlusDriver/releases/tag/6.18.0),
commit [`b4b94acc768bf1eaac54183182e69b72128201e7`](https://github.com/dotnetprojects/S7CommPlusDriver/commit/b4b94acc768bf1eaac54183182e69b72128201e7)
from December 25, 2026. The [changes since the previous port](https://github.com/dotnetprojects/S7CommPlusDriver/compare/e1604c5fed4120c5ea68840088886bf3d6cd63a5...6.18.0)
include updated array addressing, session handling, bulk operations, metadata and alarms.

[csharp-source.json](csharp-source.json) records this exact commit with
`overlay: null`; no working-tree patch is required.
[csharp-baseline.json](csharp-baseline.json) records hashes of the reviewed source.

This reference does not automatically advance when the C# checkout changes.
Later upstream commits and merges require a native implementation review and
matching comparisons before recording a new source baseline.

Both comparison projects use the driver's existing `S7CommPlusDriver.Tests`
friend-assembly access. No port-specific test hook, workflow or reference is
required in the C# repository. Synchronization and npm releases are maintained
entirely in this repository.

## Reproduce the source used for comparison

From this repository root, clone the C# repository outside this checkout and
check out the recorded commit:

```sh
git clone https://github.com/dotnetprojects/S7CommPlusDriver.git ../s7commplus-csharp
git -C ../s7commplus-csharp checkout --detach b4b94acc768bf1eaac54183182e69b72128201e7
```

The new commit must be pushed to the C# remote before a fresh remote clone or
GitHub Actions can retrieve it. A local clone of the existing C# repository
also provides this commit. Set `S7COMMPLUS_CSHARP_ROOT` to the absolute path of
the pinned C# checkout, then verify the snapshot:

```powershell
$env:S7COMMPLUS_CSHARP_ROOT = (Resolve-Path ../s7commplus-csharp).Path
node scripts/csharp-provenance.mjs --verify-root
```

On POSIX shells use `export S7COMMPLUS_CSHARP_ROOT=/absolute/path/to/s7commplus-csharp`.
CI reads the repository and commit from `csharp-source.json`, verifies the
baseline checksum, and checks out that exact source before running the oracle.
The default path is `../../dotnetprojects/S7CommPlusDriver` relative to the
Node repository. Set the environment variable for any other checkout.

## Updating the C# reference

For later C# behavior changes, port the corresponding native implementation,
update the manifest, generate the current C# oracle and review the matching
tests before acknowledging a new baseline:

```sh
node scripts/sync.mjs --record-reviewed-baseline
node scripts/record-csharp-source.mjs --record-reviewed-provenance
```

If the source contents have not changed and only the C# commit reference needs
updating, run only the provenance recorder. Update the commit reference in this
document, README.md and `parity.json` to match `csharp-source.json`.

The recorder first checks the existing baseline and cannot silently clear
source drift. A clean source checkout produces `overlay: null` and removes an
obsolete working-tree patch. For a reviewed uncommitted change it records a
checksummed patch for development comparisons; release checks use the committed
C# source at the matching release tag. Updating hashes is not proof of
behavioral equivalence.
