// Three frozen points draw together above the caster and unfold into a crown, scattering a fine spray of crystals.
import { cel, bands, pop, implode } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 0, 1].flatMap((s) =>
    at(
      [s * 1.24, s === 0 ? 0.05 : 0.22, 0],
      cel({
        id: 'jewel_' + (s + 1),
        phase: 'anticipation',
        map: 'rime_chip',
        frames: 1,
        rotation: s * -53,
        lifetime: 0.701,
        size: 0.518,
        velocity: [-s * 1.704, s === 0 ? 1.74 : 1.55, 0],
        sizeOverLifetime: [
          [0, 0.048],
          [0.267, 1],
          [0.93, 0.88],
          [1, 0.088],
        ],
      }),
    ),
  ),
  ...at(
    [0, 1.266, 0],
    cel({
      id: 'coronation',
      phase: 'anticipation',
      map: 'rime_crown',
      size: 1.78,
      lifetime: 0.966,
      sizeOverLifetime: pop,
      order: 2,
    }),
    0.551,
  ),
  ...at(
    [0, 1.44, 0],
    part({
      id: 'jet',
      phase: 'release',
      size: [0.068, 0.196],
      shape: sphere(0.32),
      speed: [0.58, 1.55],
      velocity: [0, 0.987, 0],
      gravity: 3.12,
      lifetime: [0.428, 0.821],
      count: 35,
      sizeOverLifetime: implode,
      color: bands([0, '#f1feff'], [0.29, '#80e5ff'], [0.689, '#478fe1']),
      render: paint('star', 3),
    }),
  ),
  part({
    id: 'mint',
    phase: 'anticipation',
    size: 2.46,
    lifetime: 0.815,
    sizeOverLifetime: implode,
    color: solid('#6381da'),
    render: flat('ring_hard', -2),
  }),
];
export default defineEffect({
  id: 'cast/frost_crown',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 70,
  duration: 1.68,
  phases: phases(['anticipation', 0.79], ['release', 1.01], ['dissipation', 1.68]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
