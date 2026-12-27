// A guardian mask rises behind twin grave hooks. Its hands close around the summoning circle as the mask fades into dark mist.
import { cel, pop, bloom, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, phases, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'ritual',
    phase: 'anticipation',
    anchor: 'target',
    map: 'dusk_glyph',
    ground: true,
    frames: 24,
    size: 3.074,
    lifetime: 2.564,
    cycles: 2,
    sizeOverLifetime: bloom,
    order: -2,
  }),
  ...at(
    [0, 1.12, 0],
    cel({
      id: 'face',
      phase: 'impact',
      map: 'dusk_mask',
      frames: 24,
      lifetime: 1.796,
      size: 1.694,
      sizeOverLifetime: pop,
      order: 2,
    }),
  ),
  ...[-1, 1].flatMap((s) => [
    ...at(
      [0.759 * s, 1.119, -0.103],
      cel({
        id: 'horn_' + (s + 1),
        phase: 'impact',
        map: 'dusk_scythe',
        frames: 1,
        lifetime: 1.543,
        size: 1.683,
        rotation: -s * 48,
        order: 1,
        sizeOverLifetime: bloom,
      }),
    ),
    ...at(
      [0.539 * s, 0.367, 0],
      cel({
        id: 'grasp_' + (s + 1),
        phase: 'hold',
        size: 1.315,
        map: 'dusk_grasp',
        lifetime: 1.263,
        sizeOverLifetime: bloom,
        order: 3,
      }),
    ),
  ]),
  ...at(
    [0, 1.003, 0],
    cel({
      id: 'veil',
      phase: 'dissipation',
      map: 'dusk_mist',
      shape: sphere(0.411),
      count: 7,
      lifetime: 0.692,
      size: [0.832, 1.173],
      speed: 0.573,
      velocity: [0, 0.353, 0],
      sizeOverLifetime: glint,
      order: 4,
    }),
  ),
];
export default defineEffect({
  id: 'summon/gravekeeper',
  style: 'toon',
  taxonomy: {
    role: 'summon',
    attach: ['point', 'area'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 74,
  duration: 2.693,
  phases: phases(['anticipation', 0.736], ['impact', 1.137], ['hold', 1.913], ['dissipation', 2.693]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
