// A short cutting stroke opens into a pleated sheet of air. The leading silver edge vanishes first.
import { inks, haze } from '../../../spec/src/channel';
import { swing } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, paint, glow, streak, phases, part, colors } from '../../../spec/src/layers';
const arc = 0.269;
const white = fade('#ebffff', '#a7c4d8');
const emitters: Emitter[] = [
  ...swing(arc),
  part({
    id: 'body',
    phase: 'travel',
    shape: sphere(0.012),
    count: 2,
    rate: 93,
    velocity: [-0.172, -1.871, 0.08],
    size: [0.281, 0.419],
    lifetime: 0.167,
    rotation: 0,
    color: fade('#546a81', '#8a9dac', 0.691),
    render: streak(0.337, 0, 1.19, sprite('pace_slip')),
  }),
  part({
    id: 'edge',
    phase: 'travel',
    count: 4,
    rate: 92,
    lifetime: 0.121,
    size: [0.035, 0.061],
    velocity: [-0.077, 0.078, 0.02],
    color: white,
    render: paint('soft_circle', 3, 1.54),
  }),
  part({
    id: 'fold',
    phase: 'travel',
    rate: 61,
    lifetime: 0.154,
    shape: sphere(0.036),
    size: 0.266,
    color: fade('#c3fbff', '#7ba3c6', 0.746),
    render: glow(1.075, 2),
  }),
  part({
    id: 'sliver',
    phase: 'impact',
    count: 13,
    shape: sphere(0.076),
    size: [0.018, 0.051],
    speed: [0.421, 1.61],
    velocity: [0.429, -0.249, 0],
    gravity: 3.091,
    lifetime: [0.162, 0.247],
    color: white,
    render: streak(0.127, 2, 1.391),
  }),
  ...haze('shear', [1, 0.361, -0.243], 1.346, 0.45, { time: 0.048, aim: true, tint: '#19324c' }),
];
export default defineEffect({
  id: 'weapon_trail/motion_blur',
  style: 'realistic',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 0.619,
  phases: phases(['anticipation', 0.087], ['travel', 0.356], ['impact', 0.477], ['dissipation', 0.619]),
  motion: { kind: 'arc', height: 0.603 },
  defaultElement: 'physical',
  elements: colors('physical', {
    wind: inks(emitters, {
      body: fade('#539c9c', '#65b9d0', 0.71),
      edge: fade('#f5ffff', '#67dfcf'),
      fold: fade('#c2ffe8', '#66b3a6', 0.69),
      sliver: fade('#defef9', '#6adadf'),
    }),
  }),
  emitters,
});
