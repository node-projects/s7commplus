/** String-input XML declaration semantics used by XDocument.Parse. */
export class XmlDeclarationProcessor {
  static process(xml: string): string {
    if (xml[0] === '\uFEFF') throw new Error('Unexpected XML string byte-order mark.');
    const start = 0;
    if (!/^<\?xml(?=[\t\n\r ])/.test(xml.slice(start))) return xml;
    let position = start + 5, stage = 0;
    const attributes: string[] = [];
    const space = () => {
      const initial = position;
      while (/[\t\n\r ]/.test(xml[position] ?? '') && position < xml.length) position++;
      return position > initial;
    };
    while (position < xml.length) {
      const separated = space();
      if (xml.startsWith('?>', position)) {
        if (!stage) throw new Error('Missing XML version.');
        return xml.slice(0, start) + `<?xml ${attributes.join(' ')}?>` + xml.slice(position + 2);
      }
      if (!separated) throw new Error('Missing XML declaration whitespace.');
      const name = /^[a-zA-Z]+/.exec(xml.slice(position))?.[0];
      if (!name) throw new Error('Invalid XML declaration name.');
      position += name.length;
      space();
      if (xml[position++] !== '=') throw new Error('Missing XML declaration equals.');
      space();
      const quote = xml[position++];
      if (quote !== "'" && quote !== '"') throw new Error('Missing XML declaration quote.');
      const end = xml.indexOf(quote, position);
      if (end < 0) throw new Error('Unterminated XML declaration value.');
      const value = xml.slice(position, end);
      this.validateLiteral(value);
      position = end + 1;
      if (name === 'version' && stage === 0) {
        // The CLR accepts valid literals beginning with 1.0, including suffixes.
        if (!value.startsWith('1.0')) throw new Error('Unsupported XML version.');
        attributes.push("version='1.0'"); stage = 1;
      } else if (name === 'encoding' && stage === 1) {
        // TextReader/string input is already decoded; CheckEncoding ignores
        // the label while the declaration grammar remains checked.
        attributes.push("encoding='utf-8'"); stage = 2;
      } else if (name === 'standalone' && (stage === 1 || stage === 2)) {
        if (value !== 'yes' && value !== 'no') throw new Error('Invalid XML standalone value.');
        attributes.push(`standalone='${value}'`); stage = 3;
      } else throw new Error('Invalid XML declaration field order.');
    }
    throw new Error('Unterminated XML declaration.');
  }
  private static validateLiteral(value: string): void {
    for (const character of value) {
      const code = character.codePointAt(0)!;
      if (character === '<' || character === '>' || character === '&' || character === "'" || character === '"' || !(code >= 32 && code <= 0xd7ff
        || code >= 0xe000 && code <= 0xfffd || code >= 0x10000 && code <= 0x10ffff))
        throw new Error('Invalid XML declaration character.');
    }
  }
}
