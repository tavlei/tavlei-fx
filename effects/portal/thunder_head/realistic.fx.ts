// A wind-tossed sea and jagged lightning flash between two high ceramic insulators.
import { thread, nib } from '../../../spec/src/channel';
import { corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, phases, colors } from '../../../spec/src/layers';
const period = 2.2,
  ink = '#6784fe',
  fire = '#ccffff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('storm', period, ink, fire, 1.19, 0.173),
  ...[-1, 1].flatMap((s, i) => [
    ...corona('coil_' + i, [s * 0.968, 1.353, 0.188], period, ink, fire, 0.789),
    ...nib('flicker_' + i, [0.12 * s, 0.84, 0.261], 1.623, 0.189, light, {
      phase: 'loop',
      time: 1.1 * i,
      texture: sprite('optic_lens'),
    }),
    ...thread('arc_' + i, [s * 0.968, 1.353, 0.189], [0, 1.163, 0.17], 0.037, 0.316, light, {
      phase: 'loop',
      time: 1.1 * i,
      rise: 0.263,
    }),
  ]),
];
export default defineEffect({
  id: 'portal/thunder_head',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 2.989,
  phases: phases(['loop', 2.2], ['outro', 2.989]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
