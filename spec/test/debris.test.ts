import { expect, it } from 'vitest';
import { fade } from '../src/layers';
import { fracture, plume, stamp, grains, spray } from '../src/debris';
const tint = fade('#ded4bd', '#65594a');
it('chooses one chip instead of playing the shard atlas over its life', () => {
  const shard = fracture('clay', 12, 1.8, 0.7, [0.037, 0.172], tint, 'spall_chips', {
    bias: [0.41, 0.2, 0],
    gravity: 9.4,
  });
  expect(shard.textureSheet).toMatchObject({ cols: 4, rows: 4, mode: 'fps', fps: 0.001 });
  expect(shard.velocity).toEqual([0.41, 2, 0]);
  expect(shard.gravity).toBe(9.4);
  expect(shard.collision?.plane).toBe('ground');
  expect(stamp('scar', 'pit_silt', 1, tint, 1.5).render.mode).toBe('horizontal');
});
it('keeps plume opacity changes out of shared gradients', () => {
  const veil = plume('veil', 'dust_kick', tint, 1.3, 1.9, 0.07, [0, 0.1, 0], 0.34);
  expect(veil.textureSheet).toMatchObject({ cols: 8, rows: 8, mode: 'lifetime' });
  expect(veil.colorOverLifetime[0]!.a).toBeCloseTo(0.34);
  expect(tint[0]!.a).toBe(1);
  expect(grains('dust', 20, 0.1, 0.5, 1, 5, 0.6, 0.03, tint).shape.type).toBe('circle');
  expect(spray('spray', [0, 0.3, 0], 1, 13, tint, 0.4, 0.03).shape.type).toBe('sphere');
});
