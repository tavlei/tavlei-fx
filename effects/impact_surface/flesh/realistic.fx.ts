// A muted, non-graphic organic contact. A dull compression puff breaks into a short low spray with no hot fragments.
import { stamp, plume, grains, spray } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('bruise', 'pit_splash', 1.23, fade('#613334', '#402628', 0.89), 1.58),
  part({
    id: 'compression',
    phase: 'impact',
    size: 0.91,
    lifetime: 0.38,
    color: fade('#91675c', '#693c39', 0.58),
    sizeOverLifetime: [
      [0, 0.26],
      [0.46, 1],
      [1, 1.31],
    ],
    render: paint('soft_circle'),
  }),
  plume('vapour', 'smoke_wisp', swell('#81534d', '#5e413a'), 1.33, 1.4, 0.021, [0.23, 0.29, 0.06], 0.73),
  spray('spit', [0.33, 1.58, 0.04], 0.93, 23, fade('#8f4343', '#3e2025'), [0.28, 0.57], [0.029, 0.074]),
  grains('beads', 21, 0.068, 0.84, 1.24, 7.12, [0.25, 0.52], [0.014, 0.049], fade('#ac6755', '#633b35'), 0.022),
];
export default defineEffect({
  id: 'impact_surface/flesh',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 1.71,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 1.71]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
