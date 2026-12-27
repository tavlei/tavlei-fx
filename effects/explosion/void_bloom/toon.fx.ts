// An impossible orchid opens twice, spits a violet shock and unravels petal by petal into arcs of shadow.
import { cel, pop, glint, out, ink, bands } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.687, 0],
    cel({
      id: 'bud',
      phase: 'anticipation',
      anchor: 'target',
      map: 'dusk_orchid',
      frames: 24,
      lifetime: 1.238,
      size: 2.644,
      sizeOverLifetime: [
        [0, 0.12],
        [0.29, 0.72],
        [0.47, 1.087],
        [0.69, 0.93],
        [1, 0.063],
      ],
      order: 2,
    }),
  ),
  ...at(
    [0, 0.704, 0],
    part({
      id: 'pulse',
      phase: 'impact',
      lifetime: 0.797,
      size: 2.749,
      sizeOverLifetime: out,
      color: bands([0, '#b348c9'], [0.63, '#7030b2'], [0.914, '#482577']),
      render: paint('ring_hard', 0),
    }),
  ),
  ...ring(14, (a, i) =>
    at(
      [0, 0.687, 0],
      cel({
        id: 'petal_' + i,
        phase: 'impact',
        lifetime: 1.019,
        map: 'dusk_scythe',
        frames: 1,
        size: 0.352 + (i % 3) * 0.111,
        rotation: stable((a * 180) / Math.PI + 51),
        velocity: [stable(1.682 * Math.cos(a)), stable(1.314 * Math.sin(a) + 0.537), 0.034],
        gravity: 0.921,
        noise: drift(0.178),
        sizeOverLifetime: pop,
        order: 1,
      }),
      i * 0.022,
    ),
  ),
  part({
    id: 'embers',
    phase: 'dissipation',
    shape: sphere(0.831),
    size: [0.05, 0.148],
    count: 41,
    lifetime: 0.776,
    speed: 0.637,
    velocity: [0, 0.84, 0],
    color: ink('#ffab58'),
    sizeOverLifetime: glint,
    render: paint('star', 3),
  }),
];
export default defineEffect({
  id: 'explosion/void_bloom',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  seed: 74,
  duration: 1.93,
  phases: phases(['anticipation', 0.538], ['impact', 1.079], ['dissipation', 1.93]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
