import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyReleaseArtifact } from './release-artifact.mjs';
import ts from 'typescript';
const packageRoot = fileURLToPath(new URL('../', import.meta.url));
// Invoke npm's JS entry point without shell command interpolation on Windows.
const npm = process.env.npm_execpath ?? [
  join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
  join(dirname(process.execPath), '../lib/node_modules/npm/bin/npm-cli.js')
].find(existsSync);
if (!npm) throw new Error('Cannot locate npm CLI. Run this check with npm run test:package.');
function run(args, cwd) {
  return execFileSync(process.execPath, [npm, ...args], { cwd, encoding: 'utf8' });
}
const tempRoot = resolve(tmpdir());
const temp = mkdtempSync(join(tempRoot, 's7commplus-package-'));
try {
  const output = run(['pack', '--json', '--pack-destination', temp], packageRoot);
  const artifact = verifyReleaseArtifact(JSON.parse(output.trim()), temp, JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')));
  const files = artifact.files.map(f => f.path);
  for (const required of ['LICENSE', 'README.md', 'dist/index.js', 'dist/index.d.ts']) {
    if (!files.includes(required)) throw new Error(`Missing package file: ${required}`);
  }
  if (files.some(file => /\.(dll|exe|pdb)$|node_modules|parity-vectors/.test(file))) throw new Error('Unexpected runtime or test artifact in npm package');
  run(['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', temp, join(temp, artifact.filename)], temp);
  const name = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')).name;
  const consumerPath = join(temp, 'nullable-consumer.mts');
  writeFileSync(consumerPath, `
    import { ValueWString, ValueWStringArray, ValueWStringSparseArray, PlcTagChar, PlcTagString, PlcTagStringArray, PlcTagWString, ItemAddress,
      S7CommPlusClientBlockContent, S7CommPlusProgrammingLanguage, S7CommPlusBlockType,
      S7CommPlusTisTraceRequest, S7CommPlusTisWatchRequest, S7CommPlusTisValueModel,
      S7CommPlusSessionRole, S7CommPlusTraceReference, S7CommPlusInstalledTrace, S7CommPlusTraceQueryOptions, S7CommPlusStoredTraceMeasurement,
      S7CommPlusClientOptions, S7CommPlusClient, S7CommPlusTagAccessorCatalog, PlcTag, VarInfo, Browser, NodeType,
      S7CommPlusMemoryArea, S7CommPlusWriteProgress, S7CommPlusDbMember,
      Reader, Writer, TagAccessorCatalogReader, TagAccessorCatalogWriter } from ${JSON.stringify(name)};
    import { S7CommPlusProtocolSession } from ${JSON.stringify('./node_modules/' + name + '/dist/internal/native-protocol-session.js')};
    const connectionStatus: Promise<number> = new S7CommPlusProtocolSession().connect(new S7CommPlusClientOptions());
    const client = new S7CommPlusClient(new S7CommPlusClientOptions());
    const markerBytes: Promise<Buffer> = client.readBytesAsync(S7CommPlusMemoryArea.Markers, 0, 4);
    const progress: [number, number] = new S7CommPlusWriteProgress(1, 2).deconstruct();
    const member: S7CommPlusDbMember = new S7CommPlusDbMember(1, 2, 3, 4, 'BOOL', true, false, 0, 1).clone();
    const traceOptions = new S7CommPlusClientOptions(); traceOptions.sessionRole = S7CommPlusSessionRole.EngineeringSystem; traceOptions.remoteTsap = null;
    const traceReference = new S7CommPlusTraceReference('external:ID', 'Trace', 42, 621355968000000000n);
    const traceList: Promise<readonly S7CommPlusInstalledTrace[]> = client.getInstalledTracesAsync(new S7CommPlusTraceQueryOptions());
    const resolvedTrace: Promise<S7CommPlusInstalledTrace | null> = client.getInstalledTraceAsync(traceReference);
    const storedTraces: Promise<readonly S7CommPlusStoredTraceMeasurement[]> = client.getStoredTraceMeasurementsAsync(true);
    const nullableBrowse: Promise<readonly VarInfo[]> = client.browseAsync(null);
    const browser = new Browser();
    browser.setTypeInfoContainerObjects(null);
    browser.addBlockNode(NodeType.Root, null, 0, 0);
    const uninitializedBrowse: VarInfo[] | null = browser.getVarInfoList();
    const unnamedBrowse: string | null = new VarInfo().name;
    const unsetBrowseAddress: string | null = new VarInfo().accessSequence;
    const nullableCatalog: Promise<S7CommPlusTagAccessorCatalog> = client.createTagAccessorCatalogAsync(null, null);
    const nullableTags: Promise<ReadonlyMap<string, PlcTag>> = client.getTagsBySymbolsAsync(null);
    const nullableStaticCatalog: S7CommPlusTagAccessorCatalog = S7CommPlusClient.createTagAccessorCatalog(null, null, null);
    const nullableSymbol: Promise<PlcTag> = client.getTagBySymbolAsync(null);
    const nullableResolvedTag: PlcTag | null = S7CommPlusProtocolSession.createResolvedPlcTag(null);
    const nullableArrayPredicate: boolean = S7CommPlusProtocolSession.isAggregatePrimitiveArray(null, null);
    const nullableAccessIds: number[] = S7CommPlusProtocolSession.getAggregateArrayElementAccessIds(null);
    const nullableElementAddress: ItemAddress = S7CommPlusProtocolSession.createAggregateArrayElementAddress(null, 0);
    const nullableElement: { resolved: boolean; tag: PlcTag | null } = S7CommPlusProtocolSession.tryCreateResolvedPrimitiveArrayElement(null, null, null);
    const nullableCatalogConstructor = new S7CommPlusTagAccessorCatalog(null, null, null);
    const nullableCatalogSymbols: boolean = nullableCatalogConstructor.coversSymbols(null);
    const nullableCatalogDictionary: Map<string, PlcTag> = nullableCatalogConstructor.createTagDictionary(null);
    const nullableCatalogTags: ReadonlyMap<string, PlcTag> = nullableCatalogConstructor.createTags(null);
    const unavailableReader: TagAccessorCatalogReader = Object.assign(new Reader(Buffer.alloc(0)), { canRead: false });
    const unavailableWriter: TagAccessorCatalogWriter = Object.assign(new Writer(), { canWrite: false });
    const nullableCatalogRead: S7CommPlusTagAccessorCatalog = S7CommPlusTagAccessorCatalog.readFrom(null, null);
    const capabilityCatalogRead: S7CommPlusTagAccessorCatalog = S7CommPlusTagAccessorCatalog.readFrom(unavailableReader, 'hash');
    const nullableCatalogWrite: Buffer = nullableCatalogConstructor.writeTo(null);
    const capabilityCatalogWrite: Buffer = nullableCatalogConstructor.writeTo(unavailableWriter);
    const scalar: string | null = new ValueWString(null).getValue();
    const array: (string | null)[] | null = new ValueWStringArray([null, 'text']).getValue();
    const sparse: Map<number, string | null> | null = new ValueWStringSparseArray(new Map<number, string | null>([[1, null], [2, 'text']])).getValue();
    const nullableStrings: ReadonlyMap<number, string | null> = new Map<number, string | null>([[1, null], [2, 'text']]);
    const block = new S7CommPlusClientBlockContent(1, null, S7CommPlusProgrammingLanguage.DB, 1,
      S7CommPlusBlockType.DB, null, nullableStrings, null, [null], null, null, [null], [null],
      null, null, null, nullableStrings, nullableStrings, nullableStrings);
    const comments: ReadonlyMap<number, string | null> | null = block.xmlComments;
    const scalarTag = new PlcTagString('Test', new ItemAddress(), 123);
    scalarTag.setStringEncoding(null);
    const arrayTag = new PlcTagStringArray('Test', new ItemAddress(), 123);
    arrayTag.setStringEncoding(null);
    const nullableInput: (string | null)[] = ['text', null];
    arrayTag.value = nullableInput;
    const nullableValue: (string | null)[] | null = arrayTag.value;
    const wideTag = new PlcTagWString('Test', new ItemAddress(), 123, 65535);
    const nullableWideValue: string | null = wideTag.value;
    wideTag.value = null;
    const charTag = new PlcTagChar('Test', new ItemAddress(), 123);
    charTag.setCharEncoding(null);
    const charValue: string = charTag.value;
    const trace = new S7CommPlusTisTraceRequest();
    trace.requestBlob = null; trace.triggerBlob = null; trace.interpretationBlob = null;
    trace.jobName = null; trace.lastLifecycleStage = null;
    const watch = new S7CommPlusTisWatchRequest();
    watch.requestBlob = null; watch.triggerBlob = null; watch.resultModel = null; watch.jobName = null;
    const tisValue = new S7CommPlusTisValueModel();
    tisValue.networkId = null; tisValue.uid = null; tisValue.pin = null; tisValue.dataType = null;
  `);
  const program = ts.createProgram([consumerPath], { strict: true, noEmit: true, skipLibCheck: true,
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext,
    typeRoots: [join(packageRoot, 'node_modules/@types')] });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
    getCanonicalFileName: file => file, getCurrentDirectory: () => temp, getNewLine: () => '\n' }));
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    const m = await import(${JSON.stringify(name)});
    if (new m.Browser().getVarInfoList() !== null || new m.VarInfo().name !== null || new m.VarInfo().accessSequence !== null
      || new m.VarInfo().symbolCrcPath !== null || new m.VarInfo().arrayDimensions !== new m.VarInfo().arrayDimensions)
      throw new Error('Missing packaged browser initialization/ownership contract');
    if (!m.S7CommPlusClient || !m.ItemAddress || !m.S7Client || m.S7CommPlusProtocolConstants.defaultIsoTpduSize !== 1024 || m.LegacyOmsConstants.packetDigestFieldLength !== 33 || m.S7NetError.getErrorText(m.S7Consts.errTCPNotConnected) !== 'errTCPNotConnected') throw new Error('Missing exports');
    const { S7CommPlusProtocolSession } = await import(${JSON.stringify('./node_modules/' + name + '/dist/internal/native-protocol-session.js')});
    if (await new S7CommPlusProtocolSession().connect(null) !== m.S7Consts.errCliInvalidParams) throw new Error('Missing numeric connection status contract');
    for (const [encoding, text] of [
      ['gb18030', '中文😀'], ['euc-jp', 'ｶﾀｶﾅ'], ['hz-gb-2312', '中~文'],
      ['x-mac-korean', '한국어'], ['x-mac-chinesesimp', '中文'], ['x-cp50227', '中文'], ['euc-cn', '中文'], ['euc-kr', '한국어'],
      ['iso-2022-kr', '한A국어'],
      ['iso-2022-jp', '日本語A'], ['csiso2022jp', '日ｶ本ﾀ語'],
      ...['de', 'be', 'ta', 'te', 'as', 'or', 'ka', 'ma', 'gu', 'pa'].map(script => ['x-iscii-' + script, 'हिन्दी']),
    ]) {
      const tag = new m.PlcTagString('Packaged', new m.ItemAddress(), 123, 32);
      tag.setStringEncoding(encoding); tag.value = text;
      tag.processReadResult(tag.getWriteValue(), 0n);
      if (tag.value !== text) throw new Error('Missing packaged codec: ' + encoding);
    }
    const charTag = new m.PlcTagChar('Packaged', new m.ItemAddress(), 123);
    charTag.value = 'A'; charTag.setCharEncoding('utf-8');
    let failure;
    try { charTag.value = '€'; } catch (error) { failure = error; }
    if (failure?.name !== 'ArgumentOutOfRangeException' || failure?.paramName !== 'value' || charTag.value !== 'A') throw new Error('Missing packaged CHAR byte-fit semantics');
    charTag.setCharEncoding('utf-7'); failure = undefined;
    try { charTag.processReadResult(new m.ValueUSInt(43), 0n); } catch (error) { failure = error; }
    if (failure?.name !== 'IndexOutOfRangeException' || charTag.value !== 'A') throw new Error('Missing packaged CHAR decode-index semantics');
  `], { cwd: temp, stdio: 'inherit' });
  console.log(`Installed and imported ${artifact.filename}; nullable TypeScript consumers compile; no .NET runtime files.`);
} finally {
  // This directory is created by mkdtemp above and never supplied by external input.
  const cleanupTarget = resolve(temp);
  if (dirname(cleanupTarget) !== tempRoot || !basename(cleanupTarget).startsWith('s7commplus-package-')) throw new Error('Unexpected package-test cleanup directory');
  rmSync(cleanupTarget, { recursive: true, force: true });
}
