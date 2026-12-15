import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const families = 'NX|FEAT|DI|SIG|CMP|COPY|TEST|TS|DOM|FORM|SEC|PNG|MAT|ZL|SSR|I18N|UPG|E2E|GUARD|TW|JEST|TYPE|CON';
const citation = new RegExp(`\\b(${families})-(\\d+)\\b(?:\`?\\s*(?:…|\\.\\.\\.|to)\\s*\`?(?:\\1)-(\\d+)\\b)?`, 'g');
const definition = new RegExp(`^\\|\\s*\`?(${families})-(\\d+)\`?\\s*\\|`, 'gm');

function markdownFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

export function definedIds(files) {
  return new Set(
    files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(definition)].map((m) => `${m[1]}-${m[2]}`)),
  );
}

export function citedIds(text) {
  return [...text.matchAll(citation)].flatMap((m) => {
    const from = Number(m[2]);
    const to = m[3] === undefined ? from : Number(m[3]);
    return Array.from({ length: to - from + 1 }, (_, i) => `${m[1]}-${from + i}`);
  });
}

const webSkills = ['tether-nx', 'tether-web'].flatMap((plugin) => markdownFiles(join(root, 'plugins', plugin, 'skills')));

test('citedIds expands a range written with an ellipsis', () => {
  assert.deepEqual(citedIds('`TS-2`…`TS-4` and `NX-1`'), ['TS-2', 'TS-3', 'TS-4', 'NX-1']);
});

test('every rule id a tether-web agent cites is defined in a tether-nx or tether-web skill', () => {
  const defined = definedIds(webSkills);
  const agents = markdownFiles(join(root, 'plugins', 'tether-web', 'agents'));
  const unknown = agents.flatMap((file) =>
    [...new Set(citedIds(readFileSync(file, 'utf8')))]
      .filter((id) => !id.startsWith('CON-') || Number(id.slice(4)) <= 14)
      .filter((id) => !defined.has(id))
      .map((id) => `${file.slice(root.length + 1)}: ${id}`),
  );
  assert.deepEqual(unknown, []);
});
