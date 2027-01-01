# s7commplus

[![npm version](https://img.shields.io/npm/v/s7commplus)](https://www.npmjs.com/package/s7commplus)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933)](https://nodejs.org/)
[![Driver parity](https://github.com/node-projects/s7commplus/actions/workflows/parity.yml/badge.svg)](https://github.com/node-projects/s7commplus/actions/workflows/parity.yml)
[![License](https://img.shields.io/badge/license-LGPL--3.0--or--later-blue)](https://github.com/node-projects/s7commplus/blob/main/LICENSE)
[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?logo=githubsponsors)](https://github.com/sponsors/jogibear9988)

**s7commplus** connects Node.js applications to Siemens PLCs using S7CommPlus.
It is a native TypeScript port of the C# driver
[dotnetprojects/S7CommPlusDriver](https://github.com/dotnetprojects/S7CommPlusDriver).
The port targets [C# 6.19.0](https://github.com/dotnetprojects/S7CommPlusDriver/releases/tag/6.19.0).
It runs on Node.js 22 or newer using built-in TCP, TLS and crypto modules.
No .NET runtime, bridge or native addon is required.

The driver supports TLS, legacy challenge and plaintext
connections and legitimation, scalar/array/sparse/structured values, typed and
symbolic tag reads/writes, CPU metadata/control, block content and structure,
symbol comments, text lists, alarms, tag/alarm subscriptions, alarm snapshots,
and TIS watch/online block view/trace jobs. Required Harpo/OMS cryptography is
implemented natively. The two C# TLS backend identifiers map to one `node:tls`
backend.

The tests compare native results with the C# driver and use local TCP/COTP/TLS
simulators. This port has yet to be validated on a physical PLC.
See [UPSTREAM.md](https://github.com/node-projects/s7commplus/blob/main/UPSTREAM.md)
for the reviewed source revision and synchronization process.

## Support the project

You can support maintenance and C# compatibility testing on
[GitHub Sponsors](https://github.com/sponsors/jogibear9988) or
[Patreon](https://www.patreon.com/jogibear9988).

## Usage

```sh
npm install s7commplus
```

```js
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, ItemAddress, Datatype, value } from 's7commplus';

const client = new S7CommPlusClient({
  address: '192.168.0.10',
  // Trust the PLC's certificate issuer and use its certificate hostname.
  tls: { ca: readFileSync('plc-ca.pem'), servername: 'plc.example.local' },
  // enableWrites: true, // Required for write().
});

try {
  await client.connect();
  // Obtain the symbolic access sequence from engineering metadata or client.browseAsync().
  // These are S7CommPlus local IDs, NOT classic S7 byte offsets such as DB1.DBW0.
  const address = ItemAddress.parse('8A0E0001.2');
  const [result] = await client.read([address]);
  if (result.isSuccess) console.log(result.value);
  else console.error(`PLC item error: 0x${result.itemError.toString(16)}`);

  // With enableWrites: true and a matching PLC datatype:
  // await client.write([{ address, value: value(Datatype.DInt, 42) }]);
} finally {
  await client.dispose();
}
```

### Read a range of bytes

With a connected client, use a DB number for a standard-access data block or
an `S7CommPlusMemoryArea` member for a controller area. The offset and length
are both in bytes.

```js
import { S7CommPlusMemoryArea } from 's7commplus';

const dbBytes = await client.readBytesAsync(1, 0, 8);
const markers = await client.readBytesAsync(S7CommPlusMemoryArea.Markers, 0, 4);
console.log(dbBytes.toString('hex'), markers.toString('hex'));
```

For optimized DBs, use symbolic access. `getTagsBySymbolsAsync()` resolves a list
of names. `resolveDbMembersAsync()` accepts a DB relation ID and relative paths
when you need the storage section and bit offset of individual members.

### Connection and operation lifecycle

The package is ESM and ships TypeScript declarations and source maps. Methods
return promises and accept an optional `AbortSignal`. One client serializes its
operations. Timeouts, transport failure, cancellation of an active request, or
invalid response integrity close the session. Call `connect()` again explicitly;
writes are never retried automatically. `disconnect()` is bounded by
`disconnectTimeout`; disconnect failures emit `communicationError` and complete
cleanup in `Disconnected`, matching C#. A read retry deletes the old session
before opening the replacement connection, even if disconnect reports a failure.

`requestTimeout`, `connectTimeout`, and `disconnectTimeout` are milliseconds.
The connect deadline bounds the complete connection attempt; `Auto` allows twice
the configured connect timeout for TLS and legacy fallback. Setup requests also
use the request timeout. Queued operations check their
abort signal before sending. A cancellation does not roll back a PLC write.

The client exposes the numeric `S7CommPlusConnectionState` enum and emits
`connectionStateChanged` with `S7CommPlusConnectionStateChangedEventArgs`
(`oldState`, `newState`, `exception`). `communicationError` carries
`S7CommPlusCommunicationErrorEventArgs`, whose `exception` is a typed
`S7CommPlusException`. Transient operation failures set `Faulted`; a successful
read retry returns to `Connected`. Raw unsolicited PDUs are exposed as
`notification`; use the subscription methods for typed notifications.

The C#-shaped API uses camelCase names such as `connectAsync`, `readAsync`,
`writeAsync`, `getTagBySymbolAsync` and `disposeAsync`. `readAsync` accepts either
addresses or tags and returns a batch with `items`; `writeAsync` accepts tags or
separate address and protocol-value collections, for example
`await client.writeAsync([address], [new ValueDInt(42)])`. The address/value form
also ports the C# client's internal overload. Both forms require writes to be
enabled; empty batches return immediately. Missing item results use
`0xffffffffffffffffn`, matching C# `UInt64.MaxValue`.
Tag operations preserve the C# client batching layer: 20 elements per session
call initially, updated by `getCommunicationResourcesAsync` and reset on a new
connection. Aggregate elements share the same serialized operation and deadline.
Queued tag writes prepare their current values when the operation begins.
Subscription notification waits have a separate deadline: notification timeout
plus one second, with the request timeout also included for TIS watch waits.
Fallback protocol requests retain their normal request timeout. A notification
wait deadline faults the subscription while keeping transport available for cleanup.
Subscription deletion uses the disconnect deadline while retaining normal
protocol request timeouts. Deletion failures raise communication events and
logging warnings; cleanup preserves an earlier subscription fault.
The `options` getter returns a detached snapshot.

Reads and writes split batches by both the PLC's advertised item limit and the
negotiated frame payload size. A single oversized TLS item can use fragmentation.
Per-item PLC errors remain batch results even when the overall response reports
an error; inspect each item's status.

`getTextListsAsync()` discovers CPU languages; pass an LCID collection to select
languages explicitly. `getActiveAlarmsAsync()` returns the active alarms with
all returned text languages. Its overloads accept an LCID, a text-list catalog,
or both, for example `getActiveAlarmsAsync(1031, catalog)` to select German text
and resolve text-list placeholders.

`subscribeAlarmsAsync(options)` selects the CPU's first three alarm languages.
Pass one LCID, optionally followed by a text-list catalog and subscription options,
or pass a language collection and the LCID to expose through `alarmTexts`.
`subscribeAlarmsWithSnapshotAsync(snapshotClient, ...)` accepts the same forms
after the separate snapshot client. It starts the live subscription before reading
active alarms and disposes that subscription if the snapshot read fails.

TLS and certificate validation are enabled by default. For a PLC with a private
issuer, configure its CA as shown above. The `serverCertificateSha256Pin` option accepts
the 32-byte SHA-256 digest of a known certificate in explicit TLS mode.
Pre-TLS firmware uses the native legacy
challenge implementation described above. `password` and `username`
support password legitimation within a TLS session, which is a different protocol
from pre-TLS challenge authentication.

## Values and addresses

`ItemAddress` supports access area, access sub-area, local IDs, and symbol CRC.
`ItemAddress.datablock(1, 2)` constructs DB1's local-ID 2 address. Reads return
one result per address, preserving item-level errors. Writes require typed
`value(Datatype.*, payload)` values; guessing a wire type from a JavaScript number
would be ambiguous.

All 64-bit integer values and PLC error codes use `bigint`. Timestamps and
timespans remain raw protocol integers so conversion to a JavaScript `Date`
does not discard precision. Arrays use `flags: 0x10` or `0x20` and an array of
scalar payloads; sparse arrays use `flags: 0x40` and a `Map`. Structs contain
`typeId` and an `elements` Map; packed structs preserve their timestamp and raw
bytes. Blobs contain `rootId` and a `Buffer`. `Datatype.S7String` describes a
maximum-length descriptor, not a runtime PLC string.

`getVariable(objectId, attribute)` and `explore(objectId, attributes, recursive)`
expose object metadata requests. `PObject` decodes symbol type/name lists and
offset metadata. `Browser` constructs the symbol tree and `VarInfo` list from
these objects, including aggregate or expanded arrays, CRCs, byte/bit addresses,
and inherited HMI permissions. Client-level browse orchestration and symbolic
tag resolution are still being ported. Unsupported object elements fail explicitly.

## Keeping C# and Node.js aligned

CI runs on Windows and Linux with Node.js 22 and 24. It rejects C# source drift,
checks generated constants and tables, compares public/internal API signatures,
runs the current C# production methods to generate behavior vectors, runs the
native tests, and installs/imports the packed npm artifact. Windows also checks
.NET Framework encoding and UTF-7 compatibility. The source hashes and API
inventories detect changes; behavior comparisons and source review establish
whether the matching implementation is correct.
Configure the `Node.js and C# parity` matrix checks as required branch-protection
checks so a failing alignment check prevents a merge.

From the TypeScript repository root, with the C# source configured as described in [UPSTREAM.md](UPSTREAM.md):

```sh
npm ci
node scripts/csharp-provenance.mjs --verify-root
dotnet run --project parity/S7CommPlusDriver.NodeParity.csproj --configuration Release -- test/parity-vectors.json
npm run check:sync
npm run check:api
npm run check:internal-api
npm test
npm run test:package
# Run from the C# checkout so the SDK uses its global.json test runner.
dotnet test --project src/S7CommPlusDriver.Tests/S7CommPlusDriver.Tests.csproj --configuration Release --framework net8.0
```

.NET 9 SDK and .NET 8 runtime are required only for repository development and
cross-language tests. They are not required by the npm package.

Legacy authentication matches the C# driver's HarpoS7 1.2.0 dependency.
The proposed replacements described in HarpoS7 issue #28
are deferred until they ship in HarpoS7 and the C# dependency is updated.
TypeScript has no Harpo or .NET runtime dependency.

For C# behavior/API changes, implement the native counterpart, update the
coverage manifest, add meaningful comparisons, and run relevant tests. Generate
constants with `npm run generate` when required. After reviewing
the corresponding implementation and results, acknowledge the source baseline:

```sh
node scripts/sync.mjs --record-reviewed-baseline
node scripts/record-csharp-source.mjs --record-reviewed-provenance
```

Never refresh the baseline just to clear CI. Generated numeric culture tables
are refreshed from the current oracle with
`node scripts/generate-number-cultures.mjs`; encoding, metadata, constants
and other generated sources are checked by `check:sync`.

The native representation retains C# class/method responsibilities with
PascalCase classes and camelCase members. CLR ref/out results use native return
objects, tuples or nullable results; 64-bit numbers and exact timestamp ticks use
`bigint`. Streams use `Reader`/`Writer`, promises use `AbortSignal`, and events use
Node's `EventEmitter`. Public/internal adaptations are recorded in the two
`*-api-adaptations.json` files. CPU cultures expose LCID/name/number formatting
rather than the complete .NET `CultureInfo` runtime. LCID tables cover supported
16-bit language IDs and their four-bit sort IDs. Platform-dependent diagnostics
use the captured modern C# invariant profile; code-page comparisons also cover
the Framework profile. Native resource limits reject cyclic/pathological metadata
and bound untrusted allocations and XML entity expansion. These runtime
adaptations do not remove driver features.

## Releases

This repository's GitHub `release.yml` workflow publishes npm when its GitHub
release is published, after Node and C# parity checks pass. Create matching tags
in both repositories; the npm checks use C# source at that same tag. NuGet and
npm use the same validated SemVer release tag, with an optional leading `v`.
Four-part assembly versions are rejected. Stable packages use the npm `latest`
tag; prereleases use `next`.

The workflow checks full parity, packs once, verifies both checksums and attaches
`s7commplus-<version>.tgz` to the [GitHub release](https://github.com/node-projects/s7commplus/releases).
It publishes those same bytes to npm using GitHub Actions OIDC. A retry skips
publication only when the registry already contains an identical tarball.

The first release needs an authenticated maintainer to publish the verified
release asset and configure npm trusted publishing for `node-projects/s7commplus`
and workflow `release.yml`. Subsequent releases require no stored npm token.

This repository's `parity.yml` CI reconstructs the recorded C# commit and source
patch, then checks the complete port on Node 22/24 and Windows/Linux. The
`upstream.yml` workflow checks the upstream default branch daily and can be run
manually to detect unreviewed source changes. Release checks use the matching
C# release tag and require the retained C# fixes to have been committed there.
Source changes require a reviewed baseline update; CI does not automatically
accept drift. All alignment instructions, checks and npm publishing live here;
the C# repository has no references or dependencies on this port.

### Persistent raw TIS traces

Sessions default to `S7CommPlusSessionRole.Hmi`. Set `sessionRole` to
`S7CommPlusSessionRole.EngineeringSystem` to select the engineering role and
its default `SIMATIC-ROOT-ES` TSAP. An explicit `remoteTsap` overrides the role's
default; assigning `null` restores it. Authentication does not automatically
change the configured role or TSAP after rejection.

Use `getInstalledTracesAsync()` to discover installed traces and
`getInstalledTraceAsync(reference)` to resolve a durable reference after object
IDs change. `S7CommPlusTraceQueryOptions.includeResultData` opts into downloading
large result buffers. Trace date/time fields use exact CLR ticks as `bigint`,
like the driver's other date/time models.

`openTisTraceAsync(request)` creates a persistent trace and requires writes to be
enabled. `useContinuingJob` defaults to `true`; opting out sends the explicit
continuing-job attribute. `attachTisTraceAsync(reference)` attaches notifications
to an existing trace and is available on read-only clients. Stopping or disposing
a subscription removes only its local PLC notification subscription. Its
`traceReference` and `latestResult` remain readable afterwards; `latestResult`
updates only for a completed measurement. Raw trace payloads are not interpreted.

`activateTraceAsync(reference)`, `deactivateTraceAsync(reference)` and
`deleteTraceAsync(reference)` require writes and resolve the reference again
before changing the current PLC object. Automatic reconnect discovers and
reattaches existing traces instead of recreating them. A durable reference never
selects another trace just because its name was reused.

Use `getStoredTraceMeasurementsAsync(includeResultData)` to discover raw
memory-card measurements, and `deleteStoredTraceMeasurementAsync(objectId)` to
remove one explicitly. Resolved tags expose optimized/nonoptimized byte and bit
offsets through their trace address metadata properties.
