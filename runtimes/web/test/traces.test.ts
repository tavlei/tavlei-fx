import { it, expect } from 'vitest';
import { Scene } from 'three';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
const moves = [
  'sprint_echo',
  'flare_vault',
  'glacier_slide',
  'corkscrew',
  'rolling_comet',
  'cartwheel',
  'spring_kick',
  'comet_dive',
  'ghost_walk',
  'azure_skate',
  'star_flip',
  'vaulting_ram',
  'phase_cut',
  'tide_surf',
  'kite_step',
  'flash_faint',
  'aerial_split',
  'stair_skip',
  'scarlet_tumble',
  'echo_hurdle',
  'inverted_pike',
  'rolling_thunder',
  'slipstream',
  'last_stand',
];
for (const name of moves)
  it('spawns every pose and clears ' + name, () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../../effects/dash/' + name + '/realistic.fx.json', import.meta.url), 'utf8'),
    ) as Fxir;
    const list = fx.emitters.flatMap((e, i) => {
      e.render.texture = 'soft_circle';
      if (!e.render.mesh) return [];
      e.render.mesh = { procedural: 'quad' };
      return [i];
    });
    const a = playFx(fx, { from: [-1, 1, 0], to: [1, 1, 0], seed: fx.seed });
    const systems = (a as unknown as { systems: { particleNum: number }[] }).systems;
    new Scene().add(a.object);
    try {
      const seen = new Set<number>();
      for (let j = 0; j < fx.duration * 60; j++) {
        a.step(1 / 60);
        for (const k of list) if (systems[k]!.particleNum) seen.add(k);
      }
      expect([...seen]).toEqual(list);
      expect(list.every((k) => systems[k]!.particleNum === 0)).toBe(true);
    } finally {
      a.dispose();
    }
  });
