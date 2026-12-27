// Three pulses of compressed air follow one another through a thin layer of suspended dust. The waves diminish and arrive progressively later.
import { aperture } from '../../../spec/src/voltage';
import { grains } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, flat, phases, part, at, colors } from '../../../spec/src/layers';
const waves = [0, 0.207, 0.466].flatMap((time, i) => {
  const span = 4.13 - 0.37 * i,
    life = 0.77 + 0.13 * i;
  return [
    front('compression_' + i, span, life, fade('#d1f6ff', '#43879d', 0.96 - 0.097 * i), time),
    {
      ...front('warp_' + i, span + 0.06, life, fade('#ffffff', '#cbdceb', 0.58), time),
      render: { ...flat(sprite('pressure_lip'), -2), material: 'shock' },
    },
    ...at(
      [0, 0.11 + i * 0.093, 0],
      part({
        id: 'air_' + i,
        phase: 'impact',
        size: span - 1.24,
        lifetime: life,
        velocity: [0, 0.17, 0.01],
        color: swell('#8cc2d5', '#7ca1b5', 0.49),
        sizeOverLifetime: [
          [0, 0.13],
          [0.33, 0.67],
          [1, 1.12],
        ],
        render: flat(sprite('pressure_lip'), 0, 1.07),
      }),
      time,
    ),
  ];
});
const emitters: Emitter[] = [
  part({
    id: 'sound',
    phase: 'telegraph',
    lifetime: 0.313,
    size: 1.34,
    color: swell('#81ccf2', '#d4f7ff'),
    render: flat(sprite('pressure_scour')),
  }),
  ...waves,
  grains('fines', 71, 0.24, 1.48, 0.77, 2.17, [0.43, 1.08], [0.015, 0.037], fade('#d2fafa', '#84b0c0'), 0.028),
  ...at([0, 0.183, 0], aperture('ringing', 'impact', 0, 1.79, 0.44, fade('#e8ffff', '#85c2db'))),
];
export default defineEffect({
  id: 'nova/sonic',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.47,
  phases: phases(['telegraph', 0.29], ['impact', 1.06], ['linger', 1.64], ['dissipation', 2.47]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind', {
    neutral: {
      compression_0: fade('#e7dcb2', '#b09b82'),
      compression_1: fade('#ecdebc', '#9c998f'),
      compression_2: fade('#e9e6d9', '#9b8e84'),
      sound: swell('#e7e3cd', '#988f83'),
    },
  }),
  emitters,
  rigView: 'elevated',
  materials: {
    shock: { nodes: [{ node: 'refraction', strength: 0.026, scale: 1.7, scroll: [0, 0], source: 'radial' }] },
  },
});
