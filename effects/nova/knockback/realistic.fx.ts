// A ground-hugging pressure front pushes out dust, leaves and grit. The fine wake drifts back toward the centre.
import { skirt } from '../../../spec/src/debris';
import { front, shunt, tongues } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, sprite, drift, fade, swell, paint, flat, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'vacuum',
    phase: 'telegraph',
    size: 1.52,
    lifetime: 0.294,
    color: swell('#bead90', '#e8dfc9', 0.7),
    sizeOverLifetime: [
      [0, 1],
      [1, 0.054],
    ],
    render: flat(sprite('pressure_scour')),
  }),
  front('wake_shadow', 3.98, 0.53, fade('#574331', '#392f28', 0.98), 0.016, true),
  front('first', 4.19, 0.462, fade('#a9886f', '#756052', 0.85)),
  front('wake', 4.36, 1.17, swell('#917768', '#5a4d44', 0.92), 0.073, true),
  ...tongues('wind', 12, 2.82, 0.119, 0.615, fade('#c7b18c', '#9f8d72', 0.76), 0.014),
  ...shunt('grit', 11, 2.86, 0.76, fade('#cab69a', '#82766c')),
  skirt('mist', swell('#afa493', '#928d82', 0.48), 0.74, 1.17, 1.08, 0.12),
  part({
    id: 'bits',
    phase: 'impact',
    size: [0.06, 0.14],
    rotation: [-176, 175],
    shape: circle(0.51),
    count: 18,
    lifetime: [0.51, 0.96],
    speed: [0.77, 1.2],
    gravity: 2.05,
    velocity: [0.05, 1.11, 0.07],
    noise: drift(0.21),
    color: fade('#ae7752', '#776251'),
    render: paint(sprite('leaf_torn'), 2),
  }),
];
export default defineEffect({
  id: 'nova/knockback',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.47,
  phases: phases(['telegraph', 0.29], ['impact', 1.06], ['linger', 1.64], ['dissipation', 2.47]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    wind: {
      first: fade('#83c1b6', '#516f7b'),
      wake: swell('#8bb0ae', '#536375'),
      mist: swell('#94bbc6', '#718a8c'),
      bits: fade('#8caaa5', '#57747b'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
