# Native driver maintenance

Keep all port-maintenance instructions, source synchronization, parity tooling
and npm release workflows in this repository. The C# repository must remain
independent: do not add links to this repository, port-specific friend assemblies,
Node package steps or Node workflow dependencies there. This repository references
and checks the C# source in one direction.

The native TypeScript driver must stay aligned with its C# source. The reviewed
C# repository/commit and any source overlay are recorded in `csharp-source.json`
and `UPSTREAM.md`. Locally the C# checkout is at
`D:\repos\github\dotnetprojects\S7CommPlusDriver`. Set
`S7COMMPLUS_CSHARP_ROOT` for another checkout; this is needed only for development,
generation and parity tests. The published driver must never require .NET or a bridge.

The first npm release requires the full C# feature set. Use one TLS backend,
Node's built-in `node:tls`; both C# backend identifiers may map to it. Preserve
class boundaries, method responsibilities and algorithms where practical, using
PascalCase classes and camelCase fields/methods, without C# class-name underscores.

For protocol, API, options, authentication, subscriptions or metadata changes:

1. Port reviewed C# changes into this native driver and update `parity.json`.
2. Run `npm run generate` when constants or generated sources change.
3. Add meaningful behavior comparisons. Generate the C# oracle, run the Node
   tests and relevant C# tests as documented in README.md.
4. Only after reviewing the matching implementations/results, record the baseline
   with `node scripts/sync.mjs --record-reviewed-baseline`, then run
   `node scripts/record-csharp-source.mjs --record-reviewed-provenance`.

Never refresh a baseline just to clear a failing check. Source hashes detect drift
and do not prove behavior. Keep unfinished features in `parity.json`; retain the
full-parity npm release gate. NuGet/npm versions must come from the same validated
SemVer tag, and the npm tarball attached to a release must be the one published.

C# continues using the HarpoS7 and HarpoS7.PublicKeys NuGet packages. Keep the
native Harpo implementation aligned with that dependency version; defer the
proposed algorithms in HarpoS7 issue #28 until an upstream release is adopted.
