import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/weather/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const name of ['snow', 'storm']) {
  it(`${name} prewarms steady layers and maintains their rates at stop`, () => {
    const fx = read(name);
    expect(validateFxir(fx).ok).toBe(true);
    for (const e of fx.emitters.filter(e => e.phase === 'loop' && e.rate > 0)) {
      expect(fx.emitters.find(p => p.id === e.id + '_in')!.bursts[0]!.count).toBeGreaterThan(0);
      expect(fx.emitters.find(p => p.id === e.id + '_out')!.rate).toBe(e.rate);
    }
  });
}

it('snow falls faster towards the viewer and the middle layer varies in size', () => {
  const { emitters } = read('snow');
  const speeds = ['far','mid','near'].map(id => -emitters.find(e => e.id === id)!.velocity![1]);
  expect(speeds[0]).toBeLessThan(speeds[1]!);
  expect(speeds[1]).toBeLessThan(speeds[2]!);
  const size = emitters.find(e => e.id === 'mid')!.size as [number, number];
  expect(size[1]).toBeGreaterThan(2 * size[0]);
});

it('strike and contact share a foot while the channel and rim flicker together', () => {
  const { emitters } = read('storm');
  const get = (id: string) => emitters.find(e => e.id === id)!;
  expect(get('bolt_ground').velocity).toEqual(get('bolt_at').velocity);
  expect(get('bolt_ground').subEmitters!.some(s => s.emitter === 'impact_wave')).toBe(true);
  expect(get('bolt').colorOverLifetime.map(k => [k.t,k.a])).toEqual(
    get('bolt_rim').colorOverLifetime.map(k => [k.t,k.a]));
});
