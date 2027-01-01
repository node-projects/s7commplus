import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ids, Notification, PObject, Reader, ValueBlobSparseArray, S7CommPlusAlarmSubscription,
  S7CommPlusAlarmTexts } from '../dist/index.js';
import { S7CommPlusAlarmBrowseService } from '../dist/services/alarm-browse-service.js';
import { S7CommPlusAlarmClassParser } from '../dist/alarming/alarm-class-parser.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

function block(id, xml) {
  const obj = new PObject(id, Ids.DB_Class_Rid);
  obj.addAttribute(Ids.Block_AlarmDescription, new ValueBlobSparseArray(new Map([
    [1, new ValueBlobSparseArray.BlobEntry(0, Buffer.from(xml))],
    [2, new ValueBlobSparseArray.BlobEntry(0, Buffer.from('not class metadata'))]
  ])));
  return obj;
}

test('alarm class translations, deduplication and invalid metadata match the C# parser', () => {
  const cases = vectors.filter(v => v.kind === 'alarmClassCatalog');
  assert.equal(cases.length, 5);
  for (const v of cases) {
    const parent = new PObject();
    v.xml.forEach((xml, i) => parent.addObject(block(i + 1, xml)));
    const { result, classes } = S7CommPlusAlarmClassParser.parse([parent]);
    assert.equal(result, v.result);
    assert.deepEqual(classes.map(c => ({ id: c.id, name: c.name, priority: c.priority, ack: c.acknowledgementRequired,
      display: Object.fromEntries(c.displayNames), shortNames: Object.fromEntries(c.shortNames) })), v.classes);
    for (const item of classes) assert.throws(() => item.displayNames.set(0, 'changed'));
  }
});

test('class discovery requests only alarm descriptions and propagates explore failures', async () => {
  const service = new S7CommPlusAlarmBrowseService({});
  service.requests.explore = async (id, attrs) => {
    assert.equal(id, Ids.NativeObjects_thePLCProgram_Rid);
    assert.deepEqual(attrs, [Ids.Block_AlarmDescription]);
    return { result: 0, response: { objects: [block(1, '<AlarmClassList/>')] } };
  };
  assert.deepEqual(await service.getAlarmClasses(), { result: 0, classes: [] });
  service.requests.explore = async () => ({ result: 17 });
  assert.deepEqual(await service.getAlarmClasses(), { result: 17, classes: [] });
});

test('malformed alarm objects leave valid alarms intact and replay can be disabled after attaching handlers', async () => {
  const fixture = vectors.find(v => v.kind === 'alarm' && v.state === 'coming');
  const alarm = PObject.deserialize(new Reader(Buffer.from(fixture.wireHex, 'hex')));
  const n = new Notification(2), warnings = [], received = [], late = [];
  n.p2Objects = [alarm, new PObject(), alarm];
  const sub = new S7CommPlusAlarmSubscription([1031], 1031, null, new Map([[0xabcd, 'Error & <Fault>']]),
    { log(level, message) { warnings.push([level, message]); } });
  sub.publish(n);
  assert.equal(sub.bufferedNotificationCount, 1);
  sub.on('notificationReceived', e => received.push(e.notification));
  sub.disableNotificationReplay();
  sub.on('notificationReceived', e => late.push(e.notification));
  await Promise.resolve();
  assert.equal(sub.bufferedNotificationCount, 0);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0][1], /attribute IDs/);
  assert.equal(received[0].alarms.length, 2);
  assert.match(received[0].alarms[0].toString(), /<AlarmClassName>Error &amp; &lt;Fault&gt;<\/AlarmClassName>/);
  sub.publish(n);
  assert.equal(received.length, 2);
  assert.equal(late.length, 1);
  assert.equal(sub.bufferedNotificationCount, 0);
});

test('ProDiag invariant templates prefer LCID 127 and keep explicit translations', () => {
  const template = Object.assign(new S7CommPlusAlarmTexts(), { languageId: 127, alarmText: 'template' });
  const explicit = Object.assign(new S7CommPlusAlarmTexts(), { languageId: 1031, alarmText: 'Fehler' });
  const texts = new Map([[0, new S7CommPlusAlarmTexts()], [127, template], [1031, explicit]]);
  S7CommPlusAlarmTexts.addInvariantTranslations(texts, [-1, 0, 1031, 1033]);
  assert.equal(texts.size, 4);
  assert.equal(texts.get(1031), explicit);
  assert.equal(texts.get(1033).languageId, 1033);
  assert.equal(texts.get(1033).alarmText, 'template');
  texts.get(1033).alarmText = 'Error';
  assert.equal(template.alarmText, 'template');
});
