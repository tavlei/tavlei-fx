// Two fronds unfurl from the palm, cross their tips and flick a curl of leaves up through the casting point.
import { cel, bloom, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, solid, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.27, 0.415, 0],
      cel({
        id: 'fern_' + (s + 1),
        phase: 'anticipation',
        map: 'grove_frond',
        anchor: 'source',
        size: 1.54,
        lifetime: 1.167,
        rotation: s * 23,
        order: 1,
        sizeOverLifetime: [
          [0, 0.23],
          [0.36, 0.89],
          [0.79, 1],
          [1, 0.1],
        ],
      }),
    ),
  ),
  ...ring(9, (a, i) =>
    at(
      radial(a, 1.17, 0.047),
      part({
        id: 'sunlit_' + i,
        phase: 'anticipation',
        size: 0.2,
        velocity: radial(a, -1.54, 0.66),
        lifetime: 0.724,
        color: ink('#ffd64e'),
        sizeOverLifetime: bloom,
        render: paint('star', 2),
      }),
      i * 0.025,
    ),
  ),
  ...at(
    [0, 0.71, 0],
    part({
      id: 'pulse',
      phase: 'release',
      size: 0.93,
      anchor: 'source',
      lifetime: 0.247,
      color: solid('#f7fc8e'),
      sizeOverLifetime: glint,
      render: paint('flash', 3),
    }),
  ),
  cel({
    id: 'updraft',
    phase: 'release',
    map: 'grove_leaf',
    frames: 24,
    size: [0.19, 0.37],
    shape: sphere(0.22),
    speed: [0.63, 1.6],
    rotation: [-150, 160],
    count: 16,
    velocity: [0, 2.22, 0],
    noise: drift(0.42),
    lifetime: [0.39, 0.63],
    sizeOverLifetime: implode,
    order: 2,
  }),
];
export default defineEffect({
  id: 'cast/sprout',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 69,
  duration: 1.59,
  phases: phases(['anticipation', 0.93], ['release', 1.09], ['dissipation', 1.59]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
