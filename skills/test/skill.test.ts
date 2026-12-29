// Checks the product skills in skills/*: frontmatter, every quoted `npx tavlei-fx <command>` against the real CLI,
// every quoted effect id and element against catalog.json.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as yamlLoad } from 'js-yaml';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
const skillDir = join(root, 'skills', 'tavlei-fx');
const cliBin = join(root, 'tools', 'cli', 'bin', 'tavlei-fx.mjs');

/** Not effect ids, though they look like `word/word` (import paths). */
const NOT_IDS = new Set(['three/webgpu', 'three/tsl']);

function mdFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return mdFiles(p);
    return n.endsWith('.md') ? [p] : [];
  });
}

/** Commands the real CLI accepts, read from its usage text (no args → usage on stderr, exit 2). */
function cliCommands(): Set<string> {
  const r = spawnSync(process.execPath, [cliBin], { encoding: 'utf8' });
  expect(r.status).toBe(2);
  return new Set([...r.stderr.matchAll(/^\s*(?:usage:\s*)?tavlei-fx (\w+)/gm)].map((m) => m[1]!));
}

/** `npx [-y] tavlei-fx <command>` occurrences. */
export function quotedCommands(text: string): string[] {
  return [...text.matchAll(/\bnpx\s+(?:-y\s+)?tavlei-fx\s+([a-z][\w-]*)/g)].map((m) => m[1]!);
}

/** Effect refs quoted as a whole string or code span: `role/variant` or `role/variant:element`. */
export function quotedIds(text: string): { id: string; element?: string }[] {
  const out: { id: string; element?: string }[] = [];
  for (const m of text.matchAll(/["'`]([a-z_]+\/[a-z_]+)(?::([a-z_]+))?["'`]/g)) {
    if (NOT_IDS.has(m[1]!)) continue;
    out.push({ id: m[1]!, element: m[2] });
  }
  return out;
}

/** `element: "x"` arguments in C# and TS snippets. */
export function quotedElements(text: string): string[] {
  return [...text.matchAll(/\belement:\s*["']([a-z_]+)["']/g)].map((m) => m[1]!);
}

const catalog = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8')) as {
  cells: { id: string; element: string }[];
};
const ids = new Set(catalog.cells.map((c) => c.id));
const elements = new Set(catalog.cells.map((c) => c.element));
const files = mdFiles(skillDir);
const all = files.map((f) => ({ f, text: readFileSync(f, 'utf8') }));

describe('skill tavlei-fx', () => {
  it('has valid frontmatter: name, description <= 1024 chars starting with "Use when"', () => {
    const text = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
    expect(m, 'SKILL.md must start with a --- frontmatter block').not.toBeNull();
    const fm = yamlLoad(m![1]!) as Record<string, unknown>;
    expect(fm.name).toBe('tavlei-fx');
    expect(['1', 'true']).not.toContain(String((fm.metadata as { internal?: unknown } | undefined)?.internal));
    expect(typeof fm.description).toBe('string');
    const d = fm.description as string;
    expect(d.length).toBeGreaterThan(0);
    expect(d.length).toBeLessThanOrEqual(1024);
    expect(d.startsWith('Use when')).toBe(true);
  });

  it('keeps the internal team skill out of public installs', () => {
    const paths = ['.agents', '.claude'].map((dir) =>
      readFileSync(join(root, dir, 'skills', 'project-memory', 'SKILL.md'), 'utf8')
    );
    expect(paths[0]).toEqual(paths[1]);
    const meta = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(paths[0]!);
    const internal = yamlLoad(meta![1]!) as { name: string; metadata: { internal: unknown } };
    expect(String(internal.metadata.internal)).toBe('true');
    const config = JSON.parse(readFileSync(join(root, 'skills.sh.json'), 'utf8'));
    expect(config.hidden).toContain(internal.name);
    expect(config.hidden).not.toContain('tavlei-fx');
  });

  it('every relative link points to an existing file', () => {
    for (const { f, text } of all) {
      for (const l of text.matchAll(/\]\(((?!https?:)[^)#]+)\)/g)) {
        expect(() => statSync(join(f, '..', l[1]!)), `${f}: ${l[1]}`).not.toThrow();
      }
    }
  });

  it('quotes only real CLI commands', () => {
    const real = cliCommands();
    expect([...real].sort()).toEqual(['find', 'list', 'mcp', 'module', 'show']);
    let n = 0;
    for (const { f, text } of all) {
      for (const c of quotedCommands(text)) {
        n++;
        expect(real.has(c), `${f}: npx tavlei-fx ${c} is not a CLI command`).toBe(true);
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  it('quotes only effect ids and elements from catalog.json', () => {
    let n = 0;
    for (const { f, text } of all) {
      for (const r of quotedIds(text)) {
        n++;
        expect(ids.has(r.id), `${f}: unknown effect id "${r.id}"`).toBe(true);
        if (r.element) expect(elements.has(r.element), `${f}: unknown element "${r.element}"`).toBe(true);
      }
      for (const e of quotedElements(text)) expect(elements.has(e), `${f}: unknown element "${e}"`).toBe(true);
    }
    expect(n).toBeGreaterThan(0);
  });

  it('the checks catch bad input (negative control)', () => {
    // Renderer imports are actual Three package entries that resemble effect IDs.
    for (const path of NOT_IDS) {
      expect(statSync(fileURLToPath(import.meta.resolve(path))).isFile()).toBe(true);
      expect(quotedIds('`' + path + '`')).toEqual([]);
    }
    const bad = 'Run `npx tavlei-fx search "x"`, then Fx.Play("projectil/orb:fyre", element: "fyre").';
    expect(quotedCommands(bad).filter((c) => !cliCommands().has(c))).toEqual(['search']);
    const r = quotedIds(bad);
    expect(r).toEqual([{ id: 'projectil/orb', element: 'fyre' }]);
    expect(ids.has(r[0]!.id)).toBe(false);
    expect(elements.has(r[0]!.element!)).toBe(false);
    expect(quotedElements(bad).filter((e) => !elements.has(e))).toEqual(['fyre']);
  });
});
