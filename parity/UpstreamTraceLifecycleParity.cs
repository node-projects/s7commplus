using System.Reflection;
using System.IO.Compression;
using S7CommPlusDriver;
using S7CommPlusDriver.Internal;
using S7CommPlusDriver.Tests;
internal static class UpstreamTraceLifecycleParity {
  internal static IEnumerable<object> Generate() {
    foreach(var role in new[]{S7CommPlusSessionRole.Hmi,S7CommPlusSessionRole.EngineeringSystem})
    foreach(var remote in new string[]{null,"CUSTOM",""}) {
      var o=new S7CommPlusClientOptions{Address="plc",SessionRole=role,RemoteTsap=remote}; var c=o.Clone();
      c.SessionRole=role==S7CommPlusSessionRole.Hmi?S7CommPlusSessionRole.EngineeringSystem:S7CommPlusSessionRole.Hmi;
      yield return new {kind="upstreamRole",role=(int)role,remote,tsap=o.RemoteTsap,legacy=(int)o.LegacySessionRole,cloneTsap=c.RemoteTsap};
    }
    foreach(var include in new[]{false,true}) foreach(var enabled in new bool?[]{null,false,true})
    foreach(var flags in new[]{0,1,2,3,4,7}) foreach(var classId in new[]{(uint)Ids.TisTraceJob_Class_Rid,9999u}) {
      var obj=new PObject(42,classId,12);obj.ClassFlags=32;
      obj.AddAttribute(Ids.ObjectVariableTypeName,new ValueWString("Trace測試"));
      obj.AddAttribute(Ids.AbstractTisJob_CreationTimestamp,new ValueTimestamp(1234500));
      obj.AddAttribute(Ids.AbstractTisJob_Request,new ValueBlob(0,new byte[]{1,2}));obj.AddAttribute(Ids.AbstractTisJob_Trigger,new ValueBlob(0,new byte[]{3}));
      obj.AddAttribute(Ids.TisTraceJob_Interpretation,new ValueBlob(0,new byte[]{4,5}));
      obj.AddAttribute(Ids.AbstractTisJob_LargeBufferMemorySize,new ValueUDInt(4096));obj.AddAttribute(Ids.AbstractTisJob_ContinuingJob,new ValueBool(true));
      if(enabled.HasValue)obj.AddAttribute(Ids.AbstractTisJob_TisJobEnabledActual,new ValueBool(enabled.Value));
      var raw=new byte[19];raw[0]=12;raw[16]=(byte)(flags&1);raw[17]=(byte)(flags&2);raw[18]=(byte)(flags&4);
      obj.AddAttribute(Ids.AbstractTisJob_Result,new ValueBlob(0,raw));obj.AddAttribute(Ids.TisTraceJob_LargeBuffer,new ValueBlob(0,new byte[]{6}));
      var trace=S7CommPlusTisTraceSubscriptionService.ConvertInstalledTrace(obj,include);using var bytes=new MemoryStream();obj.Serialize(bytes);
      yield return new {kind="upstreamTrace",include,hex=Convert.ToHexString(bytes.ToArray()),trace.Reference.PersistentId,trace.Reference.Name,trace.Reference.ObjectId,
        created=trace.Reference.CreationTimestamp?.Ticks.ToString(),state=(int)trace.State,trace.Enabled,trace.ResultDataIncluded,trace.AllocatedBufferSize,trace.ClassId,trace.ClassFlags,trace.AttributeId,trace.ContinuingJob,
        completed=S7CommPlusTisTraceResultStatus.IsCompleted(raw),isTrace=S7CommPlusTisTraceSubscriptionService.IsTraceJob(obj)};
    }
    foreach(var size in new[]{0,10,900,1500,32768,65502,65503}) {
      var session=new S7CommPlusProtocolSession();var key=Enumerable.Range(0,24).Select(x=>(byte)x).ToArray();session.DebugEnableLegacyDigestForTests(key);
      var body=Enumerable.Range(0,size).Select(x=>(byte)x).ToArray();var result=session.DebugBuildLegacyProtectedPduForTests(body);
      yield return new{kind="upstreamLegacyFrame",size,result.Error,hex=result.Packet==null?null:Convert.ToHexString(result.Packet)};
    }
    foreach(var size in new[]{1,16,16384,20000})foreach(var limit in new[]{1,16,16384,20000}) {
      byte[] compressed;using(var m=new MemoryStream()){using(var z=new ZLibStream(m,CompressionLevel.Fastest,true))z.Write(Enumerable.Repeat((byte)65,size).ToArray());compressed=m.ToArray();}
      string output=null,error=null;try{output=new BlobDecompressor().decompress(compressed,0,limit);}catch(Exception ex){error=ex.GetType().Name;}
      yield return new{kind="upstreamBlobLimit",size,limit,hex=Convert.ToHexString(compressed),output,error};
    }
    foreach(var mode in new[]{"success","creditIo","creditRefused","activateIo","activateRefused","deleteError","attach","attachCreditIo"}) {
      var calls=new List<string>();var replies=new List<object>();var creates=0;
      var session=new TisTraceParity.Session{CheckResult=0};session.OnRequest=req=>{
        var code=0;MemoryStream response=null;
        if(req is CreateObjectRequest){var job=mode.StartsWith("attach")?false:creates++==0;response=TisCreateParity.Response(Functioncode.CreateObject,0,job?new uint[]{100}:new uint[]{200,201});}
        else if(req is SetVariableRequest set){
          if(set.InObjectId==201 && (mode=="creditIo"||mode=="attachCreditIo"))code=77;
          if(set.InObjectId==100 && mode=="activateIo")code=78;
          response=TisCreateParity.Response(Functioncode.SetVariable,((set.InObjectId==201&&mode=="creditRefused")||(set.InObjectId==100&&mode=="activateRefused"))?1UL:0UL,null);
        }
        session.Reply=response;replies.Add(new{result=code,hex=response==null?null:Convert.ToHexString(response.ToArray())});return code;
      };session.OnDelete=id=>mode=="deleteError"?90:0;
      var service=new S7CommPlusTisTraceSubscriptionService(session);var request=new S7CommPlusTisTraceRequest{RequestBlob=new byte[]{1},TriggerBlob=new byte[]{2},InterpretationBlob=new byte[]{3},JobName="Trace"};
      int result;uint sub;uint jobId=0;
      if(mode.StartsWith("attach"))result=service.Attach(100,"Trace",out sub);else result=service.Create(request,out jobId,out sub);
      var deleted=sub==0?0:service.Delete(sub);
      yield return new{kind="upstreamTraceLifecycle",mode,result,jobId,sub,deleted,request.LastLifecycleStage,service.LastDiagnostic,session.Calls,replies};
    }
    var resolve=typeof(S7CommPlusClient).GetMethod("ResolveInstalledTrace",BindingFlags.NonPublic|BindingFlags.Static);
    foreach(var id in new[]{"persist","other","tis-object:0000002A"})foreach(var created in new long?[]{null,1234})foreach(var objectId in new uint[]{42,43}) {
      var reference=new S7CommPlusTraceReference(id,"Trace",42,created.HasValue?new DateTime(created.Value):null);
      var installed=new S7CommPlusInstalledTrace(new S7CommPlusTraceReference("persist","Trace",objectId,new DateTime(1234)),S7CommPlusTraceState.Unknown,null,null,null);
      var result=(S7CommPlusInstalledTrace)resolve.Invoke(null,new object[]{reference,new[]{installed}});
      yield return new{kind="upstreamTraceResolve",id,created=created?.ToString(),objectId,matched=result!=null};
    }
  }
}
