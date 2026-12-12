import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/ground_slam/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

function liveTimes(fx: Fxir, id: string) {
  return fx.emitters.filter(e => e.id === id || e.id === id + '_late').flatMap(e => {
    const phase = fx.phases!.find(p => p.name === e.phase)!;
    return e.bursts!.map(b => {
      expect(b.time).toBeLessThan(phase.end - phase.start);
      return Number((phase.start + b.time).toFixed(3));
    });
  });
}

it('all five lightning arms finish their eight pulses in hold', () => {
  const fx = read('slam');
  expect(validateFxir(fx).ok).toBe(true);
  for (let i = 0; i < 5; i++) {
    const expected = [0.01, 0.1, 0.2, 0.27, 0.4, 0.52, 0.66, 0.78]
      .map(t => Number((0.34 + t + i * 0.012).toFixed(3)));
    expect(liveTimes(fx, 'arc_' + i)).toEqual(expected);
  }
});

it('spikes retain both elemental bursts and crumble at the dissipation boundary', () => {
  const fx = read('spikes');
  expect(validateFxir(fx).ok).toBe(true);
  expect(liveTimes(fx, 'embers')).toEqual([0.27, 0.52]);
  expect(liveTimes(fx, 'frost')).toEqual([0.30, 0.52]);
  expect(liveTimes(fx, 'crumble')).toEqual([0.9, 1.05, 1.2]);
});
