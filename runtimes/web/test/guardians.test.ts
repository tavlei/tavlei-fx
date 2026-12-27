import { it, expect } from 'vitest';
import { Scene } from 'three';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
const names = [
  'copper_drake',
  'cloud_gryphon',
  'silk_moth',
  'night_wyvern',
  'ember_phoenix',
  'orchid_fairy',
  'mountain_lynx',
  'miner_badger',
  'forest_boar',
  'bamboo_bear',
  'stag_beetle',
  'garden_snail',
  'alpine_ibex',
  'river_otter',
  'frill_lizard',
  'tusk_walrus',
  'orca_calf',
  'reef_axolotl',
  'pond_king',
  'lamp_jelly',
  'stone_sentinel',
  'brass_watcher',
  'pumpkin_spirit',
  'acorn_scout',
];
for (const name of names)
  it('spawns every part of ' + name + ' once in each pose', () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../../effects/summon/' + name + '/realistic.fx.json', import.meta.url), 'utf8'),
    ) as Fxir;
    const joint = fx.emitters.flatMap((e, i) => {
      e.render.texture = 'soft_circle';
      if (!e.render.mesh) return [];
      e.render.mesh = { procedural: 'quad' };
      return [i];
    });
    const guest = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], seed: fx.seed });
    const systems = (guest as unknown as { systems: { particleNum: number }[] }).systems;
    new Scene().add(guest.object);
    const expected = joint.length / 34;
    expect([1, 3]).toContain(expected);
    try {
      const counts: number[] = [];
      for (let f = 0; f < fx.duration * 60; f++) {
        guest.step(1 / 60);
        counts.push(joint.reduce((n, k) => n + systems[k]!.particleNum, 0));
      }
      const start = counts.findIndex((n) => n > 0);
      expect(start).toBeGreaterThan(0);
      expect(counts.slice(start, start + 102)).toEqual(Array(102).fill(expected));
      expect(counts.slice(start + 102).every((n) => !n)).toBe(true);
    } finally {
      guest.dispose();
    }
  });
