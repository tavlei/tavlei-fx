// A band of sun-baked air shimmers over the ground. Fine ripples rise from two overlapping warm layers and smear distant shapes.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, solid, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.419;
const emitters: Emitter[] = [
  ...curtain(
    'sand',
    [0, -0.617, -0.278],
    3.419,
    period,
    pulseTone('#6c462c', '#9b5639', 0.293, 0.487),
    'sky_air',
    { cycles: 1, order: -3 },
  ),
  ...curtain(
    'mirage',
    [0, -0.566, 0.018],
    3.527,
    period,
    pulseTone('#f2a34c', '#f8d7a2', 0.421, 0.572),
    'sky_air',
    { cycles: 2, order: 0 },
  ),
  ...curtain('line', [0, -0.497, 0.123], 2.975, period, pulseTone('#db8c56', '#e4b65d', 0.263, 0.421), 'sky_air', {
    cycles: 3,
    offset: 7,
    turn: 3,
    order: 1,
  }),
  ...puffs(
    'sandgrain',
    [0, -0.686, 0],
    0.683,
    period,
    1.427,
    [0.429, 0.126, 0],
    [0.043, 0.112],
    swell('#cda670', '#ac7d5a'),
    paint('soft_circle', 2),
    { count: 4, rate: 19, noise: 0.111 },
  ),
  ...curtain('heat', [0, -0.516, 0.08], 3.416, period, solid('#fff9f1', 0.489), 'sky_air', {
    cycles: 1,
    order: 2,
    material: 'refract',
    gain: 1.022,
  }),
  ...foot('shadow', period, 3.145, -0.961, '#996044', 'soft_circle', -4, 0.669),
];
export default defineEffect({
  id: 'weather/heat_haze',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.419,
  phases: phases(['loop', 3.419]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  materials: {
    refract: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'refraction', strength: 0.032, scale: 3.23, scroll: [0.112, 0.473], source: 'noise' },
      ],
    },
  },
});
