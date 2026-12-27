// Two uneven contractions send a restrained red pulse into the edges of the view. Thin veins fade between beats.
import { inks } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { lens } from '../../../spec/src/lenses';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, swell, paint, phases, part, at, ring, colors } from '../../../spec/src/layers';
const period = 1.973;
const emitters: Emitter[] = [
  lens(
    'wound',
    'lens_wound',
    period,
    gradient(
      [0, '#6d1424', 0.671],
      [0.109, '#c62b24', 0.961],
      [0.21, '#8c1323', 0.697],
      [0.306, '#b42c1e', 0.942],
      [0.64, '#711829', 0.597],
      [1, '#6d1424', 0.671],
    ),
    0,
  ),
  lens(
    'beat',
    'lens_pulse',
    period,
    gradient(
      [0, '#842021', 0.137],
      [0.157, '#d41b19', 0.734],
      [0.244, '#9e101a', 0.263],
      [0.349, '#cd2321', 0.661],
      [0.559, '#941924', 0.151],
      [1, '#842021', 0.137],
    ),
    1,
    { size: 4.011, gain: 1.17 },
  ),
  ...ring(12, (a, i) =>
    at(
      [1.549 * Math.cos(a), 1.579 * Math.sin(a), 0],
      part({
        id: 'pulse_' + i,
        phase: 'loop',
        size: 0.658,
        lifetime: 0.614,
        color: swell('#ec4636', '#841727', 0.47),
        render: paint('soft_circle', 1),
      }),
      i * 0.029,
    ),
  ),
];
export default defineEffect({
  id: 'screen/low_health',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 1.973,
  phases: phases(['loop', 1.973]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      wound: pulseTone('#4c3846', '#8e5462', 0.633, 0.817),
      beat: pulseTone('#773248', '#b77476', 0.244, 0.714),
      pulse: swell('#f49b8b', '#8b2938', 0.47),
    }),
  }),
  emitters,
});
