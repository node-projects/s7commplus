import { isXmlNcName } from './xml-names.js';
import { SaxesParser } from 'saxes';

interface DtdAttribute { tokenized: boolean; defaultValue: string | null; }
interface EntityExpansionFrame {
  text: string; attributeQuote: string | null; entityReplacement: boolean; entityName: string | null;
  position: number; output: string; quote: string | null; inTag: boolean;
}

/** Entity and attribute handling for the shared XDocument replacement.
 * Remaining DTD grammar and expansion budgets are still audited. */
export class XmlDtdProcessor {
  private readonly entities = new Map<string, string | null>();
  private readonly parameterEntities = new Map<string, string | null>();
  private readonly unparsedEntities = new Set<string>();
  private readonly attributes = new Map<string, Map<string, DtdAttribute>>();
  private expandedCharacters = 0;
  static process(xml: string): string {
    if (xml.includes('\0')) throw new Error('Invalid XML character.');
    if (!xml.includes('<!DOCTYPE')) return xml;
    const processor = new XmlDtdProcessor();
    processor.readDeclarations(xml);
    return processor.applyAttributes(processor.expand(xml, null, new Set()));
  }
  private static endDelimited(text: string, position: number, end: string): number {
    const index = text.indexOf(end, position);
    if (index < 0) throw new Error('Unterminated XML declaration.');
    return index + end.length;
  }
  private static endDoctype(text: string, position: number): number {
    let quote: string | null = null, brackets = 0;
    for (let i = position; i < text.length; i++) {
      const c = text[i];
      if (quote) { if (c === quote) quote = null; continue; }
      if (text.startsWith('<!--', i)) { i = this.endDelimited(text, i + 4, '-->') - 1; continue; }
      if (text.startsWith('<?', i)) { i = this.endDelimited(text, i + 2, '?>') - 1; continue; }
      if (c === '"' || c === "'") quote = c;
      else if (c === '[') brackets++;
      else if (c === ']') brackets--;
      else if (c === '>' && brackets === 0) return i + 1;
    }
    throw new Error('Unterminated XML document type.');
  }
  private readDeclarations(xml: string): void {
    for (let i = 0; i < xml.length;) {
      if (xml.startsWith('<!--', i)) { i = XmlDtdProcessor.endDelimited(xml, i + 4, '-->'); continue; }
      if (xml.startsWith('<![CDATA[', i)) { i = XmlDtdProcessor.endDelimited(xml, i + 9, ']]>'); continue; }
      if (xml.startsWith('<?', i)) { i = XmlDtdProcessor.endDelimited(xml, i + 2, '?>'); continue; }
      if (xml.startsWith('<!DOCTYPE', i)) {
        const end = XmlDtdProcessor.endDoctype(xml, i + 9), declaration = xml.slice(i, end);
        this.readDocumentType(declaration);
        i = end;
      } else i++;
    }
  }
  private readDocumentType(declaration: string): void {
    let start = -1, quote: string | null = null;
    for (let i = 9; i < declaration.length - 1; i++) {
      const c = declaration[i];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '[') { start = i; break; }
    }
    const header = declaration.slice(9, start < 0 ? -1 : start);
    const match = /^[\t\n\r ]+([^\t\n\r ]+)(?:[\t\n\r ]+([\s\S]*?))?[\t\n\r ]*$/.exec(header);
    if (!match) throw new Error('Invalid XML document type header.');
    XmlDtdProcessor.requireDtdName(match[1]);
    if (match[2]) this.readExternalIdentifier(match[2], false, true);
    if (start >= 0) {
      const finish = declaration.lastIndexOf(']');
      if (finish <= start || !/^[\t\n\r ]*>$/.test(declaration.slice(finish + 1)))
        throw new Error('Invalid XML document type subset.');
      this.readSubset(declaration.slice(start + 1, finish));
    }
  }
  private readSubset(text: string, active = new Set<string>()): void {
    const frames: { text: string; position: number; entityName: string | null }[] = [{ text, position: 0, entityName: null }];
    while (frames.length) {
      const current = frames[frames.length - 1];
      if (current.position === current.text.length) {
        frames.pop();
        if (current.entityName !== null) active.delete(current.entityName);
        continue;
      }
      const { text } = current;
      const i = current.position;
      if (text.startsWith('<!--', i)) { current.position = this.readTrivia(text, i, true); continue; }
      if (text.startsWith('<?', i)) { current.position = this.readTrivia(text, i, false); continue; }
      if (/[\t\n\r ]/.test(text[i])) { current.position++; continue; }
      if (text[i] === '%') {
        const reference = /^%([^;\t\n\r ]+);/.exec(text.slice(i));
        if (!reference || !isXmlNcName(reference[1].replaceAll(':', 'A'))) throw new Error('Invalid XML parameter entity reference.');
        const name = reference[1];
        if (active.has(name)) throw new Error('Recursive XML parameter entity.');
        // XmlReader's nonvalidating default skips undeclared parameter entities
        // as well as external ones when no resolver is configured.
        const replacement = this.parameterEntities.get(name) ?? '';
        this.countExpansion(replacement);
        active.add(name);
        current.position += reference[0].length;
        frames.push({ text: replacement, position: 0, entityName: name });
        continue;
      }
      const declaration = /^<!(ENTITY|ELEMENT|ATTLIST|NOTATION)(?=[\t\n\r ])/.exec(text.slice(i));
      if (!declaration) throw new Error('Invalid XML DTD declaration.');
      const bodyStart = i + declaration[0].length;
      let end = bodyStart, quote: string | null = null;
      for (; end < text.length; end++) {
        const c = text[end];
        if (quote) { if (c === quote) quote = null; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === '>') break;
      }
      if (end === text.length) throw new Error('Unterminated XML entity declaration.');
      if (declaration[1] === 'ATTLIST') this.readAttributeList(text.slice(bodyStart, end));
      else if (declaration[1] === 'ELEMENT') this.readElementDeclaration(text.slice(bodyStart, end));
      else if (declaration[1] === 'NOTATION') this.readNotationDeclaration(text.slice(bodyStart, end));
      if (declaration[1] !== 'ENTITY') { current.position = end + 1; continue; }
      const body = text.slice(bodyStart, end), match = /^[\t\n\r ]+(%[\t\n\r ]+)?([^\t\n\r ]+)[\t\n\r ]+([\s\S]*?)[\t\n\r ]*$/.exec(body);
      if (!match) throw new Error('Invalid XML entity declaration.');
      const parameter = !!match[1], name = match[2], value = match[3];
      {
        if (!isXmlNcName(name.replaceAll(':', 'A'))) throw new Error('Invalid XML entity name.');
        let replacement: string | null;
        const quoted = /^(?:'([^']*)'|"([^"]*)")$/.exec(value);
        if (quoted) {
          const literal = quoted[1] ?? quoted[2];
          // Parameter references inside declarations are forbidden in the
          // internal subset, including unused entity replacement literals.
          if (literal.includes('%')) throw new Error('Parameter entity inside an internal DTD declaration.');
          this.validateEntityReferences(literal);
          replacement = this.decodeCharacterReferences(literal.replace(/\r\n?/g, '\n'));
        }
        else if (/^(SYSTEM|PUBLIC)[\t\n\r ]/.test(value)) {
          const unparsed = this.readExternalIdentifier(value, false, parameter);
          if (unparsed && !this.entities.has(name)) this.unparsedEntities.add(name);
          replacement = null;
        }
        else throw new Error('Invalid XML entity value.');
        const entities = parameter ? this.parameterEntities : this.entities;
        if (!entities.has(name)) entities.set(name, replacement);
      }
      current.position = end + 1;
    }
  }
  private readTrivia(text: string, position: number, comment: boolean): number {
    const end = XmlDtdProcessor.endDelimited(text, position + (comment ? 4 : 2), comment ? '-->' : '?>');
    const fragment = text.slice(position, end);
    if (!comment) {
      const target = /^<\?([^\t\n\r ?]+)/.exec(fragment)?.[1];
      if (!target) throw new Error('Missing XML processing instruction target.');
      if (!isXmlNcName(target)) throw new Error('Invalid XML processing instruction target.');
    }
    new SaxesParser({ xmlns: false }).write(`<Dtd>${fragment}</Dtd>`).close();
    return end;
  }
  private validateEntityReferences(literal: string): void {
    for (let position = literal.indexOf('&'); position >= 0;) {
      const end = literal.indexOf(';', position + 1);
      if (end < 0) throw new Error('Unterminated DTD entity reference.');
      const reference = literal.slice(position + 1, end);
      if (reference.startsWith('#')) {
        if (!/^#(?:x[0-9a-fA-F]+|[0-9]+)$/.test(reference)) throw new Error('Invalid DTD character reference.');
      } else XmlDtdProcessor.requireDtdName(reference);
      position = literal.indexOf('&', end + 1);
    }
  }
  private static requireDtdName(name: string): void {
    if (!isXmlNcName(name.replaceAll(':', 'A'))) throw new Error('Invalid XML DTD name.');
  }
  private readExternalIdentifier(text: string, notation = false, parameter = false): boolean {
    // External resources are not fetched, but their declaration syntax must
    // still be parsed, including the distinction between parsed/NDATA entities.
    const literal = '(?:"[^"]*"|\'[^\']*\')';
    const match = new RegExp(`^(SYSTEM|PUBLIC)[\\t\\n\\r ]+(${literal})(?:[\\t\\n\\r ]+(${literal}))?(?:[\\t\\n\\r ]+NDATA[\\t\\n\\r ]+([^\\t\\n\\r ]+))?[\\t\\n\\r ]*$`).exec(text);
    if (!match) throw new Error('Invalid XML external identifier.');
    const [, kind, first, second, unparsed] = match;
    if (kind === 'SYSTEM' && second || kind === 'PUBLIC' && !notation && !second)
      throw new Error('Invalid XML external identifier.');
    if (kind === 'PUBLIC' && !/^[\r\n a-zA-Z0-9\-'()+,./:=?;!*#@$_%]*$/.test(first.slice(1, -1)))
      throw new Error('Invalid XML public identifier.');
    const systemIdentifier = kind === 'SYSTEM' ? first : second;
    if (systemIdentifier?.includes('#')) throw new Error('Fragment in an XML system identifier.');
    if (unparsed) {
      if (notation || parameter) throw new Error('Invalid XML unparsed entity declaration.');
      XmlDtdProcessor.requireDtdName(unparsed);
    }
    return !!unparsed;
  }
  private readNotationDeclaration(text: string): void {
    const declaration = /^[\t\n\r ]+([^\t\n\r ]+)[\t\n\r ]+([\s\S]*)$/.exec(text);
    if (!declaration) throw new Error('Invalid XML notation declaration.');
    XmlDtdProcessor.requireDtdName(declaration[1]);
    this.readExternalIdentifier(declaration[2], true);
  }
  private readElementDeclaration(text: string): void {
    const declaration = /^[\t\n\r ]+([^\t\n\r ]+)[\t\n\r ]+([\s\S]*?)[\t\n\r ]*$/.exec(text);
    if (!declaration) throw new Error('Invalid XML element declaration.');
    XmlDtdProcessor.requireDtdName(declaration[1]);
    const model = declaration[2];
    if (model === 'EMPTY' || model === 'ANY') return;
    let position = 0;
    const space = () => { while (position < model.length && /[\t\n\r ]/.test(model[position])) position++; };
    const name = () => {
      const token = /^[^\t\n\r ()|,?*+]+/.exec(model.slice(position));
      if (!token) throw new Error('Missing XML content model name.');
      XmlDtdProcessor.requireDtdName(token[0]);
      position += token[0].length;
    };
    const occurrence = () => { if (/[?*+]/.test(model[position] ?? '')) position++; };
    const group = () => {
      if (model[position++] !== '(') throw new Error('Invalid XML content model.');
      // The CLR DTD parser also retains local frames explicitly so nested
      // groups do not consume the runtime call stack.
      const frames: { separator: string | null; expectsParticle: boolean }[] = [{ separator: null, expectsParticle: true }];
      while (frames.length) {
        space();
        const frame = frames[frames.length - 1];
        if (frame.expectsParticle) {
          if (model[position] === '(') {
            position++;
            frames.push({ separator: null, expectsParticle: true });
          } else {
            name(); occurrence();
            frame.expectsParticle = false;
          }
        } else if (model[position] === ')') {
          position++;
          frames.pop();
          if (frames.length) {
            occurrence();
            frames[frames.length - 1].expectsParticle = false;
          }
        } else {
          const separator = model[position++];
          if ((separator !== ',' && separator !== '|') || frame.separator !== null && separator !== frame.separator)
            throw new Error('Invalid XML content model separator.');
          frame.separator = separator;
          frame.expectsParticle = true;
        }
      }
    };
    if (/^\([\t\n\r ]*#PCDATA/.test(model)) {
      position = model.indexOf('#PCDATA') + 7;
      space();
      let children = 0;
      while (model[position] === '|') { position++; space(); name(); space(); children++; }
      if (model[position++] !== ')') throw new Error('Invalid XML mixed content model.');
      if (model[position] === '*') position++;
      else if (children) throw new Error('Missing XML mixed content repetition.');
    } else { group(); occurrence(); }
    space();
    if (position !== model.length) throw new Error('Invalid XML content model suffix.');
    // XDocument's default nonvalidating reader parses the model grammar but
    // does not enforce it against the document's child elements or text.
  }
  private readAttributeList(text: string): void {
    let position = 0;
    const space = (required = true) => {
      const start = position;
      while (position < text.length && /[\t\n\r ]/.test(text[position])) position++;
      if (required && position === start) throw new Error('Missing whitespace in a DTD attribute declaration.');
    };
    const name = () => {
      const match = /^[^\t\n\r ()|]+/.exec(text.slice(position));
      if (!match || !isXmlNcName(match[0].replaceAll(':', 'A'))) throw new Error('Invalid DTD attribute name.');
      position += match[0].length;
      return match[0];
    };
    space();
    const element = name();
    const attributes = this.attributes.get(element) ?? new Map<string, DtdAttribute>();
    this.attributes.set(element, attributes);
    while (position < text.length) {
      space();
      if (position === text.length) break;
      const attribute = name();
      space();
      const type = /^(?:CDATA|IDREFS|IDREF|ID|ENTITIES|ENTITY|NMTOKENS|NMTOKEN)(?=[\t\n\r ])|^(?:NOTATION[\t\n\r ]+)?\([^()]*\)/.exec(text.slice(position));
      if (!type) throw new Error('Invalid DTD attribute type.');
      const groupStart = type[0].indexOf('(');
      if (groupStart >= 0) {
        const notation = type[0].startsWith('NOTATION');
        for (const entry of type[0].slice(groupStart + 1, -1).split('|')) {
          const token = entry.replace(/^[\t\n\r ]+|[\t\n\r ]+$/g, '');
          if (!token || !isXmlNcName((notation ? '' : 'A') + token.replaceAll(':', 'A')))
            throw new Error('Invalid DTD attribute enumeration.');
        }
      }
      position += type[0].length;
      space();
      let defaultValue: string | null = null;
      const absent = /^#(?:REQUIRED|IMPLIED)(?=$|[\t\n\r ])/.exec(text.slice(position));
      if (absent) position += absent[0].length;
      else {
        if (text.startsWith('#FIXED', position)) { position += 6; space(); }
        const quote = text[position];
        if (quote !== '"' && quote !== "'") throw new Error('Invalid DTD attribute default.');
        const end = text.indexOf(quote, position + 1);
        if (end < 0) throw new Error('Unterminated DTD attribute default.');
        defaultValue = this.readAttributeValue(this.expand(text.slice(position + 1, end), quote, new Set()));
        position = end + 1;
      }
      const tokenized = type[0] !== 'CDATA';
      if (defaultValue !== null && tokenized) defaultValue = XmlDtdProcessor.normalizeTokens(defaultValue);
      if (!attributes.has(attribute)) attributes.set(attribute, { tokenized, defaultValue });
    }
  }
  private static normalizeTokens(value: string): string {
    return value.replace(/^ +| +$/g, '').replace(/ +/g, ' ');
  }
  private readAttributeValue(raw: string): string {
    let value = '';
    const parser = new SaxesParser({ xmlns: false });
    parser.on('attribute', attribute => { value = attribute.value; });
    // The caller has already expanded general entities. Escape physical quote
    // characters without disturbing numeric references or whitespace handling.
    parser.write(`<Value attribute="${raw.replaceAll('"', '&quot;')}"/>`).close();
    return value;
  }
  private static quoteAttribute(value: string): string {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
      .replaceAll('\r', '&#13;').replaceAll('\n', '&#10;').replaceAll('\t', '&#9;');
  }
  private applyAttributes(xml: string): string {
    if (!this.attributes.size) return xml;
    let output = '';
    for (let i = 0; i < xml.length;) {
      let end: number | null = null;
      if (xml.startsWith('<!--', i)) end = XmlDtdProcessor.endDelimited(xml, i + 4, '-->');
      else if (xml.startsWith('<![CDATA[', i)) end = XmlDtdProcessor.endDelimited(xml, i + 9, ']]>');
      else if (xml.startsWith('<?', i)) end = XmlDtdProcessor.endDelimited(xml, i + 2, '?>');
      else if (xml.startsWith('<!DOCTYPE', i)) end = XmlDtdProcessor.endDoctype(xml, i + 9);
      if (end !== null) { output += xml.slice(i, end); i = end; continue; }
      const opening = xml[i] === '<' ? /^<([^\t\n\r /<>]+)/.exec(xml.slice(i)) : null;
      if (!opening || !this.attributes.has(opening[1])) { output += xml[i++]; continue; }
      const declarations = this.attributes.get(opening[1])!;
      let position = i + opening[0].length;
      output += opening[0];
      const present = new Set<string>();
      while (!/^[\t\n\r ]*\/?>/.test(xml.slice(position))) {
        const attribute = /^[\t\n\r ]+([^\t\n\r =<>]+)[\t\n\r ]*=[\t\n\r ]*(['"])([\s\S]*?)\2/.exec(xml.slice(position));
        if (!attribute) throw new Error('Malformed XML attribute.');
        const [, name, , raw] = attribute;
        present.add(name);
        if (declarations.get(name)?.tokenized) {
          const value = XmlDtdProcessor.normalizeTokens(this.readAttributeValue(raw));
          output += ` ${name}="${XmlDtdProcessor.quoteAttribute(value)}"`;
        } else output += attribute[0];
        position += attribute[0].length;
      }
      for (const [name, declaration] of declarations) {
        if (!present.has(name) && declaration.defaultValue !== null)
          output += ` ${name}="${XmlDtdProcessor.quoteAttribute(declaration.defaultValue)}"`;
      }
      i = position;
    }
    return output;
  }
  private countExpansion(replacement: string): void {
    this.expandedCharacters += replacement.length;
    if (this.expandedCharacters > 10000000) throw new Error('XML entity character limit exceeded.');
  }
  private decodeCharacterReferences(value: string): string {
    return value.replace(/&#(x[0-9a-fA-F]+|[0-9]+);/g, (_, digits: string) => {
      const code = digits[0] === 'x' ? Number.parseInt(digits.slice(1), 16) : Number(digits);
      if (!(code === 9 || code === 10 || code === 13 || (code >= 32 && code <= 0xd7ff)
        || (code >= 0xe000 && code <= 0xfffd) || (code >= 0x10000 && code <= 0x10ffff))) throw new Error('Invalid XML character reference.');
      return String.fromCodePoint(code);
    });
  }
  private expand(text: string, attributeQuote: string | null, active: Set<string>, entityReplacement = false): string {
    const frame = (text: string, attributeQuote: string | null, entityName: string | null, entityReplacement: boolean): EntityExpansionFrame =>
      ({ text, attributeQuote, entityName, entityReplacement, position: 0, output: '', quote: attributeQuote, inTag: attributeQuote !== null });
    const frames = [frame(text, attributeQuote, null, entityReplacement)];
    while (frames.length) {
      const current = frames[frames.length - 1];
      if (current.position === current.text.length) {
        frames.pop();
        if (!frames.length) return current.output;
        if (!current.attributeQuote) this.requireBalancedFragment(current.output);
        active.delete(current.entityName!);
        frames[frames.length - 1].output += current.output;
        continue;
      }
      const { text, quote } = current;
      const i = current.position;
      let end: number | null = null;
      if (!quote && text.startsWith('<!--', i)) end = XmlDtdProcessor.endDelimited(text, i + 4, '-->');
      else if (!quote && text.startsWith('<![CDATA[', i)) end = XmlDtdProcessor.endDelimited(text, i + 9, ']]>');
      else if (!quote && text.startsWith('<?', i)) end = XmlDtdProcessor.endDelimited(text, i + 2, '?>');
      else if (!quote && text.startsWith('<!DOCTYPE', i)) end = XmlDtdProcessor.endDoctype(text, i + 9);
      if (end !== null) { current.output += text.slice(i, end); current.position = end; continue; }
      const c = text[i];
      if (!/[<>&'"\r]/.test(c)) {
        const next = text.slice(i).search(/[<>&'"\r]/);
        const finish = next < 0 ? text.length : i + next;
        current.output += text.slice(i, finish);
        current.position = finish;
        continue;
      }
      if (c === '&') {
        const finish = text.indexOf(';', i + 1);
        if (finish < 0) throw new Error('Unterminated XML entity reference.');
        const name = text.slice(i + 1, finish);
        if (this.unparsedEntities.has(name)) throw new Error('Reference to an unparsed XML entity.');
        if (this.entities.has(name) && !['amp', 'lt', 'gt', 'quot', 'apos'].includes(name)) {
          if (active.has(name)) throw new Error('Recursive XML entity.');
          const value = this.entities.get(name)!;
          if (value === null && quote) throw new Error('External XML entity in an attribute.');
          active.add(name);
          this.countExpansion(value ?? '');
          current.position = finish + 1;
          frames.push(frame(value ?? '', quote, name, true));
        } else {
          current.output += text.slice(i, finish + 1);
          current.position = finish + 1;
        }
        continue;
      }
      if (current.attributeQuote) {
        if (c === '<') throw new Error('XML markup in an attribute entity.');
        current.output += c === current.attributeQuote ? (c === "'" ? '&apos;' : '&quot;') : c;
      } else {
        if (quote) { if (c === quote) current.quote = null; }
        else if (current.inTag && (c === '"' || c === "'")) current.quote = c;
        else if (c === '<') current.inTag = true;
        else if (c === '>') current.inTag = false;
        // A CR introduced by a DTD character reference is not a physical line
        // ending. Preserve it while leaving literal attribute whitespace alone.
        current.output += c === '\r' && !current.quote && current.entityReplacement ? '&#13;' : c;
      }
      current.position++;
    }
    return '';
  }
  private requireBalancedFragment(text: string): void {
    const names: string[] = [];
    for (let i = 0; i < text.length;) {
      if (text.startsWith('<!--', i)) { i = XmlDtdProcessor.endDelimited(text, i + 4, '-->'); continue; }
      if (text.startsWith('<![CDATA[', i)) { i = XmlDtdProcessor.endDelimited(text, i + 9, ']]>'); continue; }
      if (text.startsWith('<?', i)) { i = XmlDtdProcessor.endDelimited(text, i + 2, '?>'); continue; }
      if (text[i] !== '<') { const next = text.indexOf('<', i); if (next < 0) break; i = next; continue; }
      let end = i + 1, quote: string | null = null;
      for (; end < text.length; end++) {
        const c = text[end];
        if (quote) { if (c === quote) quote = null; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === '>') break;
      }
      if (end === text.length) throw new Error('Incomplete markup in an XML entity.');
      const tag = text.slice(i + 1, end), name = /^\/?([^\t\n\r />]+)/.exec(tag)?.[1];
      if (!name) throw new Error('Invalid markup in an XML entity.');
      if (tag[0] === '/') { if (names.pop() !== name) throw new Error('XML element crosses an entity boundary.'); }
      else if (!tag.endsWith('/')) names.push(name);
      i = end + 1;
    }
    if (names.length) throw new Error('XML element crosses an entity boundary.');
  }
}
