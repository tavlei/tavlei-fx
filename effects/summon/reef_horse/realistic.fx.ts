// Bubbles climb in a helix around a coral-crested sea horse. The tail twists as a pair of light currents floats past the fins.
import { vortexTrail } from '../../../spec/src/summoning';
import { companion, calling } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  drift,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const ink = '#1486df',
  fire = '#8affed';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_silt', 2.277, 0.53),

  ...vortexTrail('current', 'anticipation', 0, 1.245, 0.216, 1.394, 0.828, 0.496, 0.559, light, {
    width: 0.079,
    steps: 24,
  }),
  ...companion('reef', 'sea_horse', (t, a) => ({
    p: [0.143 * Math.cos(a * 1.52), 0.163 + 0.29 * Math.sin(a) ** 2, 0.164 * Math.sin(a)],
    rot: [9 * Math.sin(a), 42 + 27 * Math.sin(a), 9 * Math.sin(a * 2)],
    size: 1.187,
  })),
  ...ring(16, (a, i) =>
    at(
      radial(a, 0.868 - 0.187 * (i % 3), 0.089),
      part({
        id: 'bubble_' + i,
        phase: 'release',
        size: [0.083, 0.273],
        count: 4,
        lifetime: [0.773, 1.116],
        shape: sphere(0.069),
        velocity: [0, 1.497, 0.066],
        noise: drift(0.139),
        color: swell('#8afaff', '#1288ff'),
        render: paint(sprite('spring_sheen'), 3, 1.368),
      }),
      0.054 * i,
    ),
  ),
  ...ring(2, (_, i) =>
    vortexTrail('stream_' + i, 'release', 0.5 * i, 0.93, 1.273, 0.799, 1.743, 1.104, 0.61, light, {
      width: 0.053,
      steps: 19,
    }),
  ),
];
export default defineEffect({
  id: 'summon/reef_horse',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.456,
  phases: phases(['anticipation', 0.53], ['release', 2.234], ['dissipation', 2.456]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
