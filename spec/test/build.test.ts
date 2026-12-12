import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { buildEffects, checkEffects, validateFxir } from '../src/index';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const temps: string[] = [];
const tempDir = (name: string) => {
  const d = mkdtempSync(join(tmpdir(), name));
  temps.push(d);
  return d;
};
afterEach(() => {
  while (temps.length) rmSync(temps.pop()!, { recursive: true, force: true });
});

const minimal = (role: string) => `export default {
  fxir: '1.0', id: 'projectile/x', style: 'toon',
  taxonomy: { role: '${role}', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1, seed: 1, phases: [{ name: 'travel', start: 0, end: 1 }], motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: { fire: { gradients: { core: [{ t: 0, color: '#ff8800', a: 1 }] } } },
  emitters: [{
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 10, lifetime: 0.3, speed: 0, size: 0.2,
    rate: 10, bursts: [], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }],
};
`;

// Timeout is a guess: measured 3-5 s per heavy test on an idle machine (orb build ~3 s, two-run stability ~5 s),
// the default 5 s flaked under load from parallel agents. 60 s leaves ~12x headroom.
describe('effect build', { timeout: 300_000 }, () => {
  it('builds the orb effect and output validates', () => {
    const out = tempDir('fxout-');
    const r = buildEffects(join(repo, 'effects'), out);
    expect(r.errors).toEqual([]);
    expect(r.written.map((f) => f.replace(/\\/g, '/'))).toContainEqual(expect.stringMatching(/projectile\/orb\/toon\.fx\.json$/));
    const json = JSON.parse(readFileSync(join(out, 'projectile', 'orb', 'toon.fx.json'), 'utf8'));
    const v = validateFxir(json);
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(Object.keys(v.fx.elements).sort()).toEqual(['fire', 'ice']);
      expect(v.fx.emitters.map((e) => e.id)).toEqual([
        'charge_glow', 'mantle', 'core', 'streak', 'trail', 'impact_flash', 'impact_sparks', 'linger_smoke',
      ]);
    }
  });

  // Builds every effect twice; 60 s timed out with 8 agents rendering.
  it('build is byte-stable across two runs', { timeout: 600_000 }, () => {
    const a = tempDir('fxa-');
    const b = tempDir('fxb-');
    buildEffects(join(repo, 'effects'), a);
    buildEffects(join(repo, 'effects'), b);
    const rel = join('projectile', 'orb', 'toon.fx.json');
    const bytesA = readFileSync(join(a, rel));
    expect(bytesA.equals(readFileSync(join(b, rel)))).toBe(true);
    const text = bytesA.toString('utf8');
    expect(text.endsWith('}\n')).toBe(true);
    expect(text).toContain('\n  "defaultElement"');
    // keys sorted at the top level
    const keys = Object.keys(JSON.parse(text));
    expect(keys).toEqual([...keys].sort());
  });

  it('the checked-in orb json is current', () => {
    expect(checkEffects(join(repo, 'effects'))).toEqual([]);
  });

  it('keeps neighbouring exports and names the failed import in a mixed batch', () => {
    const root = tempDir('fxmixed-');
    writeFileSync(join(root, 'a.fx.ts'), minimal('projectile'));
    writeFileSync(join(root, 'b.fx.ts'), 'throw Error("broken fixture");');
    writeFileSync(join(root, 'c.fx.ts'), minimal('projectile'));
    const result = buildEffects(root);
    expect(result.written).toEqual([join(root, 'a.fx.json'), join(root, 'c.fx.json')]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('b.fx.ts');
    expect(result.errors[0]).toContain('broken fixture');
  });

  it('reports taxonomy errors with file path', () => {
    const root = tempDir('fxbad-');
    writeFileSync(join(root, 'bad.fx.ts'), minimal('projectle'));
    const r = buildEffects(root, join(root, 'out'));
    expect(r.written).toEqual([]);
    expect(r.errors.length).toBeGreaterThan(0);
    expect(r.errors.every((e) => e.startsWith('bad.fx.ts: '))).toBe(true);
    expect(r.errors.some((e) => e.includes('taxonomy.role') && e.includes('"projectle"'))).toBe(true);
  });

  it('a failed build removes the stale .fx.json and fx:check fails loudly', () => {
    const root = tempDir('fxstale-');
    writeFileSync(join(root, 'x.fx.ts'), minimal('projectile'));
    expect(buildEffects(root).errors).toEqual([]);
    const json = join(root, 'x.fx.json');
    expect(existsSync(json)).toBe(true);
    writeFileSync(join(root, 'x.fx.ts'), minimal('projectle'));
    const r = buildEffects(root);
    expect(r.errors.length).toBeGreaterThan(0);
    expect(r.errors.some((e) => e.includes('stale') && e.includes('x.fx.json') && e.includes('removed'))).toBe(true);
    expect(existsSync(json)).toBe(false);
    expect(checkEffects(root).length).toBeGreaterThan(0);
  });

  it('a failed build into another outDir leaves the source tree alone', () => {
    const root = tempDir('fxstale2-');
    writeFileSync(join(root, 'x.fx.ts'), minimal('projectile'));
    buildEffects(root);
    writeFileSync(join(root, 'x.fx.ts'), minimal('projectle'));
    buildEffects(root, join(root, 'out'));
    expect(existsSync(join(root, 'x.fx.json'))).toBe(true);
  });

  it('works in a path with spaces and Cyrillic', () => {
    const root = join(tempDir('fxcyr-'), 'тест dir');
    mkdirSync(join(root, 'projectile', 'x'), { recursive: true });
    writeFileSync(join(root, 'projectile', 'x', 'toon.fx.ts'), minimal('projectile'));
    const r = buildEffects(root);
    expect(r.errors).toEqual([]);
    expect(r.written).toHaveLength(1);
    expect(JSON.parse(readFileSync(join(root, 'projectile', 'x', 'toon.fx.json'), 'utf8')).id).toBe('projectile/x');
  });
});
