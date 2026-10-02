using System.Web.Script.Serialization;

System.Globalization.CultureInfo.CurrentCulture = System.Globalization.CultureInfo.InvariantCulture;
System.Globalization.CultureInfo.CurrentUICulture = System.Globalization.CultureInfo.InvariantCulture;
var vectors = StringTagBehaviorParity.Generate(new[] { "utf-7" })
    .Concat(StringTagBehaviorParity.GenerateReads(new[] { "utf-7" }))
    .Concat(CharTagBehaviorParity.Generate(new[] { "utf-7" }))
    .Concat(CharTagBehaviorParity.GenerateReads(new[] { "utf-7" }))
    .Concat(CharTagBehaviorParity.GenerateEncodingChanges(new[] { "utf-7" })).ToArray();
var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
File.WriteAllText(args[0], serializer.Serialize(new { runtime = "net48", vectors }));
