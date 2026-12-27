// Torrents of molten metal spill through a furnace with two smoking stacks and flying cinders.
import { puffs } from '../../../spec/src/habitat';
import { flue } from '../../../spec/src/machinery';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#f83824',
  fire = '#ffcb54';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('forge', period, ink, fire, 1.19, 0.164),
  ...[-1, 1].flatMap((s, i) => [
    ...flue('stack_' + i, [s * 0.941, 1.161, 0], period, 0.67, 0.207 * s, true),
    ...puffs(
      'ash_' + i,
      [s * 0.691, -0.456, 0.231],
      0.114,
      period,
      0.921,
      [s * 0.153, 1.25, 0.05],
      [0.039, 0.089],
      light,
      glow(2.236, 3),
      { rate: 14, noise: 0.37 },
    ),
  ]),
];
export default defineEffect({
  id: 'portal/lava_foundry',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.189,
  phases: phases(['loop', 2.4], ['outro', 3.189]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
