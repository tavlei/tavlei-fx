// An obsidian sickle draws a descending crescent. The outer edge leaves a row of fires while dark blade fragments scatter.
import { cel, pop, implode, ink } from '../../../spec/src/cels';
import { jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sphere, flat, phases, at, stroke, stable, colors } from '../../../spec/src/layers';
const flight = (i: number): Vec3 => {
  const a = 2.729 - i * 0.204;
  return [stable(1.31 * Math.cos(a)), stable(0.714 + 1.172 * Math.sin(a)), 0];
};
const emitters: Emitter[] = [
  ...at(
    flight(0),
    cel({
      id: 'blade',
      phase: 'anticipation',
      anchor: 'target',
      map: 'forge_blade',
      frames: 1,
      size: 1.189,
      rotation: -33,
      sizeOverLifetime: pop,
      lifetime: 0.207,
    }),
  ),
  ...Array.from({ length: 14 }, (_, i) => [
    ...stroke('edge_' + i, 'impact', flight(i), flight(i + 1), 0.239, 0.336, ink('#fa6027'), {
      time: i * 0.02,
      texture: 'disc',
    }),
    ...stroke('core_' + i, 'impact', flight(i), flight(i + 1), 0.089, 0.173, ink('#fff6a2'), {
      time: i * 0.02,
      texture: 'disc',
      order: 1,
    }),
    ...(i % 3 === 0
      ? at(flight(i), jet({ id: 'flame_' + i, phase: 'impact', size: 0.74, lifetime: 0.49 }), i * 0.02)
      : []),
  ]).flat(),
  ...at(
    flight(14),
    cel({
      id: 'chips',
      phase: 'dissipation',
      map: 'forge_coal',
      frames: 1,
      size: [0.114, 0.199],
      shape: sphere(0.149),
      count: 17,
      rotation: [-175, 177],
      lifetime: 0.561,
      gravity: 3.59,
      velocity: [-0.597, 1.13, 0.19],
      speed: [0.567, 1.528],
      sizeOverLifetime: implode,
      order: 2,
    }),
  ),
];
export default defineEffect({
  id: 'slash/ember_sickle',
  style: 'toon',
  taxonomy: {
    role: 'slash',
    attach: ['weapon', 'caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 73,
  duration: 1.144,
  phases: phases(['anticipation', 0.194], ['impact', 0.512], ['dissipation', 1.144]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
