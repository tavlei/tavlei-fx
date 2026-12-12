import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/sky_strike/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

const fx = read('meteor');
const get = (id: string) => fx.emitters.find(e => e.id === id)!;

it('meteor reaches the target at impact with a coloured trail over half the descent', () => {
  expect(validateFxir(fx).ok).toBe(true);
  const carrier = get('carrier');
  const hit = fx.phases!.find(p => p.name === 'impact')!.start;
  const fall = hit - carrier.bursts![0]!.time - Number(carrier.lifetime);
  const flame = get('m_flame');
  carrier.velocity!.forEach((v, i) => {
    expect(v * Number(carrier.lifetime) + flame.velocity![i]! * fall).toBeCloseTo(0, 3);
  });
  expect(flame.trail!.lifetime).toBeGreaterThan(fall / 2);
});

it('crater stays visible through half of dissipation but expires within the effect', () => {
  const end = fx.phases!.find(p => p.name === 'impact')!.start + Number(get('crater').lifetime);
  const fade = fx.phases!.find(p => p.name === 'dissipation')!;
  expect(end).toBeGreaterThan((fade.start + fade.end) / 2);
  expect(end).toBeLessThan(fx.duration);
});
