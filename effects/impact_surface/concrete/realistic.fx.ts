// A brittle chipped crater with a secondary split. The first pressure front carries chalk and gravel outwards, followed by suspended cement dust.
import { fracture, stamp, plume, grains, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('pit', 'pit_chipped', 1.24, fade('#aea99c', '#82776d'), 2.17),
  stamp('split', 'ground_crack_a', 2.06, fade('#36302b', '#6e685f', 0.88), 1.91, 0.074, -4),
  plume('chalk', 'debris_burst', fade('#fff9eb', '#c4c2bd'), 2.24, 0.98, 0, [0, 0.24, 0]),
  skirt('powder', swell('#b1a797', '#999693', 0.68), 0.76, 0.72, 1.02),
  fracture('chunks', 19, 2.17, 1.72, [0.066, 0.167], fade('#e2ded1', '#94928d')),
  grains('salt', 41, 0.033, 2.05, 1.57, 7.82, [0.36, 0.84], [0.011, 0.033], fade('#fff9e4', '#b3aba1')),
  plume('hang', 'smoke_billow', swell('#e3dfcc', '#bab7af'), 2.08, 1.94, 0.062, [0.07, 0.22, 0.03], 0.72),
];
export default defineEffect({
  id: 'impact_surface/concrete',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
