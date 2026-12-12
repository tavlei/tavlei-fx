import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/slash/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('cross retains the first diagonal through the midpoint of the second', () => {
  const fx = read('cross');
  expect(validateFxir(fx).ok).toBe(true);
  for (const side of ['a','b']) {
    const core = (k: string) => fx.emitters.find(e => e.id === 'core_' + k + '_' + side)!;
    const start = (k: string) => core(k).bursts![0]!.time;
    expect(start('b')).toBeGreaterThan(start('a'));
    expect(start('a') + Number(core('a').lifetime)).toBeGreaterThan(start('b') + Number(core('b').lifetime) / 2);
  }
});

it('flurry bridges successive contacts and holds its final arc longest', () => {
  const fx = read('flurry');
  expect(validateFxir(fx).ok).toBe(true);
  const get = (id: string) => fx.emitters.find(e => e.id === id)!;
  const time = (k: string) => get('carrier_' + k).bursts![0]!.time;
  for (const [a,b] of ['ab','bc','cd']) {
    const gap = time(b!) - time(a!);
    const life = Number(get('cut_' + a).lifetime);
    expect(gap).toBeGreaterThan(life / 2);
    expect(gap).toBeLessThan(life);
    expect(Number(get('cut_d').lifetime)).toBeGreaterThan(life);
  }
});
