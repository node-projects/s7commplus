using System.Reflection;
using S7CommPlusDriver;

internal static class PublicApiParity
{
    private static object[] Parameters(MethodBase method) => method.GetParameters().Select(parameter => (object)new {
        name = parameter.Name, type = parameter.ParameterType.FullName ?? parameter.ParameterType.ToString(),
        optional = parameter.IsOptional, @out = parameter.IsOut,
        paramArray = parameter.GetCustomAttribute<ParamArrayAttribute>() != null
    }).ToArray();

    internal static IEnumerable<object> Generate()
    {
        const BindingFlags flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly;
        foreach (var type in typeof(S7CommPlusClient).Assembly.GetTypes()
            .Where(type => !(type.FullName ?? type.Name).Contains('<') && !type.IsDefined(typeof(System.Runtime.CompilerServices.CompilerGeneratedAttribute), false))
            .OrderBy(type => type.FullName, StringComparer.Ordinal)) {
            yield return new { kind = type.IsVisible ? "publicApi" : "internalApi", name = type.Name.Split('`')[0], fullName = type.FullName,
                category = type.IsEnum ? "enum" : type.IsInterface ? "interface" : "class", nested = type.IsNested,
                constructors = type.GetConstructors(BindingFlags.Public | BindingFlags.Instance)
                    .Select(constructor => new { parameters = Parameters(constructor) }).ToArray(),
                members = type.GetMembers(type.IsVisible ? flags : flags | BindingFlags.NonPublic).Where(member => member switch {
                    MethodInfo method => !method.IsSpecialName && (method.IsPublic || method.IsAssembly || method.IsFamilyOrAssembly),
                    FieldInfo field => !field.IsSpecialName && (field.IsPublic || field.IsAssembly || field.IsFamilyOrAssembly),
                    PropertyInfo property => (property.GetMethod ?? property.SetMethod) is MethodInfo accessor
                        && (accessor.IsPublic || accessor.IsAssembly || accessor.IsFamilyOrAssembly),
                    EventInfo @event => @event.AddMethod is MethodInfo add && (add.IsPublic || add.IsAssembly || add.IsFamilyOrAssembly), _ => false
                }).Select(member => new { name = member.Name, category = member.MemberType.ToString(),
                    parameters = member is MethodInfo signature ? Parameters(signature) : null,
                    returnType = member is MethodInfo returning ? returning.ReturnType.FullName ?? returning.ReturnType.ToString() : null,
                    @static = member switch {
                        MethodInfo method => method.IsStatic, FieldInfo field => field.IsStatic,
                        PropertyInfo property => (property.GetMethod ?? property.SetMethod).IsStatic,
                        EventInfo @event => @event.AddMethod.IsStatic, _ => false
                    }
                }).OrderBy(member => member.name, StringComparer.Ordinal).ThenBy(member => member.category).ToArray()
            };
        }
    }
}
