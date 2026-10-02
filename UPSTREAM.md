# C# source provenance

This native TypeScript driver is based on the following committed C# source:

- Repository: https://github.com/jogibear9988/S7CommPlusDriver
- Commit: [`e1604c5fed4120c5ea68840088886bf3d6cd63a5`](https://github.com/jogibear9988/S7CommPlusDriver/commit/e1604c5fed4120c5ea68840088886bf3d6cd63a5)
- Commit date: October 2, 2026, 16:08:12 +02:00
- Subject: `Merge origin/master: add trace lifecycle and HMI session defaults`

The merge incorporates upstream master `150a13b`, including persistent trace
lifecycle support (`8e0f640`) and explicit HMI/engineering roles (`91345d6`), while
retaining the local value-serialization and DATE_AND_TIME regression fixes.
The native implementation and matching behavior comparisons are reviewed.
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
git clone https://github.com/jogibear9988/S7CommPlusDriver.git ../s7commplus-csharp
git -C ../s7commplus-csharp checkout --detach e1604c5fed4120c5ea68840088886bf3d6cd63a5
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
For the local sibling layout the source defaults to
`D:\repos\github\dotnetprojects\S7CommPlusDriver`; set the environment variable
if that checkout has advanced beyond the reviewed source.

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
