using System.Collections;
using System.Reflection;
using S7CommPlusDriver;

internal static class PrimitiveValueParity
{
    private static object Sample(Type type, int index)
    {
        if (type == typeof(bool)) return index != 0;
        if (type == typeof(string)) return new[] { "", "Grüße測試", "<tag>&" }[index];
        if (type == typeof(float)) return new[] { 0f, 1.25f, -12.5f }[index];
        if (type == typeof(double)) return new[] { 0d, 1.25d, -12.5d }[index];
        return index == 0 ? Activator.CreateInstance(type) : type.GetField(index == 1 ? "MinValue" : "MaxValue").GetValue(null);
    }
    private static object Normalize(object value)
    {
        if (value is long || value is ulong) return value.ToString();
        if (value is IDictionary map) return map.Keys.Cast<object>().Select(key => new[] { key, Normalize(map[key]) }).ToArray();
        if (value is Array array) return array.Cast<object>().Select(Normalize).ToArray();
        return value;
    }
    internal static IEnumerable<object> Generate()
    {
        foreach (var name in "Bool USInt UInt UDInt ULInt SInt Int DInt LInt Byte Word DWord LWord Real LReal RID AID WString".Split(' '))
        foreach (var suffix in new[] { "", "Array", "SparseArray" })
        {
            if (suffix == "SparseArray" && name != "DInt" && name != "UDInt" && name != "WString") continue;
            var type = typeof(PValue).Assembly.GetType("S7CommPlusDriver.Value" + name + suffix);
            var constructor = type.GetConstructors().Single(c => c.GetParameters().Length == 2);
            var payloadType = constructor.GetParameters()[0].ParameterType;
            for (var sample = 0; sample < 3; sample++)
            {
                object payload;
                if (suffix == "Array") {
                    var elementType = payloadType.GetElementType();
                    var array = Array.CreateInstance(elementType, sample);
                    for (var i = 0; i < sample; i++) array.SetValue(Sample(elementType, i + 1), i);
                    payload = array;
                } else if (suffix == "SparseArray") {
                    var map = (IDictionary)Activator.CreateInstance(payloadType);
                    for (var i = 0; i < sample; i++) map.Add((uint)(i + 128), Sample(payloadType.GenericTypeArguments[1], i + 1));
                    payload = map;
                } else payload = Sample(payloadType, sample);
                var defaultFlags = suffix == "" ? 0 : suffix == "SparseArray" ? 64 : name == "WString" ? 32 : 16;
                foreach (var flags in new[] { defaultFlags, defaultFlags | 128 }) {
                    var value = (PValue)constructor.Invoke(new[] { payload, (object)(byte)flags });
                    using var stream = new MemoryStream();
                    var length = value.Serialize(stream);
                    yield return new { kind = "primitiveClass", input = type.Name, flags,
                        hex = Convert.ToHexString(stream.ToArray()).ToLowerInvariant(), length,
                        expected = Normalize(type.GetMethod("GetValue").Invoke(value, null)), diagnostic = value.ToString(),
                        isArray = value.IsArray(), isAddressArray = value.IsAddressArray(), isSparseArray = value.IsSparseArray() };
                }
            }
        }
    }
}
