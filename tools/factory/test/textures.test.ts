import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { completeOrder, orderTexture, pendingOrders, readOrder, renderTextureBrief, type OrderInput } from '../src/textures';
import type { CatalogCell } from '../src/queue';

const tmp = mkdtempSync(join(tmpdir(), 'factory-tex-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const real = join(import.meta.dirname, '..');

let repo: string;
let n = 0;
const put = (rel: string, text: string) => {
  mkdirSync(dirname(join(repo, rel)), { recursive: true });
  writeFileSync(join(repo, rel), text);
};
beforeEach(() => {
  repo = join(tmp, `r${n++}`);
  put('tools/factory/generators.json', JSON.stringify({ picked: ['genA'], source: 'test' }));
  put('tools/factory/templates/texture-brief.md', readFileSync(join(real, 'templates/texture-brief.md'), 'utf8'));
});

const base = (name: string, over: Partial<OrderInput> = {}): OrderInput => ({
  name, kind: 'flipbook', for: [{ id: 'fire/blaze', style: 'realistic' }], prompt: 'fire loop', size: [1024, 1024], grid: [8, 8], loop: true, generator: null, ...over,
});
const cell = (id: string, style: string, rank: number): CatalogCell => ({ key: `${id}:x:${style}:basic`, id, element: 'x', style, intensity: 'basic', rank });

describe('texture orders', () => {
  it('order with a generator not in generators.json -> error listing the picked ones', () => {
    expect(() => orderTexture(base('a', { generator: 'nope' }), { repo })).toThrow(/genA/);
    expect(() => orderTexture(base('a', { generator: 'genA' }), { repo })).not.toThrow();
  });

  it('done without provenance -> error', () => {
    orderTexture(base('b'), { repo });
    put('textures/b.png', 'x');
    expect(() => completeOrder('b', 'textures/b.png', repo)).toThrow(/provenance/);
    expect(readOrder('b', repo).state).toBe('open');
    put('textures/b.png.provenance.json', '{}');
    expect(completeOrder('b', 'textures/b.png', repo)).toMatchObject({ state: 'done', file: 'textures/b.png' });
  });

  it('pending lists open orders by the rank of their best job', () => {
    orderTexture(base('late', { for: [{ id: 'a/x', style: 'toon' }] }), { repo });
    orderTexture(base('early', { for: [{ id: 'b/y', style: 'toon' }, { id: 'a/x', style: 'toon' }] }), { repo });
    orderTexture(base('mid', { for: [{ id: 'c/z', style: 'toon' }] }), { repo });
    orderTexture(base('finished', { for: [{ id: 'c/z', style: 'toon' }] }), { repo });
    put('textures/finished.png', 'x');
    put('textures/finished.png.provenance.json', '{}');
    completeOrder('finished', 'textures/finished.png', repo);
    const cells = [cell('b/y', 'toon', 1), cell('c/z', 'toon', 2), cell('a/x', 'toon', 3)];
    expect(pendingOrders({ repo, cells }).map((o) => o.name)).toEqual(['early', 'mid', 'late']);
  });

  it('brief names the tool, output path and provenance rule', () => {
    orderTexture(base('c'), { repo });
    const b = renderTextureBrief(readOrder('c', repo), repo);
    expect(b).toContain('tools/textures/blender/flipbook.py');
    expect(b).toContain('textures/c.png');
    expect(b).toContain('provenance');
    expect(b).not.toContain('{{');
  });

  it('refuses an absolute path in a record', () => {
    expect(() => orderTexture(base('d', { prompt: 'C:/x' }), { repo })).toThrow();
  });
});
