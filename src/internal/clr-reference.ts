/** Preserve CLR reference dereference failures at the operation that uses it. */
export function requireClrReference<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    const error = new TypeError('Object reference not set to an instance of an object.');
    error.name = 'NullReferenceException'; throw error;
  }
  return value;
}

export function requireClrArgument<T>(value: T | null | undefined, parameter: string): T {
  if (value === null || value === undefined) throw Object.assign(
    new TypeError(`Value cannot be null. (Parameter '${parameter}')`),
    { name: 'ArgumentNullException', paramName: parameter });
  return value;
}
