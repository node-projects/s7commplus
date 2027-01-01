// Minimal namespace-aware XML tree for the native metadata parsers.
import { SaxesParser } from 'saxes';
import { isXmlNcName, requireXmlQualifiedName } from './xml-names.js';
import { XmlDtdProcessor } from './xml-dtd-processor.js';
import { XmlDeclarationProcessor } from './xml-declaration-processor.js';
export interface XmlElement {
  local: string; uri: string; attributes: Map<string, string>; allAttributes: { local: string; value: string }[]; children: XmlElement[]; text: string;
}
export function parseXml(xml: string, options: { preserveWhitespace?: boolean; prohibitDtd?: boolean } = {}): XmlElement {
  const declared = XmlDeclarationProcessor.process(xml);
  const source = options.prohibitDtd ? declared : XmlDtdProcessor.process(declared);
  const parser = new SaxesParser({ xmlns: true }), stack: XmlElement[] = [];
  if (options.prohibitDtd) parser.on('doctype', () => { throw new Error('DTD is prohibited.'); });
  const preserveSpace: boolean[] = [];
  let root: XmlElement | undefined;
  parser.on('opentag', tag => {
    requireXmlQualifiedName(tag.name);
    for (const attribute of Object.values(tag.attributes)) requireXmlQualifiedName(attribute.name);
    const element: XmlElement = { local: tag.local, uri: tag.uri, attributes: new Map(), allAttributes: Object.values(tag.attributes).map(a => ({ local: a.local, value: a.value })), children: [], text: '' };
    for (const attribute of Object.values(tag.attributes)) if (attribute.uri === '') element.attributes.set(attribute.local, attribute.value);
    if (stack.length) stack[stack.length - 1].children.push(element); else root = element;
    stack.push(element);
    const space = Object.values(tag.attributes).find(attribute => attribute.uri === 'http://www.w3.org/XML/1998/namespace' && attribute.local === 'space')?.value;
    preserveSpace.push(space === 'preserve' || (space !== 'default' && preserveSpace.at(-1) === true));
  });
  const text = (value: string) => { for (const element of stack) element.text += value; };
  parser.on('text', value => {
    // XDocument.Parse without PreserveWhitespace omits XML whitespace nodes,
    // while retaining CDATA and whitespace covered by xml:space='preserve'.
    // The CLR limits whitespace lookahead to 4096 characters, then reports text.
    if (options.preserveWhitespace === false && !preserveSpace.at(-1) && value.length < 4096 && /^[\t\n\r ]*$/.test(value)) return;
    text(value);
  });
  parser.on('cdata', text);
  parser.on('processinginstruction', instruction => {
    if (!isXmlNcName(instruction.target)) throw new Error('Invalid XML processing instruction target.');
  });
  parser.on('closetag', () => { stack.pop(); preserveSpace.pop(); });
  parser.write(source).close();
  if (!root) throw new Error('XML document has no root');
  return root;
}
export function* descendants(element: XmlElement): Generator<XmlElement> {
  yield element; for (const child of element.children) yield* descendants(child);
}
