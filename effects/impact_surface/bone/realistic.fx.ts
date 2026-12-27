// A dry fracture throws a pair of pale chips in opposite directions. Ivory powder rises between them and a small crack remains.
import { fracture, stamp, plume, grains } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('nick', 'pit_chipped', 0.96, fade('#ddc9a7', '#978876'), 1.87),
  stamp('break', 'pit_star', 1.68, fade('#554437', '#93785e'), 1.71, 0.02, -2),
  ...[-1, 1].map((sign, i) =>
    fracture('slivers_' + i, 6, 2.16 + i * 0.45, 1, [0.11, 0.244], fade('#f3e5ca', '#bca483'), 'spall_chips', {
      bias: [sign * 0.92, 0, 0.01],
    }),
  ),
  grains('grit', 34, 0.062, 1.24, 1.44, 7.94, [0.33, 0.91], [0.015, 0.047], fade('#f2e3ca', '#aa9c87')),
  plume('puff', 'smoke_billow', swell('#fff1d9', '#c2b5a5'), 1.66, 1.52, 0.04, [0.173, 0.21, 0.07], 0.82),
];
export default defineEffect({
  id: 'impact_surface/bone',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 1.94,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 1.94]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
