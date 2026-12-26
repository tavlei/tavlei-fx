import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/aura/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('runes and their ground light refresh together on a moving source', () => {
  const fx = read('runes');
  expect(validateFxir(fx).ok).toBe(true);
  const chords = fx.emitters.filter(e => /^r0_\d+_c$/.test(e.id));
  const starts = chords.map(e => e.bursts![0]!.time);
  expect(fx.duration / starts.length).toBeLessThanOrEqual(0.21);
  expect(fx.emitters.find(e => e.id === 'pool_seed')!.bursts!.map(b => b.time)).toEqual(starts);
});

it('rage binds the flame layers to the source while smoke and embers trail', () => {
  const fx = read('rage');
  expect(validateFxir(fx).ok).toBe(true);
  for (const id of ['mantle', 'mantle_pre', 'tongues', 'flare']) {
    expect(fx.emitters.find(e => e.id === id)).toMatchObject({ space: 'local', phase: 'loop', anchor: 'source' });
  }
  for (const id of ['soot', 'embers']) expect(fx.emitters.find(e => e.id === id)!.space).toBe('world');
});
