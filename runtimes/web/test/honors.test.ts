import { it, expect } from 'vitest';
import { Scene } from 'three';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
const names = [
  'knight_order',
  'archer_guild',
  'tide_captain',
  'guild_healer',
  'heart_mender',
  'master_smith',
  'sky_scout',
  'first_summit',
  'moon_keeper',
  'storm_rider',
  'tournament_cup',
  'bee_keeper',
  'reward_marathon',
  'book_master',
  'master_baker',
  'city_builder',
  'cloud_alchemist',
  'puzzle_solver',
  'beast_tamer',
  'first_mate',
  'first_signal',
  'pearl_diver',
  'night_warden',
  'canyon_outlaw',
  'swordmaster',
  'dune_tracker',
  'green_thumb',
  'seal_breaker',
  'master_navigator',
];
for (const name of names)
  it('spawns every part of ' + name + ' once in each pose', () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../../effects/level_up/' + name + '/realistic.fx.json', import.meta.url), 'utf8'),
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
    const expected = joint.length / 32;
    expect(expected).toBe(1);
    try {
      const counts: number[] = [];
      for (let f = 0; f < fx.duration * 60; f++) {
        guest.step(1 / 60);
        counts.push(joint.reduce((n, k) => n + systems[k]!.particleNum, 0));
      }
      const start = counts.findIndex((n) => n > 0);
      expect(start).toBeGreaterThan(0);
      expect(counts.slice(start, start + 96)).toEqual(Array(96).fill(expected));
      expect(counts.slice(start + 96).every((n) => !n)).toBe(true);
    } finally {
      guest.dispose();
    }
  });
