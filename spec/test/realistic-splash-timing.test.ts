import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/splash/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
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

it('splash emits both rings at the authored times', () => {
  const fx = read('splash');
  expect(validateFxir(fx).ok).toBe(true);
  expect(liveTimes(fx, 'ripple')).toEqual([0.05, 0.3]);
});

it('each surface contact has a bead and a falling drop', () => {
  const fx = read('drip');
  expect(validateFxir(fx).ok).toBe(true);
  expect(liveTimes(fx, 'carrier')).toEqual([0, 0.62, 1.2]);
  expect(liveTimes(fx, 'carrier_drop')).toEqual([0.4, 0.9, 1.5]);
  expect(liveTimes(fx, 'ripple')).toHaveLength(3);
});
