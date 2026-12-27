// A copper token flashes on each turn and showers the target in smaller bouncing coins.
import { spray } from '../../../spec/src/debris';
import { figure } from '../../../spec/src/summoning';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, fade, phases, part, colors } from '../../../spec/src/layers';
const ink = '#f99329',
  fire = '#fffa94',
  flight = 0.9;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.164, ink, fire),
  ...shot('coin', flight, 0.65, (u) => [684 * u, -22, -126 * u]),
  ...contrail(flight, ink, fire, 0.157),
  ...Array.from({ length: 6 }, (_, i) =>
    part({
      id: 'change_' + i,
      phase: 'impact',
      time: 0.009 * i,
      count: 2,
      size: 0.119 + 0.017 * (i % 4),
      lifetime: 0.945,
      shape: sphere(0.031),
      speed: [0.694, 1.93],
      velocity: [-0.231, 1.76 + 0.291 * (i % 3), 0.174],
      gravity: 6.536,
      collision: bounce,
      rotation3d: [i * 47, i * 53, i * 23],
      color: fade('#ffffff', '#ffb44e'),
      render: figure('shot_coin', 2, 1.423),
    }),
  ),
  detonate('payment', 1.481, 0.427, ink, fire, { mask: 'optic_lens' }),
  spray('burst', [0, 1.23, 0], 1.213, 24, light, [0.262, 0.717], [0.046, 0.114]),
];
export default defineEffect({
  id: 'projectile/copper_flip',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.344,
  phases: phases(['anticipation', 0.164], ['travel', 1.064], ['impact', 1.38], ['dissipation', 2.344]),
  motion: { kind: 'arc', height: 0.683 },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
