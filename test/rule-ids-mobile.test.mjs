import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const families = 'LAY|NET|DEV|STATE|NAV|CMP|CFG|LOG|COPY|NAT|TEST|TS|TYPE|GUARD|CON';
const citation = new RegExp(`\\b(${families})-(\\d+)\\b(?:\`?\\s*(?:…|\\.\\.\\.|to)\\s*\`?(?:\\1)-(\\d+)\\b)?`, 'g');
const definition = new RegExp(`^\\|\\s*\`?(${families})-(\\d+)\`?\\s*\\|`, 'gm');

function markdownFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'evals' ? [] : markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

function definedIds(files) {
  return new Set(
    files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(definition)].map((m) => `${m[1]}-${m[2]}`)),
  );
}

function citedIds(text) {
  return [...text.matchAll(citation)].flatMap((m) => {
    const from = Number(m[2]);
    const to = m[3] === undefined ? from : Number(m[3]);
    return Array.from({ length: to - from + 1 }, (_, i) => `${m[1]}-${from + i}`);
  });
}

const mobileSkills = ['tether-rn', 'tether-mobile'].flatMap((plugin) => markdownFiles(join(root, 'plugins', plugin, 'skills')));
const mobileDocs = ['tether-rn', 'tether-mobile'].flatMap((plugin) => [
  ...markdownFiles(join(root, 'plugins', plugin, 'agents')),
  ...markdownFiles(join(root, 'plugins', plugin, 'skills')),
]);

test('every rule id a tether-rn or tether-mobile agent or skill cites is defined in their skills', () => {
  const defined = definedIds(mobileSkills);
  const unknown = mobileDocs.flatMap((file) =>
    [...new Set(citedIds(readFileSync(file, 'utf8')))]
      .filter((id) => !defined.has(id))
      .map((id) => `${file.slice(root.length + 1)}: ${id}`),
  );
  assert.deepEqual(unknown, []);
});

test('a deprecated tether-rn rule is cited only where it is defined', () => {
  const conventions = join(root, 'plugins', 'tether-rn', 'skills', 'react-native-conventions', 'SKILL.md');
  const deprecated = [...readFileSync(conventions, 'utf8').matchAll(/^\|\s*`?([A-Z]+-\d+)`?\s*\|\s*Deprecated/gm)].map((m) => m[1]);
  const citing = mobileDocs
    .filter((file) => file !== conventions)
    .flatMap((file) => citedIds(readFileSync(file, 'utf8')).filter((id) => deprecated.includes(id)).map((id) => `${file.slice(root.length + 1)}: ${id}`));
  assert.deepEqual(citing, []);
});
