import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/environment_loop/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const name of ['fireflies', 'waterfall']) {
  it(`${name} repeats whole emission counts with continuous illumination`, () => {
    const fx = read(name);
    expect(validateFxir(fx).ok).toBe(true);
    const loop = fx.phases.find(p => p.name === 'loop')!;
    for (const e of fx.emitters.filter(e => e.phase === 'loop')) {
      expect(Number.isInteger(e.rate * (loop.end - loop.start))).toBe(true);
    }
    const light = fx.lights!.find(l => l.phase === 'loop')!;
    expect(light.intensity[0]![1]).toBe(light.intensity.at(-1)![1]);
  });
}

it('fireflies trigger between simulation steps and carry each lantern as one unit', () => {
  const { emitters } = read('fireflies');
  const seeds = emitters.filter(e => e.phase === 'loop' && e.subEmitters);
  expect(seeds).toHaveLength(14);
  for (const e of seeds) {
    expect((e.bursts[0]!.time * 60) % 1).toBeCloseTo(.5);
    const parts = e.subEmitters!.map(s => emitters.find(p => p.id === s.emitter)!);
    expect(parts).toHaveLength(3);
    for (const p of parts) {
      expect(p.velocity).toEqual(parts[0]!.velocity);
      expect(p.lifetime).toBe(parts[0]!.lifetime);
    }
  }
});

it('pool survives the hidden descent of its replacement', () => {
  const fx = read('waterfall');
  const pool = fx.emitters.find(e => e.id === 'pool')!;
  const loop = fx.phases.find(p => p.name === 'loop')!;
  const life = Number(pool.lifetime);
  const visible = pool.colorOverLifetime.find(k => k.a > 0)!.t * life;
  expect(life - (loop.end - loop.start)).toBeGreaterThanOrEqual(visible);
  expect(fx.emitters.find(e => e.id === 'ripples')!.render.mode).toBe('horizontal');
});
