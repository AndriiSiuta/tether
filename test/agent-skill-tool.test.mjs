// An agent told to load a skill on demand needs the Skill tool. Preloaded
// skills (frontmatter `skills:`) do not; an agent with no `tools:` allowlist
// inherits every tool, so only an explicit allowlist can drop it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../plugins/', import.meta.url).pathname;
const onDemand = /\bload(?:s|ing)?\b[^.\n]{0,80}`tether-[a-z]+:[a-z0-9-]+`|with the Skill tool/i;

for (const plugin of readdirSync(root)) {
  const dir = join(root, plugin, 'agents');
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(join(dir, file), 'utf8');
    const [, front = '', body = ''] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
    const tools = front.match(/^tools:\s*(.+)$/m)?.[1];
    if (!tools || !onDemand.test(body)) continue;
    test(`${plugin}/${file} can load the skills it is told to load`, () => {
      const list = tools.split(',').map((t) => t.trim());
      assert.ok(list.includes('Skill'), `body loads skills on demand but tools: is "${tools}"`);
    });
  }
}
