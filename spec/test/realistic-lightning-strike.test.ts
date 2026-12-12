import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/sky_strike/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

const fx = read('lightning_strike');
const get = (id: string) => fx.emitters.find(e => e.id === id)!;

it('bolt and rim stay registered at the contact through the second pulse', () => {
  expect(validateFxir(fx).ok).toBe(true);
  const bolt = get('bolt');
  expect(Math.abs(bolt.velocity![1] * Number(bolt.lifetime))).toBeLessThan(0.1);
  const rim = get('bolt_rim');
  expect(rim.velocity).toEqual(bolt.velocity);
  expect(rim.lifetime).toEqual(bolt.lifetime);
  expect(rim.colorOverLifetime!.map(k => [k.t, k.a])).toEqual(bolt.colorOverLifetime!.map(k => [k.t, k.a]));
});

it('impact keeps its colour on light ground and extends beyond the flash', () => {
  expect(get('impact').render.blend).toBe('alpha');
  expect(Number(get('flash').size)).toBeLessThan(Number(get('impact').size));
});
