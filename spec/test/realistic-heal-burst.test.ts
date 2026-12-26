import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/heal/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

const fx = read('burst');
const get = (id: string) => fx.emitters.find(e => e.id === id)!;

it('both gold layers play most of the atlas once without wrapping', () => {
  expect(validateFxir(fx).ok).toBe(true);
  const burst = get('burst');
  expect(burst.textureSheet).toEqual(get('burst_body').textureSheet);
  const sheet = burst.textureSheet!;
  const frames = Number(burst.lifetime) * sheet.fps!;
  expect(frames).toBeGreaterThan(sheet.cols * (sheet.rows - 1));
  expect(frames).toBeLessThanOrEqual(sheet.rows * sheet.cols);
});

it('healing keeps its gold ramp and a visible ground ring on light surfaces', () => {
  expect(JSON.stringify(fx.materials)).toContain('#e8a430');
  expect(get('ground_ring').render.blend).toBe('alpha');
  expect(get('motes').render.blend).toBe('alpha');
});
