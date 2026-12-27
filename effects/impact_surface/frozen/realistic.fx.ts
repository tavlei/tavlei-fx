// A brittle fan of blue ice separates over a white fracture star. A sheet of powder spreads flat before a cold mist lifts off.
import { fracture, stamp, plume, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('split', 'pit_star', 2.97, fade('#d7f6ff', '#73a2b7'), 2.23),
  stamp('cut', 'pit_chipped', 1.24, fade('#6093b8', '#3f7492'), 1.9, 0.037, -2),
  plume('sleet', 'debris_burst', fade('#e2f8ff', '#b8d4ed'), 2.37, 1.18, 0, [0.11, 0.27, 0]),
  skirt('powder', swell('#a6d5ee', '#5c94b6', 0.79), 0.92, 0.96, 1.16),
  fracture('flakes', 24, 2.17, 2.06, [0.096, 0.264], fade('#cdeffc', '#76b0ca'), 'facet_chips'),
  part({
    id: 'mist',
    phase: 'impact',
    lifetime: 1.87,
    size: 1.93,
    time: 0.11,
    velocity: [0.218, 0.21, 0],
    textureSheet: sheet,
    color: swell('#a2bfd9', '#7f93ab', 0.82),
    render: paint(sprite('smoke_wisp'), -1, 1.17),
  }),
];
export default defineEffect({
  id: 'impact_surface/frozen',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
