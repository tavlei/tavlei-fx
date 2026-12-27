// An olive storm cell releases successive drops. Each follows a measured fall to its own impact, where the liquid foams and throws a few bright beads.
import { stamp, plume } from '../../../spec/src/debris';
import { rainColumn } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  drift,
  gradient,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  radial,
  colors,
} from '../../../spec/src/layers';
const drops = Array.from({ length: 34 }, (_, i) => {
  const top = radial(i * 2.4, 0.18 + (1.04 * ((i * 11) % 34)) / 33, 1.63 + (i % 4) * 0.062);
  const start = i * 0.038;
  const splash = part({
    id: 'foam_' + i,
    phase: 'impact',
    size: 0.27 + (i % 3) * 0.071,
    lifetime: 0.47,
    color: fade('#d8fb68', '#68902a'),
    sizeOverLifetime: [
      [0, 0.25],
      [0.36, 0.83],
      [1, 1.27],
    ],
    render: flat(sprite('pressure_lip'), 1, 1.32),
  });
  return [
    ...rainColumn('drop_' + i, top, start, 0.316, 0.045, fade('#bcec6a', '#639d28'), splash),
    ...at(
      [top[0], 0.061, top[2]],
      part({
        id: 'bead_' + i,
        phase: 'impact',
        count: 3,
        size: [0.018, 0.056],
        velocity: [0, 0.852, 0.016],
        gravity: 4.9,
        shape: sphere(0.041),
        speed: 0.36,
        lifetime: [0.25, 0.39],
        color: fade('#dbff8c', '#669d24'),
        render: streak(0.038, 2, 1.19),
      }),
      start + 0.316,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  ...at(
    [0, 1.79, 0],
    part({
      id: 'cloud',
      phase: 'telegraph',
      count: 16,
      shape: circle(0.762),
      size: [0.823, 1.32],
      lifetime: 2.49,
      rotation: [-174, 175],
      noise: drift(0.089),
      color: swell('#456337', '#748337', 0.89),
      render: paint(sprite('rock_grit'), 0, 1.1),
    }),
  ),
  ...drops,
  stamp(
    'pool',
    'pit_splash',
    3.22,
    gradient([0, '#4f6629', 0], [0.33, '#91a837', 0.87], [0.75, '#608e2b', 0.85], [1, '#36552d', 0]),
    2.69,
    0.172,
  ),
  plume('gas', 'smoke_wisp', swell('#b6cd59', '#789344'), 2.37, 1.92, 0.72, [-0.11, 0.26, 0.042], 0.69),
];
export default defineEffect({
  id: 'aoe/acid_rain',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 3.38,
  phases: phases(['telegraph', 0.41], ['impact', 2.14], ['linger', 2.65], ['dissipation', 3.38]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'side',
});
