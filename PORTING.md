# Full native port progress

The requested scope is the entire C# driver with no .NET runtime dependency.
Keep class boundaries and algorithms similar, with PascalCase classes and
camelCase members. This document records progress, not a reduced release scope.

## 6.18.0

The port targets [C# 6.18.0](https://github.com/dotnetprojects/S7CommPlusDriver/releases/tag/6.18.0).
See [UPSTREAM.md](UPSTREAM.md) for source provenance and [parity.json](parity.json)
for the acceptance results. The C# comparison projects use the same strong-name
key as the upstream test assembly. The published package contains no signing key
or .NET dependency.

## October 2026 review

The previous native port was aligned with C# merge commit
`e1604c5fed4120c5ea68840088886bf3d6cd63a5` (upstream master `150a13b`).
All 783 Node tests are verified, and all 229 C# tests pass on each framework.
The full Node run passed 781 tests; two signed-zero comparisons failed because
an intermediate oracle JSON rewrite lost `-0`. Regenerating the complete corpus
directly from C# fixed both; focused reruns pass. The corrected trace/role
fixtures also pass, including deliberate transient errors with reconnect disabled
and a separate regression for reconnecting persistent traces.

The current oracle includes 121 new direct C# trace/role/framing/decompression
comparisons. Fourteen new regression tests verify the additions. Public API
coverage is 176 types/1614 members; internal coverage is 154 types, with no
unmapped declarations/signatures. The 1720 Framework string/character comparisons
pass. Source/provenance and package checks retain the same release gates.
`parity.json` records validation and has no unfinished driver features.
Real PLC validation and public npm publication have not been performed.

Trace-reference equality/hash uses ordinal persistent IDs. The native hash is
stable within the native runtime; .NET string hash values are process-specific
and are not a cross-runtime persisted identifier. Persistent trace IDs themselves
use the exact C# SHA-256 byte layout.

## HarpoS7 compatibility

The local implementations based on HarpoS7 issue #28 were reverted at the
user's request. C# uses the HarpoS7 1.1.4 NuGet packages, and TypeScript retains
the matching native port. Future algorithm changes follow an upstream HarpoS7
release and a coordinated C# dependency update.

## Standalone checkout validation (October 2)

The TypeScript checkout moved to `D:\repos\github\nodeprojects\s7commplus`.
Source generators, both C# oracle projects and GitHub workflows use the separate
C# checkout. The driver fixes are now committed at
`4675ebaf0f95027011716d09f64636831226deb9`, and `csharp-source.json` records
that exact source commit with no overlay. Before the C# commit, the source
was reproduced from the previous base commit plus the reviewed fix patch.

After the Harpo rollback, the fresh C# oracle, generated-source checks, public
and internal API inventories, 78 focused legacy/release tests, 1720 Framework
tag comparisons and all 203 C# tests on each framework pass. The Node run passed
765 tests; three test files failed to load because the package check rebuilt
`dist` concurrently. After the build completed, all five tests in those files
passed, covering all 770 tests. These checks must run sequentially when they
share build output. The installed-package check also passes after moving
provenance diagnostics to stderr so `npm pack --json` remains valid JSON.
GitHub workflow YAML and shared version/artifact wiring were checked locally;
the workflows have not run on GitHub yet.

## Independent C# repository (October 2)

All alignment instructions and npm workflows now live in this repository.
The C# repository's port-specific AGENTS.md, CI call and test friend declaration
were removed, and its original NuGet release workflow was restored. Both oracle
projects use the driver's existing test-assembly access. The Node release
workflow checks the matching C# tag, publishes one verified npm tarball and
attaches it to the Node repository's release. A Node-owned upstream workflow
detects source drift without requiring changes or references in the C# repository.

## Completion process after the October 2 audit

The recent work made real production fixes, but repeated the same process:
add increasingly detailed runtime-compatibility cases, regenerate the full
oracle, run every check, and retain broad unfinished audit descriptions.
The last three completed cycles spent 107 minutes on browser and CPU reviews.
That is progress, but it does not provide a finite path to the requested release.

The declaration inventories currently find no missing public or internal native
declarations. That establishes API coverage, not behavioral completeness. The
five remaining manifest entries primarily describe verification work; they must
not be presented as five entirely absent driver features.

Full C# driver features, matching method responsibilities, the native runtime
requirement and the npm release gate remain mandatory. Completion is assessed
against the driver source and its supported inputs. It does not require porting
the whole .NET runtime. Intentional native adaptations must be documented; known
driver behavior defects must be fixed rather than classified away.

| Remaining review | Finite acceptance criteria |
| --- | --- |
| Protocol, values, requests/responses and tags | Review the remaining source/native method pairs and complex input/output contracts against the existing coverage inventory. Record each actual missing body or behavior difference by method name. Reuse existing wire, datatype and failure-state comparisons; add focused cases for uncovered driver behavior and fix reproduced defects. Browser traversal and completed CPU/symbolic reviews are closed unless new evidence reveals a defect. |
| Block content, structure XML and symbol comments | Complete the source/native review of block-content retrieval, block-structure browsing and symbol-comment retrieval/parsing. Verify PLC metadata fixtures, compressed content, multilingual IDs, recursive structure paths and malformed-input propagation. Extend general XML compatibility only when a driver-supported input or source method requires it. |
| Text lists and alarm catalogs | Complete the text-list and configured-alarm service/catalog method review. Verify packet acquisition, language selection/fallback, catalog merging, associated values and public result/error state using existing fixtures wherever covered. Name any remaining culture-dependent behavior explicitly. |
| Subscriptions and TIS lifecycle | Complete creation, publication, stop/disposal and failed-create cleanup for tag, alarm, trace and watch subscriptions. Verify gate/deadline ownership, queued/active cancellation, concurrent reads/publication, reconnect and late cleanup against the corresponding source paths. Reuse the existing lifecycle matrix instead of opening a new general concurrency audit. |
| Encoding and globalization | Review the remaining driver encoding and culture callers against the captured supported profiles. List concrete unsupported inputs or reproduced mismatches. Existing exhaustive encoding tables and completed formatters remain closed; broader platform runtime equivalence requires a demonstrated driver use case. |

For each row, produce a bounded list of named methods and concrete gaps, then
close that list after review and focused verification. Do not replace a completed
list with another vague "broader audit remains" entry. Per the user's October 2
instruction, finish the remaining implementation and source review first, then
run a full validation pass and fix its failures. Use focused checks to diagnose
those failures; do not interleave every small review with another full batch or
open new compatibility audits without a concrete driver gap.
The manifest stays incomplete until these required reviews and fixes are done.

Completed implementation batch after the browser checkpoint (validated):

- `S7CommPlusClient`: segmented deadlines for the doubled Auto-connect budget;
  `browseBlockStructureAsync` exception wrapping and the named zero-relation
  guard in `getSymbolCommentsAsync`.
- `S7CommPlusMetadataService`: source indexing/nullable child traversal for
  `getPlcStructureXml`, block-content cast failures, null blob defaults, and
  shared `decompressBlob` handling. Block retrieval, structure parser/snapshot,
  comment parser/interface model/catalog method review is complete for supported
  driver inputs; the final batch validation passes.
- `S7CommPlusTextListService` and `S7CommPlusAlarmBrowseService`: null string
  payload checks before offset dereferences; text-library null object lists
  retain the source empty result. Text-list catalog resolution, legacy suffix
  fallback, language ordering and first-list selection were reviewed.
- `S7CommPlusConfiguredAlarmInfo` and `S7CommPlusAlarmHmiInfo`: stream decoding
  now uses the shared S7p zero-output/consumption rules. Blob extraction keeps
  its separate strict Utils algorithm, matching the source responsibilities.
- `S7CommPlusSymbolCommentCatalog`: use the existing ordinal comparer and
  named null guard.

The bounded implementation review is complete. Alarm/associated-value/formatter
methods, subscription/TIS creation and cleanup paths and concrete encoding/culture
callers were reviewed against production C#. Existing wire/value/tag/request/
response and lifecycle comparisons remain the acceptance evidence for those
implemented areas. Associated-value decoding now follows the separate Utils and
encoding-range responsibilities and skips unknown null payloads; REAL diagnostics
use the shared general formatter. The oracle captures the complete four-bit sort
domain for every supported base LCID. Final verification passes.

## Implemented foundations

The rows below retain historical validation checkpoints. Their older references
to open audits describe the state at that checkpoint, not new unfinished features.
The current manifest and final acceptance section are authoritative.

| C# area | TypeScript | Validation |
| --- | --- | --- |
| Browser traversal and interface dispatch | client-api/browser.ts, internal/clr-interface.ts, internal/clr-list.ts, internal/protocol-browser.ts, internal/protocol-symbols.ts, parity/BrowserTraversalParity.cs | 1176 actual production C# comparisons: 1120 tree-mutation cases, 42 flat-list mutation cases and 14 inheritance cases. Captured lists, iterator invalidation, same-value assignment, reference replacement, callback ordering, partial trees/lists, inherited nonvirtual slots, explicit interface reimplementation and virtual overrides match. Inheritance cases also compare aggregate IDs and actual private live-array lookup methods. Mutable native arrays retain identity. Browser traversal review is closed within the documented native profile; cyclic metadata rejection remains an intentional resource boundary. |
| Browser tree and flat-list method review | client-api/browser.ts, scripts/generate-offsets.mjs, parity/BrowserBehaviorParity.cs | 697 actual production C# comparisons: one default case, 542 tree workflows, 22 datatype-size calls, 37 flat-list graphs, 35 CRC path replacements and 60 direct flattening calls. Nullable constructor state, shared empty dimensions, nominal casts, malformed-name guards, fixed six-dimensional loops, first relation matches, strict struct sizes, unsigned offsets, nonvirtual flags, partial trees/lists, repeated builds and CRC copies match. Eight additional malformed struct-MDIM lower-bound cases preserve null/index diagnostics. Existing datatype/deep-relation comparisons pass. |
| Concurrent CPU API lifecycle | client.ts, parity/ClientCpuConcurrencyParity.cs | 432 actual C# public workflows: 216 queued and 216 late-body cases across seven CPU/resource reads and start/stop. Queued cancellation, deadlines starting after gate acquisition, fractional scopes, denied/transient errors, reconnect policy and queued disconnects retain provider order and result/fault/event state. Captured production Task.Run bodies are awaited before inspecting late faults and resource-limit mutation. Expired native attempts restore configured timeout visibility; timer faults retain the C# TimeoutException cause; captured disconnects still run after cancellation. Native transport ownership guards and existing late-cleanup checks protect replacement sessions. This completes the CPU concurrency review within the documented native boundary profile; broader protocol/subscription concurrency remains separately tracked |
| CPU metadata decoder and private helper methods | services/metadata-service.ts, parity/CpuHelperBehaviorParity.cs | 296 actual C# production-method comparisons: 164 numeric, eight struct entries, ten project names, 36 cycle/memory reads, 60 memory-area mutations, nine traversal and nine culture cases. Typed delegates observe initialized outputs after exceptions. Native ref/out forms retain success for stored null values, zero defaults, nonvirtual getters, unsigned address truncation, two-read ordering, first-error mutations, partial collections and exact errors/parameters. Existing packet/public-client comparisons pass. Concurrent API lifecycle remains open |
| Symbolic helpers, browser metadata and finite relation depth | internal/protocol-symbols.ts, internal/protocol-browser.ts, internal/symbol-catalog.ts, client.ts, client-api/browser.ts, parity/SymbolHelperBehaviorParity.cs | 1159 actual C# comparisons: 1131 helper/client/metadata calls plus 28 scalar/array relation chains through depth 512. Public/private construction paths preserve guard order, CRC mutations and descriptor expansion. Generated nominal offset-interface markers preserve interface identity independently of virtual flags; metadata helpers retain dimension order and fixed/list result shape. Parser reference state, bulk missing/null distinctions, duplicate insertion, checked arithmetic, named errors, causes, original identity and client publication state match. The existing 510 live-array cases compare complete diagnostics. The 64-level cutoff is removed; cyclic metadata rejection remains a documented native resource boundary. Broader class/algorithm and globalization audits remain tracked separately |
| Accessor catalog constructors, descriptors and stream behavior | tag-accessor-catalog.ts, parity/AccessorCatalogBehaviorParity.cs | 711 actual C# comparisons: 392 constructors, 40 queries, five mutable missing-symbol cases, nine empty-array ownership pairs, 24 stream guards, 171 binary-prefix/strict-UTF8 reads and 70 injected stream failures. Exact named errors, validation order, read-only program hash, descriptor snapshots, retained fixed-size missing arrays, shared empty arrays, exception causes/identity, partial bytes and cursor match. Existing v1/v2 and nested descriptor cases remain verified. Reader/Writer and optional capability flags adapt the synchronous C# stream boundary. Symbolic helpers are covered by the subsequent completed audit |
| Browse/catalog client guards and protocol acquisition | client.ts, browse-options.ts, internal/symbol-catalog.ts, internal/protocol-browser.ts, parity/BrowseCatalogClientParity.cs, parity/BrowseAcquisitionParity.cs | 396 actual C# comparisons: 288 client/static guard cases, eight cache/ownership/timeout workflows, 25 array-dimension boundaries and 75 packet acquisition scenarios. Null/whitespace guards preserve names, ordering and synchronous validation; empty calls precede cancellation/disposal. Client helpers retain source responsibilities. Browse/datablock/type/live-symbol requests, numeric failures, malformed responses, nested/aggregate/packed-Boolean resolution, standard areas and retained partial caches match actual C# packet calls. A fragmented TLS fixture carries the same C# metadata through native symbol lookup, browse and catalog APIs. Symbolic helper review is now complete within the documented native profile |
| Legacy connection core and cached-key/role/TSAP fallback | internal/native-protocol-session.ts, parity/LegacyConnectionCoreParity.cs | 37 comparisons execute the unmodified C# connector through real COTP sockets, covering cached-key rediscovery, catalog retries, role/TSAP selection, malformed create/authentication responses and raw/typed logger failures at every handshake log point. Numeric results, exact logs, protocol counters, retained session IDs, keys/version publication, option/cache state and request budgets match. Source-shaped CreateObject, server-version and raw-authentication helpers preserve their responsibilities. Authentication sends use the serialized sequence without advancing the normal counter; the raw wait accepts the next PDU. Native late-send tests retain replacement-session responses and state. Password, send-error, timeout-scope, cancellation and key-renewal suites cover the corresponding native integration boundaries; broader concurrent API/subscription lifecycle work remains separately tracked |
| Protocol options connection and status boundary | internal/native-protocol-session.ts, internal/session.ts, parity/SessionConnectOptionsParity.cs | 182 comparisons execute the unmodified C# connector on real refused sockets, covering null/invalid security modes, all TLS/legacy/Auto branches, HMI/ES/custom TSAPs, prior session/option modes and raw/typed logger failures. Numeric status returns, exact logs, timeout assignments and retained exception identity match. ConnectAndSetNegotiatedMode and the status-based switch preserve source responsibilities; unexpected exceptions do not cause fallback. Native success/status and callback tests verify publication only after success and ignored disconnect statuses. The old exception-return adaptation is removed. Broader legacy and concurrent lifecycle audits remain open |
| Automatic read retry and operation policy | client.ts, parity/ClientRetryPolicyParity.cs | 744 actual C# comparisons cover disconnected/connected/faulted starts, read/session retry permissions, AutoReconnect, fractional timeout scopes, first/second failures, raw/typed/returned-code errors, and initial/retry connect or disconnect failures. Read, write, session and generic operation helpers retain their C# responsibilities; ensureConnectedCoreAsync retains on-demand connection sequencing. Thrown decoder/range failures use the transient generic wrapper; invalid-PDU statuses remain typed and nontransient. Connect faults retain the Connect operation, and thrown TimeoutException retains the effective operation deadline and cause. Socket-code translation, Promise/AbortSignal deadlines and transport ownership are native boundaries; broader protocol and concurrent lifecycle review remains tracked separately |
| Connection lifecycle callbacks and disposal | client.ts, client-events.ts, parity/ClientLifecycleCallbackParity.cs | 145 actual C# comparisons cover connect, on-demand reads, retry, disconnect and disposal with raw/typed throwing state, communication-error and logger callbacks; original exception identity, exact logs, publication counts, partial state, and the named communication-event null guard. Callback tracking is scoped to each queued operation. Native socket cleanup releases transport resources after interrupted transitions. Broader automatic retry, cancellation and concurrent lifecycle review remains open |
| Subscription creation ownership, alarm snapshot coordination and retry callbacks | client.ts, parity/SubscriptionCoordinationParity.cs | 148 actual C# cases verify queued option/collection snapshots, shared tag references and deep TIS copies; explicit/CPU/wildcard alarm languages, early notification buffering, retained alarm objects in copied lists, automatic snapshot retries and cleanup failures; exact metadata language guards; raw/typed event and logger failures during retry reporting. Raw callback exceptions escape unchanged, with typed callbacks retaining C# outer catch behavior. Cancellation/deadline and broader concurrent lifecycle review stays open |
| Subscription client guards and loop failure/cleanup behavior | client.ts, parity/SubscriptionClientBehaviorParity.cs | 290 actual C# comparisons cover named creation guards before options/disposal/connection, all four wrapper wait arguments and credit steps, empty/real publication, raw/typed failures, throwing event handlers, cleanup status/logs, exact fault identity and partial state, plus private-method nulls. Session-generation guards and serialized socket operations are native asynchronous boundaries. Broader creation, cancellation, snapshot and concurrent lifecycle review remains open |
| Shared subscription options, base lifecycle and notification facades | subscriptions.ts, subscription-notifications.ts, parity/SharedSubscriptionBehaviorParity.cs | 244 actual C# comparisons cover validation order, checked timeout conversion, shallow clones, null guards, fault publication with listener failures and partial state, disposal and retained tokens, restart after cleanup, discarded-task replay failures and snapshot ownership. Native cancellation/event boundaries use AbortSignal, Promise and EventEmitter. Shared client and TIS subscription loops remain under audit |
| REAL/LREAL value and tag storage, method order and diagnostics | core/primitive-values.ts, client-api/primitive-plc-tags.ts, internal/number-format.ts, internal/number-array.ts, parity/FloatingPointBehaviorParity.cs | 45263 actual C# scenarios: 45056 Single/Double words span every exponent, both signs, eight mantissa boundaries and 4096 random words per type; 207 focused cases cover setters, null/error reads, flags, array copying/reference ownership, indexed Single stores, private storage and shadow public getters. Complete diagnostics, stored bits and full serialized output match. The native Single formatter uses exact integer midpoint intervals, shortest round-trip decimals and modern default G notation; Double uses the existing modern formatter. Float compatibility value views are read-only, while array elements remain mutable. In-place Single slot adoption retains caller array identity; JS array containers and the modern invariant diagnostic profile are explicit adaptations. Wider culture, binder/type boundaries and broader audits remain open |
| Object/response/notification dictionary ownership, mutation and diagnostics | core/p-object.ts, core/multi-variable-responses.ts, core/notification.ts, internal/clr-dictionary-map.ts, parity/ModelDictionaryBehaviorParity.cs, parity/ModelDictionaryDecodeParity.cs | 9828 actual C# comparisons: 2430 concrete iterator cases, 540 foreach mutations, 270 field assignments, 77 object-method calls and 6511 complete/prefix decoder calls. Nine dictionaries preserve recycled-slot order, overwrite/remove/clear/version behavior, retained caller maps, null fields/payloads, duplicate/missing keys, exact exceptions, cursor/partial field state, full diagnostics and partial wire bytes. Ordinary maps are adopted in place; captured object tuple keys use string keys at the JS boundary. Other dictionary-bearing models and broader audits remain open |
| Numeric/string/VARIANT sparse dictionary mutations | internal/clr-dictionary-map.ts, core/primitive-values.ts, core/descriptor-values.ts, parity/SparseDictionaryBehaviorParity.cs | 2520 actual C# cases compare concrete entries/keys/values iterators before/after reads/exhaustion, foreach mutations, recycled slots, overwrite/remove/clear rules, exact failures, serialized bytes/diagnostics and constructor/source ownership. Numeric/string dictionaries are copied; VARIANT retains caller maps and returns shallow dictionary copies. Retained ordinary maps are adopted in place, preserving identity; incoming iteration order and JS Map lookup conventions are the boundary adaptations. The existing 696 blob comparisons verify the shared struct-copy adapter. Other dictionary-bearing models and broader audits remain open |
| Shared aggregate property reads/writes and DTL cast timing | client-api/plc-tag.ts, internal/clr-property.ts, client-api/date-plc-tags.ts, parity/AggregateTagBehaviorParity.cs | 6313 actual C# cases: 4845 property/type/array/failure cases across all 44 concrete classes, 1436 numeric-boundary and floating-bit cases, and 32 collection mutations. Declaring prototypes, inherited accessors, jagged arrays, invocation wrappers/causes, binder widening/defaults, publication order, partial child writes, dynamic counts, fixed read results and captured parent arrays match. Primitive classes retain C# stored-field/accessor structure; native metadata/descriptors adapt reflection. Other complex signatures, protocol algorithms and globalization remain under audit |
| DTL and date-array method order, ownership and diagnostics | client-api/date-plc-tags.ts, parity/DtlDateArrayBehaviorParity.cs | 16292 actual C# comparisons cover scalar DTL setters/reads, each field byte, input prefixes, retained timestamp/nanosecond/date/error state, shared date-array assignments and mutated values, final array range validation, direct DTL array reads and companion normalization/writes. Exact faults, complete wire bytes, diagnostics and before/after array state match. Shared aggregate reflection/mixed-element behavior and broader globalization remain under audit |
| DATE and DATE_AND_TIME scalar methods | client-api/date-plc-tags.ts, internal/clr-date-time.ts, parity/DateTagBehaviorParity.cs | 84230 actual driver cases cover defaults/setters, DATE reads, every UInt16 DATE word and DATE_AND_TIME field-byte/prefix/error variations. Comparisons retain exact ticks, range/index/calendar diagnostics, two sequential setters, partial state, quality/error fields, complete wire bytes and full diagnostics. 8640 actual CLR constructors verify Gregorian dates, validation order and exact ticks/errors. DTL, aggregate date tags, ambient culture behavior and broader audits remain open |
| Time tag methods and exhaustive S5TIME words | client-api/time-plc-tags.ts, parity/TimeTagBehaviorParity.cs | 779 actual C# constructor/setter/read cases cover all six classes, signed/unsigned limits, both S5 properties, exact range messages/Value arguments, null/wrong types, item errors, flags, retained state, output and diagnostics. 131072 actual S5TIME reads cover all UInt16 words with default/seeded fields; packed oracle rows retain fields, quality, exact errors and complete write bytes, while a hash verifies all diagnostics. Other date/tag families and broader audits remain open |
| CHAR method algorithms and release oracle ordering | client-api/string-plc-tags.ts, parity/CharTagBehaviorParity.cs, parity-framework, workflows | 24288 actual driver calls (23184 modern with code-page provider setup; 1104 Framework UTF-7) compare setters, all input bytes, selected Unicode/surrogates, encoding changes, deferred validation, indexed fallback failures, exact byte-fit arguments, first-byte writes and retained state/output. Framework fixtures preserve raw messages with documented modern diagnostic formatting. Fresh CI checks source hashes before generating ignored vectors; table/prepack checks run afterward, and the npm release job regenerates vectors in its own checkout. Full parity/release gating remains open |
| WSTRING, POINTER and ANY method algorithms | client-api/special-plc-tags.ts, internal/clr-buffer.ts | 2850 actual WSTRING calls compare setters, default/null/malformed UTF16, UInt16 limits, every prefix of ten layouts, full maximum-length reads/writes, exact faults and retained quality/error/value state. 3136 CLR UInt16 block-copy calls compare argument order, byte offsets, nulls, range errors and unchanged buffers on failure. 1110 actual POINTER/ANY calls compare shared arrays, cloned writes, type/error routing, every relevant prefix and indexed diagnostics. Large fixtures use native execution recipes and full-output hashes; other public tag families and broader audits remain open |
| Sparse blob struct dictionary mutations and compact writes | core/blob-values.ts, internal/struct-value-map.ts, values.ts | 696 actual modern C# calls compare copied fields, shared payload bytes, assignment/retrieval/iterator/foreach mutations, recycled dictionary slots, exact version errors and resulting wire order/diagnostics. Native maps follow modern CLR enumeration rules, retaining JavaScript Map lookup conventions. Compact DTO writes match all 128 C# blob wire vectors, omitting inbound typed metadata and preserving per-element headers. Other decompressor and complex-type audits remain open |
| Public STRING scalar/array algorithms | client-api/string-plc-tags.ts, client-api/plc-tag.ts, internal/text-encoding.ts | 10472 actual driver calls compare setters, shared ownership, storage, every wire prefix, exact modern errors/state/output and Framework UTF-7 behavior; raw Framework argument messages are explicitly normalized to modern CLR diagnostic formatting. Windows CI regenerates and compares Framework fixtures. Other tag families and broader audits remain open |
| Nullable WString values and metadata | core/primitive-values.ts, services/metadata-service.ts, block-content.ts, internal/native-protocol-session.ts | 163 actual C# comparisons cover scalar/collection nulls, array/dictionary ownership, malformed UTF16, partial UTF8 errors, comment maps, CLR whitespace, XML namespaces/DTD entities/default attributes, regex null-input failure and record copies. Installed-package TypeScript consumers compile nullable constructors/getters/maps. Other public tag families and complex audits remain open |
| Blob entry defaults, lengths and nullable consumers | core/blob-values.ts, services/metadata-service.ts, core/blob-decompressor.ts | 1080 actual C# comparisons cover default/null/copy ownership, partial serializer errors, both count modes and all shapes, overflow/duplicate order, shared empty fallbacks and exact consumer argument/dereference failures; configured-alarm null payloads also run through the native service. Dictionary mutations and compact writes are covered in the row above; other decompressor diagnostics remain under audit |
| Null collection and public tag ownership | core/primitive-values.ts, core/time-values.ts, core/blob-values.ts, core/descriptor-values.ts, client-api, internal/clr-reference.ts | 127 actual C# cases cover all 29 array/sparse classes with null/empty/null-reference elements, flags, getter identity/copies and exact partial serialize/diagnostic failures. 26 public array/Pointer/ANY tag calls preserve null reads, quality and later failures; 16 blob cases preserve shared null empties versus owned provided-empty copies. Nullable consumers preserve explicit legacy/text-list fallbacks and CLR dereferences; Other public-tag algorithm and diagnostic audits and remaining complex audits stay open |
| Shared value dispatch, sparse failures and floating bits | values.ts, core/primitive-values.ts, core/descriptor-values.ts, core/s7p.ts, internal/number-array.ts | Compact reads delegate to native PValue classes. 4907 collection and 1380 scalar C# cases compare bytes, cursors, defaults and exact failures through both APIs, including 384 new sparse duplicate/distinct/truncated cases. 336 actual C# Real/LReal cases verify scalar/array/address-array NaN payloads, signed zero, subnormals and infinities; native float32 codecs and constructor copies preserve signaling bits. Null collection constructor/getter behavior and remaining complex audits stay open |
| Large value arrays and compact blob reads | core/primitive-values.ts, core/descriptor-values.ts, core/time-values.ts, core/blob-values.ts, core/struct-values.ts, values.ts | 208 actual C# recipes compare all 26 array paths, fixed/VLQ counts, 1,000,001-element payloads, exact dimension-overflow diagnostics, consumed bytes and full serialization hashes; null arrays retain UInt32 counts without allocation. Compact blob reads preserve native classes and inbound/outbound asymmetry against all 128 existing blob vectors; runtime memory-exhaustion and remaining protocol audits stay open |
| Plaintext receive-callback packet boundaries | protocol.ts, transport.ts | C#-shaped pushPacket parser retains declared-body append and callback-length completion; 432 actual C# sequences compare eighteen ordinary/protected boundary, trailer, joined-frame and malformed-header modes across versions 1/2/3, seeded fragments and recovery; exact diagnostics, LastError, fragment state and raw queue order match; Node TLS still requires stream framing and its callback semantics remain under audit |
| Legacy digest-failure publication and recovery | protocol.ts | 292 actual C# RunThread sequences cover every digest/body prefix, five marker values, each digest-byte mutation, first/continuation position and protected recovery; 584 native calls compare exact errors/diagnostics, queue order, byte consumption, one eventual close and retained state; 10468 TCP splits compare split trailers and next-packet recovery; combined callbacks/separate valid trailer TPDUs remain open |
| Mixed-version fragment ownership | protocol.ts | 162 actual C# sequences cover all combinations of three fragments/trailer versions 1/2/3 with legacy protection on/off; 6399 native TCP split positions compare exact completed PDU bytes and fragment state; 162 ISO-adapter deliveries compare raw channel results and unchanged LastError; separate trailer TPDUs/corrupted digests remain open |
| Invalid frame-header error publication | protocol.ts, transport.ts, internal/native-protocol-session.ts | 2028 actual C# RunThread cases cover every invalid marker/version, pending/no fragment and following/no valid packet; 4056 native calls compare byte consumption, diagnostics, error/PDU/reset ordering, one eventual close and retained protocol state; 10140 header split positions compare publication and recovery; partial/extended headers and mixed-version fragments remain open |
| Nonempty event/fragment interleaving | protocol.ts | 66 actual C# RunThread scenarios cover eleven event variants, versions 1/2/3 including legacy protected fragments, and one/two pending fragments; 132 native calls retain exact C# decoder/receive errors, unread continuation, close counts, IDs/key/PDU/counters and channel state; 4851 TCP split positions retain failure/fragment state; C# currently fails this interleaving and broader framing remains open |
| Empty system-event framing | protocol.ts | 36 actual C# sequences compare versions 1/2/3, idle/before/between/after fragment positions, one/two/seventeen empty events, raw results, unchanged LastError and complete fragment state; 1428 native TCP split positions discard empty events without errors and retain following PDUs; nonempty interleavings and wider framing remain open |
| Malformed system-event receive boundary | internal/native-protocol-session.ts, net/s7-client.ts | 376 actual C# framed RunThread calls cover eleven event layouts and every nonempty payload prefix plus unsupported member type/duplicate keys; 752 native calls with and without public receive-failure callbacks compare exact diagnostics, protocol/client errors, one socket close, IDs/key/PDU/counter retention and remaining raw reads; broader parser/framing/public lifecycle remains open |
| System events during packet sends | internal/native-protocol-session.ts | 264 actual C# scenarios execute 528 initial/retry sends through the native S7Client packet writer, comparing eleven event variants, successful/timeout/data-send outcomes, fragment ordering, send result versus protocol/client LastError, packets, counters, IDs/key/PDU retention, close counts and remaining raw messages; malformed payloads and competing consumers remain open |
| System-event publication boundary | internal/native-protocol-session.ts | 33 actual C# framed cases compare eleven event variants through raw/notification/expected waits, result/LastError, raw channel state, IDs, modern/legacy key identity, digest mode and PDU ownership; 66 native idle/active deliveries retain protocol state without callback teardown; malformed event payloads and broader public lifecycle remain under audit |
| Response-wait notification decoder exceptions | internal/native-protocol-session.ts | 108 additional actual C# expected/send-wait calls compare thrown diagnostics, LastError, IDs/key/PDU identity, counters and remaining raw data; 216 native queued/active cases reject the original decoder exception without transport mapping or cleanup; public exception classification, other parsers and competing consumers remain open |
| Notification decoder exception boundary | internal/native-protocol-session.ts | 54 actual C# notification waits compare duplicate/unsupported errors, exact diagnostics, LastError, IDs/key/PDU ownership and remaining raw channel state; 162 native queued/idle/active cases reject the caller without synthesizing a receive fault; expected-response parser exceptions and competing-consumer lifecycle remain under audit |
| Receive-loop fault publication and cleanup | transport.ts, internal/native-protocol-session.ts | Six actual C# RunThread cases compare socket close/connected state, both LastError codes, IDs/key/PDU identity, legacy key bytes/identity and digest mode, counters and raw channel reads; protocol state survives error publication until explicit cleanup and the receive loop owns socket cleanup; parser exceptions, competing consumers and broader public lifecycle remain under review |
| Blob payload diagnostics and duplicate-key fidelity | core/blob-values.ts | 1160 C# payload-prefix calls compare scalar/address-array/sparse cursor, typed metadata, diagnostic text, serialization and exact exception names/messages; four typed root IDs, five unsupported types, three duplicate-key boundaries and extra sparse flags cover fixed/VLQ modes; compatibility blob parsing/allocation fidelity remain under audit |
| Value header and unsupported-shape fidelity | values.ts, core/p-value.ts | 16640 actual C# calls compare every flags byte across Bool/USInt/Struct and two unsupported datatypes, every standard/fixed header prefix, and zero/nonzero reserved bytes; both native/helper paths retain C# cursor, diagnostics, serialization and missing fixed-count defaults; other payloads/allocation limits remain under audit |
| Compatibility structure payload fidelity | values.ts, core/struct-values.ts | Shared native class decoding replaces duplicated payload parsing; 555 actual C# deep/ordinary cases compare scalar/array/address-array forms, both count modes, nested/packed payloads, duplicate keys, short reads, cursor, serialized output and exact diagnostics; malformed outer headers, other compatibility datatypes and allocation limits remain under audit |
| Compatibility deep decoding and TCP timeout verification | values.ts, test/iso-packet.test.mjs | 54 complete C# deep structure layouts compare both count modes, all three collection shapes, cursor and serialized bytes; removed the helper's 64-level cutoff. Eleven TCP timeout cases wait for actual prefix delivery and receive-loop timeout instead of a fixed sleep; malformed helper input remains under audit |
| Deep structure decoding and conversion | core/struct-values.ts, core/value-conversion.ts | Removed the native-only 64-level cutoff; 216 actual C# calls through depth 512 compare scalar/array/address-array forms, VLQ/fixed-width layouts, truncated endings, cursor, diagnostics, type IDs, flags, serialized bytes and counts; nine compatibility trees preserve bytes and native instance identity; allocation-limit fidelity remains open |
| Deep object decoding | core/s7p.ts, core/p-object.ts | Removed the native-only 64-level cutoff; 108 C# calls through depth 512 compare object/list modes, sentinel and truncated endings, counts, cursor, diagnostics, partial references and serialized tree state; complete trees also validate the native convenience parser |
| Notification reuse and optional-field ownership | core/notification.ts | 5388 additional C# prefix calls seed non-default fields, value/error/status dictionaries, alarm objects and extension bytes; all 10776 fresh/reused cases compare partial state and retained object-list/buffer identity; truncated sequence numbers retain their prior value as C# assigns only on successful decode |
| Notification truncation and shared codec exception names | core/s7p.ts, core/p-value.ts, core/notification.ts | 5388 actual C# header/payload prefix calls cover all 36 layouts, byte counts, cursor, scalar fields, timestamps, maps, alarm-object counts, extensions and retained-value serialization; 848 VLQ vectors additionally verify exception names through S7p and Reader |
| Notification malformed entries and queued headers | core/notification.ts, internal/native-protocol-session.ts | 54 actual C# calls compare duplicate/unsupported exception diagnostics, three versions, UInt32 key boundaries, retained entries and cursor positions; 18 decoded-channel cases compare shared version/opcode filtering, SystemEvent exclusion, wildcard delivery and remaining messages |
| Notification dispatch during packet sends | internal/native-protocol-session.ts | 16 actual C# send scenarios perform 32 notification reads; native active waiters compare single-consumer channel errors, matching/unmatched notification waits, send result/LastError, counters, retained IDs/key/PDU and remaining messages while send completion is pending |
| Combined send/receive error precedence | internal/native-protocol-session.ts | 72 C# scenarios execute 144 one-way/waiting sends with fragment failure/publication order and retry; native S7Client comparisons verify client result versus protocol LastError, packets, counters, IDs/key/PDU identity, close counts and remaining raw messages |
| Receive wait errors and publication order | internal/native-protocol-session.ts | 48 actual C# calls compare expected/notification/waiting-send/one-way-send errors, transient polling, message order, LastError, retained IDs/key/PDU and remaining raw messages; eight native cases exercise publication during active waits; actual socket failure teardown and competing receive consumers remain under audit |
| Protocol send completion and returned errors | transport.ts, internal/native-protocol-session.ts | 24 actual C# cases compare complete ISO packets, first/second-fragment errors, retained IDs/key/PDU/counters and successful retries through the native S7Client; nine login cleanup cases additionally use packet sends; six oversized legacy sends compare protocol LastError; delayed native writes defer response acceptance and receive timing until send completion |
| Structure arrays and native encoding dispatch | core/struct-values.ts, core/value-conversion.ts, values.ts | 18 actual C# array calls compare null members, source mutations, returned copies, flags and partial output; 24 actual Boolean/UDInt/WString/ByteArray serializations verify class layouts across six flag combinations; native encodeValue delegates to class serialization |
| Packed payload exact types and counters | core/struct-values.ts, core/value-conversion.ts | 432 actual C# SerializePayload calls compare nine packed-range boundaries, fixed/variable counters, second-count flags, null/numeric/byte/subclass members, multiple entries, byte counts and partial output; conversion preserves native class identity |
| ValueStruct dictionary/null boundaries | core/struct-values.ts, core/value-conversion.ts, values.ts, client-api/date-plc-tags.ts | 96 actual C# calls compare missing/null/value entries, UInt32 key boundaries, duplicate identity and ordinary/packed partial bytes/text errors; two DTL calls compare errors after timestamp assignment; compatibility conversion retains null members |
| Malformed authentication value types | internal/native-protocol-session.ts | Fourteen actual C# firmware/protection/modern/legacy calls compare explicit-cast versus dereference exceptions, missing/null firmware entries, complete requests and retained session/key/error state; broader malformed binary responses remain under audit |
| Password login returned-error cleanup | internal/native-protocol-session.ts | Nine actual C# modern/legacy calls compare denied/send-error/short-challenge branches, retained IDs/version/key, close count, protocol error state and full requests; native comparisons use both send-return replay and actual asynchronous S7Client packet sends; concurrent receive failures and notification/public lifecycle remain under audit |
| Modern password challenge boundaries | internal/native-protocol-session.ts | Six actual C# legitimateNew calls compare 0/1/15/16/20/32-byte challenges, post-roll argument exceptions, retained key/session state, close count and complete request bytes; returned-error cleanup and broader login lifecycle remain under audit |
| Legacy empty COTP send ordering | transport.ts, internal/native-protocol-session.ts | 10 actual C# packet/result/LastError cases for connected/closed sends; delayed native handshake tests stop before response parsing and key lookup on nine failures; active and queued send completion retains original failure identity |
| Legacy authentication key selection diagnostics | internal/protocol-legacy-challenge.ts, internal/native-protocol-session.ts | 19 actual private C# calls compare missing/incomplete fingerprints, discovery, overrides/IDs, empty/throwing/provided-key resolvers, selected key/candidate state and exact diagnostics; cached rejection and candidate retry messages retain endpoints and counts; remaining connection/password/cancellation audits stay open |
| Public API inventory | scripts/check-public-api.mjs | Current C# constructors and method signatures; argument counts, primitive inputs/returns and adapted nullable/tuple outputs must match one native overload; mutation tests include mixed-overload and tuple-output mismatches; complex types and behavior still require review |
| Internal driver inventory | scripts/report-internal-api.mjs | 153 C# internal types, public/assembly-internal members, argument counts, primitive/array inputs and returns, and named outputs; same-overload checks, six TLS exclusions and explicit native adaptations; complex signatures and algorithms remain under review |
| S7p integer/value codecs, PValue | binary.ts, values.ts | 1,091 serializer/request vectors |
| PObject child collections | core/p-object.ts | 32 C# mutation/ownership cases verify captured dictionary-key identity, class lookup order, shared children, detached list copies, serialization and diagnostics |
| XML entity resource boundaries | internal/xml-dtd-processor.ts, internal/xml-tree.ts | 20 actual XDocument recipes compare errors and text/attribute length/SHA-256 around ten million decoded entity-input characters, direct/nested references and numeric CR declarations; 20 tree fixtures compare bounded whitespace lookahead around 4096 characters; invalid NUL and reference/attribute/comment boundaries are checked; shared parameter/default budgets and remaining lexical handling stay under audit |
| XML document processing instructions | internal/xml-tree.ts | 24 actual XDocument cases compare NCName targets, colons, Unicode, reserved XML names and xml-stylesheet before/inside/after the root; cumulative XML/DTD tree/error coverage is 392 cases |
| XML string declarations | internal/xml-declaration-processor.ts | 46 actual XDocument cases compare version-prefix handling, ignored encoding labels, standalone values, literal character rules, field order, duplicate fields and BOMs; cumulative XML/DTD tree/error coverage is 438 cases |
| XML DTD processing | internal/xml-dtd-processor.ts | 368 actual XDocument cases compare general/parameter entities, nested declarations, character handling, duplicate precedence, external/undeclared parameter skipping, recursion, defaults/types, namespace/xml:space, content models, notation/external identifiers, NDATA, DOCTYPE headers, unused reference syntax, quote delimiters, comments and processing-instruction targets/brackets; explicit frames match groups and entities through depth 16,384; remaining lexical/declaration and shared-budget audits stay open |
| XML names and comment interface boundaries | internal/xml-tree.ts, internal/xml-names.ts, internal/block-interface-model.ts, internal/symbol-comment-parser.ts | 131,072 C# UTF-16 NCName character checks, 14 actual XDocument name boundaries, 55 interface models with recursive paths, 37 comment XML cases and 23 decimal/hexadecimal ID cases; generated names join sync; full XML/DTD/culture audit remains open |
| Primitive Value classes | core/p-value.ts, core/primitive-values.ts | 39 classes, 234 constructor/serializer/getter/diagnostic comparisons; complex classes still outstanding |
| Null, S7String descriptor, Variant classes | core/descriptor-values.ts | 7 classes, 120 C# cases including fixed-width system events, collection flags and UInt32 boundaries |
| Timestamp and timespan classes | core/time-values.ts | 4 classes, 448 C# full-range value/array/diagnostic comparisons and fixed-width tests |
| Blob classes | core/blob-values.ts | 3 classes and BlobEntry, 128 C# inbound/outbound comparisons, fixed-width and typed blob coverage |
| Struct classes | core/struct-values.ts | 2 classes, 96 C# packed/nested/array/fixed-width comparisons, recursion and lookup checks |
| InitSslRequest, DeleteObjectRequest, GetVariableRequest, GetVarSubstreamedRequest, SetVariableRequest | core/basic-requests.ts | Generated serializer/diagnostic methods; 240 C# comparisons across versions, integrity modes and integer boundaries |
| GetMultiVariablesRequest, SetMultiVariablesRequest | core/multi-variable-requests.ts | 30 C# cases for symbolic/raw/object-local/session-setup modes, empty and 128-item lists |
| GetMultiVariablesResponse, SetMultiVariablesResponse | core/multi-variable-responses.ts | 36 C# decoder/diagnostic comparisons, malformed headers and every truncation boundary |
| GetVariableResponse | core/get-variable-response.ts | 27 C# direct/prefixed/absent-value cases, including retry cursor restoration and diagnostics |
| GetVarSubstreamedResponse | core/get-var-substreamed-response.ts | 9 C# response comparisons; used with the request class in client attribute reads and TLS legitimation tests |
| SetVariableResponse | core/set-variable-response.ts | 9 C# response comparisons; request/response classes integrated into authentication attribute writes |
| ExploreRequest | core/explore-request.ts | 36 C# filter/attribute/integrity cases; client integration verified over local TCP/COTP/TLS |
| ExploreResponse | core/explore-response.ts | 18 C# nested/sibling object cases, optional integrity and trailing-byte boundaries; integrated into client |
| CreateObjectRequest | core/create-object-request.ts | 24 C# null/engineering/HMI/custom request cases across versions and integrity modes; client uses the null-session request |
| CreateObjectResponse | core/create-object-response.ts, core/response-object.ts | 18 C# nested object/ID-list cases, every truncation boundary, trailing-marker consumption and diagnostics; integrated into connection setup |
| InitSslResponse, DeleteObjectResponse | core/init-ssl-response.ts, core/delete-object-response.ts | 36 C# status/error-extension/integrity comparisons and truncation checks; client lifecycle integration including own-session deletion status |
| SystemEvent | core/system-event.ts | 11 C# keep-alive/message/fixed-width status cases; trailer-free framing, fragment interleaving and fatal/nonfatal TLS integration |
| Notification | core/notification.ts | 36 C# value/error/status/timestamp/alarm/extension comparisons; duplicate/truncation rejection and concurrent TLS notification/read delivery |
| Offset metadata reported lengths | core/p-offset-info-type.ts | All nine concrete decoders retain C# ret accumulation; 720 short-input cases compare reported length, position and values, plus unknown-discriminator cases and both Std argument orders |
| Accessor catalog binary and validation boundaries | tag-accessor-catalog.ts | 209 actual C# v1/v2 reads and v2 rewrites, every truncated prefix with cursor/error comparisons, UTF-8 and count bounds, nested descriptors and stored names; 20 symbol query validation/order cases; broader client transport/lifecycle audit remains open |
| Live symbolic array addressing | internal/protocol-browser.ts | Separate C#-shaped one/multi-dimensional address methods; 510 actual C# calls compare UTF-16 regex and Int32 boundaries, diagnostics, ref-symbol mutation, unsigned bounds, Boolean padding, overflow, struct selectors and indexed flags |
| Symbol resolution and bulk catalog boundaries | internal/protocol-symbols.ts, internal/symbol-catalog.ts | 158 actual C# cases compare numeric grammar, Unicode validation, missing offsets, large indices and overflow through the helper and canonical session; 36 C# catalog cases compare whitespace filtering, ordering and first-wins identity |
| ItemAddress | address.ts | 42 C# parser/storage cases, inline and overflow IDs, mutable list transitions, copies and serialization |
| Subscription options and shared lifecycle | subscriptions.ts, exceptions.ts | 60 C# option cases, 3 C# lifecycle traces, late fault listeners and cancellation of stop waits |
| PlcTag base and primitive scalar tags | client-api/plc-tag.ts, client-api/primitive-plc-tags.ts | 15 generated classes and quality constants, 60 C# read/error/write comparisons, aggregate base checks |
| Primitive array tags | client-api/primitive-plc-tags.ts | 11 generated classes, 33 C# default/copy/diagnostic/aggregate read-write comparisons |
| Pointer, ANY and WCHAR tags | client-api/special-plc-tags.ts | 45 C# wire/diagnostic/error comparisons, short pointer data and UTF-16 code-unit checks |
| WSTRING tag | client-api/special-plc-tags.ts | 31 C# UTF-16 length/encoding/read comparisons, malformed surrogates, truncated input and write validation |
| TIME, LTIME, LTOD and LDT tags | client-api/time-plc-tags.ts | 84 C# range/diagnostic/error/wire comparisons, including signed extremes and nanosecond day limits |
| S5TIME tag | client-api/time-plc-tags.ts | 224 C# BCD/time-base/reserved-bit comparisons, range validation and write normalization |
| TimeOfDay tag | client-api/time-plc-tags.ts | 27 C# millisecond boundary, diagnostic, quality and protocol-mapping comparisons |
| DATE tag | client-api/date-plc-tags.ts | 30 C# exact tick/range/leap-year/day-count and error comparisons |
| DATE_AND_TIME tag | client-api/date-plc-tags.ts | 13 C# BCD/year-window/calendar/overflow comparisons, exact tick assignment and partial-state behavior |
| DTL tag | client-api/date-plc-tags.ts | 30 C# packed struct/interface timestamp/nanosecond/failure comparisons |
| DATE_AND_TIME array tag | client-api/date-plc-tags.ts | 8 C# multi-element/truncation comparisons and aggregate read/write tests; C# regression fixes for range validation and per-element milliseconds |
| DTL array tag | client-api/date-plc-tags.ts | 12 C# direct/aggregate/companion-array comparisons, metadata normalization and failure-state tests |
| CHAR/STRING and native encoding foundation | client-api/string-plc-tags.ts, internal/text-encoding.ts | 48 C# tag cases, exhaustive ASCII/Latin-1 code-unit mappings, 40 encoding/surrogate cases |
| Encoding-name lookup | internal/text-encoding.ts | 2,573 actual C# public lookup cases covering casing, Unicode substitutions, invalid names and null; 24 CHAR/STRING/array deferred-validation and failure-state comparisons |
| Legacy handshake parsing | internal/legacy-challenge-handshake.ts | 120 C# authentication/renewal request byte cases and 67 version/family/whitespace/ordinal-casing/Int32/fallback boundary cases; corresponding C# scanning and family-mapping helper boundaries |
| STRING arrays | client-api/string-plc-tags.ts | 29 C# cases covering encoded storage, headers, truncated reads and retained state; scalar aggregate integration |
| PlcTags factory | client-api/plc-tags.ts | Generated C# switch; oracle compares every defined datatype with both scalar and array selection, aliases, unsupported types and initial metadata |
| Session client options and remaining exceptions | client-options.ts, security.ts, exceptions.ts | C# defaults, 26 validation cases, 9 timeout boundaries, 48 fingerprint cases, exception metadata and clone reference tests; session integration pending |
| Shared protocol request service | internal/protocol-requests.ts, internal/protocol-session.ts | C# session interface adapted to async I/O; 20 C# request/error routing vectors plus response fixtures for variables, explore, create and raw writes; transport integration pending |
| Error classification and messages | internal/error-classifier.ts, net/errors.ts | 2,695 C# comparisons across all error codes, range boundaries, operation names and detail whitespace; generated codes/messages checked by CI |
| Tag subscription service | services/tag-subscription-service.ts | 18 C# creation packet/error cases; notification routing, credit rollover, errors and deletion tests; session/public API integration pending |
| Alarm subscription service | services/alarm-subscription-service.ts | 24 C# creation packet cases, language filters, PLC-assigned reference IDs, rejection diagnostics, credit rollover and deletion; alarm payload/public API integration pending |
| Alarm HMI info | alarming/alarm-hmi-info.ts | 20 C# stream/blob comparisons across syntax versions and unsigned boundaries; truncation and reused-instance checks |
| Alarm associated values | alarming/alarm-associated-value.ts, alarming/alarm-associated-values.ts | 185 scalar conversion cases, 68 blob/slot cases and 70 packed-value cases against C#; full floating-point diagnostic formatting remains pending |
| Alarm state changes | alarming/alarm-state-change.ts | 20 C# comparisons for timestamps through UInt64 maximum, subtype enum casts and associated values; required-field/type checks |
| Alarm text parser and integer formatting | alarming/alarm-text-formatter.ts | 338 C# grammar comparisons, 120 integer/character formatting cases and 10 optional-integer cases; floating-point formatting, substitution and recursive text-list resolution remain pending |
| Alarm floating-point formatting | alarming/alarm-text-formatter.ts, internal/number-format.ts | 816 C# comparisons using invariant, German and Arabic number symbols, rounding boundaries, subnormal values, negative zero and infinity; language-ID culture lookup and substitution pending |
| Alarm substitution loop | alarming/alarm-text-formatter.ts | 144 C# typed/packed substitution cases, resolver call comparisons and recursion-limit checks; currently accepts explicit culture data pending language-ID lookup |
| Alarm language-ID lookup | internal/number-cultures.ts | 452 .NET culture entries from all 16-bit IDs plus selected extended sort IDs; default formatter entry point wired, invalid IDs and early-return behavior tested |
| Alarm text container | alarming/alarm-texts.ts | C# multilingual notification blobs, legacy/current language IDs, malformed UTF-8, all text fields, formatting/newlines and language fallback; resolver and reference semantics tested |
| Main alarm object | alarming/alarm.ts | 32 C# object-level comparisons for coming/going precedence, source IDs, all-language formatting and diagnostics; missing/wrong-type checks; transport/public API integration pending |
| Typed PObject alarm integration | core/p-object.ts | PObject now uses native PValue deserialization; 32 C# inbound binary alarm fixtures pass through typed attributes and complete alarm diagnostics |
| Configured alarm info and active-alarm request | alarming/configured-alarm-info.ts, services/alarm-browse-service.ts | 27 C# record comparisons and truncation checks; active-alarm request bytes/error paths and empty-response test; configured browse/text tables and session integration pending |
| Configured-alarm browsing and text tables | services/alarm-browse-service.ts, services/alarm-data.ts | C# text-table fixtures cover all text slots, unknown metadata and skipped alarms; request sequencing/failure tests; transport/session integration pending |
| POffsetInfoType | core/p-offset-info-type.ts | Generated decoder classes; all 16 discriminators |
| PVartypeList, PVarnameList, PObject | core/p-vartype-list.ts, core/p-varname-list.ts, core/p-object.ts | 515 metadata vectors, truncated/bounded block tests |
| S7CommPlusSymbolCrc | internal/s7commplus-symbol-crc.ts | 3,292 CRC vectors across all C# soft datatype constants |
| Browser, VarInfo, browse options | client-api/browser.ts, browse-options.ts | 275 C# browser cases across all datatypes, structures, arrays and permissions |
| TCP/COTP/TLS and TLS legitimation | transport.ts, internal/native-protocol-session.ts, client.ts | Real local sockets with a PLC simulator |
| Session transport, request preparation, response dispatch and services | internal/native-protocol-session.ts | C# sequence/integrity traces for all function codes and wraparound, 24 sender fixtures exercised through one-way and waiting native sends, queued response selection, overlap/failure/stale-operation cleanup, raw receive and notification dispatch traces; seven lazily owned services, session IDs, TLS/legacy initialization, password legitimation, OMS/legacy keys and resource discovery/refresh, with isolation/reset/replacement/failure tests; full session facade/class fidelity still needs review |
| Session ReadValues/WriteValues and frame-size batching | internal/native-protocol-session.ts | 72 C# write-batch, 12 read-size and 24 protocol/TPDU payload-limit cases; exact bytes, conservative identifier widths/restoration, PLC item limits and oversized first items; native/TLS tests cover partial item status despite nonzero overall return, global output positions, transport failure diagnostics, negotiated small frames and oversized TLS fragmentation; strict native integrity rejection versus C# diagnostics and legacy version-promotion sizing remain audit items |
| Session legitimate/legitimateNew/legitimateLegacy | internal/native-protocol-session.ts | Typed C# payload structure, SHA1/XOR and OMS AES-CBC with owned key rolling; 12 payload/ciphertext cases with full first/repeated request bytes, six rejection cases and 24 actual C# firmware classifications; native/TLS tests verify protection-only reads, exporter replacement, repeated login/reconnect, challenge validation, signed login status, error detail and teardown; culture-dependent prefix matching and strict native integrity rejection still need cross-platform policy review |
| Session ConnectLegacyChallenge and key ownership | internal/native-protocol-session.ts | Core handshake and cached/catalog fallback methods preserve C# role/TSAP retry order, option clone/cache ownership, empty DT, authentication response decoding and legacy counter seeds; existing C# handshake/authentication/renewal vectors plus standalone retry/reset/key ownership tests and actual TCP/COTP protected read/password/renewal/cache/abort/malformed-response tests; broader error/timeout policies still need review |
| Session legacy key-refresh lifecycle | internal/native-protocol-session.ts | Start/stop/callback/core methods own timer, key/options snapshot and signed Int32 generation; eight actual C# lifecycle vectors cover disabled starts, key detachment and overflow; queued/in-flight stale callback isolation, one-shot nonoverlapping rescheduling, exceptions/logger failures and receive-wait/key cleanup tested natively; shared client queue preserves operation serialization without stale reconnects |
| Release integration | GitHub workflows and scripts | Version validation, publication gate, installed tarball smoke test |

Browser datatype size/support tables are generated from the C# switches. The
browser keeps the C# tree/flattening algorithm, with a shared helper for the
identical array-element construction bodies. Cyclic or excessively deep type
relations fail explicitly instead of overflowing the JavaScript stack. UInt32
address arithmetic wraps as in C#. TypeScript replaces stream/out-length
parameters with Reader offsets. Object, variable-type and variable-name diagnostic
methods are implemented; value-formatting compatibility still needs final review.
Primitive diagnostics use JavaScript's invariant number strings rather than the
machine's C# culture; floating-point scientific/rounding presentation still needs
an explicit compatibility pass. The C# oracle fixes its culture for repeatability.
The class dispatcher currently supports primitives, null, S7String descriptors
and variants, timestamps and timespans, including their supported collections.
The struct scalar/array classes are also implemented. The generic wire codec
and class-based codecs still need consolidation during session integration.
Blob classes preserve C# inbound/outbound asymmetry:
inbound arrays contain bare payloads, outbound arrays emit per-element headers,
and incoming blob type metadata is not emitted by the C# serializer. The generic
wire codec's symmetric blob handling still needs reconciliation during protocol
session integration. Empty blob decoding is fixed in C# and TypeScript to allow
serialization without null-payload failures. Null arrays retain their count without allocating
payload storage; materializing their compatibility `value` view is bounded.
Timestamp diagnostics use the C# invariant-culture date layout and preserve
nanoseconds separately from JavaScript Date. Both languages now correctly use
array flags for timestamp-array default construction and the Timespan datatype
tag for timespan arrays; C# regression tests exercise consecutive value decoding.
ItemAddress now provides camelCase counterparts of the C# address methods and
XML diagnostics. Use getAccessString() for the dotted address. It preserves the
C# four-inline-ID storage and expanding overflow array, with a mutable list
materialized only by lid/localIds access. The string constructor follows the C#
field parser, including trailing-dot acceptance and zero-padded UInt32 fields.
Multi-variable response classes preserve C# dictionary handling and integrity
parsing. GetMultiVariablesResponse.deserialize preserves the C# reported byte
counter (which omits nested PValue bytes); use Reader.offset for actual consumed
length. The client now uses GetMultiVariablesRequest/Response for reads, including
system-limit discovery. InitSSL and delete-object requests also use their ported
classes. Local TCP/COTP/TLS tests verify typed read results and inbound typed
blob arrays. Other request/response classes still need client integration.
SetMultiVariablesRequest/Response now drive batch writes, and the request class
also handles session setup. The compatibility-value adapter snapshots nested
structures and blob buffers into protocol classes before any writes are sent.
Tests verify outbound C# bytes, invalid-batch rejection, and caller mutation
after enqueueing. Other client operations still use the generic codec.
CreateObjectRequest preserves the C# session attribute order and generates a
native cryptographic client RID, host and user identity for legacy session
requests. Cross-language vectors normalize those environment-dependent values;
additional assertions check their relationship before normalization. The legacy
connection row above records the matching challenge-authentication validation.
Notification timestamps use bigint .NET ticks to preserve microseconds. Diagnostic
dates use invariant C# formatting. The client emits the parsed Notification as
`decodedNotification` alongside its existing raw `notification` event. Subscription
creation, credit management and tag routing now have a native service implementation;
session integration and high-level alarm/tag APIs remain unfinished.
The shared S7CommPlusSubscription base now mirrors C# state transitions and fault
reporting using EventEmitter, Promise and AbortSignal. Options express TimeSpan
durations in milliseconds. Base/connection/timeout/legitimation/TIS-unavailable
exception classes are available, along with write-disabled and unsupported-security
exceptions. Client error integration is still pending. Concrete subscriptions and wire services
are not yet connected to this lifecycle.
S7CommPlusClientOptions now preserves the net8 C# defaults, shallow cloning,
validation, timeout conversion and legacy fingerprint selection. Durations use
milliseconds. Its small logger interface is native; the session logging integration
remains pending. The C# TLS backend enum is retained for API correspondence, but
Node transport uses Node TLS; the enum does not select a .NET TLS implementation.
These options are not yet consumed by the compact client API.
DATE exposes bigint DateTime ticks (100 ns since 0001-01-01) and uses invariant
date diagnostics; this preserves C# precision without JavaScript Date truncation.
The first 15 scalar PlcTag classes preserve exact protocol-value type checks,
last-read/write errors and quality transitions. Aggregate adapters use explicit
value-type metadata and declaring property descriptors in place of CLR reflection,
retaining its target checks, binder widening, array depth and invocation wrappers.
Eleven primitive array tag classes
now preserve the C# default single-element array, protocol-value ownership and
aggregate read/write behavior. All concrete classes declared in PlcTag.cs now
have native counterparts, including special datatypes and their arrays. The
PlcTags factory preserves the C# scalar/array and alias mapping; its session
ReadTags/WriteTags helpers still require the protocol-session port. Floating-point diagnostic formatting shares
the outstanding invariant/culture compatibility review noted above.

Public tag/alarm notification models and concrete subscription classes now include
sorted tag results, language filters, bounded asynchronous replay of the last 256
alarm notifications, and snapshot disposal ownership. Client run loops and snapshot
acquisition coordination still require integration.

Text-list catalogs now preserve exact-before-range resolution, first duplicate
ownership, language-independent fallback and legacy list-name parsing. The native
text-list service reads independent and language-specific libraries and decodes
both signed 32-bit and legacy 16-bit entries. C# fixtures verify Unicode text,
truncated tables and partial results. Malformed entry counts are checked against
the payload before allocation. The concrete CPU metadata/session integration is
still pending.

CPU state, cycle-time and memory-usage classes and metadata-service methods are
ported with the C# request sequencing and fallback behavior. Numeric conversion,
state mappings and memory metrics are checked against the C# oracle, including
rounding and overflow. Integer byte counts use bigint; cycle durations use number
milliseconds. CPU identity now includes all four version components, unchanged
padded ASCII identifiers and optional project-name extraction, with request/error
sequencing and malformed-record tests. The decoder/private-helper review adds
296 actual C# method comparisons, including output defaults on exceptions,
stored-null entries, declared getters, memory-area mutations and culture decoder
null/error paths. CPU culture and concrete client integration are implemented.
The CPU concurrency review adds 432 public workflows covering queued and late
operations, including controls, automatic reconnect and resource-limit
publication. The separate protocol, block/XML/comment and subscription audits
remain open.

Block browsing now preserves the C# request attributes, class filters (including
specialized OB classes), returned order and relation-ID-derived block numbers.
Block-type mappings are checked against C#; programming-language and binary-artifact
enums are generated from the C# metadata types and covered by the sync check.
Block contents, XML and comments remain unfinished.

BlobDecompressor now uses Node zlib with all 19 C# preset dictionaries, generated
from source and checked for drift. The C# oracle verifies 220 cases covering
dictionary/plain streams, offset prefixes, partial output from truncated streams
and checksum corruption. Block/XML/comment services still need to consume it.

Metadata block helpers now select the first nonempty sparse blob by ascending key,
preserve original byte buffers, describe unsigned protocol values without precision
loss, and retain C# optional-decompression failure filtering. Tests distinguish
invalid compressed data from invalid offsets. Full block-content orchestration and
XML-based reference-ID extraction remain outstanding.

The block-content result model and getBlockContent request/extraction flow now
cover every requested C# attribute, including source/binary separation, reference
ordering, runtime timestamps, network comments and titles. XML root RefID lookup
uses the pure JavaScript saxes dependency and validates complete XML. Extended
XML/DTD behavior still needs a C# parity audit; concrete session integration remains
outstanding. The package no longer claims zero runtime npm dependencies.

PLC structure nodes, snapshots, program-change markers and compressed XML request
handling are ported. The tree parser preserves group order, first duplicate entity
selection, tag-table lookup, numeric block normalization and uppercase SHA-256.
C# fixtures verify namespace handling and 100 ns timestamp precision. The native
InvariantDateTimeParser has 115 actual C# ReadDateAttribute comparisons for
date-only, omitted seconds, named/slash dates, RFC weekdays, AM/PM, offsets,
CLR whitespace, date-range failures and first-day adjustment. Fraction parsing
uses .NET per-digit binary accumulation and rounding to even, including carry
through sixteen digits. Extended invariant token grammar, full historical
Windows/ICU timezone rules, remaining ordinal Unicode casing and XML/DTD parity remain
required work before full parity can be claimed.

The symbol-comment catalog now mirrors symbol-first lookup, nested array-index
removal, exact case-insensitive access sequences and outer dictionary copying.
The block-interface model resolves engineering IDs through ordered subparts,
excluding comment parts and accepting namespaced attribute names. The localized
comment parser, culture-name mapping and metadata request are still unfinished.

The compact native client now connects the metadata service to its TLS transport
through NativeProtocolSession. CPU state/cycle/memory/identity, block browsing,
block contents and structure XML methods use the shared operation queue. Local TLS
tests verify concurrent multi-request CPU operations without reply interleaving.
The adapter retains both session IDs and routes subscription notifications. It is
not yet the complete C# protocol-session port: split send/wait semantics, native
error-code mapping, notification queue limits and subscription startup/lifecycle
integration remain required.

Active and configured alarm browsing are now connected to the compact client's
serialized native session. A TLS simulator test verifies the active-alarm request;
configured browsing still needs an end-to-end transport fixture. Notification
queues now match C# per-subscription storage and route to both primary and P2 IDs,
including independent consumption. C# currently has no queue bound; choosing a
bound requires coordinated behavior changes rather than a Node-only truncation.

subscribeTagsAsync now uses the native tag service and public subscription class
for creation, tag updates, notification events, timeout thresholds and deletion on
stop. A TLS simulator test creates a subscription, receives a typed value alongside
ordinary reads, and deletes it while retaining the connection. Full C# auto-connect,
fault-state transitions, outer timeout wrappers and reconnect/session-reset handling
remain incomplete; alarm subscription lifecycle integration is also outstanding.

Alarm subscriptions now share the native client subscription loop with tag
subscriptions, preserving language selection and text-list resolver ownership.
TLS tests cover creation, event delivery, late replay and deletion. Default
language selection reads the CPU text container and takes the first three distinct
positive LCIDs; this discovery branch still needs transport coverage and should
be consolidated with the full CPU culture-info service. Snapshot coordination,
outer timeout/fault semantics and reconnect behavior remain outstanding.

subscribeAlarmsWithSnapshotAsync now requires a separate snapshot client, creates
the live subscription first, uses its selected language for the snapshot, filters
null alarm entries like the C# high-level API, and disposes the subscription if
snapshot acquisition fails. TLS tests verify both success and failure cleanup.
Client auto-connect/retry behavior and the broader session parity gaps still apply.

Native subscription loops are now bound to the session generation that created
them. Disconnect clears service state and pending notifications; old loops fault
and cannot delete a reused object ID after reconnect. A TLS regression verifies
disconnect/reconnect while subscribed and subsequent reads on the new session.
Automatic reconnect/read retry is implemented and compared with the C# operation
wrapper. The protocol Connect return-code/exception integration audit is complete:
744 operation-policy, 145 lifecycle callback and 182 connector comparisons pass,
alongside native transport and cancellation tests. Wider concurrent subscription
lifecycle review remains open.

TLS subscription tests now cover credit renewal for both tags and alarms, including
255-to-1 wrap, transport flag 0x74, integrity sequencing, a second notification
released by the credit update, and ordinary reads on the same connection.

CPU culture-info acquisition now lives in the metadata service and is shared by
client text-list retrieval and default alarm-language discovery. Native culture
descriptors expose LCID, name and number format (not the entire .NET CultureInfo
API). Generated C# names and numeric formats are compared in tests. TLS tests
verify discovery, empty-library retrieval and the first-three-language alarm
selection. Extended LCIDs and cross-platform globalization still require review.

PlcTags now includes readTags/writeTags helpers, inherited from a handwritten
operations class alongside the generated factory. Native client adapters connect
these helpers to negotiated read/write batching. Tests verify per-item quality and
errors, unchanged tag state on operation failure, and wire values over TLS.
High-level aggregate expansion and symbolic accessor orchestration remain pending.

## Final acceptance

The October 2 bounded source/native review and verification/repair phase are
complete. No required driver feature remains unimplemented in the native profile.
The full 770-test Node run is green after replacing an old configured-alarm
truncation assertion that contradicted production C#; the 87 new source comparisons
verify the actual short-read, nullable payload, traversal, diagnostic and deadline
behavior. No production change was made after the first consolidated test run.

All 203 C# tests pass on each of .NET 8 and Framework 4.8. Public/internal API
inventories, source hashes, generated sources, Framework encoding profiles,
1,720 Framework STRING/CHAR calls and installed-package consumers pass. These
checks support the completed source review; inventories/hashes alone are not
used as proof of behavior.

The full-feature manifest is complete and the existing release gate remains in
place. GitHub publishes the validated SemVer version to NuGet and npm and attaches
the exact npm tarball it publishes. Publishing-account/registry setup and real
PLC verification are deployment/hardware steps; no package was published by this
local implementation task. Historical notes above retain earlier checkpoints
and must not be interpreted as new unfinished-work lists.
