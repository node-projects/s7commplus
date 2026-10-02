using System.Reflection;
using System.Runtime.CompilerServices;
using S7CommPlusDriver;

internal static class DriverClassContractParity
{
    internal static object Generate() => new {
        kind = "driverClassContracts",
        classes = typeof(S7Client).Assembly.GetTypes()
            .Where(type => type.IsClass && type.Namespace?.StartsWith("S7CommPlusDriver") == true
                && !type.IsDefined(typeof(CompilerGeneratedAttribute)) && !type.Name.StartsWith("<"))
            .OrderBy(type => type.FullName).Select(type => new {
                name = type.Name, fullName = type.FullName, baseName = type.BaseType?.Name,
                methods = type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                    .Where(method => !method.IsSpecialName).Select(method => method.Name).Distinct().OrderBy(name => name).ToArray(),
                methodSignatures = type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                    .Where(method => !method.IsSpecialName).OrderBy(method => method.Name).ThenBy(method => method.GetParameters().Length)
                    .Select(method => new { name = method.Name, returnType = method.ReturnType.ToString(),
                        parameters = method.GetParameters().Select(parameter => new { name = parameter.Name,
                            type = parameter.ParameterType.ToString(), optional = parameter.IsOptional,
                            defaultValue = parameter.HasDefaultValue && parameter.DefaultValue is not DBNull && parameter.DefaultValue is not Missing ? parameter.DefaultValue : null }).ToArray() }).ToArray(),
                properties = type.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                    .Select(property => property.Name).OrderBy(name => name).ToArray(),
                fields = type.GetFields(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                    .Select(field => field.Name).OrderBy(name => name).ToArray()
            }).ToArray()
    };
}
