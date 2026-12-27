// An iron lion fountain face on a stepped fountain base.
import { front, ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, glow, phases, part, at, colors } from '../../../spec/src/layers';
const ink = '#1c6179',
  fire = '#86faf6',
  delay = 0.427,
  life = 1.644;
const emitters: Emitter[] = [
  ...burstCore('fountainhead', 'solstice', 'splash', ink, fire, delay, life, -23, 1.005, 0.209),
  ...bindPoint('target', [
    ...ringSpray('jet', 12, 0.998, 2.649, fade('#ecffff', fire), 0.143),
    ...at(
      [0, 0.757, 0.721],
      part({
        id: 'spill',
        phase: 'impact',
        lifetime: [0.36, 0.736],
        count: 27,
        shape: sphere(0.112),
        velocity: [0.097, 0.534, 1.244],
        speed: [0.081, 0.349],
        gravity: 3.063,
        size: [0.077, 0.144],
        color: fade('#ffffff', fire),
        render: glow(1.422),
      }),
      0.418,
    ),
    front('wash', 3.431, 0.713, fade(fire, ink), 0.518, true),
  ]),
];
export default defineEffect({
  id: 'aoe/lion_spout',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.501,
  phases: phases(['telegraph', 0.427], ['impact', 1.247], ['linger', 2.071], ['dissipation', 2.501]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
