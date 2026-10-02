import {S7CommPlusProtocolSymbols} from '../dist/internal/protocol-symbols.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as d from '../dist/index.js';
import {S7CommPlusTisTraceSubscriptionService as Service} from '../dist/services/tis-trace-subscription-service.js';
import {frames} from '../dist/protocol.js';
import {mockConnectedSession} from './helpers/connected-client.mjs';
const all=JSON.parse(readFileSync(new URL('./parity-vectors.json',import.meta.url))).filter(v=>v.kind.startsWith('upstream'));
assert.ok(all.length >= 100, 'Generate the current C# parity oracle before running this test.');
const vectors=all;
const cases=kind=>vectors.filter(v=>v.kind===kind);
test('upstream explicit roles retain role-derived TSAP through cloning',()=>{
 for(const v of cases('upstreamRole')){const o=Object.assign(new d.S7CommPlusClientOptions(),{address:'plc',sessionRole:v.role,remoteTsap:v.remote});const copy=o.clone();copy.sessionRole=v.role===0?1:0;
 assert.equal(o.remoteTsap,v.tsap);assert.equal(o.legacySessionRole,v.legacy);assert.equal(copy.remoteTsap,v.cloneTsap);}
});
test('upstream trace discovery snapshots match C# identities, states and metadata',()=>{
 assert.equal(cases('upstreamTrace').length,72);
 for(const v of cases('upstreamTrace')){const object=d.PObject.deserialize(new d.Reader(Buffer.from(v.hex,'hex')));const t=Service.convertInstalledTrace(object,v.include);
 assert.deepEqual({persistentId:t.reference.persistentId,name:t.reference.name,objectId:t.reference.objectId,created:t.reference.creationTimestamp?.toString()??null,state:t.state,enabled:t.enabled,
 resultDataIncluded:t.resultDataIncluded,allocatedBufferSize:t.allocatedBufferSize,classId:t.classId,classFlags:t.classFlags,attributeId:t.attributeId,continuingJob:t.continuingJob},
 {persistentId:v.PersistentId,name:v.Name,objectId:v.ObjectId,created:v.created,state:v.state,enabled:v.Enabled,resultDataIncluded:v.ResultDataIncluded,allocatedBufferSize:v.AllocatedBufferSize,classId:v.ClassId,classFlags:v.ClassFlags,attributeId:v.AttributeId,continuingJob:v.ContinuingJob});
 assert.equal(Service.isTraceJob(object),v.isTrace);assert.equal(new d.S7CommPlusTisTraceNotification(0n,0,0,null,null,t.rawResult,t.rawLargeBuffer).isCompleted,v.completed);}
});
test('upstream full protected legacy PDU uses one digest before COTP fragmentation',()=>{
 for(const v of cases('upstreamLegacyFrame')){const body=Buffer.from(Array.from({length:v.size},(_,i)=>i&255)),key=Buffer.from(Array.from({length:24},(_,i)=>i));
 if(v.Error!==0)assert.throws(()=>frames(body,3,900,key),/Legacy request/);else assert.deepEqual(frames(body,3,900,key).map(b=>b.toString('hex').toUpperCase()),[v.hex]);}
});
test('upstream bounded decompression accepts exact limits and rejects expansion',()=>{
 for(const v of cases('upstreamBlobLimit')){const decoder=new d.BlobDecompressor();if(v.error)assert.throws(()=>decoder.decompress(Buffer.from(v.hex,'hex'),0,v.limit),e=>e.name===v.error);
 else assert.equal(decoder.decompress(Buffer.from(v.hex,'hex'),0,v.limit),v.output);}
});
test('upstream trace creation and attachment replay C# acknowledgement and cleanup requests',async()=>{
 for(const v of cases('upstreamTraceLifecycle')){const calls=[];let next=0;const session={sessionId:1,sessionId2:0x12345678,checkResponse:()=>0,
 async sendFunctionAndWait(req){const w=new d.Writer();req.serialize(w);calls.push('send:'+w.build().toString('hex'));const reply=v.replies[next++];assert.ok(reply);this.receivedPdu=reply.hex?new d.Reader(Buffer.from(reply.hex,'hex')):undefined;return reply.result;},
 async deleteObject(id){calls.push('delete:'+id);return v.mode==='deleteError'?90:0;},async disconnectTransport(){calls.push('disconnect');}};
 const service=new Service(session),request=Object.assign(new d.S7CommPlusTisTraceRequest(),{requestBlob:Buffer.from([1]),triggerBlob:Buffer.from([2]),interpretationBlob:Buffer.from([3]),jobName:'Trace'});
 const out=v.mode.startsWith('attach')?await service.attach(100,'Trace'):await service.create(request);const deleted=out.subscriptionObjectId?await service.delete(out.subscriptionObjectId):0;
 assert.deepEqual({result:out.result,jobId:out.jobObjectId??0,sub:out.subscriptionObjectId,deleted,stage:request.lastLifecycleStage,diagnostic:service.lastDiagnostic,calls},
 {result:v.result,jobId:v.jobId,sub:v.sub,deleted:v.deleted,stage:v.LastLifecycleStage,diagnostic:v.LastDiagnostic,calls:v.Calls});assert.equal(next,v.replies.length);
 assert.ok(!calls.includes('delete:100')||out.result!==0,'detaching must retain installed job');}
});
test('upstream stable references do not select replacement traces by reused name',()=>{
 for(const v of cases('upstreamTraceResolve')){const ref=new d.S7CommPlusTraceReference(v.id,'Trace',42,v.created==null?null:BigInt(v.created));const installed=new d.S7CommPlusInstalledTrace(new d.S7CommPlusTraceReference('persist','Trace',v.objectId,1234n),0,null,null,null);
 assert.equal(d.S7CommPlusClient.resolveInstalledTrace(ref,[installed])!==null,v.matched);}
});
test('latest completed trace data and stable reference survive subscription disposal',async()=>{
 const ref=new d.S7CommPlusTraceReference('persist','Trace',42),sub=new d.S7CommPlusTisTraceSubscription(ref);const raw=Buffer.alloc(19);raw[0]=12;raw[16]=raw[17]=raw[18]=1;
 const complete=new d.S7CommPlusTisTraceNotification(0n,1,0,null,null,raw,Buffer.from([1]));const partial=new d.S7CommPlusTisTraceNotification(0n,2,0,null,null,Buffer.from([12]),null);let events=0;sub.on('notificationReceived',()=>events++);
 sub.publish(complete);sub.publish(partial);await sub.disposeAsync();assert.equal(sub.latestResult,complete);assert.equal(sub.traceReference,ref);assert.equal(events,2);
});
test('trace writes re-resolve stale runtime ids; read-only attach and discovery remain available',async()=>{
 const client=new d.S7CommPlusClient({address:'plc',enableWrites:true});mockConnectedSession(client);const old=new d.S7CommPlusTraceReference('persist','Trace',42),current=new d.S7CommPlusTraceReference('persist','Trace',99);
 const session=client.protocolSession;session.getInstalledTraces=async()=>({result:0,traces:[new d.S7CommPlusInstalledTrace(current,0,null,null,null)]});const calls=[];
 session.setTisTraceJobEnabled=async(id,enabled)=>{calls.push([id,enabled]);return 0;};session.deleteTisTraceJob=async id=>{calls.push(['delete',id]);return 0;};
 await client.activateTraceAsync(old);await client.deactivateTraceAsync(old);await client.deleteTraceAsync(old);assert.deepEqual(calls,[[99,true],[99,false],['delete',99]]);
 client.config.enableWrites=false;await assert.rejects(client.activateTraceAsync(old),d.S7CommPlusWriteDisabledException);await assert.rejects(client.openTisTraceAsync(new d.S7CommPlusTisTraceRequest()),d.S7CommPlusWriteDisabledException);
 assert.equal((await client.getInstalledTracesAsync())[0].reference,current);
 client.runTisTraceSubscriptionLoopAsync=async()=>{};session.attachTisTraceSubscription=async(id,name)=>{assert.equal(id,99);return {result:0,subscriptionObjectId:200};};const sub=await client.attachTisTraceAsync(old);assert.equal(sub.traceReference,current);await sub.disposeAsync();
});
test('COTP fragmentation honors negotiated TPDU and final EOT, including empty payloads',async()=>{
 const client=new d.S7Client(),packets=[];client.sendPacket=async p=>packets.push(Buffer.from(p));client.negotiatedPdu=1024;
 await client.sendIsoPacket(Buffer.alloc(2200,7));assert.equal(packets.length,3);assert.deepEqual(packets.map(p=>p[6]),[0,0,128]);assert.ok(packets.every(p=>p.length<=1024));assert.equal(Buffer.concat(packets.map(p=>p.subarray(7))).length,2200);
 packets.length=0;await client.sendIsoPacket(Buffer.alloc(0));assert.equal(packets[0].length,7);assert.equal(packets[0][6],128);
});

test('completed trace polling deduplicates unchanged buffers and surfaces credit errors',async()=>{
 const service=new Service({});service.subscriptions.set(200,{jobObjectId:100,subscriptionObjectId:200,subscriptionRefObjectId:201,pollSequenceNumber:0});const raw=Buffer.alloc(19);raw[0]=12;
 service.requests.waitNotification=async()=>({result:77,notification:null});service.readBlob=async(_,attr)=>attr===d.Ids.AbstractTisJob_Result?raw:Buffer.from([1]);let credits=0;service.requests.setVariableAcknowledged=async()=>{credits++;return 88;};
 assert.equal((await service.waitForNotifications(200,50)).notifications.length,0);raw[16]=raw[17]=raw[18]=1;
 const first=await service.waitForNotifications(200,50);assert.equal(first.result,88);assert.equal(first.notifications.length,1);
 assert.equal((await service.waitForNotifications(200,50)).notifications.length,0);assert.equal(credits,1);
 raw[1]=2;assert.equal((await service.waitForNotifications(200,50)).notifications.length,1);assert.equal(credits,2);
});
test('trace reconnect re-resolves durable identity and detaches the current subscription only',async()=>{
 const client=new d.S7CommPlusClient({address:'plc',autoReconnect:true});mockConnectedSession(client);const ref=new d.S7CommPlusTraceReference('persist','Trace',42),current=new d.S7CommPlusTraceReference('persist','Trace',99),sub=new d.S7CommPlusTisTraceSubscription(ref);
 const session=client.protocolSession,calls=[];client.reconnectCore=async()=>{calls.push('reconnect');client.sessionGeneration++;client.currentState='connected';};
 session.getInstalledTraces=async()=>({result:0,traces:[new d.S7CommPlusInstalledTrace(current,0,null,null,null)]});
 session.attachTisTraceSubscription=async(id,name)=>{calls.push(['attach',id,name]);return{result:0,subscriptionObjectId:201};};let rounds=0;
 session.waitForTisTraceNotifications=async(id)=>{calls.push(['wait',id]);if(rounds++===0)return{result:d.S7Consts.errTCPNotConnected,notifications:[]};sub.stopRequested=true;return{result:0,notifications:[]};};
 client.tryDeleteSubscriptionAsync=async(_op,_sub,_options,action)=>action();session.deleteTisTraceSubscription=async id=>{calls.push(['detach',id]);return 0;};
 await client.runTisTraceSubscriptionLoopAsync(sub,new d.S7CommPlusSubscriptionOptions(),200);
 assert.equal(sub.traceReference,current);assert.deepEqual(calls,[['wait',200],'reconnect',['attach',99,'Trace'],['wait',201],['detach',201]]);
});
test('measurement discovery filters recursively, skips result buffers by default and deletes explicitly',async()=>{
 const deleted=[],service=new Service({deleteObject:async id=>{deleted.push(id);return 0;}}),root=new d.PObject(1,1),stored=new d.PObject(42,d.Ids.TisMeasurement_Class_Rid);
 stored.addAttribute(d.Ids.ObjectVariableTypeName,new d.ValueWString('Saved'));stored.addAttribute(d.Ids.TisMeasurement_SequenceNumber,new d.ValueUDInt(9));stored.addAttribute(d.Ids.TisMeasurement_ActivationTime,new d.ValueTimestamp(1200n));root.addObject(stored);
 service.requests.explore=async(id,attrs,recursive)=>{assert.equal(id,116);assert.equal(recursive,1);assert.ok(!attrs.includes(d.Ids.TisMeasurement_Result));return{result:0,response:{returnValue:0n,objects:[root]}};};
 const result=await service.getStoredMeasurements(false);assert.equal(result.measurements.length,1);assert.equal(result.measurements[0].sequenceNumber,9);assert.equal(result.measurements[0].activationTime,621355968000000012n);
 assert.equal(await service.deleteStoredMeasurement(42),0);assert.deepEqual(deleted,[42]);assert.equal(await service.deleteStoredMeasurement(0),d.S7Consts.errCliInvalidParams);
});
test('inherited attributes use last wire value while builder duplicate checks remain strict',()=>{
 const obj=new d.PObject(42,1);obj.addAttribute(10,new d.ValueUDInt(1));assert.throws(()=>obj.addAttribute(10,new d.ValueUDInt(2)));
 const w=new d.Writer().u8(d.ElementID.StartOfObject).u32(42).vlq(1).vlq(0).vlq(0);
 for(const value of [1,2]){w.u8(d.ElementID.Attribute).vlq(10);new d.ValueUDInt(value).serialize(w);}w.u8(d.ElementID.TerminatingObject);
 assert.equal(d.PObject.deserialize(new d.Reader(w.build())).getAttribute(10).getValue(),2);
});

test('trace address accumulation preserves nested offsets, classic BOOL bits and overflow checks',()=>{
 const info=Object.assign(new d.VarInfo(),{name:'DB.Tag',accessSequence:'8A0E0001.1',softdatatype:d.Softdatatype.S7COMMP_SOFTDATATYPE_BOOL,optAddress:10,nonOptAddress:20});
 const type={softdatatype:d.Softdatatype.S7COMMP_SOFTDATATYPE_BOOL,offsetInfoType:{optimizedAddress:3,nonoptimizedAddress:4},getAttributeBitoffset:()=>2,getBitoffsetinfoFlagClassic:()=>true,getBitoffsetinfoNonoptimizedBitoffset:()=>6};
 S7CommPlusProtocolSymbols.accumulateTraceAddressMetadata(info,type);const tag=S7CommPlusProtocolSymbols.createResolvedPlcTag(info);
 assert.equal(tag.hasTraceAddressMetadata,true);assert.deepEqual([tag.traceOptimizedByteOffset,tag.traceNonOptimizedByteOffset,tag.traceOptimizedBitOffset,tag.traceNonOptimizedBitOffset],[13,24,2,6]);
 info.optAddress=999;assert.equal(tag.traceOptimizedByteOffset,13);assert.throws(()=>S7CommPlusProtocolSymbols.accumulateTraceAddressMetadata(Object.assign(new d.VarInfo(),{optAddress:0xffffffff}),type),e=>e.name==='OverflowException');
});
