import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { resonance, resonators } from '../src/resonance';
const palette = ['#ffffff', '#aaff00', '#111111'] as const;
it('pairs every moving print with one 16-frame map and a shared origin', () => {
  expect(new Set(resonators).size).toBe(24);
  for (const name of resonators) {
    const layers = resonance(name, palette, 8, 0.25, 0.36, 0.29, 1.1);
    expect(layers.every((e) => e.anchor === 'target')).toBe(true);
    expect(layers.filter((e) => e.trail)).toHaveLength(14);
    expect(layers.find((e) => e.id === 'fallout')!.collision?.plane).toBe('ground');
    const prints = layers.filter((e) => e.textureSheet);
    expect(prints).toHaveLength(2);
    expect(
      prints.every(
        (e) => e.textureSheet?.cols === 4 && e.textureSheet.rows === 4 && e.textureSheet.mode === 'lifetime',
      ),
    ).toBe(true);
    expect(prints[0]!.sizeOverLifetime).toEqual(prints[1]!.sizeOverLifetime);
    expect(prints[0]!.render.texture).toEqual(prints[1]!.render.texture);
    const provenance = JSON.parse(
      readFileSync(
        new URL('../../textures/procedural/nova_' + name + '.png.provenance.json', import.meta.url),
        'utf8',
      ),
    );
    expect(provenance.flipbook).toMatchObject({ rows: 4, cols: 4, frames: 16 });
  }
});
it('rejects a negative apex', () =>
  expect(() => resonance('frost_dial', palette, 8, -1, 0.5, 0.21, 0.83)).toThrow('Invalid crest'));
