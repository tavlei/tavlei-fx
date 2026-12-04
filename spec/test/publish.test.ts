import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { checkAll, publish } from '../src/index';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const effects = join(repo, 'effects');
const temps: string[] = [];
const temp = (n: string) => {
  const d = mkdtempSync(join(tmpdir(), n));
  temps.push(d);
  return d;
};
afterEach(() => {
  while (temps.length) rmSync(temps.pop()!, { recursive: true, force: true });
});

describe('publish', () => {
  it('is byte-stable across two runs', { timeout: 30_000 }, () => {
    const a = temp('pub-a');
    const b = temp('pub-b');
    const ra = publish(effects, a).written;
    const rb = publish(effects, b).written;
    expect(ra.map((p) => p.slice(a.length))).toEqual(rb.map((p) => p.slice(b.length)));
    for (let i = 0; i < ra.length; i++) expect(readFileSync(ra[i]!).equals(readFileSync(rb[i]!))).toBe(true);
  });
  it('generates ids from authored effects', () => {
    const out = temp('pub-ids');
    publish(effects, out);
    expect(readFileSync(join(out, 'runtimes/web/src/generated/ids.ts'), 'utf8')).toContain("export type EffectId = 'projectile/orb';");
    expect(readFileSync(join(out, 'runtimes/unity/Runtime/Core/Generated/FxIds.g.cs'), 'utf8')).toContain('Orb = "projectile/orb"');
  });
  it('fx:check passes now and fails when a published copy is edited (negative control)', { timeout: 60_000 }, () => {
    expect(checkAll(effects)).toEqual([]);
    const f = join(repo, 'runtimes/web/src/generated/ids.ts');
    const orig = readFileSync(f);
    try {
      appendFileSync(f, '// edited\n');
      expect(checkAll(effects).join('\n')).toMatch(/ids\.ts: stale/);
    } finally {
      writeFileSync(f, orig);
    }
  });
  it('tsc rejects an unknown EffectId', { timeout: 120_000 }, () => {
    const dir = temp('tsc-id');
    const ids = join(repo, 'runtimes/web/src/generated/ids.ts').replace(/\\/g, '/');
    const run = (body: string) => {
      writeFileSync(join(dir, 'f.ts'), `import type { EffectId } from '${ids}';\n${body}\n`);
      const tsc = join(repo, 'node_modules/typescript/bin/tsc');
      return spawnSync(process.execPath, [tsc, '--noEmit', '--strict', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', join(dir, 'f.ts')], { encoding: 'utf8' });
    };
    expect(run("const ok: EffectId = 'projectile/orb'; void ok;").status).toBe(0);
    expect(run("// @ts-expect-error unknown id\nconst bad: EffectId = 'projectil/orb'; void bad;").status).toBe(0);
    expect(run("const bad: EffectId = 'projectil/orb'; void bad;").status).not.toBe(0);
  });
});
