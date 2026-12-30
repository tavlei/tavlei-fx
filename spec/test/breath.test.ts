import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import type { Fxir } from '../src/fxir';
const sprays = [
  'dragon_furnace',
  'arctic_needle',
  'brass_blizzard',
  'bubble_bellows',
  'acid_hose',
  'hellhound_breath',
  'spring_gale',
  'maple_breath',
  'star_dust',
  'spore_pump',
  'brine_spout',
  'sonar_train',
  'raven_stream',
  'pollen_jet',
  'needle_barrage',
  'storm_coil',
  'mirror_shards',
  'moon_dust',
  'spin_cutter',
  'paint_spray',
  'silk_stream',
  'ember_moths',
  'dust_blaster',
  'garnet_whip',
];
for (const name of sprays)
  it('keeps ' + name + ' aimed and every pulse within its phase', () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../effects/cone/' + name + '/realistic.fx.json', import.meta.url), 'utf8'),
    ) as Fxir;
    const pulses = fx.emitters.filter((e) => e.trail);
    expect(pulses.length).toBeGreaterThanOrEqual(3);
    expect(fx.emitters.find((e) => e.id === 'focus')!.render.mesh).toEqual({
      file: 'meshes/pipe_' + name + '.mesh.json',
    });
    for (const e of fx.emitters) {
      expect(e.aim && e.anchor === 'source' && e.loop).toBe(true);
      expect(e.bursts.every((b) => b.time >= 0 && b.time < fx.duration - 1 / 60)).toBe(true);
      if (e.id.startsWith('cast_')) {
        expect(e.velocity).toEqual(fx.emitters.find((r) => r.id === 'pulse_' + e.id.slice(5))!.velocity);
      }
    }
  });
