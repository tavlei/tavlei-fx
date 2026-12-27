// A Ferris wheel turns behind a ticket kiosk. A wave of warm bulbs circles the rim and a colder star blinks at the hub.
import { nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('fair_frame', period, 2.781),
  ...clockwork('wheel', 'great_wheel', period, 60, (t) => ({ p: [0, 0.5, 0], spin: [0, 0, t * 60] }), {
    order: 0,
  }),
  ...ring(12, (a, i) =>
    nib(
      'lamp_' + i,
      [1.181 * Math.cos(a + (1.047 * i) / 12), 0.5 + 1.181 * Math.sin(a + (1.047 * i) / 12), 0.206],
      0.589,
      0.913,
      swell('#ffdf67', '#ff6e19'),
      { phase: 'loop', time: (period * i) / 12, texture: 'soft_circle', order: 4 },
    ),
  ),
  ...lamplight('hub', [0, 0.495, 0.479], period, 0.817, pulseTone('#54a6ee', '#bcfaff', 0.254, 0.855), 4),
  ...lamplight('kiosk', [-0.74, -0.441, 0.591], period, 0.871, pulseTone('#25a2df', '#5cf5ff', 0.318, 0.731)),
];
export default defineEffect({
  id: 'environment_loop/fair_wheel',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
