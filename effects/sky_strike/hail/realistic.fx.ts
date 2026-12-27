// Faceted pellets hammer a small patch of ground. The largest pellets crack at contact and bounce at different heights while powder drifts through the hail.
import { stamp, plume } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { prop, plunge, chaff } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  bounce,
  fade,
  swell,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const stones = ring(5, (a, i) => {
  const p = radial(a, 0.19 + 0.133 * i, 0.105);
  return [
    ...plunge({
      id: 'chunk_' + i,
      model: 'sleet',
      top: [p[0] - 0.57, 1.96 + 0.06 * (i % 3), p[2] - 0.11],
      foot: p,
      turn: [i * 29, i * 46, -11],
      size: 0.42 - (i % 3) * 0.075,
      lead: 0.427,
      delay: i * 0.21,
      flight: 0.318,
      gravity: 9.45,
      glow: fade('#b8f6ff', '#5499d8', 0.71),
    }),
    ...at(
      p,
      part({
        id: 'skip_' + i,
        phase: 'impact',
        size: [0.08, 0.168],
        count: 3,
        velocity: radial(a, 0.53, 1.45),
        gravity: 6.3,
        collision: bounce,
        speed: [0.29, 0.79],
        lifetime: [0.61, 0.88],
        shape: sphere(0.053),
        rotation3d: [[0, 143], [0, 170], 31],
        color: fade('#caecff', '#71aaca'),
        render: prop('sleet'),
      }),
      i * 0.21,
    ),
    ...chaff('powder_' + i, p, i * 0.21, fade('#effaff', '#70b9f6')),
  ];
});
const emitters: Emitter[] = [
  ...stones,
  ...at(
    [-0.32, 2.12, 0],
    part({
      id: 'shower',
      phase: 'impact',
      shape: circle(0.84),
      bursts: [{ time: 0, count: 22 }],
      size: [0.063, 0.18],
      velocity: [1.04, -4.61, 0.13],
      gravity: 8.91,
      speed: [0.13, 0.76],
      collision: { ...bounce, bounce: 0.49 },
      rotation3d: [[0, 172], 64, [0, 140]],
      lifetime: [0.86, 1.23],
      color: fade('#d2f1ff', '#7ab4d0'),
      render: prop('sleet'),
    }),
    0.025,
  ),
  stamp('split', 'pit_star', 2.57, fade('#9ebdda', '#5b819a'), 2.24),
  front('whorl', 3.06, 1.55, swell('#92afca', '#627989'), 0.15, true),
  plume('mist', 'smoke_wisp', swell('#c2e2ff', '#8799b8'), 2.13, 1.87, 0.54, [0.14, 0.35, 0], 0.66),
];
export default defineEffect({
  id: 'sky_strike/hail',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 3.03,
  phases: phases(['telegraph', 0.427], ['impact', 1.81], ['linger', 2.28], ['dissipation', 3.03]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
