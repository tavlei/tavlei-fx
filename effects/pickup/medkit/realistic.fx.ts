// A green pulse sweeps across the case. On pickup a luminous plus rises with a fan of clean pinpoints.
import { nib, haze } from '../../../spec/src/channel';
import { floatItem, pickupLight, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { gradient, fade, solid, glow, taper, phases, part, at, colors } from '../../../spec/src/layers';
const green = fade('#a8ffb6', '#11a87f');
const emitters: Emitter[] = [
  ...floatItem('first_aid', 1.289, 2.4, { bob: 0.127, tilt: [6, -16, -9] }),
  ...pickupLight(2.4, 1.757, gradient([0, '#61d78a', 0.642], [0.52, '#88e694', 1], [1, '#61d78a', 0.642])),
  ...haze('body', [0, 0, -0.113], 1.89, 2.463, { phase: 'loop', tint: '#1c4641' }),
  part({
    id: 'heartbeat',
    phase: 'loop',
    size: 2.117,
    lifetime: 2.426,
    sizeOverLifetime: [
      [0, 0.72],
      [0.184, 1],
      [0.383, 0.71],
      [0.612, 1.086],
      [0.822, 0.73],
      [1, 0.72],
    ],
    color: solid('#43fc92', 0.62),
    render: glow(1.18, -1),
  }),
  ...nib('pin', [0.493, 0.463, 0.239], 0.92, 0.764, green, { phase: 'loop', time: 0.576 }),
  ...[
    [0, 0, 0],
    [0, 0, 90],
  ].flatMap((turn, i) =>
    at(
      i === 0 ? [0, -0.115, 0.37] : [0.37, 0.255, 0.37],
      part({
        id: 'plus_' + i,
        phase: 'proc',
        anchor: 'source',
        rotation3d: turn as Vec3,
        lifetime: 0.84,
        size: 1.079,
        velocity: [0, 1.093, 0],
        color: fade('#52fdb1', '#219969'),
        render: taper(0.065, 0.065, 0.686, { file: 'textures/toon/solid.png' }, 4, 8),
      }),
    ),
  ),
  ...nib('glow', [0, 0.49, 0.384], 1.776, 0.42, green, { phase: 'proc' }),
  ...foil('spray', 'proc', [0.002, 0.397, 0.177], 0.719, 0.218, 0.943, 28, green),
];
export default defineEffect({
  id: 'pickup/medkit',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
