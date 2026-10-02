// Port of S7CommPlusBrowseOptions.cs. LGPL-3.0-or-later.
export class S7CommPlusBrowseOptions {
  expandPrimitiveArrayElements = false;
}

export class S7CommPlusArrayDimension {
  constructor(readonly lowerBound: number, readonly elementCount: number) {
    if (elementCount === 0) throw Object.assign(new RangeError("An array dimension must contain at least one element. (Parameter 'elementCount')"),
      { name: 'ArgumentOutOfRangeException', paramName: 'elementCount' });
    if (!Number.isInteger(lowerBound) || lowerBound < -2147483648 || lowerBound > 2147483647)
      throw new RangeError('Array lower bound must be an Int32');
    if (!Number.isInteger(elementCount) || elementCount <= 0 || elementCount > 0xffffffff)
      throw new RangeError('An array dimension must contain at least one UInt32 element');
    Object.defineProperties(this, { lowerBound: { writable: false }, elementCount: { writable: false } });
  }
  get upperBound(): number { return this.lowerBound + this.elementCount - 1; }
}
