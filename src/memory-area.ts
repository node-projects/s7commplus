// Port of S7CommPlusMemoryArea.cs. LGPL-3.0-or-later.
/** String discriminants distinguish controller areas from numeric DB numbers in byte API overloads. */
export enum S7CommPlusMemoryArea {
  Inputs = 'Inputs',
  Outputs = 'Outputs',
  Markers = 'Markers'
}
