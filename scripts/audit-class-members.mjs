// Review aid, not a proof of behavioral parity or a release gate.
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
function walk(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith('.ts') ? [join(dir, entry.name)] : []); }
const classes = new Map();
for (const file of walk(join(root, 'src'))) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = node => {
    if (ts.isClassDeclaration(node) && node.name) {
      const members = new Set();
      for (const member of node.members) {
        if (member.name) members.add(member.name.getText(source));
        if (ts.isConstructorDeclaration(member)) for (const parameter of member.parameters) if (parameter.modifiers) members.add(parameter.name.getText(source));
      }
      const base = node.heritageClauses?.find(clause => clause.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]?.expression.getText(source);
      classes.set(node.name.text, { members, base, file: relative(root, file) });
    }
    ts.forEachChild(node, visit);
  }; visit(source);
}
const oracle = JSON.parse(readFileSync(join(root, 'test/parity-vectors.json'), 'utf8')).find(vector => vector.kind === 'driverClassContracts');
if (!oracle) throw Error('Run the current C# oracle first');
const camel = name => {
  const joined = name.replace(/_+(\w)/g, (_, character) => character.toUpperCase());
  return joined.replace(/^[A-Z]+(?=[A-Z][a-z]|\d|$)/, acronym => acronym.toLowerCase()).replace(/^./, letter => letter.toLowerCase());
};
function hasMember(name, member, visited = new Set()) {
  if (visited.has(name)) return false; visited.add(name);
  const type = classes.get(name);
  return type?.members.has(member) || type?.base && hasMember(type.base, member, visited);
}
for (const type of oracle.classes) {
  const name = type.name.replaceAll('_', '');
  if (!classes.has(name)) continue; // Constants, interfaces and backend adaptations need a separate review.
  const missing = [...new Set([...type.methods, ...type.properties, ...type.fields])]
    .filter(member => !hasMember(name, camel(member)));
  if (missing.length) console.log(`${name} (${classes.get(name).file}): ${missing.join(', ')}`);
}
