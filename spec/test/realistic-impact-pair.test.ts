import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/impact/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('ice burst suppresses faint atlas borders and extends past the flash', () => {
  const fx = read('magic');
  expect(validateFxir(fx).ok).toBe(true);
  expect(fx.materials!.clip!.nodes).toContainEqual(expect.objectContaining({
    node: 'ramp', input: 'alpha', gradient: expect.arrayContaining([expect.objectContaining({ t: 0, a: 0 })]),
  }));
  const size = (id: string) => Number(fx.emitters.find(e => e.id === id)!.size);
  expect(size('flash')).toBeLessThan(size('burst') / 2);
});

it('critical drives the flash at least its own width along the blow', () => {
  const fx = read('critical');
  expect(validateFxir(fx).ok).toBe(true);
  const flash = fx.emitters.find(e => e.id === 'flash')!;
  expect(Math.hypot(...flash.velocity!) * flash.render.stretch!).toBeGreaterThan(Number(flash.size));
});
