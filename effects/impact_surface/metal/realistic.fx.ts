// A glancing strike indents steel and spits a flat fan of orange filings. Incandescent flecks skip twice as the centre cools.
import { filings } from '../../../spec/src/voltage';
import { stamp, plume, spray } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, gradient, fade, swell, glow, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('dent', 'pit_metal', 1.27, fade('#acb2b7', '#697580'), 2.34),
  part({
    id: 'pool',
    phase: 'impact',
    lifetime: 1.58,
    size: 0.71,
    sizeOverLifetime: [
      [0, 1],
      [0.36, 0.46],
      [1, 0.11],
    ],
    color: gradient(
      [0, '#fff7cd', 1],
      [0.08, '#ffab46', 1],
      [0.34, '#de420e', 0.85],
      [0.74, '#75220e', 0.71],
      [1, '#481c18', 0],
    ),
    render: flat('soft_circle', 0, 1.53),
  }),
  part({
    id: 'hot',
    phase: 'impact',
    size: 0.77,
    lifetime: 0.26,
    color: fade('#fff5bc', '#ff7b14'),
    render: glow(1.6, 1, sprite('contact_burst')),
  }),
  ...at([0, 0.09, 0.01], filings('star', 'impact', 53, 2.34, [0.68, 1.9, 0], 0.94)),
  spray('sideswipe', [1.64, 1.98, -0.02], 0.83, 26, fade('#fff7dd', '#e77216'), [0.35, 0.65], [0.017, 0.045]),
  ...at([0.05, 0.09, 0], filings('second', 'impact', 11, 1.03, [-0.93, 1.36, 0.13], 0.76), 0.13),
  plume('wisp', 'smoke_wisp', swell('#c7c4bd', '#838691'), 1.45, 1.8, 0.14, [-0.18, 0.32, 0.037], 0.78),
];
export default defineEffect({
  id: 'impact_surface/metal',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.38,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.38]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
  lights: [
    {
      id: 'contact',
      phase: 'impact',
      anchor: 'target',
      range: 1.15,
      color: '#ffd17a',
      intensity: [
        [0, 1.68],
        [0.23, 0.78],
        [0.41, 0.96],
        [1, 0],
      ],
    },
  ],
});
