// Taut radial spokes carry a sagging spiral of silk. Fine droplets travel toward the hub and catch the light one by one.
import { thread, inks, nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { decal } from '../../../spec/src/wayfinding';
import { foot } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, phases, at, radial, tau, ring, colors } from '../../../spec/src/layers';
const period = 3.756;
const emitters: Emitter[] = [
  ...at(
    [0, -0.928, 0],
    decal('back', 'loop', 'sky_silk', 3.423, period, solid('#255139'), -2, { turn: 9, gain: 0.819 }),
  ),
  ...at(
    [0, -0.909, 0],
    decal('web', 'loop', 'sky_silk', 3.412, period, pulseTone('#cadf99', '#f1ffbf', 0.819, 0.991), 0, {
      turn: 9,
      gain: 1.269,
    }),
  ),
  ...foot('damp', period, 3.317, -0.947, '#194436', 'soft_circle', -3, 0.657),
  ...ring(12, (a, i) => {
    const t = (i * period) / 12,
      angle = (((i * 7) % 17) * tau) / 17 - 0.157;
    return [
      ...thread(
        'dew_' + i,
        radial(angle, 1.318, -0.841),
        radial(angle, 0.177, -0.838),
        0.137,
        1.236,
        swell('#d0ffff', '#8edd99'),
        { phase: 'loop', time: t, spread: 0.017, stretch: 0.029, intensity: 1.581 },
      ),
      ...nib(
        'knot_' + i,
        radial(angle, 0.521 + 0.287 * (i % 3), -0.869),
        0.53,
        0.668,
        swell('#fffadc', '#afe685'),
        { phase: 'loop', time: t, texture: sprite('spring_glint') },
      ),
    ];
  }),
];
export default defineEffect({
  id: 'zone/web',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 87,
  duration: 3.756,
  phases: phases(['loop', 3.756]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: inks(emitters, {
      back: solid('#4d2455'),
      web: pulseTone('#dc44ca', '#daa7ff', 0.896, 1),
      damp: solid('#3a1f4f', 0.794),
      dew: swell('#ffcdff', '#e65bdd'),
      knot: swell('#e8ff92', '#c3ff42'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
