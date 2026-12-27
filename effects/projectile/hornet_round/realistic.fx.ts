// Striped capsule spinning along its axis with a widening fog of pollen and black stingers.
import { plume } from '../../../spec/src/debris';
import { figure } from '../../../spec/src/summoning';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, part, tau, ring, colors } from '../../../spec/src/layers';
const ink = '#d3ad13',
  fire = '#ffef67',
  flight = 1.05;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.31, ink, fire),
  ...shot('hive', flight, 0.612, (u) => [540 * u, 5, 12 * Math.sin(u * tau)]),
  ...contrail(flight, ink, fire, 0.21),
  ...ring(6, (a, i) => [
    part({
      id: 'sting_' + i,
      phase: 'impact',
      size: 0.213,
      lifetime: 0.459,
      velocity: [2.05 * Math.cos(a), 1.72 * Math.sin(a) + 0.394, 0.134],
      rotation3d: [0, 0, (a * 360) / tau],
      color: light,
      render: figure('stinger_dart', 2, 1.373),
    }),
  ]),
  plume('mist', 'smoke_billow', swell('#f8e92c', '#6b9127'), 1.883, 1.21, 0.028, [0.013, 0.454, 0.046]),
];
export default defineEffect({
  id: 'projectile/hornet_round',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.64,
  phases: phases(['anticipation', 0.31], ['travel', 1.36], ['impact', 1.676], ['dissipation', 2.64]),
  motion: { kind: 'homing', height: 0.53 },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
