// Three ice weights tied by a chain swing through an arc and split into a triangular spray.
import { fracture } from '../../../spec/src/debris';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, glow, phases, part, at, tau, ring, colors } from '../../../spec/src/layers';
const ink = '#3182f6',
  fire = '#9bf9ff',
  flight = 1.15;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.28, ink, fire),
  ...shot('bolas', flight, 0.615, (u) => [17, 6 + 18 * Math.sin(tau * u), 603 * u]),
  ...contrail(flight, ink, fire, 0.127),
  ...ring(3, (a, i) => [
    ...at(
      [0.363 * Math.cos(a), 0.518 * Math.sin(a), 0.113],
      part({
        id: 'pop_' + i,
        phase: 'impact',
        size: 0.786,
        lifetime: 0.586,
        rotation: i * 73,
        color: light,
        render: glow(1.66, 3, sprite('snow_flake_soft')),
      }),
      i * 0.099,
    ),
    ...at(
      [0.357 * Math.cos(a), 0.516 * Math.sin(a), 0.038],
      fracture('grain_' + i, 10, 1.578, 0.872, [0.031, 0.192], light, 'facet_chips', {
        bias: [-0.163, 0, 0],
        life: [0.531, 0.867],
      }),
      i * 0.099,
    ),
  ]),
];
export default defineEffect({
  id: 'projectile/glacier_bolas',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.71,
  phases: phases(['anticipation', 0.28], ['travel', 1.43], ['impact', 1.746], ['dissipation', 2.71]),
  motion: { kind: 'arc', height: 0.555 },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
