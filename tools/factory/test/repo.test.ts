import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { fxHash, parityPath, repoRoot, reviewPath, variantPath } from '../src/repo';

const dir = mkdtempSync(join(tmpdir(), 'factory-repo-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const key = { id: 'beam/charge', style: 'toon' };

describe('fxHash', () => {
  it('changes when one byte of the .fx.json changes, and is stable otherwise', () => {
    const p = join(dir, 'a.fx.json');
    writeFileSync(p, '{"v":"1.0","a":1}');
    const h1 = fxHash(p);
    expect(fxHash(p)).toBe(h1);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    writeFileSync(p, '{"v":"1.0","a":2}');
    expect(fxHash(p)).not.toBe(h1);
  });
});

describe('paths', () => {
  it('are repo-relative with the documented layout', () => {
    expect(variantPath(key)).toBe('effects/beam/charge/toon.fx.json');
    expect(reviewPath(key, 2)).toBe('factory/reviews/beam/charge/toon/round-2.json');
    expect(parityPath(key)).toBe('factory/parity/beam/charge/toon.json');
  });
  it('repoRoot holds the workspaces package.json', () => {
    expect(existsSync(join(repoRoot(), 'package.json'))).toBe(true);
    expect(existsSync(join(repoRoot(), 'tools/factory/package.json'))).toBe(true);
  });
});
