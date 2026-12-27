// A ram comes down on a burning ring with a heavy first step. A pair of sparks runs around the horns and two smaller hoof strikes kick out glowing dust.
import { nib } from '../../../spec/src/channel';
import { vortexTrail } from '../../../spec/src/summoning';
import { companion, calling, pawprint } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#f76916',
  fire = '#ffde79';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_silt', 2.619, 0.427),

  ...vortexTrail('coil', 'anticipation', 0, 1.267, 0.264, -0.847, 0.837, 0.382, 0.462, light, {
    width: 0.1,
    steps: 17,
  }),
  ...companion('ram', 'comet_ram', (u, a) => ({
    p: [
      -0.191 * Math.cos(a),
      0.03 + 1.129 * Math.max(0, 1 - 10.893 * u * u),
      -0.366 + 0.592 * Math.min(1, u * 1.849),
    ],
    rot: [10 * Math.sin(a * 2), 18 * Math.cos(a), 0],
    size: 0.946,
  })),
  ...pawprint('first', [0.128, 0.038, 0.084], 0.481, ink),
  ...pawprint('right', [0.289, 0.06, 0.416], 0.946, '#ebad54'),
  ...pawprint('left', [-0.176, 0.067, 0.39], 1.146, ink),
  ...ring(2, (_, i) =>
    ring(8, (a, k) =>
      nib(
        'horn_' + i + '_' + k,
        [(i ? 1 : -1) * 0.491 + 0.267 * Math.cos(a), 1.17 + 0.318 * Math.sin(a), 0.578],
        0.241,
        0.362,
        light,
        { phase: 'release', time: 0.419 + 0.069 * k, texture: sprite('pit_star') },
      ),
    ),
  ),
];
export default defineEffect({
  id: 'summon/meteor_ram',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.353,
  phases: phases(['anticipation', 0.427], ['release', 2.131], ['dissipation', 2.353]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
