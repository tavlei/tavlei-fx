import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listEffects, parseFxPath, safeResolve, servable, sourceRoot, worktreesBase } from '../src/listing';

let root: string;
const put = (base: string, rel: string, body: string): void => {
  mkdirSync(join(base, rel, '..'), { recursive: true });
  writeFileSync(join(base, rel), body);
};

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'gallery-'));
  put(root, 'effects/pickup/coin/toon.fx.json', '{"a":1}');
  put(root, 'effects/shield/dome/toon.fx.json', '{"a":1}');
  const wt = join(root, '.claude/worktrees');
  put(wt, 'br-new/effects/status/frost/toon.fx.json', '{"n":1}'); // new on this branch
  put(wt, 'br-new/effects/pickup/coin/toon.fx.json', '{"a":1}'); // identical to main: not pending
  put(wt, 'br-changed/effects/shield/dome/toon.fx.json', '{"a":2}'); // differs from main: pending
  put(wt, 'br-new/effects/bad/layout.fx.json', '{}'); // wrong layout: ignored
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('listEffects', () => {
  it('lists main effects first, then worktree effects that are not on main', () => {
    const l = listEffects(root).map((e) => `${e.source}:${e.key}`);
    expect(l).toEqual([
      'main:pickup/coin/toon',
      'main:shield/dome/toon',
      'br-changed:shield/dome/toon',
      'br-new:status/frost/toon',
    ]);
  });
  it('marks pending entries', () => {
    const l = listEffects(root);
    expect(l.filter((e) => e.pending).map((e) => e.source)).toEqual(['br-changed', 'br-new']);
    expect(l.filter((e) => !e.pending)).toHaveLength(2);
  });
  it('parses the path layout', () => {
    expect(parseFxPath('effects/a/b/toon.fx.json')).toEqual({ id: 'a/b', style: 'toon', key: 'a/b/toon' });
    expect(parseFxPath('effects/a/toon.fx.json')).toBeNull();
    expect(parseFxPath('other/a/b/toon.fx.json')).toBeNull();
  });
  it('resolves only known worktree names', () => {
    expect(sourceRoot(root, 'main')).toBe(root);
    expect(sourceRoot(root, 'br-new')).toBe(join(root, '.claude/worktrees/br-new'));
    expect(sourceRoot(root, 'nope')).toBeNull();
    expect(sourceRoot(root, '..')).toBeNull();
    expect(sourceRoot(root, '../x')).toBeNull();
  });
});

describe('running inside a worktree', () => {
  it('scans the sibling worktrees of the owning repo, not itself', () => {
    const me = join(root, '.claude/worktrees/br-new');
    expect(worktreesBase(me)).toEqual({ base: root, self: 'br-new' });
    expect(worktreesBase(root)).toEqual({ base: root, self: null });
    const l = listEffects(me).map((e) => `${e.source}:${e.key}`);
    expect(l).toContain('main:status/frost/toon'); // this checkout is "main" for itself
    expect(l).toContain('br-changed:shield/dome/toon');
    expect(l.some((x) => x.startsWith('br-new:'))).toBe(false);
  });
});

describe('path safety', () => {
  const fx = /\.fx\.json$/;
  it('accepts a normal file', () => {
    expect(safeResolve(root, 'effects/pickup/coin/toon.fx.json', fx)).toBe(join(root, 'effects/pickup/coin/toon.fx.json'));
  });
  it.each([
    '../secret.fx.json',
    'effects/../../secret.fx.json',
    'effects//x.fx.json',
    '/etc/passwd.fx.json',
    'C:/x/y.fx.json',
    'effects\\a\\b.fx.json',
    'effects/a/b.txt',
    'effects/a/b.fx.json\0.png',
    '',
  ])('rejects %j', (rel) => {
    expect(safeResolve(root, rel, fx)).toBeNull();
  });
  it('serves only effect files and published assets', () => {
    expect(servable(root, 'effects/pickup/coin/toon.fx.json')).not.toBeNull();
    expect(servable(root, 'runtimes/web/assets/tex/a.png')).not.toBeNull();
    expect(servable(root, 'runtimes/web/assets/Effects/a/b.mesh.json')).not.toBeNull();
    expect(servable(root, 'package.json')).toBeNull();
    expect(servable(root, 'runtimes/web/assets/../../../x.png')).toBeNull();
    expect(servable(root, 'runtimes/web/src/index.ts')).toBeNull();
    expect(servable(root, 'effects/pickup/coin/toon.fx.ts')).toBeNull();
  });
});
