import { xmlNameCharacters } from './xml-name-characters.js';

/** CLR XmlConvert NCName recognition uses UTF-16 character tables. */
export function isXmlNcName(name: string): boolean {
  if (!name.length || (xmlNameCharacters[name.charCodeAt(0)] & 1) === 0) return false;
  for (let i = 1; i < name.length; i++) if ((xmlNameCharacters[name.charCodeAt(i)] & 2) === 0) return false;
  return true;
}
export function requireXmlQualifiedName(name: string): void {
  const parts = name.split(':');
  if (parts.length > 2 || parts.some(part => !isXmlNcName(part))) throw new Error(`Invalid XML name '${name}'.`);
}
