import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(id: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/${id}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const id of ['portal/ground', 'portal/vertical', 'vortex/black_hole']) {
  it(`${id} opens straight into a coloured atlas on both backgrounds`, () => {
    const fx = read(id);
    expect(validateFxir(fx).ok).toBe(true);
    const clips = fx.emitters.filter(e => e.render.material === 'clip');
    expect(clips.map(e => e.phase)).toEqual(['intro', 'loop', 'outro']);
    for (const e of clips) {
      expect(e.render.blend).toBe('alpha');
      expect(e.bursts).toEqual([{ time: 0, count: 1 }]);
      expect(e.render.mode).toBe(id === 'portal/ground' ? 'horizontal' : 'billboard');
    }
    const [opening, active, closing] = clips;
    expect(opening!.sizeOverLifetime!.at(-1)![1]).toBe(1);
    expect(active!.colorOverLifetime.every(k => k.a === 1)).toBe(true);
    expect(closing!.sizeOverLifetime!.at(-1)![1]).toBe(0);
  });

  it(`${id} plays whole turns without a gap or accumulating extra copies`, () => {
    const fx = read(id);
    const phase = fx.phases.find(p => p.name === 'loop')!;
    const period = phase.end - phase.start;
    const loop = fx.emitters.find(e => e.phase === 'loop' && e.textureSheet)!;
    const sheet = loop.textureSheet!;
    const frames = sheet.cols * sheet.rows;
    expect(period * sheet.fps! / frames).toBeCloseTo(2);
    expect(loop.rate).toBe(0);
    expect(loop.loop).toBe(true);
    expect(Number(loop.lifetime)).toBeGreaterThanOrEqual(period);
    expect(Number(loop.lifetime) - period).toBeLessThanOrEqual(1 / 60 + 1e-8);
    const start = fx.emitters.find(e => e.phase === 'intro' && e.textureSheet)!;
    const last = Number(start.textureSheet!.startFrame) + Number(start.lifetime) * start.textureSheet!.fps!;
    expect(Math.abs(last - frames)).toBeLessThan(1);
  });
}

it('black hole masks the accretion disc throughout the loop', () => {
  const { emitters } = read('vortex/black_hole');
  const core = emitters.find(e => e.id === 'core')!;
  // The next opaque disc covers the previous disc's fade. Test maximum age
  // between emissions, including one delayed step at the slowest supported rate.
  const life = Number(core.lifetime);
  const latest = (1 / core.rate + 1 / 30) / life;
  const keys = core.colorOverLifetime;
  expect(keys[0]).toMatchObject({ t: 0, a: 1 });
  const covering = keys.findIndex(k => k.t >= latest);
  expect(covering).toBeGreaterThan(0);
  expect(keys.slice(0, covering + 1).every(k => k.a === 1)).toBe(true);
  expect(core.render.blend).toBe('alpha');
  expect(core.render.order).toBeGreaterThan(emitters.find(e => e.id === 'orbit')!.render.order!);
});
