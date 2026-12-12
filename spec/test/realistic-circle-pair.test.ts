import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/magic_circle/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('ritual holds the same alpha-blended footprint across the glyph transition', () => {
  const fx = read('ritual');
  expect(validateFxir(fx).ok).toBe(true);
  for (const element of ['fire', 'nature']) {
    const layers = ['in', 'inner'].map(k => fx.emitters.find(e => e.id === 'rune_' + k + '_' + element)!);
    expect(layers[0]!.size).toEqual(layers[1]!.size);
    for (const e of layers) expect(e.render.blend).toBe('alpha');
  }
});

it('seal keeps its smallest glyphs close in scale to the largest', () => {
  const fx = read('seal');
  expect(validateFxir(fx).ok).toBe(true);
  const sizes = fx.emitters.filter(e => /^rune\d+$/.test(e.id)).map(e => Number(e.size));
  expect(sizes.length).toBe(5);
  expect(Math.min(...sizes)).toBeGreaterThan(Math.max(...sizes) * 0.75);
});
