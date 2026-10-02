using System.Reflection;
using System.Xml.Linq;
using S7CommPlusDriver.Internal;

internal static class PlcStructureDateParity
{
    internal static IEnumerable<object> Generate()
    {
        var read = typeof(PlcStructureXmlParser).GetMethod("ReadDateAttribute", BindingFlags.Static | BindingFlags.NonPublic)!;
        foreach (var text in new[] { "", "invalid", "2025-01-02", "2025-1-2", "2024-02-29", "2023-02-29", "0001-01-01", "9999-12-31",
            "2025-01-02Z", "2025-01-02T03:04", "2025-01-02 03:04", "2025-01-02T03:04Z", "2025-01-02T03:04:05Z",
            "2025-01-02t03:04:05z", "2025-1-2T3:4:5", "2025-01-02T03:04:05.1Z", "2025-01-02T03:04:05.1234567Z",
            "2025-01-02T03:04:05.12345674Z", "2025-01-02T03:04:05.12345675Z", "2025-01-02T03:04:05.99999999Z",
            "2025-01-02T03:04:05.1234567890123456Z", "2025-01-02T03:04:05.Z", "2025-01-02T24:00:00Z",
            "2025-01-02T03:04:60Z", "2025-13-02T03:04:05Z", "2025-01-32T03:04:05Z", "2025-01-02T03:04:05+02:00",
            "2025-01-02T03:04:05-02:30", "2025-01-02T03:04:05+14:00", "2025-01-02T03:04:05+14:01",
            "2025-01-02T03:04:05+15:00", "2025-01-02T03:04:05+02", "2025-01-02T03:04:05+0200",
            "2025-01-02T03:04:05+2:00", "0001-01-01T00:00:00+14:00", "9999-12-31T23:59:59.9999999-14:00",
            "0001-01-01T00:00:00Z", "9999-12-31T23:59:59.9999999Z", "9999-12-31T23:59:59.99999999Z",
            " 2025-01-02T03:04:05Z ", "\u00852025-01-02T03:04:05Z\u0085", "\ufeff2025-01-02T03:04:05Z\ufeff",
            "01/02/2025", "January 2, 2025", "Thu, 02 Jan 2025 03:04:05 GMT", "2025-01-02 3:04 PM" }
            .Concat(Enumerable.Range(1, 16).SelectMany(length => new[] {
                $"2025-01-02T03:04:05.{new string('9', length)}Z",
                $"2025-01-02 03:04:05.{new string('9', length)}Z",
                $"2025-01-02T03:04:05.{new string('0', length - 1)}5Z",
                $"2025-01-02 03:04:05.{new string('0', length - 1)}5Z" }))
            .Concat(new[] { "2025-01-02T 03: 04: 05Z", "2025-01-02T03:04:05,123Z", "2025-01-02T03:04:05\ufeffZ",
                "2025-01-02T03:04:05\u0085Z", "Fri, 02 Jan 2025 03:04:05 GMT" }))
        {
            var element = new XElement("Header", new XAttribute("LastModified", text));
            var result = (DateTime?)read.Invoke(null, new object[] { element, "LastModified" });
            yield return new { kind = "plcStructureDate", text, result = result.HasValue
                ? new { ticks = result.Value.Ticks.ToString(), kind = result.Value.Kind.ToString().ToLowerInvariant() } : null };
        }
    }
}
